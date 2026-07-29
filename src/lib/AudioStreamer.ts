import {
  floatTo16BitPCM,
  arrayBufferToBase64,
  base64ToFloat32Array,
} from "./pcmUtils";

export class AudioStreamer {
  private inputAudioCtx: AudioContext | null = null;
  private outputAudioCtx: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private micSource: MediaStreamAudioSourceNode | null = null;
  private processor: ScriptProcessorNode | null = null;
  private inputAnalyser: AnalyserNode | null = null;
  private outputAnalyser: AnalyserNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private masterGain: GainNode | null = null;

  private activeSources: AudioBufferSourceNode[] = [];
  private nextStartTime: number = 0;
  private isMuted: boolean = false;

  private onInputVolumeCb?: (vol: number) => void;
  private onOutputVolumeCb?: (vol: number) => void;
  private volumeAnimFrame: number | null = null;

  /**
   * Starts capturing mic audio at 16kHz PCM.
   */
  public async startRecording(
    onAudioData: (base64Pcm16k: string) => void,
    onInputVolume?: (vol: number) => void
  ): Promise<void> {
    this.onInputVolumeCb = onInputVolume;

    // Initialize 16kHz AudioContext for microphone input
    const AudioContextClass =
      window.AudioContext || (window as any).webkitAudioContext;
    this.inputAudioCtx = new AudioContextClass({ sampleRate: 16000 });

    if (this.inputAudioCtx.state === "suspended") {
      await this.inputAudioCtx.resume();
    }

    this.mediaStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
        channelCount: 1,
      },
    });

    this.micSource = this.inputAudioCtx.createMediaStreamSource(this.mediaStream);
    this.inputAnalyser = this.inputAudioCtx.createAnalyser();
    this.inputAnalyser.fftSize = 256;

    // Buffer size 2048 gives low latency audio chunks (~128ms)
    this.processor = this.inputAudioCtx.createScriptProcessor(2048, 1, 1);

    this.processor.onaudioprocess = (e) => {
      if (this.isMuted) return;

      const inputData = e.inputBuffer.getChannelData(0);

      // Compute RMS volume for mic visualizer
      let sum = 0;
      for (let i = 0; i < inputData.length; i++) {
        sum += inputData[i] * inputData[i];
      }
      const rms = Math.sqrt(sum / inputData.length);
      const normalizedVol = Math.min(1, rms * 5);
      if (this.onInputVolumeCb) {
        this.onInputVolumeCb(normalizedVol);
      }

      // Convert Float32Array to PCM16 ArrayBuffer -> Base64
      const pcm16Buffer = floatTo16BitPCM(inputData);
      const base64Audio = arrayBufferToBase64(pcm16Buffer);
      onAudioData(base64Audio);
    };

    this.micSource.connect(this.inputAnalyser);
    this.inputAnalyser.connect(this.processor);
    this.processor.connect(this.inputAudioCtx.destination);

    this.startVolumeLoop();
  }

  /**
   * Stops microphone recording stream.
   */
  public stopRecording(): void {
    if (this.processor) {
      this.processor.onaudioprocess = null;
      this.processor.disconnect();
      this.processor = null;
    }
    if (this.micSource) {
      this.micSource.disconnect();
      this.micSource = null;
    }
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }
    if (this.inputAudioCtx) {
      this.inputAudioCtx.close().catch(() => {});
      this.inputAudioCtx = null;
    }
    if (this.volumeAnimFrame) {
      cancelAnimationFrame(this.volumeAnimFrame);
      this.volumeAnimFrame = null;
    }
  }

  /**
   * Plays incoming 24kHz PCM audio chunk from model response.
   */
  public async playAudioChunk(
    base64Pcm24k: string,
    onOutputVolume?: (vol: number) => void
  ): Promise<void> {
    this.onOutputVolumeCb = onOutputVolume;

    const AudioContextClass =
      window.AudioContext || (window as any).webkitAudioContext;

    if (!this.outputAudioCtx) {
      this.outputAudioCtx = new AudioContextClass({ sampleRate: 24000 });
      
      // Dynamic compressor for smooth, warm vocal presence
      this.compressor = this.outputAudioCtx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-18, this.outputAudioCtx.currentTime);
      this.compressor.knee.setValueAtTime(10, this.outputAudioCtx.currentTime);
      this.compressor.ratio.setValueAtTime(3.5, this.outputAudioCtx.currentTime);
      this.compressor.attack.setValueAtTime(0.003, this.outputAudioCtx.currentTime);
      this.compressor.release.setValueAtTime(0.2, this.outputAudioCtx.currentTime);

      this.masterGain = this.outputAudioCtx.createGain();
      this.masterGain.gain.setValueAtTime(1.15, this.outputAudioCtx.currentTime);

      this.outputAnalyser = this.outputAudioCtx.createAnalyser();
      this.outputAnalyser.fftSize = 256;

      // Audio processing chain
      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.outputAnalyser);
      this.outputAnalyser.connect(this.outputAudioCtx.destination);
    }

    if (this.outputAudioCtx.state === "suspended") {
      await this.outputAudioCtx.resume();
    }

    const float32Array = base64ToFloat32Array(base64Pcm24k);
    if (float32Array.length === 0) return;

    // Apply micro-fade (de-clicking) to chunk edges to prevent boundary clicks/pops
    const fadeSamples = Math.min(24, Math.floor(float32Array.length / 8));
    for (let i = 0; i < fadeSamples; i++) {
      const factor = i / fadeSamples;
      float32Array[i] *= factor;
      float32Array[float32Array.length - 1 - i] *= factor;
    }

    const audioBuffer = this.outputAudioCtx.createBuffer(
      1,
      float32Array.length,
      24000
    );
    audioBuffer.getChannelData(0).set(float32Array);

    const currentTime = this.outputAudioCtx.currentTime;
    // Lead-time jitter buffer to ensure seamless chunk transitions without gaps or stutter
    if (this.nextStartTime < currentTime) {
      this.nextStartTime = currentTime + 0.035;
    }

    const source = this.outputAudioCtx.createBufferSource();
    source.buffer = audioBuffer;

    if (this.compressor) {
      source.connect(this.compressor);
    } else if (this.outputAnalyser) {
      source.connect(this.outputAnalyser);
    } else {
      source.connect(this.outputAudioCtx.destination);
    }

    source.start(this.nextStartTime);
    this.nextStartTime += audioBuffer.duration;

    this.activeSources.push(source);

    source.onended = () => {
      const idx = this.activeSources.indexOf(source);
      if (idx !== -1) {
        this.activeSources.splice(idx, 1);
      }
    };
  }

  /**
   * Immediately stops all playing audio output (Interruption handling).
   */
  public stopPlayback(): void {
    this.activeSources.forEach((source) => {
      try {
        source.stop();
        source.disconnect();
      } catch (e) {
        // ignore already stopped sources
      }
    });
    this.activeSources = [];
    if (this.outputAudioCtx) {
      this.nextStartTime = this.outputAudioCtx.currentTime;
    } else {
      this.nextStartTime = 0;
    }
  }

  /**
   * Toggles microphone mute.
   */
  public setMute(muted: boolean): void {
    this.isMuted = muted;
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  /**
   * Gets output audio frequency data array for visualizer animation.
   */
  public getOutputFrequencyData(): Uint8Array {
    if (!this.outputAnalyser) return new Uint8Array(0);
    const data = new Uint8Array(this.outputAnalyser.frequencyBinCount);
    this.outputAnalyser.getByteFrequencyData(data);
    return data;
  }

  /**
   * Gets input microphone frequency data array for visualizer animation.
   */
  public getInputFrequencyData(): Uint8Array {
    if (!this.inputAnalyser) return new Uint8Array(0);
    const data = new Uint8Array(this.inputAnalyser.frequencyBinCount);
    this.inputAnalyser.getByteFrequencyData(data);
    return data;
  }

  private startVolumeLoop(): void {
    const checkVolume = () => {
      if (this.outputAnalyser && this.onOutputVolumeCb) {
        const data = new Uint8Array(this.outputAnalyser.frequencyBinCount);
        this.outputAnalyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          sum += data[i];
        }
        const avg = sum / data.length;
        this.onOutputVolumeCb(Math.min(1, avg / 128));
      }
      this.volumeAnimFrame = requestAnimationFrame(checkVolume);
    };
    checkVolume();
  }

  public cleanup(): void {
    this.stopPlayback();
    this.stopRecording();
    if (this.outputAudioCtx) {
      this.outputAudioCtx.close().catch(() => {});
      this.outputAudioCtx = null;
    }
  }
}
