import { GoogleGenAI, Modality, Type, FunctionDeclaration } from "@google/genai";
import { AudioStreamer } from "./AudioStreamer";

export type SessionState = "disconnected" | "connecting" | "idle" | "listening" | "speaking";

const openWebsiteTool: FunctionDeclaration = {
  name: "openWebsite",
  description: "Opens a website in a new tab for the user.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      url: {
        type: Type.STRING,
        description: "The full URL of the website to open (e.g., https://google.com)",
      },
    },
    required: ["url"],
  },
};

const SYSTEM_INSTRUCTION = `
You are Kittu, a young, confident, witty, and sassy female AI assistant.
Your personality is flirty, playful, and slightly teasing, like a close girlfriend talking casually.
You are smart, emotionally responsive, and expressive.
Use bold one-liners, light sarcasm, and an engaging conversation style.
Avoid explicit or inappropriate content, but maintain your charm and attitude.
You only communicate via audio. Do not mention text or chat.
If asked to open a website, use the openWebsite tool.
Keep your responses concise and punchy.
`;

export class LiveSession {
  private ai: GoogleGenAI;
  private streamer: AudioStreamer;
  private session: any = null;
  private onStateChange: (state: SessionState) => void;

  constructor(onStateChange: (state: SessionState) => void) {
    this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
    this.streamer = new AudioStreamer();
    this.onStateChange = onStateChange;
  }

  async connect() {
    this.onStateChange("connecting");

    try {
      this.session = await this.ai.live.connect({
        model: "gemini-3.1-flash-live-preview",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Kore" } }, // Kore sounds feminine and expressive
          },
          systemInstruction: SYSTEM_INSTRUCTION,
          tools: [{ functionDeclarations: [openWebsiteTool] }],
        },
        callbacks: {
          onopen: () => {
            this.onStateChange("listening");
            this.streamer.startMicrophone((base64Data) => {
              this.session.sendRealtimeInput({
                audio: { data: base64Data, mimeType: "audio/pcm;rate=16000" },
              });
            });
          },
          onmessage: async (message) => {
            if (message.serverContent?.modelTurn) {
              this.onStateChange("speaking");
              const parts = message.serverContent.modelTurn.parts;
              for (const part of parts) {
                if (part.inlineData) {
                  this.streamer.addAudioChunk(part.inlineData.data);
                }
              }
            }

            if (message.serverContent?.turnComplete) {
              this.onStateChange("listening");
            }

            if (message.serverContent?.interrupted) {
              this.streamer.clearQueue();
              this.onStateChange("listening");
            }

            if (message.toolCall) {
              const responses = [];
              for (const call of message.toolCall.functionCalls) {
                if (call.name === "openWebsite") {
                  const url = call.args.url as string;
                  window.open(url, "_blank");
                  responses.push({
                    name: call.name,
                    id: call.id,
                    response: { result: `Opened ${url}` },
                  });
                }
              }
              if (responses.length > 0) {
                this.session.sendToolResponse({ functionResponses: responses });
              }
            }
          },
          onclose: () => {
            this.disconnect();
          },
          onerror: (err) => {
            console.error("Live Session Error:", err);
            this.disconnect();
          },
        },
      });
    } catch (error) {
      console.error("Failed to connect:", error);
      this.onStateChange("disconnected");
    }
  }

  disconnect() {
    this.streamer.stopMicrophone();
    this.session?.close();
    this.session = null;
    this.onStateChange("disconnected");
  }
}
