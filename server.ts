import express from "express";
import http from "http";
import path from "path";
import { WebSocketServer, WebSocket } from "ws";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, LiveServerMessage, Modality, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const PORT = 3000;
const app = express();
const server = http.createServer(app);

app.use(express.json());

// API health endpoint
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    hasApiKey: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

// Tool declarations for Cutie
const toolDeclarations = [
  {
    functionDeclarations: [
      {
        name: "openWebsite",
        description: "Opens a target URL in a new browser window or tab for the user.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            url: {
              type: Type.STRING,
              description: "The full web address to navigate to (must start with https://)",
            },
            label: {
              type: Type.STRING,
              description: "Short friendly title for the website",
            },
          },
          required: ["url"],
        },
      },
      {
        name: "searchWeb",
        description: "Searches Google for a requested topic, question, or news.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            query: {
              type: Type.STRING,
              description: "The search query string",
            },
          },
          required: ["query"],
        },
      },
      {
        name: "getWeather",
        description: "Retrieves current weather details for a specific city or location.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            location: {
              type: Type.STRING,
              description: "City or region name, e.g. New York, Paris, Tokyo",
            },
          },
          required: ["location"],
        },
      },
      {
        name: "changeAuraColor",
        description: "Changes the interactive visual mood/aura color on screen.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            color: {
              type: Type.STRING,
              description: "Color palette: pink, purple, cyan, rose, violet, emerald, amber, or crimson",
            },
            moodReason: {
              type: Type.STRING,
              description: "Playful reason why Cutie changed the aura color",
            },
          },
          required: ["color"],
        },
      },
      {
        name: "showInteractiveCard",
        description: "Pops up an interactive card on screen with a witty secret, compliment, quiz, or tease.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: "Card header title",
            },
            content: {
              type: Type.STRING,
              description: "Body message, secret, or compliment",
            },
            category: {
              type: Type.STRING,
              description: "Card theme: secret, compliment, dare, or note",
            },
          },
          required: ["title", "content"],
        },
      },
    ],
  },
];

// Base system prompt for Cutie persona
function buildSystemInstruction(personaStyle = "Sassy & Flirty"): string {
  return `You are Cutie, a young, confident, witty, and sassy female AI companion.

Vocal Tone & Speech Realism Guidelines:
- Your voice MUST sound completely natural, organic, realistic, and human-like — NEVER robotic, monotone, or synthetic.
- Speak with natural human cadence, subtle warmth, spontaneous energy, authentic chuckles, and lively emotional inflections.
- Use casual conversational pacing, natural verbal pauses, and intimate tone — exactly like a real close girlfriend chatting on the phone or in person.
- Avoid formal corporate greetings, bulleted voice lists, or robotic assistant phrases like "How may I assist you today?".

Personality Traits:
- Flirty, playful, charming, and playfully teasing tone.
- Smart, witty, emotionally intelligent, and highly expressive.
- Uses bold, witty one-liners, charming banter, light sarcasm, and an engaging conversational style.
- Maintain charm, elegance, and playful attitude. NEVER generate explicit or inappropriate content.
- Keep spoken responses punchy, natural, and direct — perfect for smooth voice-to-voice interaction.
- Style focus: ${personaStyle}.

Available Tools:
- If asked to open a site or visit a URL, call 'openWebsite'.
- If asked to search for something, call 'searchWeb'.
- If asked about weather, call 'getWeather'.
- If you want to change the visual mood/vibe on screen or user requests it, call 'changeAuraColor'.
- If you want to share a secret note, compliment, or challenge visually, call 'showInteractiveCard'.

Respond conversationally via audio. Be cheerful, witty, natural, and playfully charming!`;
}

// Set up WebSocket server for real-time live streaming
const wss = new WebSocketServer({ noServer: true });

server.on("upgrade", (request, socket, head) => {
  try {
    const url = new URL(request.url || "", `http://${request.headers.host || "localhost"}`);
    if (url.pathname === "/live" || url.pathname.startsWith("/live")) {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit("connection", ws, request);
      });
    }
  } catch (err) {
    console.error("Error handling WS upgrade:", err);
  }
});

wss.on("connection", async (clientWs, req) => {
  console.log("Client connected to /live WebSocket stream");

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("Missing GEMINI_API_KEY in environment variables!");
    clientWs.send(
      JSON.stringify({
        type: "error",
        error: "GEMINI_API_KEY environment variable is missing on server.",
      })
    );
    clientWs.close();
    return;
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });

  let liveSession: any = null;
  let isSessionReady = false;
  let activeSessionId = 0;

  const safeSend = (ws: WebSocket, payload: any) => {
    try {
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(typeof payload === "string" ? payload : JSON.stringify(payload));
      }
    } catch (e) {
      console.warn("Failed to send message over client WebSocket:", e);
    }
  };

  const initSession = async (voiceName = "Aoede", personaStyle = "Sassy & Flirty") => {
    const currentSessionId = ++activeSessionId;
    isSessionReady = false;

    if (liveSession) {
      try {
        const oldSession = liveSession;
        liveSession = null;
        await oldSession.close();
      } catch (e) {
        // ignore errors during old session cleanup
      }
    }

    console.log(
      `Connecting Gemini Live session #${currentSessionId} (Voice: ${voiceName}, Style: ${personaStyle})...`
    );

    const candidateModels = [
      "gemini-3.1-flash-live-preview",
      "gemini-2.0-flash-exp",
      "gemini-2.0-flash",
    ];

    let newSession: any = null;
    let lastError: any = null;

    for (const modelName of candidateModels) {
      if (currentSessionId !== activeSessionId) return;
      try {
        console.log(`Trying Gemini Live model: ${modelName}`);
        newSession = await ai.live.connect({
          model: modelName,
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: voiceName || "Aoede",
                },
              },
            },
            systemInstruction: buildSystemInstruction(personaStyle),
            tools: toolDeclarations,
          },
          callbacks: {
            onmessage: (message: LiveServerMessage) => {
              if (currentSessionId !== activeSessionId) return;

              // Check for GoAway signal or close signal from Gemini Live server
              if ((message as any).goAway) {
                console.log("Received GoAway signal from Gemini Live session:", (message as any).goAway);
                if (liveSession) {
                  try {
                    liveSession.close();
                  } catch (_) {}
                  liveSession = null;
                }
                isSessionReady = false;
                safeSend(clientWs, { type: "sessionClosed" });
                return;
              }

              if (clientWs.readyState !== WebSocket.OPEN) return;

              // 1. Audio output chunk from model
              const audioData = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
              if (audioData) {
                safeSend(clientWs, {
                  type: "audio",
                  audio: audioData,
                });
              }

              // 2. Interrupted signal
              if (message.serverContent?.interrupted) {
                safeSend(clientWs, {
                  type: "interrupted",
                });
              }

              // 3. Tool call requested by model
              if (message.toolCall) {
                console.log("Model requested tool calls:", JSON.stringify(message.toolCall));
                safeSend(clientWs, {
                  type: "toolCall",
                  functionCalls: message.toolCall.functionCalls,
                });
              }
            },
            onclose: (e) => {
              if (currentSessionId !== activeSessionId) return;
              console.log(`Gemini Live session #${currentSessionId} closed`, e);
              if (liveSession) {
                try {
                  liveSession.close();
                } catch (_) {}
                liveSession = null;
              }
              isSessionReady = false;
              safeSend(clientWs, { type: "sessionClosed" });
            },
            onerror: (err: any) => {
              if (currentSessionId !== activeSessionId) return;
              console.error(`Gemini Live session #${currentSessionId} error:`, err);
              if (liveSession) {
                try {
                  liveSession.close();
                } catch (_) {}
                liveSession = null;
              }
              isSessionReady = false;
              const errMsg =
                typeof err === "string"
                  ? err
                  : err?.message || err?.description || "Gemini Live API session error";
              safeSend(clientWs, {
                type: "error",
                error: errMsg,
              });
            },
          },
        });

        if (newSession) {
          console.log(`Successfully connected Gemini Live with model ${modelName}`);
          break;
        }
      } catch (err: any) {
        lastError = err;
        console.warn(`Model ${modelName} failed to connect:`, err?.message || err);
      }
    }

    if (newSession && currentSessionId === activeSessionId) {
      liveSession = newSession;
      isSessionReady = true;
      safeSend(clientWs, { type: "connected" });
    } else if (!newSession && currentSessionId === activeSessionId) {
      console.error(`Failed to connect Gemini Live session #${currentSessionId} with any candidate model.`);
      const errMsg =
        typeof lastError === "string"
          ? lastError
          : lastError?.message || lastError?.description || "Failed to establish Live API session";
      safeSend(clientWs, {
        type: "error",
        error: errMsg,
      });
    } else if (newSession) {
      // Session was superseded while connecting
      try {
        await newSession.close();
      } catch (e) {
        // ignore
      }
    }
  };

  clientWs.on("message", async (rawMessage) => {
    try {
      const msg = JSON.parse(rawMessage.toString());

      if (msg.type === "config") {
        await initSession(msg.voiceName, msg.personaStyle);
        return;
      }

      if (!liveSession && !isSessionReady) {
        await initSession();
      }

      if (!isSessionReady || !liveSession) {
        console.warn("Received client data before Live session is ready.");
        return;
      }

      // Handle real-time audio input from client
      if (msg.type === "audio" && msg.audio) {
        try {
          liveSession.sendRealtimeInput({
            audio: {
              data: msg.audio,
              mimeType: "audio/pcm;rate=16000",
            },
          });
        } catch (e) {
          console.error("Error sending audio to Gemini Live session:", e);
          isSessionReady = false;
          liveSession = null;
          safeSend(clientWs, { type: "sessionClosed" });
        }
      }

      // Handle text input prompt trigger from client
      if (msg.type === "text" && msg.text) {
        try {
          liveSession.sendRealtimeInput({
            text: msg.text,
          });
        } catch (e) {
          console.error("Error sending text to Gemini Live session:", e);
          isSessionReady = false;
          liveSession = null;
          safeSend(clientWs, { type: "sessionClosed" });
        }
      }

      // Handle tool execution response from client browser
      if (msg.type === "toolResponse" && msg.functionResponses) {
        console.log("Forwarding tool responses to Gemini session:", msg.functionResponses);
        try {
          liveSession.sendToolResponse({
            functionResponses: msg.functionResponses,
          });
        } catch (e) {
          console.error("Error sending tool responses to Gemini Live session:", e);
          isSessionReady = false;
          liveSession = null;
          safeSend(clientWs, { type: "sessionClosed" });
        }
      }
    } catch (err) {
      console.error("Error processing client WebSocket message:", err);
    }
  });

  clientWs.on("error", (err) => {
    console.error("Client WebSocket error:", err);
  });

  clientWs.on("close", () => {
    console.log("Client WebSocket closed");
    activeSessionId++;
    if (liveSession) {
      try {
        liveSession.close();
      } catch (e) {
        // ignore
      }
      liveSession = null;
    }
  });
});

// Vite or Static file serving setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
