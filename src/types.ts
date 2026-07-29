export type SessionState =
  | "disconnected"
  | "connecting"
  | "listening"
  | "speaking"
  | "interrupted";

export type VoiceName = "Aoede" | "Kore" | "Zephyr" | "Puck" | "Charon";

export type PersonaStyle =
  | "Sassy & Flirty"
  | "Witty Girlfriend"
  | "Playful Tease"
  | "Sarcastic Queen";

export type AuraColor =
  | "pink"
  | "purple"
  | "cyan"
  | "rose"
  | "violet"
  | "emerald"
  | "amber"
  | "crimson";

export interface ToolCallFunction {
  id: string;
  name: string;
  args: Record<string, any>;
}

export interface ToolExecution {
  id: string;
  name: string;
  args: Record<string, any>;
  status: "executing" | "completed" | "failed";
  result?: any;
  timestamp: Date;
}

export interface InteractiveCardData {
  id: string;
  title: string;
  content: string;
  category?: string;
  timestamp: Date;
}

export interface WeatherData {
  location: string;
  temperature: string;
  condition: string;
  highLow: string;
  humidity: string;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "cutie" | "system";
  text: string;
  timestamp: Date;
}
