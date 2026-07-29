import React from "react";
import { Mic, MicOff, Power, Volume2, Sparkles, AlertCircle } from "lucide-react";
import { AuraColor, SessionState } from "../types";
import animeAvatarImg from "../assets/images/anime_3d_cutie_1785339684103.jpg";

interface CentralButtonProps {
  sessionState: SessionState;
  isMuted: boolean;
  auraColor: AuraColor;
  inputVolume: number;
  outputVolume: number;
  onToggleSession: () => void;
  onInterrupt: () => void;
}

const RING_COLORS: Record<AuraColor, string> = {
  pink: "from-pink-500 via-rose-500 to-purple-600 shadow-pink-500/60",
  purple: "from-purple-500 via-indigo-500 to-pink-600 shadow-purple-500/60",
  cyan: "from-cyan-400 via-blue-500 to-teal-400 shadow-cyan-500/60",
  rose: "from-rose-500 via-pink-600 to-red-500 shadow-rose-500/60",
  violet: "from-violet-500 via-purple-600 to-fuchsia-500 shadow-violet-500/60",
  emerald: "from-emerald-400 via-teal-500 to-cyan-500 shadow-emerald-500/60",
  amber: "from-amber-400 via-orange-500 to-rose-500 shadow-amber-500/60",
  crimson: "from-crimson-600 via-rose-600 to-purple-700 shadow-rose-600/60",
};

export const CentralButton: React.FC<CentralButtonProps> = ({
  sessionState,
  isMuted,
  auraColor,
  inputVolume,
  outputVolume,
  onToggleSession,
  onInterrupt,
}) => {
  const ringGradient = RING_COLORS[auraColor] || RING_COLORS.pink;

  const handleClick = () => {
    if (sessionState === "speaking") {
      onInterrupt();
    } else {
      onToggleSession();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center relative z-10 my-auto select-none">
      {/* Outer Ambient Reactive Aura Pulse */}
      <div
        className={`absolute rounded-full transition-all duration-300 pointer-events-none ${
          sessionState === "listening"
            ? "w-[22rem] h-[22rem] sm:w-[26rem] sm:h-[26rem] md:w-[32rem] md:h-[32rem] bg-pink-500/25 blur-2xl animate-pulse"
            : sessionState === "speaking"
            ? "w-[26rem] h-[26rem] sm:w-[30rem] sm:h-[30rem] md:w-[36rem] md:h-[36rem] bg-purple-500/35 blur-3xl animate-pulse"
            : "w-80 h-80 sm:w-96 sm:h-96 bg-pink-500/10 blur-xl"
        }`}
        style={{
          transform: `scale(${
            1 + (sessionState === "speaking" ? outputVolume * 0.6 : inputVolume * 0.4)
          })`,
        }}
      />

      {/* 3D Realistic Anime Avatar Container */}
      <div className="relative group">
        {/* Rotating Multi-color Gradient Halo */}
        <div
          className={`absolute -inset-1.5 rounded-full bg-gradient-to-r ${ringGradient} opacity-75 blur-md transition-all duration-500 ${
            sessionState === "connecting"
              ? "animate-spin opacity-100"
              : sessionState === "speaking"
              ? "opacity-100 scale-105"
              : "group-hover:opacity-100"
          }`}
        />

        {/* Outer Ring Wrapper */}
        <div
          className={`relative p-1.5 rounded-full bg-gradient-to-b ${ringGradient} shadow-2xl transition-transform duration-300 ${
            sessionState === "speaking"
              ? "scale-105"
              : "scale-100 hover:scale-102"
          }`}
        >
          {/* Main 3D Anime Avatar Button */}
          <button
            onClick={handleClick}
            id="central-avatar-btn"
            className="w-72 h-72 sm:w-80 sm:h-80 md:w-96 md:h-96 rounded-full relative overflow-hidden flex flex-col items-center justify-center border-2 border-white/40 bg-slate-950 shadow-2xl transition-all duration-300 active:scale-95 group focus:outline-none"
          >
            {/* 3D Realistic Anime Avatar Character Image with Dynamic Talking Scale & Shift */}
            <img
              src={animeAvatarImg}
              alt="Cutie AI 3D Anime Companion"
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover rounded-full transition-all duration-100 ${
                sessionState === "speaking"
                  ? "animate-cutie-talk brightness-110"
                  : sessionState === "listening"
                  ? "scale-105"
                  : "scale-100 group-hover:scale-105"
              }`}
              style={{
                transform:
                  sessionState === "speaking"
                    ? `scale(${1.06 + Math.min(outputVolume * 0.22, 0.28)}) translateY(${-Math.sin(outputVolume * Math.PI) * 5}px)`
                    : undefined,
              }}
            />

            {/* Realistic Dynamic Lip-Sync Mouth Glow Overlay */}
            {sessionState === "speaking" && (
              <div
                className="absolute bottom-20 sm:bottom-24 md:bottom-28 w-12 sm:w-16 h-5 rounded-full bg-pink-400/60 blur-md pointer-events-none transition-all duration-75 animate-lip-glow"
                style={{
                  transform: `scale(${0.8 + outputVolume * 1.6})`,
                  opacity: 0.35 + outputVolume * 0.65,
                  boxShadow: `0 0 ${12 + outputVolume * 30}px rgba(244, 114, 182, 0.85)`,
                }}
              />
            )}

            {/* Glowing Speaking Audio Pulse Overlay on Image */}
            {sessionState === "speaking" && (
              <div
                className="absolute inset-0 rounded-full border-4 border-pink-400/80 animate-ping pointer-events-none"
                style={{
                  animationDuration: `${Math.max(0.3, 1.0 - outputVolume * 0.7)}s`,
                }}
              />
            )}

            {/* Dark Glass Overlay for Contrast & Status Badges */}
            <div
              className={`absolute inset-0 rounded-full transition-all duration-300 flex flex-col items-center justify-between p-4 ${
                sessionState === "disconnected"
                  ? "bg-slate-950/40 group-hover:bg-slate-950/20"
                  : sessionState === "listening"
                  ? "bg-slate-950/30"
                  : sessionState === "speaking"
                  ? "bg-gradient-to-t from-slate-950/80 via-transparent to-pink-950/20"
                  : "bg-slate-950/50"
              }`}
            >
              {/* Top Status Icon Pill */}
              <div className="mt-1 flex items-center space-x-1.5 px-3 py-1 rounded-full bg-slate-950/70 border border-white/20 backdrop-blur-md shadow-md">
                {sessionState === "disconnected" && (
                  <>
                    <Power className="w-3.5 h-3.5 text-pink-400" />
                    <span className="text-[10px] font-bold tracking-wider uppercase text-slate-200">
                      Offline
                    </span>
                  </>
                )}
                {sessionState === "connecting" && (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-pink-400 animate-spin" />
                    <span className="text-[10px] font-bold tracking-wider uppercase text-pink-300">
                      Connecting
                    </span>
                  </>
                )}
                {sessionState === "listening" && (
                  <>
                    {isMuted ? (
                      <MicOff className="w-3.5 h-3.5 text-rose-400" />
                    ) : (
                      <Mic className="w-3.5 h-3.5 text-cyan-300 animate-pulse" />
                    )}
                    <span className="text-[10px] font-bold tracking-wider uppercase text-cyan-200">
                      {isMuted ? "Muted" : "Listening"}
                    </span>
                  </>
                )}
                {sessionState === "speaking" && (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-pink-400 animate-bounce" />
                    <span className="text-[10px] font-bold tracking-wider uppercase text-pink-200">
                      Speaking
                    </span>
                  </>
                )}
                {sessionState === "interrupted" && (
                  <>
                    <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                    <span className="text-[10px] font-bold tracking-wider uppercase text-rose-300">
                      Interrupted
                    </span>
                  </>
                )}
              </div>

              {/* Center Audio Waveform Visualizer when Speaking */}
              {sessionState === "speaking" && (
                <div className="flex items-center space-x-1 my-auto bg-slate-950/80 px-3 py-1.5 rounded-full border border-pink-500/40 backdrop-blur-md shadow-lg">
                  <span className="w-1.5 h-4 bg-pink-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-1.5 h-7 bg-purple-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1.5 h-10 bg-cyan-300 rounded-full animate-bounce" />
                  <span className="w-1.5 h-7 bg-purple-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1.5 h-4 bg-pink-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                </div>
              )}

            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

