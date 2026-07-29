import React from "react";
import {
  ExternalLink,
  Search,
  CloudSun,
  Palette,
  Sparkles,
  X,
  Compass,
} from "lucide-react";
import { ToolExecution, WeatherData } from "../types";

interface ToolActionModalProps {
  executions: ToolExecution[];
  weatherData: WeatherData | null;
  onClearExecutions: () => void;
  onDismissWeather: () => void;
}

export const ToolActionModal: React.FC<ToolActionModalProps> = ({
  executions,
  weatherData,
  onClearExecutions,
  onDismissWeather,
}) => {
  if (executions.length === 0 && !weatherData) return null;

  return (
    <div className="fixed top-16 right-4 max-w-sm w-full z-30 space-y-3 pointer-events-auto">
      {/* Weather Card Widget */}
      {weatherData && (
        <div className="bg-slate-900/90 backdrop-blur-2xl border border-cyan-500/30 rounded-2xl p-4 shadow-2xl text-slate-100 animate-in slide-in-from-top-4 duration-300">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2 text-cyan-400 font-semibold text-xs tracking-wider uppercase">
              <CloudSun className="w-4 h-4" />
              <span>Cutie Weather Check</span>
            </div>
            <button
              onClick={onDismissWeather}
              className="text-slate-400 hover:text-white p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-white">
                {weatherData.location}
              </h3>
              <p className="text-xs text-slate-300 font-medium">
                {weatherData.condition}
              </p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-extrabold text-cyan-300">
                {weatherData.temperature}
              </span>
              <p className="text-[10px] text-slate-400">
                H/L: {weatherData.highLow}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tool Executions Feed Header & Cards */}
      {executions.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Tool Activity ({executions.length})
            </span>
            <button
              onClick={onClearExecutions}
              className="text-[10px] text-pink-400 hover:text-pink-300 font-semibold underline flex items-center gap-1"
            >
              <span>Clear All</span>
              <X className="w-3 h-3" />
            </button>
          </div>

          {executions.slice(0, 2).map((exec) => (
            <div
              key={exec.id}
              className="bg-slate-900/90 backdrop-blur-2xl border border-pink-500/30 rounded-2xl p-3 shadow-2xl text-slate-100 flex items-start justify-between animate-in slide-in-from-right-4 duration-300"
            >
              <div className="flex items-start space-x-3">
                <div className="p-2 rounded-xl bg-pink-500/20 text-pink-400 mt-0.5 border border-pink-500/30">
                  {exec.name === "openWebsite" && <Compass className="w-4 h-4" />}
                  {exec.name === "searchWeb" && <Search className="w-4 h-4" />}
                  {exec.name === "getWeather" && <CloudSun className="w-4 h-4" />}
                  {exec.name === "changeAuraColor" && <Palette className="w-4 h-4" />}
                  {exec.name === "showInteractiveCard" && (
                    <Sparkles className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-pink-300 uppercase tracking-wide">
                      {exec.name === "openWebsite"
                        ? "Opened Website"
                        : exec.name === "searchWeb"
                        ? "Google Search"
                        : exec.name === "changeAuraColor"
                        ? "Aura Changed"
                        : exec.name}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {new Date(exec.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>

                  {exec.name === "openWebsite" && (
                    <p className="text-xs text-slate-300 font-medium mt-0.5">
                      {exec.args.label || exec.args.url}
                    </p>
                  )}

                  {exec.name === "searchWeb" && (
                    <p className="text-xs text-slate-300 font-medium mt-0.5">
                      "{exec.args.query}"
                    </p>
                  )}

                  {exec.name === "changeAuraColor" && (
                    <p className="text-xs text-slate-300 font-medium mt-0.5 capitalize">
                      Aura set to {exec.args.color} ({exec.args.moodReason || "Matching vibe"})
                    </p>
                  )}

                  {exec.args.url && (
                    <a
                      href={exec.args.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1 text-[11px] font-semibold text-pink-400 hover:text-pink-300 mt-1.5 underline underline-offset-2"
                    >
                      <span>Visit Link</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
