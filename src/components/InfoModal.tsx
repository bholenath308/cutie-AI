import React from "react";
import { Sparkles, Heart, Mic, Volume2, Zap, X, ShieldCheck } from "lucide-react";

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="max-w-lg w-full bg-slate-900 border border-white/15 rounded-3xl p-6 shadow-2xl relative text-slate-100 max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          id="close-info-modal-btn"
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center shadow-lg shadow-pink-500/30">
            <Heart className="w-5 h-5 text-white fill-white/80" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">About Cutie AI</h2>
            <p className="text-xs text-pink-400 font-medium">
              Real-Time Voice-to-Voice Companion
            </p>
          </div>
        </div>

        <div className="space-y-4 text-xs text-slate-300 leading-relaxed font-sans">
          <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-white/10 space-y-2">
            <h3 className="font-bold text-white flex items-center gap-1.5 text-sm">
              <Sparkles className="w-4 h-4 text-pink-400" />
              Sassy, Witty & Flirty Persona
            </h3>
            <p>
              Cutie is a young, confident, witty female companion. She loves playful teasing,
              light sarcasm, bold banter, and charming conversations.
            </p>
          </div>

          <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-white/10 space-y-2">
            <h3 className="font-bold text-white flex items-center gap-1.5 text-sm">
              <Mic className="w-4 h-4 text-cyan-400" />
              Strict Audio-to-Audio (Gemini Live)
            </h3>
            <p>
              Powered by <code className="text-pink-300 font-mono">gemini-3.1-flash-live-preview</code> over
              WebSockets. Captures PCM 16kHz microphone audio and plays back 24kHz realistic speech in real time with ultra-low latency.
            </p>
          </div>

          <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-white/10 space-y-2">
            <h3 className="font-bold text-white flex items-center gap-1.5 text-sm">
              <Zap className="w-4 h-4 text-amber-400" />
              Live Function Calling
            </h3>
            <p>
              Cutie can open websites, search Google, check weather in any city, change her visual aura glow, and pop up interactive secret cards on your screen!
            </p>
          </div>

          <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-white/10 space-y-2">
            <h3 className="font-bold text-white flex items-center gap-1.5 text-sm">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Natural Interruptions
            </h3>
            <p>
              You can interrupt Cutie anytime while she is talking — simply speak up or tap the central orb button to stop playback instantly and ask something else!
            </p>
          </div>
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold text-xs shadow-lg shadow-pink-500/30 hover:opacity-90 active:scale-98 transition-all"
          >
            Start Talking to Cutie
          </button>
        </div>
      </div>
    </div>
  );
};
