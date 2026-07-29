import React from "react";
import { Sparkles, Heart, Compass, Flame, CloudSun } from "lucide-react";

interface QuickPromptsProps {
  onSendPrompt: (prompt: string) => void;
  disabled: boolean;
}

const SAMPLE_PROMPTS = [
  { label: "Flirt with me 😉", prompt: "Hey Cutie, say something flirty and cheeky to me!", icon: Heart },
  { label: "Spicy secret 🤫", prompt: "Cutie, tell me a witty spicy secret or a cheeky truth!", icon: Flame },
  { label: "Check Tokyo weather 🌧️", prompt: "What's the weather like in Tokyo right now?", icon: CloudSun },
  { label: "Open YouTube 🎵", prompt: "Cutie, please open YouTube for me in a new tab!", icon: Compass },
  { label: "Aura to Violet 💜", prompt: "Cutie, change your aura glow color to violet!", icon: Sparkles },
];

export const QuickPrompts: React.FC<QuickPromptsProps> = ({
  onSendPrompt,
  disabled,
}) => {
  return (
    <div className="w-full px-4 pb-6 pt-2 z-20 relative max-w-2xl mx-auto">
      <div className="flex items-center justify-center space-x-1.5 overflow-x-auto pb-1 no-scrollbar scroll-smooth">
        {SAMPLE_PROMPTS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <button
              key={idx}
              onClick={() => onSendPrompt(item.prompt)}
              disabled={disabled}
              id={`quick-prompt-${idx}`}
              className="px-3.5 py-2 rounded-full bg-slate-900/80 hover:bg-slate-800 backdrop-blur-md border border-white/10 hover:border-pink-500/40 text-xs font-semibold text-slate-200 hover:text-pink-300 transition-all duration-200 shrink-0 flex items-center space-x-1.5 disabled:opacity-40 disabled:cursor-not-allowed shadow-lg active:scale-95"
            >
              <Icon className="w-3.5 h-3.5 text-pink-400" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
