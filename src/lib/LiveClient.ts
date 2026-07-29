import { ToolCallFunction, VoiceName, PersonaStyle } from "../types";

export interface LiveClientCallbacks {
  onConnected?: () => void;
  onDisconnected?: () => void;
  onAudioChunk?: (base64Pcm24k: string) => void;
  onInterrupted?: () => void;
  onToolCall?: (calls: ToolCallFunction[]) => void;
  onError?: (error: string) => void;
}

export class LiveClient {
  private ws: WebSocket | null = null;
  private callbacks: LiveClientCallbacks = {};
  private isConnected: boolean = false;
  private sendQueue: any[] = [];

  constructor(callbacks: LiveClientCallbacks = {}) {
    this.callbacks = callbacks;
  }

  public connect(
    voiceName: VoiceName = "Aoede",
    personaStyle: PersonaStyle = "Sassy & Flirty"
  ): void {
    if (this.ws) {
      this.disconnect();
    }

    const protocol = location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${location.host}/live`;

    console.log("Connecting WebSocket to", wsUrl);
    this.ws = new WebSocket(wsUrl);

    this.ws.onopen = () => {
      console.log("WebSocket connection opened. Sending initial config...");
      this.send({
        type: "config",
        voiceName,
        personaStyle,
      });

      // Flush buffered messages in queue
      while (this.sendQueue.length > 0 && this.ws && this.ws.readyState === WebSocket.OPEN) {
        const queuedItem = this.sendQueue.shift();
        this.ws.send(JSON.stringify(queuedItem));
      }
    };

    this.ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);

        if (msg.type === "connected") {
          this.isConnected = true;
          if (this.callbacks.onConnected) this.callbacks.onConnected();
        } else if (msg.type === "audio" && msg.audio) {
          if (this.callbacks.onAudioChunk) {
            this.callbacks.onAudioChunk(msg.audio);
          }
        } else if (msg.type === "interrupted") {
          if (this.callbacks.onInterrupted) {
            this.callbacks.onInterrupted();
          }
        } else if (msg.type === "toolCall" && msg.functionCalls) {
          if (this.callbacks.onToolCall) {
            this.callbacks.onToolCall(msg.functionCalls);
          }
        } else if (msg.type === "error") {
          console.error("LiveClient received server error:", msg.error);
          if (this.callbacks.onError) {
            this.callbacks.onError(msg.error);
          }
        } else if (msg.type === "sessionClosed") {
          this.isConnected = false;
          if (this.callbacks.onDisconnected) {
            this.callbacks.onDisconnected();
          }
        }
      } catch (err) {
        console.error("Failed to parse WebSocket message:", err);
      }
    };

    this.ws.onerror = (err) => {
      console.error("WebSocket error:", err);
      if (this.callbacks.onError) {
        this.callbacks.onError("WebSocket connection failed.");
      }
    };

    this.ws.onclose = () => {
      console.log("WebSocket connection closed.");
      this.isConnected = false;
      if (this.callbacks.onDisconnected) {
        this.callbacks.onDisconnected();
      }
    };
  }

  public sendAudio(base64Pcm16k: string): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.send({
      type: "audio",
      audio: base64Pcm16k,
    });
  }

  public sendTextPrompt(text: string): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.send({
      type: "text",
      text,
    });
  }

  public sendToolResponse(functionResponses: any[]): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.send({
      type: "toolResponse",
      functionResponses,
    });
  }

  public updateConfig(
    voiceName: VoiceName,
    personaStyle: PersonaStyle
  ): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.send({
      type: "config",
      voiceName,
      personaStyle,
    });
  }

  public disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.isConnected = false;
  }

  public getIsConnected(): boolean {
    return this.isConnected;
  }

  private send(data: any): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    } else if (this.ws && this.ws.readyState === WebSocket.CONNECTING) {
      if (this.sendQueue.length < 50) {
        this.sendQueue.push(data);
      }
    }
  }
}
