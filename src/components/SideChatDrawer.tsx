import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, X, Sparkles, Trash2, Bot, User } from "lucide-react";
import { ChatMessage, SessionState } from "../types";

interface SideChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  onClearChat: () => void;
  sessionState: SessionState;
}

export const SideChatDrawer: React.FC<SideChatDrawerProps> = ({
  isOpen,
  onClose,
  messages,
  onSendMessage,
  onClearChat,
  sessionState,
}) => {
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim());
    setInputText("");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-96 bg-slate-900/95 backdrop-blur-2xl border-l border-white/10 z-40 flex flex-col shadow-2xl transition-all duration-300 animate-in slide-in-from-right">
      {/* Drawer Header */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between bg-slate-950/60">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center text-white shadow-md shadow-pink-500/20">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white tracking-wide">
              Text Chat with Cutie
            </h2>
            <p className="text-[10px] text-pink-400 font-medium">
              Voice & Text Companion
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-1">
          {messages.length > 0 && (
            <button
              onClick={onClearChat}
              title="Clear Chat History"
              className="p-2 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-white/5 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 no-scrollbar">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400 space-y-3 my-auto">
            <div className="w-12 h-12 rounded-2xl bg-slate-800/80 border border-white/10 flex items-center justify-center text-pink-400">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-200">
                Type anything to Cutie!
              </h3>
              <p className="text-xs text-slate-400 mt-1 max-w-xs">
                Write a text message or request below. Cutie will respond with her realistic live voice and text!
              </p>
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${
                msg.sender === "user" ? "flex-row-reverse" : "flex-row"
              }`}
            >
              {/* Avatar Icon */}
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
                  msg.sender === "user"
                    ? "bg-purple-600 text-white"
                    : msg.sender === "cutie"
                    ? "bg-gradient-to-tr from-pink-500 to-rose-500 text-white shadow-sm shadow-pink-500/30"
                    : "bg-slate-800 text-slate-400"
                }`}
              >
                {msg.sender === "user" ? (
                  <User className="w-3.5 h-3.5" />
                ) : msg.sender === "cutie" ? (
                  <Sparkles className="w-3.5 h-3.5" />
                ) : (
                  <Bot className="w-3.5 h-3.5" />
                )}
              </div>

              {/* Message Bubble */}
              <div
                className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                  msg.sender === "user"
                    ? "bg-purple-600/90 text-white rounded-tr-none shadow-md"
                    : msg.sender === "cutie"
                    ? "bg-slate-800/90 border border-pink-500/20 text-slate-100 rounded-tl-none shadow-md"
                    : "bg-slate-950/60 border border-white/10 text-slate-400 italic text-[11px]"
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.text}</p>
                <span className="text-[9px] opacity-50 block mt-1 text-right">
                  {new Date(msg.timestamp).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form at Bottom of Side Drawer */}
      <form
        onSubmit={handleSubmit}
        className="p-3 border-t border-white/10 bg-slate-950/80 flex items-center space-x-2"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Type message to Cutie..."
          className="flex-1 bg-slate-900 border border-white/15 focus:border-pink-500 focus:outline-none rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 transition-colors"
        />
        <button
          type="submit"
          disabled={!inputText.trim()}
          className="p-2.5 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-xl hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95 shadow-md shadow-pink-500/20"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
