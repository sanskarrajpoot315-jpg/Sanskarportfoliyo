import "dotenv/config";
import http from "http";
import path from "path";
import fs from "fs";
import express from "express";
import { WebSocketServer, type WebSocket } from "ws";
import {
  GoogleGenAI,
  Modality,
  Type,
  type FunctionDeclaration,
  type LiveServerMessage,
} from "@google/genai";

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

// Shared Gemini client for Interactions API (gemini-helium)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: { "User-Agent": "aistudio-build" },
  },
});

// Dedicated v1beta client for Live API (gemini-4-live)
const liveAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
  httpOptions: {
    headers: { "User-Agent": "aistudio-build" },
  },
});

const editPlanJsonSchema = {
  type: "object",
  properties: {
    summary: {
      type: "string",
      description: "Concise 1-sentence plain-English description of the visual edit applied.",
    },
    scope: {
      type: "string",
      enum: ["region", "inverse_region", "full_image"],
      description:
        "Use 'region' to edit near the pointed spot, 'inverse_region' to edit the background outside the pointed subject, or 'full_image' for global color grading.",
    },
    brightness: {
      type: "number",
      description: "Relative exposure adjustment from -0.6 (darker) to 0.8 (brighter).",
    },
    contrast: {
      type: "number",
      description: "Contrast adjustment from -0.5 to 0.9.",
    },
    saturation: {
      type: "number",
      description: "Color saturation boost/cut from -1.0 to 1.0.",
    },
    warmth: {
      type: "number",
      description: "Color temperature shift from -1.0 (cool blue/teal) to 1.0 (warm golden/orange).",
    },
    hueRotate: {
      type: "number",
      description: "Hue rotation in degrees from -180 to 180 (0 for none).",
    },
    blur: {
      type: "number",
      description: "Gaussian blur radius in pixels from 0 to 24.",
    },
    vignette: {
      type: "number",
      description: "Edge darkening vignette strength from 0 to 0.85.",
    },
    glowColor: {
      type: "string",
      description: "Hex color for localized rim/bloom glow (e.g., #E6FF00, #00E5FF, #FF4D00), or empty string if no glow.",
    },
    glowIntensity: {
      type: "number",
      description: "Glow intensity from 0 to 1.0.",
    },
    tintColor: {
      type: "string",
      description: "Hex color for subtle color wash/tint, or empty string for none.",
    },
    tintOpacity: {
      type: "number",
      description: "Tint opacity from 0 to 0.65.",
    },
    spotlight: {
      type: "number",
      description: "Dramatic studio spotlight boost centered on the pointed spot (0 to 1.0).",
    },
    grayscale: {
      type: "number",
      description: "Desaturation toward black and white from 0 to 1.0.",
    },
    textOverlay: {
      type: "string",
      description: "Short bold text sticker (1-4 words) to stamp at the pointed spot, or empty string if not requested.",
    },
    textColor: {
      type: "string",
      description: "Hex color for textOverlay (default #E6FF00).",
    },
    textSize: {
      type: "number",
      description: "Font size scale from 24 to 110.",
    },
    generativeNote: {
      type: "string",
      description:
        "Empty string normally. If the user asks to generate/replace a new physical object (e.g. 'add a dragon', 'change face'), briefly note that generative object replacement uses Nano Banana (paid API key) and describe the lighting/grade applied instead.",
    },
  },
  required: [
    "summary",
    "scope",
    "brightness",
    "contrast",
    "saturation",
    "warmth",
    "hueRotate",
    "blur",
    "vignette",
    "glowColor",
    "glowIntensity",
    "tintColor",
    "tintOpacity",
    "spotlight",
    "grayscale",
    "textOverlay",
    "textColor",
    "textSize",
    "generativeNote",
  ],
};

const applyPointEditTool: FunctionDeclaration = {
  name: "apply_point_edit",
  description:
    "Applies a real-time photographic, lighting, glow, blur, color-grading, vignette, or bold text overlay edit to the currently pointed region (or background / full image) on the canvas.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      summary: {
        type: Type.STRING,
        description: "Short 1-sentence confirmation of the edit.",
      },
      scope: {
        type: Type.STRING,
        description: "Must be 'region', 'inverse_region', or 'full_image'.",
      },
      brightness: { type: Type.NUMBER },
      contrast: { type: Type.NUMBER },
      saturation: { type: Type.NUMBER },
      warmth: { type: Type.NUMBER },
      hueRotate: { type: Type.NUMBER },
      blur: { type: Type.NUMBER },
      vignette: { type: Type.NUMBER },
      glowColor: { type: Type.STRING },
      glowIntensity: { type: Type.NUMBER },
      tintColor: { type: Type.STRING },
      tintOpacity: { type: Type.NUMBER },
      spotlight: { type: Type.NUMBER },
      grayscale: { type: Type.NUMBER },
      textOverlay: { type: Type.STRING },
      textColor: { type: Type.STRING },
      textSize: { type: Type.NUMBER },
      generativeNote: { type: Type.STRING },
    },
    required: ["summary", "scope"],
  },
};

const app = express();
app.use(express.json({ limit: "15mb" }));

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, liveApiReady: Boolean(process.env.GEMINI_API_KEY) });
});

// Structured smart point-edit endpoint using gemini-helium (Interactions API)
app.post("/api/interpret-edit", async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: "Gemini API key is not configured. Please check Settings > Secrets.",
      });
      return;
    }

    const { instruction, point, imageBase64, mimeType } = req.body ?? {};
    if (typeof instruction !== "string" || !instruction.trim()) {
      res.status(400).json({ error: "Please provide an editing instruction." });
      return;
    }

    const pointContext = point
      ? `The user pointed at normalized coordinates x=${Number(point.x).toFixed(2)}, y=${Number(point.y).toFixed(2)} (0=left/top, 1=right/bottom) with feather radius=${Number(point.radius ?? 0.24).toFixed(2)}.`
      : "No specific pin is placed yet; apply globally unless the instruction names the center or background.";

    const contentBlocks: Array<
      | { type: "text"; text: string }
      | { type: "image"; mime_type: string; data: string }
    > = [];

    if (typeof imageBase64 === "string" && imageBase64.length > 0) {
      const cleanBase64 = imageBase64.includes(",")
        ? imageBase64.split(",")[1]
        : imageBase64;
      contentBlocks.push({
        type: "image",
        mime_type: typeof mimeType === "string" ? mimeType : "image/jpeg",
        data: cleanBase64,
      });
    }

    contentBlocks.push({
      type: "text",
      text: `${pointContext}\nUser edit request: "${instruction.trim()}"\nReturn a crisp JSON edit plan for this graphic design / YouTube thumbnail canvas. If the user says "background" or "behind", choose scope="inverse_region". If they talk about the pointed area/object, choose scope="region". Keep default neutral fields at 0 (or empty string) unless changed. Bold accent yellow is #E6FF00.`,
    });

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      system_instruction:
        "You are Sanskar's senior photo-grading and thumbnail art director. Convert natural-language point-and-speak image editing requests into precise, tasteful numeric visual grading, glow, blur, spotlight, or bold thumbnail text parameters. Be punchy and high-contrast without overblowing highlights. If the user requests full generative object insertion/replacement (e.g., adding a new person or dragon), put a brief note in generativeNote that Nano Banana pixel-replacement requires a paid API key in Settings > Secrets, and provide the closest tasteful lighting/color/glow edit.",
      input: contentBlocks,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: editPlanJsonSchema,
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: "No edit plan was returned by Gemini." });
      return;
    }

    const plan = JSON.parse(raw);
    res.json({ plan });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to interpret edit.";
    console.error("[/api/interpret-edit]", message);
    res.status(500).json({ error: message });
  }
});

// Create HTTP server & attach WebSocket bridge for Gemini Live API
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: "/live" });

wss.on("connection", async (clientWs: WebSocket) => {
  let sessionClosed = false;

  if (!process.env.GEMINI_API_KEY) {
    clientWs.send(
      JSON.stringify({
        type: "error",
        message: "Gemini API key is missing. Please check Settings > Secrets.",
      }),
    );
    clientWs.close();
    return;
  }

  let liveSession: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;

  try {
    liveSession = await liveAi.live.connect({
      model: "gemini-4-live",
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: "Zephyr" },
          },
        },
        inputAudioTranscription: {},
        outputAudioTranscription: {},
        tools: [{ functionDeclarations: [applyPointEditTool] }],
        systemInstruction:
          "You are Sanskar's real-time voice art director inside a YouTube thumbnail and graphic design editing studio. Keep spoken responses warm, punchy, and under 2 concise sentences. When the user points at a region of the picture (a glowing yellow target pin marks where they pointed in the image frames) and asks to change lighting, brightness, contrast, saturation, warmth, neon glow, selective blur, vignette, black-and-white, spotlight, or add bold thumbnail text, briefly confirm and immediately invoke the apply_point_edit tool with tasteful numeric adjustments. For background edits, use scope='inverse_region'. If they ask for full generative object insertion/replacement (like adding a new dragon or changing a face), kindly mention that generative replacement uses Nano Banana with a paid API key in Settings > Secrets, and offer a real lighting or glow edit right away instead.",
      },
      callbacks: {
        onopen: () => {
          if (clientWs.readyState === clientWs.OPEN) {
            clientWs.send(JSON.stringify({ type: "ready" }));
          }
        },
        onmessage: (message: LiveServerMessage) => {
          if (clientWs.readyState !== clientWs.OPEN) return;

          const content = message.serverContent;
          if (content?.inputTranscription?.text) {
            clientWs.send(
              JSON.stringify({
                type: "inputTranscript",
                text: content.inputTranscription.text,
              }),
            );
          }
          if (content?.outputTranscription?.text) {
            clientWs.send(
              JSON.stringify({
                type: "outputTranscript",
                text: content.outputTranscription.text,
              }),
            );
          }
          for (const part of content?.modelTurn?.parts ?? []) {
            if (part.inlineData?.data) {
              clientWs.send(
                JSON.stringify({
                  type: "audio",
                  audio: part.inlineData.data,
                }),
              );
            }
          }
          if (content?.interrupted) {
            clientWs.send(JSON.stringify({ type: "interrupted" }));
          }
          if (content?.turnComplete) {
            clientWs.send(JSON.stringify({ type: "turnComplete" }));
          }

          for (const call of message.toolCall?.functionCalls ?? []) {
            if (call.name === "apply_point_edit") {
              const args = (call.args ?? {}) as Record<string, unknown>;
              clientWs.send(
                JSON.stringify({
                  type: "applyEdit",
                  plan: {
                    summary: String(args.summary ?? "Applied targeted edit."),
                    scope:
                      args.scope === "inverse_region" || args.scope === "full_image"
                        ? args.scope
                        : "region",
                    brightness: Number(args.brightness ?? 0),
                    contrast: Number(args.contrast ?? 0),
                    saturation: Number(args.saturation ?? 0),
                    warmth: Number(args.warmth ?? 0),
                    hueRotate: Number(args.hueRotate ?? 0),
                    blur: Number(args.blur ?? 0),
                    vignette: Number(args.vignette ?? 0),
                    glowColor: typeof args.glowColor === "string" ? args.glowColor : "",
                    glowIntensity: Number(args.glowIntensity ?? 0),
                    tintColor: typeof args.tintColor === "string" ? args.tintColor : "",
                    tintOpacity: Number(args.tintOpacity ?? 0),
                    spotlight: Number(args.spotlight ?? 0),
                    grayscale: Number(args.grayscale ?? 0),
                    textOverlay: typeof args.textOverlay === "string" ? args.textOverlay : "",
                    textColor:
                      typeof args.textColor === "string" && args.textColor
                        ? args.textColor
                        : "#E6FF00",
                    textSize: Number(args.textSize ?? 54),
                    generativeNote:
                      typeof args.generativeNote === "string" ? args.generativeNote : "",
                  },
                }),
              );

              liveSession?.sendToolResponse({
                functionResponses: [
                  {
                    id: call.id,
                    name: call.name,
                    response: { result: "Applied edit to the user's canvas successfully." },
                  },
                ],
              });
            }
          }
        },
        onerror: (err: unknown) => {
          const message = err instanceof Error ? err.message : "Live API connection error.";
          console.error("[/live error]", message);
          if (clientWs.readyState === clientWs.OPEN) {
            clientWs.send(JSON.stringify({ type: "error", message }));
          }
        },
        onclose: () => {
          if (!sessionClosed && clientWs.readyState === clientWs.OPEN) {
            clientWs.send(JSON.stringify({ type: "closed" }));
          }
        },
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Could not connect to Gemini Live API.";
    console.error("[/live connect failed]", message);
    if (clientWs.readyState === clientWs.OPEN) {
      clientWs.send(JSON.stringify({ type: "error", message }));
      clientWs.close();
    }
    return;
  }

  clientWs.on("message", (raw) => {
    if (!liveSession || sessionClosed) return;
    try {
      const msg = JSON.parse(raw.toString()) as {
        type?: string;
        audio?: string;
        video?: string;
        text?: string;
      };
      if (msg.type === "audio" && msg.audio) {
        liveSession.sendRealtimeInput({
          audio: { data: msg.audio, mimeType: "audio/pcm;rate=16000" },
        });
      } else if (msg.type === "video" && msg.video) {
        liveSession.sendRealtimeInput({
          video: { data: msg.video, mimeType: "image/jpeg" },
        });
      } else if (msg.type === "text" && msg.text) {
        liveSession.sendRealtimeInput({ text: msg.text });
      }
    } catch (err) {
      console.error("[/live message parse error]", err);
    }
  });

  clientWs.on("close", () => {
    sessionClosed = true;
    try {
      liveSession?.close();
    } catch {
      // ignore close errors
    }
  });
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      const indexFile = path.join(distPath, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build not found. Run npm run build first.");
      }
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Sanskar Portfolio server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
