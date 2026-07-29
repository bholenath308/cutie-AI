import React from "react";
import { Sparkles, Heart, Flame, ShieldAlert, X } from "lucide-react";
import { InteractiveCardData } from "../types";

interface InteractiveOverlayProps {
  card: InteractiveCardData | null;
  onClose: () => void;
}

export const InteractiveOverlay: React.FC<InteractiveOverlayProps> = ({
  card,
  onClose,
}) => {
  if (!card) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="max-w-md w-full bg-slate-900 border border-pink-500/40 rounded-3xl p-6 shadow-2xl relative overflow-hidden text-slate-100 animate-in zoom-in-95 duration-300">
        {/* Glow backdrop accent */}
        <div className="absolute -top-12 -right-12 w-36 h-36 bg-pink-500/30 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-36 h-36 bg-purple-500/30 rounded-full blur-2xl pointer-events-none" />

        <button
          onClick={onClose}
          id="close-overlay-btn"
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center shadow-lg shadow-pink-500/30">
            {card.category === "secret" ? (
              <Flame className="w-5 h-5 text-white" />
            ) : card.category === "compliment" ? (
              <Heart className="w-5 h-5 text-white" />
            ) : (
              <Sparkles className="w-5 h-5 text-white" />
            )}
          </div>
          <div>
            <span className="text-[10px] font-extrabold tracking-widest text-pink-400 uppercase">
              Cutie Card • {card.category || "Interactive Note"}
            </span>
            <h2 className="text-lg font-bold text-white">{card.title}</h2>
          </div>
        </div>

        <div className="bg-slate-950/60 border border-white/10 rounded-2xl p-4 my-2 text-sm text-slate-200 leading-relaxed font-sans">
          {card.content}
        </div>

        <div className="mt-5 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white font-semibold text-xs hover:opacity-90 shadow-lg shadow-pink-500/25 active:scale-95 transition-all"
          >
            Love it, Cutie! 💕
          </button>
        </div>
      </div>
    </div>
  );
};
