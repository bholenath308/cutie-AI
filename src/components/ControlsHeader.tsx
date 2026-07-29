import React, { useState } from "react";
import {
  Mic,
  MicOff,
  Settings,
  Info,
  Sparkles,
  Volume2,
  Heart,
  ChevronDown,
  MessageSquare,
} from "lucide-react";
import { VoiceName, PersonaStyle, SessionState } from "../types";

interface ControlsHeaderProps {
  sessionState: SessionState;
  selectedVoice: VoiceName;
  personaStyle: PersonaStyle;
  isMuted: boolean;
  isChatOpen: boolean;
  onVoiceChange: (voice: VoiceName) => void;
  onPersonaChange: (persona: PersonaStyle) => void;
  onToggleMute: () => void;
  onToggleChat: () => void;
  onOpenInfo: () => void;
}

const VOICES: { name: VoiceName; label: string; desc: string }[] = [
  { name: "Aoede", label: "Aoede (Warm & Vibrant)", desc: "Confident, engaging female voice" },
  { name: "Kore", label: "Kore (Soft & Playful)", desc: "Flirty, energetic female voice" },
  { name: "Zephyr", label: "Zephyr (Smooth & Cool)", desc: "Sassy, expressive tone" },
  { name: "Puck", label: "Puck (Upbeat & Cheerful)", desc: "Playful, witty male/neutral tone" },
  { name: "Charon", label: "Charon (Deep & Calm)", desc: "Smooth, low-pitch tone" },
];

const PERSONAS: PersonaStyle[] = [
  "Sassy & Flirty",
  "Witty Girlfriend",
  "Playful Tease",
  "Sarcastic Queen",
];

export const ControlsHeader: React.FC<ControlsHeaderProps> = ({
  sessionState,
  selectedVoice,
  personaStyle,
  isMuted,
  isChatOpen,
  onVoiceChange,
  onPersonaChange,
  onToggleMute,
  onToggleChat,
  onOpenInfo,
}) => {
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);

  const isConnected =
    sessionState !== "disconnected" && sessionState !== "connecting";

  return (
    <header className="w-full px-4 py-3 flex items-center justify-between z-20 relative bg-slate-950/40 backdrop-blur-xl border-b border-white/10">
      {/* Brand Title & Left Settings */}
      <div className="flex items-center space-x-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center shadow-lg shadow-pink-500/30 border border-white/20">
          <Heart className="w-5 h-5 text-white fill-white/80" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-base font-bold text-white tracking-wide font-sans">
              CUTIE <span className="text-pink-400 font-extrabold">AI</span>
            </h1>
            <span
              className={`px-2 py-0.5 text-[10px] font-extrabold uppercase rounded-full border ${
                isConnected
                  ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
                  : sessionState === "connecting"
                  ? "bg-amber-500/20 text-amber-400 border-amber-500/40 animate-pulse"
                  : "bg-slate-800/60 text-slate-400 border-slate-700"
              }`}
            >
              {sessionState === "disconnected"
                ? "Offline"
                : sessionState === "connecting"
                ? "Connecting"
                : "Live Audio"}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 font-medium">
            Voice Companion • Gemini Live
          </p>
        </div>

        {/* Settings & Voice Drawer Toggle - Left Side */}
        <div className="relative ml-2">
          <button
            onClick={() => setShowSettingsMenu(!showSettingsMenu)}
            id="settings-dropdown-btn"
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-white/10 text-xs font-medium text-slate-200 transition-all"
          >
            <Settings className="w-4 h-4 text-pink-400" />
            <span className="hidden sm:inline">{selectedVoice}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {/* Dropdown Menu - Left Aligned */}
          {showSettingsMenu && (
            <div className="absolute left-0 mt-2 w-72 bg-slate-900/95 backdrop-blur-2xl border border-white/15 rounded-2xl shadow-2xl p-3 z-50 animate-in fade-in slide-in-from-top-2">
              <div className="mb-3 pb-2 border-b border-white/10">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5 flex items-center gap-1">
                  <Volume2 className="w-3.5 h-3.5 text-pink-400" />
                  Voice Tone
                </label>
                <div className="space-y-1">
                  {VOICES.map((v) => (
                    <button
                      key={v.name}
                      onClick={() => {
                        onVoiceChange(v.name);
                        setShowSettingsMenu(false);
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors flex items-center justify-between ${
                        selectedVoice === v.name
                          ? "bg-pink-500/20 text-pink-300 font-semibold border border-pink-500/30"
                          : "text-slate-300 hover:bg-slate-800/80"
                      }`}
                    >
                      <span>{v.label}</span>
                      {selectedVoice === v.name && (
                        <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5 flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5 text-purple-400" />
                  Personality Vibe
                </label>
                <div className="grid grid-cols-2 gap-1">
                  {PERSONAS.map((p) => (
                    <button
                      key={p}
                      onClick={() => {
                        onPersonaChange(p);
                        setShowSettingsMenu(false);
                      }}
                      className={`px-2 py-1.5 rounded-lg text-[11px] font-medium transition-colors text-center ${
                        personaStyle === p
                          ? "bg-purple-500/30 text-purple-200 border border-purple-500/40"
                          : "bg-slate-800/40 text-slate-400 hover:bg-slate-800/80 hover:text-slate-200"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Action Controls - Right Side */}
      <div className="flex items-center space-x-2">
        {/* Side Text Chat Drawer Toggle */}
        <button
          onClick={onToggleChat}
          title={isChatOpen ? "Close Text Chat" : "Open Text Chat with Cutie"}
          id="toggle-chat-btn"
          className={`px-3 py-2 rounded-xl border flex items-center space-x-1.5 transition-all duration-200 text-xs font-semibold ${
            isChatOpen
              ? "bg-pink-500/20 border-pink-500/50 text-pink-300 shadow-lg shadow-pink-500/20"
              : "bg-slate-800/60 hover:bg-slate-800 border-white/10 text-slate-200"
          }`}
        >
          <MessageSquare className="w-4 h-4 text-pink-400" />
          <span className="hidden sm:inline">Text Chat</span>
        </button>

        {/* Mute Toggle */}
        <button
          onClick={onToggleMute}
          title={isMuted ? "Unmute Microphone" : "Mute Microphone"}
          id="toggle-mute-btn"
          className={`p-2.5 rounded-xl border transition-all duration-200 ${
            isMuted
              ? "bg-rose-500/20 border-rose-500/40 text-rose-400"
              : "bg-slate-800/60 hover:bg-slate-800 border-white/10 text-slate-200"
          }`}
        >
          {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>

        {/* Info Modal Button */}
        <button
          onClick={onOpenInfo}
          id="info-modal-btn"
          className="p-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-white/10 text-slate-300 transition-all"
          title="About Cutie"
        >
          <Info className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
