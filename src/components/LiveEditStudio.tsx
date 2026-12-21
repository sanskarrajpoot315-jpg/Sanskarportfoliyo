import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  Download,
  Eye,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Undo2,
  Upload,
  X,
} from "lucide-react";
import type { EditPlan, PointTarget, PortfolioItem } from "../types";
import {
  applyEditPlanToCanvas,
  capturePointedSnapshot,
  loadImageElement,
} from "../utils/canvasEditor";
import { float32ToPcm16Base64, pcm24kBase64ToFloat32 } from "../utils/pcmAudio";

interface LiveEditStudioProps {
  open: boolean;
  initialItem: PortfolioItem | null;
  availableItems: PortfolioItem[];
  onClose: () => void;
  onSaveToPortfolio: (itemId: string, editedDataUrl: string) => void;
}

const QUICK_PROMPTS = [
  "Add a bright neon yellow glow right here",
  "Put a cinematic spotlight on this spot",
  "Blur and darken the background behind here",
  "Boost contrast and make colors punchy",
  "Add bold yellow text 'EPIC' right here",
];

export default function LiveEditStudio({
  open,
  initialItem,
  availableItems,
  onClose,
  onSaveToPortfolio,
}: LiveEditStudioProps) {
  const imageItems = availableItems.filter((item) => Boolean(item.imageUrl));
  const [selectedId, setSelectedId] = useState<string>("");
  const [customImageUrl, setCustomImageUrl] = useState<string | null>(null);
  const [point, setPoint] = useState<PointTarget>({ x: 0.5, y: 0.45, radius: 0.28 });
  const [history, setHistory] = useState<string[]>([]);
  const [showOriginal, setShowOriginal] = useState(false);

  // Smart text prompt state
  const [prompt, setPrompt] = useState("");
  const [isApplying, setIsApplying] = useState(false);
  const [lastSummary, setLastSummary] = useState<string>(
    "Click anywhere on the picture to aim the yellow pin, then speak via Live Voice or type how to change it.",
  );
  const [generativeNote, setGenerativeNote] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");

  // Live API WebSocket state
  const [liveStatus, setLiveStatus] = useState<"idle" | "connecting" | "live">("idle");
  const [inputTranscript, setInputTranscript] = useState("");
  const [outputTranscript, setOutputTranscript] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);

  const baseCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageImgRef = useRef<HTMLImageElement | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const pointRef = useRef<PointTarget>(point);
  const frameIntervalRef = useRef<number | null>(null);

  pointRef.current = point;

  const activeItem =
    imageItems.find((i) => i.id === selectedId) ?? initialItem ?? imageItems[0] ?? null;
  const originalSrc = customImageUrl ?? activeItem?.imageUrl ?? "";
  const currentSrc = history.length > 0 ? history[history.length - 1] : originalSrc;

  // Keep selected item synced when opening
  useEffect(() => {
    if (!open) return;
    setCustomImageUrl(null);
    setSelectedId(initialItem?.id ?? imageItems[0]?.id ?? "");
    setErrorMsg("");
    setGenerativeNote("");
    setSavedNotice(false);
  }, [open, initialItem?.id]);

  // Load image into base working canvas whenever original or latest history changes
  useEffect(() => {
    if (!open || !currentSrc) return;
    let cancelled = false;
    loadImageElement(currentSrc)
      .then((img) => {
        if (cancelled) return;
        const c = document.createElement("canvas");
        const maxDim = 1280;
        const scale =
          Math.max(img.naturalWidth, img.naturalHeight) > maxDim
            ? maxDim / Math.max(img.naturalWidth, img.naturalHeight)
            : 1;
        c.width = Math.max(1, Math.round(img.naturalWidth * scale));
        c.height = Math.max(1, Math.round(img.naturalHeight * scale));
        const ctx = c.getContext("2d");
        ctx?.drawImage(img, 0, 0, c.width, c.height);
        baseCanvasRef.current = c;
      })
      .catch((err) => {
        if (!cancelled) setErrorMsg(err instanceof Error ? err.message : "Image load failed.");
      });
    return () => {
      cancelled = true;
    };
  }, [open, currentSrc]);

  // Reset history when switching image
  useEffect(() => {
    setHistory([]);
    setShowOriginal(false);
    setGenerativeNote("");
    setErrorMsg("");
  }, [originalSrc]);

  const applyPlan = useCallback((plan: EditPlan) => {
    const base = baseCanvasRef.current;
    if (!base) return;
    const nextUrl = applyEditPlanToCanvas(base, plan, pointRef.current);
    setHistory((prev) => [...prev.slice(-11), nextUrl]);
    setLastSummary(plan.summary || "Applied edit.");
    setGenerativeNote(plan.generativeNote || "");
    setShowOriginal(false);
    setSavedNotice(false);
  }, []);

  const stopLiveSession = useCallback(() => {
    if (frameIntervalRef.current) {
      window.clearInterval(frameIntervalRef.current);
      frameIntervalRef.current = null;
    }
    try {
      processorRef.current?.disconnect();
    } catch {
      // ignore
    }
    processorRef.current = null;

    mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
    mediaStreamRef.current = null;

    try {
      inputAudioCtxRef.current?.close();
    } catch {
      // ignore
    }
    inputAudioCtxRef.current = null;

    activeSourcesRef.current.forEach((s) => {
      try {
        s.stop();
      } catch {
        // ignore
      }
    });
    activeSourcesRef.current = [];

    try {
      outputAudioCtxRef.current?.close();
    } catch {
      // ignore
    }
    outputAudioCtxRef.current = null;

    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // ignore
      }
      wsRef.current = null;
    }

    nextStartTimeRef.current = 0;
    setLiveStatus("idle");
  }, []);

  // Ensure teardown on unmount or close
  useEffect(() => {
    if (!open) {
      stopLiveSession();
    }
    return () => {
      stopLiveSession();
    };
  }, [open, stopLiveSession]);

  const sendSnapshotFrame = useCallback(() => {
    const ws = wsRef.current;
    const base = baseCanvasRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN || !base) return;
    const snap = capturePointedSnapshot(base, pointRef.current, 768);
    if (snap.base64) {
      ws.send(JSON.stringify({ type: "video", video: snap.base64 }));
    }
  }, []);

  const startLiveSession = async () => {
    setErrorMsg("");
    setLiveStatus("connecting");
    setInputTranscript("");
    setOutputTranscript("");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const ws = new WebSocket(`${protocol}//${window.location.host}/live`);
      wsRef.current = ws;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      inputAudioCtxRef.current = inputCtx;
      outputAudioCtxRef.current = outputCtx;
      nextStartTimeRef.current = outputCtx.currentTime;

      ws.onmessage = (event) => {
        const msg = JSON.parse(event.data) as {
          type: string;
          audio?: string;
          text?: string;
          plan?: EditPlan;
          message?: string;
        };

        if (msg.type === "ready") {
          setLiveStatus("live");
          // Immediately share the pointed snapshot
          sendSnapshotFrame();
          // Stream updated pointed snapshots at 1 FPS max while live
          if (frameIntervalRef.current) window.clearInterval(frameIntervalRef.current);
          frameIntervalRef.current = window.setInterval(sendSnapshotFrame, 1000);
        } else if (msg.type === "audio" && msg.audio && outputAudioCtxRef.current) {
          const ctx = outputAudioCtxRef.current;
          const samples = pcm24kBase64ToFloat32(msg.audio);
          const buffer = ctx.createBuffer(1, samples.length, 24000);
          buffer.copyToChannel(samples, 0);
          const src = ctx.createBufferSource();
          src.buffer = buffer;
          src.connect(ctx.destination);
          const startAt = Math.max(ctx.currentTime, nextStartTimeRef.current);
          src.start(startAt);
          nextStartTimeRef.current = startAt + buffer.duration;
          activeSourcesRef.current.push(src);
          src.onended = () => {
            activeSourcesRef.current = activeSourcesRef.current.filter((item) => item !== src);
          };
        } else if (msg.type === "interrupted") {
          activeSourcesRef.current.forEach((s) => {
            try {
              s.stop();
            } catch {
              // ignore
            }
          });
          activeSourcesRef.current = [];
          if (outputAudioCtxRef.current) {
            nextStartTimeRef.current = outputAudioCtxRef.current.currentTime;
          }
        } else if (msg.type === "inputTranscript" && msg.text) {
          setInputTranscript(msg.text);
        } else if (msg.type === "outputTranscript" && msg.text) {
          setOutputTranscript((prev) => (prev ? `${prev} ${msg.text}` : msg.text!));
        } else if (msg.type === "turnComplete") {
          setOutputTranscript("");
        } else if (msg.type === "applyEdit" && msg.plan) {
          applyPlan(msg.plan);
        } else if (msg.type === "error") {
          setErrorMsg(msg.message || "Live API error.");
          stopLiveSession();
        } else if (msg.type === "closed") {
          stopLiveSession();
        }
      };

      ws.onerror = () => {
        setErrorMsg("Could not connect to Live Voice server.");
        stopLiveSession();
      };

      ws.onopen = () => {
        const source = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;
        source.connect(processor);
        processor.connect(inputCtx.destination);
        processor.onaudioprocess = (e) => {
          if (ws.readyState !== WebSocket.OPEN) return;
          const b64 = float32ToPcm16Base64(e.inputBuffer.getChannelData(0));
          ws.send(JSON.stringify({ type: "audio", audio: b64 }));
        };
      };
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Microphone access is required for Live Voice.",
      );
      stopLiveSession();
    }
  };

  const handlePointerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const img = stageImgRef.current;
    if (!img) return;
    const rect = img.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setPoint((prev) => ({ ...prev, x, y }));
    if (liveStatus === "live") {
      window.setTimeout(sendSnapshotFrame, 40);
    }
  };

  const runSmartTextEdit = async (instructionText: string) => {
    const trimmed = instructionText.trim();
    if (!trimmed || !baseCanvasRef.current) return;
    setErrorMsg("");
    setIsApplying(true);

    try {
      const snap = capturePointedSnapshot(baseCanvasRef.current, point, 860);
      const res = await fetch("/api/interpret-edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instruction: trimmed,
          point,
          imageBase64: snap.base64,
          mimeType: snap.mimeType,
        }),
      });
      const data = (await res.json()) as { plan?: EditPlan; error?: string };
      if (!res.ok || !data.plan) {
        throw new Error(data.error || "Could not interpret edit instruction.");
      }
      applyPlan(data.plan);
      setPrompt("");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to apply edit.");
    } finally {
      setIsApplying(false);
    }
  };

  const handleUploadCustom = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCustomImageUrl(reader.result);
        setHistory([]);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDownload = () => {
    if (!currentSrc) return;
    const a = document.createElement("a");
    a.href = currentSrc;
    a.download = `sanskar-edit-${Date.now()}.png`;
    a.click();
  };

  const handleSaveBack = () => {
    if (!activeItem || !currentSrc || customImageUrl) return;
    onSaveToPortfolio(activeItem.id, currentSrc);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2400);
  };

  if (!open) return null;

  const displaySrc = showOriginal ? originalSrc : currentSrc;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Point and Speak Live Editing Studio"
      className="fixed inset-0 z-[90] bg-[#050505]/97 backdrop-blur-xl flex flex-col"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4 px-5 sm:px-8 h-16 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <h2 className="font-display font-extrabold text-lg sm:text-xl text-[#F5F5F0] truncate">
            Point &amp; Speak Studio
          </h2>
          <span className="hidden sm:inline text-xs text-[#9E9E96] truncate">
            Gemini Live Voice · Targeted Canvas Grading
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/15 text-xs font-medium text-[#F5F5F0] hover:border-[#E6FF00] hover:text-[#E6FF00] transition-colors cursor-pointer whitespace-nowrap">
            <Upload size={14} />
            Upload Photo
            <input
              type="file"
              accept="image/*"
              onChange={handleUploadCustom}
              className="sr-only"
            />
          </label>
          <button
            type="button"
            onClick={handleDownload}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/15 text-xs font-medium text-[#F5F5F0] hover:border-[#E6FF00] hover:text-[#E6FF00] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download size={14} />
            Download
          </button>
          <button
            type="button"
            aria-label="Close Live Studio"
            onClick={onClose}
            className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-[#F5F5F0] hover:border-[#E6FF00] hover:text-[#E6FF00] cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        {/* Canvas Area */}
        <div className="lg:col-span-8 flex flex-col min-h-0 p-4 sm:p-6 bg-designer-grid">
          {/* Source Selector Strip */}
          {imageItems.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-3 shrink-0">
              {imageItems.map((item) => {
                const active = !customImageUrl && activeItem?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setCustomImageUrl(null);
                      setSelectedId(item.id);
                    }}
                    className={`flex items-center gap-2 pr-3 rounded-full border text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? "border-[#E6FF00] bg-[#E6FF00]/12 text-[#E6FF00]"
                        : "border-white/10 bg-[#0C0D0A] text-[#B8B8B0] hover:border-white/30"
                    }`}
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-7 h-7 rounded-full object-cover"
                    />
                    <span className="max-w-[140px] truncate">{item.title}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Pointable Image Stage */}
          <div className="relative flex-1 min-h-[260px] flex items-center justify-center rounded-2xl border border-white/10 bg-[#060606] overflow-hidden p-3">
            {displaySrc ? (
              <div
                onClick={handlePointerClick}
                className="relative inline-block max-w-full max-h-full cursor-crosshair select-none"
              >
                <img
                  ref={stageImgRef}
                  src={displaySrc}
                  alt="Editable canvas preview"
                  draggable={false}
                  className="block max-w-full max-h-[62vh] object-contain rounded-xl"
                />
                {/* Glowing Target Pin Overlay */}
                {!showOriginal && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                    style={{
                      left: `${point.x * 100}%`,
                      top: `${point.y * 100}%`,
                    }}
                  >
                    <div
                      className="rounded-full border-2 border-dashed border-[#E6FF00]/85 bg-[#E6FF00]/[0.08] transition-transform duration-150"
                      style={{
                        width: `${Math.round(point.radius * 260)}px`,
                        height: `${Math.round(point.radius * 260)}px`,
                      }}
                    />
                    <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[#E6FF00] border-2 border-[#050505] shadow-[0_0_16px_rgba(230,255,0,0.8)]" />
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-[#B8B8B0]">Upload an image to begin editing.</p>
            )}
          </div>

          {/* Canvas Bottom Toolbar */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 shrink-0">
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2.5 text-xs text-[#C8C8C0]">
                <span>Brush Radius</span>
                <input
                  type="range"
                  min={0.12}
                  max={0.45}
                  step={0.01}
                  value={point.radius}
                  onChange={(e) =>
                    setPoint((prev) => ({ ...prev, radius: Number(e.target.value) }))
                  }
                  className="accent-[#E6FF00] w-24 cursor-pointer"
                />
              </label>

              <span className="font-mono text-xs text-[#9E9E96] tabular-nums">
                x:{Math.round(point.x * 100)}% y:{Math.round(point.y * 100)}%
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={history.length === 0}
                onMouseDown={() => setShowOriginal(true)}
                onMouseUp={() => setShowOriginal(false)}
                onMouseLeave={() => setShowOriginal(false)}
                onClick={() => setShowOriginal((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/15 text-xs text-[#C8C8C0] disabled:opacity-40 hover:border-[#E6FF00] hover:text-[#E6FF00] cursor-pointer"
              >
                <Eye size={13} />
                {showOriginal ? "Showing Original" : "Compare"}
              </button>

              <button
                type="button"
                disabled={history.length === 0}
                onClick={() => setHistory((prev) => prev.slice(0, -1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-white/15 text-xs text-[#C8C8C0] disabled:opacity-40 hover:border-[#E6FF00] hover:text-[#E6FF00] cursor-pointer"
              >
                <Undo2 size={13} />
                Undo
              </button>

              <button
                type="button"
                disabled={history.length === 0}
                onClick={() => setHistory([])}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-white/15 text-xs text-[#C8C8C0] disabled:opacity-40 hover:border-[#E6FF00] hover:text-[#E6FF00] cursor-pointer"
              >
                <RotateCcw size={13} />
                Reset
              </button>

              {activeItem && !customImageUrl && (
                <button
                  type="button"
                  disabled={history.length === 0}
                  onClick={handleSaveBack}
                  className="btn-neon inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold disabled:opacity-40 cursor-pointer"
                >
                  {savedNotice ? <Check size={13} /> : null}
                  {savedNotice ? "Saved" : "Save to Card"}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Controls Panel */}
        <aside className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-white/10 bg-[#0A0B08] p-5 sm:p-6 flex flex-col gap-5 overflow-y-auto">
          {/* Live Voice Control */}
          <div className="glass-panel rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-base text-[#F5F5F0]">
                Live Voice Direction
              </h3>
              <span className="text-xs font-medium text-[#E6FF00]">
                {liveStatus === "live"
                  ? "Listening"
                  : liveStatus === "connecting"
                    ? "Connecting"
                    : "Ready"}
              </span>
            </div>

            <button
              type="button"
              onClick={liveStatus === "idle" ? startLiveSession : stopLiveSession}
              className={`w-full inline-flex items-center justify-center gap-2 py-3 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                liveStatus === "live"
                  ? "bg-red-500 text-white hover:bg-red-400"
                  : "btn-neon"
              }`}
            >
              {liveStatus === "connecting" ? (
                <Loader2 size={17} className="animate-spin" />
              ) : liveStatus === "live" ? (
                <MicOff size={17} />
              ) : (
                <Mic size={17} />
              )}
              {liveStatus === "live"
                ? "Stop Live Voice"
                : liveStatus === "connecting"
                  ? "Connecting Live API..."
                  : "Start Live Voice"}
            </button>

            {(inputTranscript || outputTranscript) && (
              <div className="space-y-2 pt-2 border-t border-white/10 text-xs">
                {inputTranscript && (
                  <p className="text-[#D0D0C8]">
                    <span className="text-[#9E9E96]">You: </span>
                    {inputTranscript}
                  </p>
                )}
                {outputTranscript && (
                  <p className="text-[#E6FF00]">
                    <span className="text-[#9E9E96]">Director: </span>
                    {outputTranscript}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Typed / Quick Instruction */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void runSmartTextEdit(prompt);
            }}
            className="glass-panel rounded-2xl p-5 space-y-4"
          >
            <h3 className="font-display font-bold text-base text-[#F5F5F0]">
              Type or Tap an Edit
            </h3>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. Glow neon yellow right here..."
                className="flex-1 min-w-0 rounded-full bg-white/[0.05] border border-white/15 px-4 py-2.5 text-sm text-[#F5F5F0] placeholder:text-white/35 focus:outline-none focus:border-[#E6FF00]"
              />
              <button
                type="submit"
                disabled={isApplying || !prompt.trim()}
                aria-label="Apply edit instruction"
                className="btn-neon w-10 h-10 rounded-full flex items-center justify-center shrink-0 disabled:opacity-40 cursor-pointer"
              >
                {isApplying ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Send size={15} />
                )}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {QUICK_PROMPTS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  disabled={isApplying}
                  onClick={() => void runSmartTextEdit(chip)}
                  className="text-left px-3 py-1.5 rounded-full text-xs bg-white/[0.04] border border-white/10 text-[#D0D0C8] hover:border-[#E6FF00]/60 hover:text-[#E6FF00] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>
          </form>

          {/* Latest Action Feedback */}
          <div className="rounded-2xl border border-white/10 bg-[#11120E] p-4 space-y-2 text-xs leading-relaxed">
            <p className="text-[#E5E5DD]">{lastSummary}</p>
            {generativeNote && <p className="text-[#E6FF00]">{generativeNote}</p>}
            {errorMsg && <p className="text-red-400">{errorMsg}</p>}
          </div>

          <p className="text-[11px] text-[#8E8E86] leading-relaxed mt-auto">
            Live Voice uses Gemini Live API (`gemini-4-live`) and executes targeted lighting,
            color grading, blur, glow, and bold thumbnail text edits right on your canvas.
            Pixel-level object generation with Nano Banana uses a paid API key in Settings
            &gt; Secrets.
          </p>
        </aside>
      </div>
    </div>
  );
}
