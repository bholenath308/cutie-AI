import React, { useState, useEffect, useRef } from "react";
import { AudioStreamer } from "./lib/AudioStreamer";
import { LiveClient } from "./lib/LiveClient";
import {
  AuraColor,
  ChatMessage,
  InteractiveCardData,
  PersonaStyle,
  SessionState,
  ToolCallFunction,
  ToolExecution,
  VoiceName,
  WeatherData,
} from "./types";
import { AuraVisualizer } from "./components/AuraVisualizer";
import { CentralButton } from "./components/CentralButton";
import { ControlsHeader } from "./components/ControlsHeader";
import { ToolActionModal } from "./components/ToolActionModal";
import { InteractiveOverlay } from "./components/InteractiveOverlay";
import { InfoModal } from "./components/InfoModal";
import { SideChatDrawer } from "./components/SideChatDrawer";

export default function App() {
  const [sessionState, setSessionState] = useState<SessionState>("disconnected");
  const [selectedVoice, setSelectedVoice] = useState<VoiceName>("Aoede");
  const [personaStyle, setPersonaStyle] = useState<PersonaStyle>("Sassy & Flirty");
  const [auraColor, setAuraColor] = useState<AuraColor>("pink");
  const [isMuted, setIsMuted] = useState<boolean>(false);

  const [inputVolume, setInputVolume] = useState<number>(0);
  const [outputVolume, setOutputVolume] = useState<number>(0);

  const [toolExecutions, setToolExecutions] = useState<ToolExecution[]>([]);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [interactiveCard, setInteractiveCard] = useState<InteractiveCardData | null>(null);
  const [isInfoOpen, setIsInfoOpen] = useState<boolean>(false);

  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  const audioStreamerRef = useRef<AudioStreamer | null>(null);
  const liveClientRef = useRef<LiveClient | null>(null);

  // Initialize or update audio streamer mute state
  useEffect(() => {
    if (audioStreamerRef.current) {
      audioStreamerRef.current.setMute(isMuted);
    }
  }, [isMuted]);

  // Handle Voice / Persona changes dynamically
  const handleVoiceChange = (newVoice: VoiceName) => {
    setSelectedVoice(newVoice);
    if (liveClientRef.current && sessionState !== "disconnected") {
      liveClientRef.current.updateConfig(newVoice, personaStyle);
    }
  };

  const handlePersonaChange = (newPersona: PersonaStyle) => {
    setPersonaStyle(newPersona);
    if (liveClientRef.current && sessionState !== "disconnected") {
      liveClientRef.current.updateConfig(selectedVoice, newPersona);
    }
  };

  // Tool Call Execution Logic
  const handleToolCalls = (calls: ToolCallFunction[]) => {
    const responses: any[] = [];

    calls.forEach((call) => {
      console.log(`Executing tool '${call.name}' with args:`, call.args);

      let resultOutput: any = { status: "success" };

      if (call.name === "openWebsite") {
        const url = call.args.url;
        if (url && (url.startsWith("https://") || url.startsWith("http://"))) {
          window.open(url, "_blank");
          resultOutput = {
            result: `Opened ${url} in a new window for the user.`,
          };
        } else {
          resultOutput = { error: "Invalid URL provided" };
        }
      } else if (call.name === "searchWeb") {
        const query = call.args.query;
        if (query) {
          const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(
            query
          )}`;
          window.open(searchUrl, "_blank");
          resultOutput = {
            result: `Initiated Google search for "${query}" in new tab.`,
          };
        }
      } else if (call.name === "getWeather") {
        const location = call.args.location || "Your Location";
        const wData: WeatherData = {
          location,
          temperature: "24°C (75°F)",
          condition: "Partly Sunny & Pleasant 🌤️",
          highLow: "26°C / 18°C",
          humidity: "52%",
        };
        setWeatherData(wData);
        resultOutput = wData;
      } else if (call.name === "changeAuraColor") {
        const colorArg = (call.args.color || "pink").toLowerCase() as AuraColor;
        const validColors: AuraColor[] = [
          "pink",
          "purple",
          "cyan",
          "rose",
          "violet",
          "emerald",
          "amber",
          "crimson",
        ];
        if (validColors.includes(colorArg)) {
          setAuraColor(colorArg);
          resultOutput = {
            result: `Visual aura color updated to ${colorArg}.`,
          };
        }
      } else if (call.name === "showInteractiveCard") {
        const cardData: InteractiveCardData = {
          id: Math.random().toString(),
          title: call.args.title || "Note from Cutie",
          content: call.args.content || "",
          category: call.args.category || "secret",
          timestamp: new Date(),
        };
        setInteractiveCard(cardData);
        resultOutput = { result: "Displayed interactive card to user." };
      }

      // Record execution log
      setToolExecutions((prev) => [
        {
          id: call.id,
          name: call.name,
          args: call.args,
          status: "completed",
          result: resultOutput,
          timestamp: new Date(),
        },
        ...prev,
      ]);

      // Record system note in side chat
      const chatNoteText =
        call.name === "searchWeb"
          ? `🔍 Searched Google for: "${call.args.query}"`
          : call.name === "openWebsite"
          ? `🌐 Opened URL: ${call.args.url}`
          : call.name === "getWeather"
          ? `🌤️ Checked weather for ${call.args.location}: 24°C (Partly Sunny)`
          : call.name === "changeAuraColor"
          ? `✨ Changed aura color to ${call.args.color}`
          : call.name === "showInteractiveCard"
          ? `💌 Sent interactive note: "${call.args.title}"`
          : `Executed ${call.name}`;

      setChatMessages((prev) => [
        ...prev,
        {
          id: Math.random().toString(),
          sender: "system",
          text: chatNoteText,
          timestamp: new Date(),
        },
      ]);

      responses.push({
        id: call.id,
        name: call.name,
        response: resultOutput,
      });
    });

    // Send tool responses back to Gemini Live
    if (liveClientRef.current) {
      liveClientRef.current.sendToolResponse(responses);
    }
  };

  // Toggle Live Voice Session
  const toggleSession = async () => {
    if (sessionState !== "disconnected") {
      // Disconnect session
      if (liveClientRef.current) {
        liveClientRef.current.disconnect();
        liveClientRef.current = null;
      }
      if (audioStreamerRef.current) {
        audioStreamerRef.current.cleanup();
        audioStreamerRef.current = null;
      }
      setSessionState("disconnected");
      setInputVolume(0);
      setOutputVolume(0);
      return;
    }

    // Connect session
    setSessionState("connecting");

    const streamer = new AudioStreamer();
    audioStreamerRef.current = streamer;

    const client = new LiveClient({
      onConnected: async () => {
        setSessionState("listening");
        try {
          await streamer.startRecording(
            (base64Pcm16k) => {
              if (liveClientRef.current) {
                liveClientRef.current.sendAudio(base64Pcm16k);
              }
            },
            (vol) => setInputVolume(vol)
          );
        } catch (err) {
          console.error("Failed to start audio recording:", err);
          setSessionState("disconnected");
        }
      },
      onAudioChunk: (base64Pcm24k) => {
        setSessionState("speaking");
        streamer.playAudioChunk(base64Pcm24k, (vol) => setOutputVolume(vol));
      },
      onInterrupted: () => {
        streamer.stopPlayback();
        setSessionState("listening");
      },
      onToolCall: (calls) => {
        handleToolCalls(calls);
      },
      onDisconnected: () => {
        streamer.cleanup();
        setSessionState("disconnected");
        setInputVolume(0);
        setOutputVolume(0);
      },
      onError: (err) => {
        console.error("Live session error:", err);
        streamer.cleanup();
        setSessionState("disconnected");
      },
    });

    liveClientRef.current = client;
    client.connect(selectedVoice, personaStyle);
  };

  // Interrupt Cutie's speech playback
  const handleInterrupt = () => {
    if (audioStreamerRef.current) {
      audioStreamerRef.current.stopPlayback();
    }
    setSessionState("listening");
  };

  // Send text prompt trigger over WebSocket & record in chat
  const handleSendPrompt = (promptText: string) => {
    // Add user message to chat history
    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      sender: "user",
      text: promptText,
      timestamp: new Date(),
    };
    setChatMessages((prev) => [...prev, userMsg]);

    if (liveClientRef.current && sessionState !== "disconnected") {
      liveClientRef.current.sendTextPrompt(promptText);
    } else {
      // Connect first, then send
      toggleSession().then(() => {
        setTimeout(() => {
          if (liveClientRef.current) {
            liveClientRef.current.sendTextPrompt(promptText);
          }
        }, 1200);
      });
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col justify-between overflow-hidden relative font-sans select-none antialiased">
      {/* Background Reactive Aura Canvas */}
      <AuraVisualizer
        auraColor={auraColor}
        sessionState={sessionState}
        inputVolume={inputVolume}
        outputVolume={outputVolume}
        getOutputFrequencyData={() =>
          audioStreamerRef.current
            ? audioStreamerRef.current.getOutputFrequencyData()
            : new Uint8Array(0)
        }
        getInputFrequencyData={() =>
          audioStreamerRef.current
            ? audioStreamerRef.current.getInputFrequencyData()
            : new Uint8Array(0)
        }
      />

      {/* Top Header Bar */}
      <ControlsHeader
        sessionState={sessionState}
        selectedVoice={selectedVoice}
        personaStyle={personaStyle}
        isMuted={isMuted}
        isChatOpen={isChatOpen}
        onVoiceChange={handleVoiceChange}
        onPersonaChange={handlePersonaChange}
        onToggleMute={() => setIsMuted(!isMuted)}
        onToggleChat={() => setIsChatOpen(!isChatOpen)}
        onOpenInfo={() => setIsInfoOpen(true)}
      />

      {/* Tool Execution Toast & Weather Widgets */}
      <ToolActionModal
        executions={toolExecutions}
        weatherData={weatherData}
        onClearExecutions={() => setToolExecutions([])}
        onDismissWeather={() => setWeatherData(null)}
      />

      {/* Central Interactive Voice Orb Button */}
      <CentralButton
        sessionState={sessionState}
        isMuted={isMuted}
        auraColor={auraColor}
        inputVolume={inputVolume}
        outputVolume={outputVolume}
        onToggleSession={toggleSession}
        onInterrupt={handleInterrupt}
      />

      {/* Side Text Chat Drawer */}
      <SideChatDrawer
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        messages={chatMessages}
        onSendMessage={handleSendPrompt}
        onClearChat={() => setChatMessages([])}
        sessionState={sessionState}
      />

      {/* Pop-up Interactive Card Overlay */}
      <InteractiveOverlay
        card={interactiveCard}
        onClose={() => setInteractiveCard(null)}
      />

      {/* Info & Persona Details Drawer */}
      <InfoModal isOpen={isInfoOpen} onClose={() => setIsInfoOpen(false)} />
    </div>
  );
}
