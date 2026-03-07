"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import {
  DEVICE_TYPES,
  COLOR_PRESETS,
  DeviceKey,
  renderPreview,
  processImage,
  processVideo,
  isImageFile,
  isVideoFile,
  formatFileSize,
  isSafari,
} from "@/lib/mockup-engine";

type InputMode = "video" | "image" | null;
type ProcessState = "idle" | "processing" | "done";

export default function MockupTool() {
  // State
  const [file, setFile] = useState<File | null>(null);
  const [inputMode, setInputMode] = useState<InputMode>(null);
  const [device, setDevice] = useState<DeviceKey>("apple");
  const [frameVariant, setFrameVariant] = useState(0);
  const [bgColor, setBgColor] = useState("#F5F2EB");
  const [customColor, setCustomColor] = useState("#F5F2EB");
  const [speed, setSpeed] = useState(1);
  const [introCard, setIntroCard] = useState<File | null>(null);
  const [endCard, setEndCard] = useState<File | null>(null);
  const [processState, setProcessState] = useState<ProcessState>("idle");
  const [progressPct, setProgressPct] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [showSafariWarning, setShowSafariWarning] = useState(false);

  // Refs
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const introInputRef = useRef<HTMLInputElement>(null);
  const endInputRef = useRef<HTMLInputElement>(null);
  const previewContentRef = useRef<HTMLVideoElement | HTMLImageElement | null>(null);

  // Safari check
  useEffect(() => {
    if (isSafari()) setShowSafariWarning(true);
  }, []);

  // Update preview whenever settings change
  const updatePreview = useCallback(async () => {
    if (!canvasRef.current) return;
    try {
      await renderPreview(
        canvasRef.current,
        previewContentRef.current,
        device,
        frameVariant,
        bgColor
      );
    } catch {
      // Silently fail preview updates
    }
  }, [device, frameVariant, bgColor]);

  useEffect(() => {
    updatePreview();
  }, [updatePreview]);

  // File handling
  function handleFile(f: File) {
    setError(null);
    setResultBlob(null);
    setProcessState("idle");

    if (isImageFile(f)) {
      setFile(f);
      setInputMode("image");
      const img = new Image();
      img.onload = () => {
        previewContentRef.current = img;
        updatePreview();
      };
      img.src = URL.createObjectURL(f);
    } else if (isVideoFile(f)) {
      setFile(f);
      setInputMode("video");
      const video = document.createElement("video");
      video.muted = true;
      video.playsInline = true;
      video.src = URL.createObjectURL(f);
      video.onloadeddata = () => {
        video.currentTime = 0.1; // Seek to get a frame
      };
      video.onseeked = () => {
        previewContentRef.current = video;
        updatePreview();
      };
    } else {
      setError("Only MP4, MOV, PNG, and JPG files are supported.");
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
  }

  // Processing
  async function handleProcess() {
    if (!file) return;
    setError(null);
    setProcessState("processing");
    setProgressPct(0);
    setProgressText("Preparing...");

    try {
      let blob: Blob;
      if (inputMode === "image") {
        blob = await processImage(file, bgColor, device, frameVariant);
      } else {
        blob = await processVideo(
          file,
          bgColor,
          speed,
          device,
          frameVariant,
          introCard,
          endCard,
          {
            onProgress: (text, pct) => {
              setProgressText(text);
              setProgressPct(pct);
            },
          }
        );
      }
      setResultBlob(blob);
      setProcessState("done");
    } catch (err) {
      console.error(err);
      setError("Something went wrong during processing. Try a different file or refresh.");
      setProcessState("idle");
    }
  }

  function handleDownload() {
    if (!resultBlob || !file) return;
    const ext = resultBlob.type.includes("png")
      ? "png"
      : resultBlob.type.includes("mp4")
      ? "mp4"
      : "webm";
    const baseName = file.name.replace(/\.[^.]+$/, "");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(resultBlob);
    a.download = `${baseName}-mocked.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function handleReset() {
    setFile(null);
    setInputMode(null);
    setIntroCard(null);
    setEndCard(null);
    setResultBlob(null);
    setProcessState("idle");
    setProgressPct(0);
    setProgressText("");
    setError(null);
    previewContentRef.current = null;
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (introInputRef.current) introInputRef.current.value = "";
    if (endInputRef.current) endInputRef.current.value = "";
    updatePreview();
  }

  function handleColorChange(hex: string) {
    setBgColor(hex);
    setCustomColor(hex);
  }

  const variants = DEVICE_TYPES[device].variants;

  return (
    <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
      {/* Preview area */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8 bg-neutral-900/30 min-h-[400px]">
        <div className="relative w-full max-w-[360px]">
          {!file && (
            <div
              className={`absolute inset-0 z-10 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed transition-colors cursor-pointer ${
                dragOver
                  ? "border-white bg-white/5"
                  : "border-neutral-700 hover:border-neutral-500"
              }`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
            >
              <svg
                className="w-12 h-12 text-neutral-500 mb-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                />
              </svg>
              <p className="text-neutral-400 text-sm text-center px-4">
                Drop a screen recording or screenshot
              </p>
              <p className="text-neutral-600 text-xs mt-1">
                MP4, MOV, PNG, JPG
              </p>
            </div>
          )}
          <canvas
            ref={canvasRef}
            className="w-full rounded-xl"
            style={{ aspectRatio: "9/16" }}
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="video/mp4,video/quicktime,image/png,image/jpeg"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) handleFile(e.target.files[0]);
            }}
          />
        </div>
      </div>

      {/* Settings panel */}
      <div className="w-full lg:w-80 xl:w-96 border-t lg:border-t-0 lg:border-l border-neutral-800 overflow-y-auto p-5 space-y-6 shrink-0">
        {showSafariWarning && (
          <div className="text-xs text-yellow-500 bg-yellow-500/10 rounded-lg px-3 py-2">
            For best results, use Chrome or Edge. Safari has limited video export support.
          </div>
        )}

        {/* File info */}
        {file && (
          <div className="flex items-center justify-between text-sm">
            <div className="truncate text-neutral-300">
              {file.name}{" "}
              <span className="text-neutral-500">
                ({formatFileSize(file.size)})
              </span>
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="text-neutral-500 hover:text-white text-xs shrink-0 ml-2"
            >
              Change
            </button>
          </div>
        )}

        {/* Device */}
        <div>
          <label className="text-xs text-neutral-500 uppercase tracking-wider block mb-2">
            Device
          </label>
          <div className="flex gap-2">
            {(["apple", "android"] as DeviceKey[]).map((d) => (
              <button
                key={d}
                onClick={() => {
                  setDevice(d);
                  setFrameVariant(0);
                }}
                className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                  device === d
                    ? "bg-white text-black"
                    : "bg-neutral-800 text-neutral-400 hover:bg-neutral-700"
                }`}
              >
                {d === "apple" ? "iPhone" : "Android"}
              </button>
            ))}
          </div>
        </div>

        {/* Frame color */}
        <div>
          <label className="text-xs text-neutral-500 uppercase tracking-wider block mb-2">
            Frame Color
          </label>
          <div className="flex gap-2">
            {variants.map((v, i) => (
              <button
                key={v.name}
                onClick={() => setFrameVariant(i)}
                className={`flex-1 py-2 px-2 rounded-lg text-xs font-medium transition-colors ${
                  frameVariant === i
                    ? "bg-white text-black"
                    : "bg-neutral-800 text-neutral-400 hover:bg-neutral-700"
                }`}
              >
                {v.name}
              </button>
            ))}
          </div>
        </div>

        {/* Background color */}
        <div>
          <label className="text-xs text-neutral-500 uppercase tracking-wider block mb-2">
            Background
          </label>
          <div className="flex flex-wrap gap-2 mb-3">
            {COLOR_PRESETS.map((p) => (
              <button
                key={p.hex}
                onClick={() => handleColorChange(p.hex)}
                title={p.name}
                className={`w-8 h-8 rounded-full border-2 transition-all ${
                  bgColor === p.hex
                    ? "border-white scale-110"
                    : "border-transparent hover:border-neutral-500"
                }`}
                style={{ backgroundColor: p.hex }}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-lg border border-neutral-700 shrink-0"
              style={{ backgroundColor: bgColor }}
            />
            <input
              type="text"
              value={customColor}
              onChange={(e) => {
                const v = e.target.value;
                setCustomColor(v);
                const hex = v.startsWith("#") ? v : `#${v}`;
                if (/^#[0-9A-Fa-f]{6}$/.test(hex)) {
                  setBgColor(hex);
                }
              }}
              placeholder="#F5F2EB"
              className="flex-1 bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-neutral-500"
            />
          </div>
        </div>

        {/* Video-only settings */}
        {inputMode === "video" && (
          <>
            {/* Speed */}
            <div>
              <label className="text-xs text-neutral-500 uppercase tracking-wider block mb-2">
                Speed
              </label>
              <div className="flex gap-2">
                {[1, 1.5, 2].map((s) => (
                  <button
                    key={s}
                    onClick={() => setSpeed(s)}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                      speed === s
                        ? "bg-white text-black"
                        : "bg-neutral-800 text-neutral-400 hover:bg-neutral-700"
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            </div>

            {/* Intro card */}
            <div>
              <label className="text-xs text-neutral-500 uppercase tracking-wider block mb-2">
                Intro Card (optional)
              </label>
              {introCard ? (
                <div className="flex items-center justify-between bg-neutral-800 rounded-lg px-3 py-2 text-sm">
                  <span className="truncate text-neutral-300">
                    {introCard.name}
                  </span>
                  <button
                    onClick={() => {
                      setIntroCard(null);
                      if (introInputRef.current)
                        introInputRef.current.value = "";
                    }}
                    className="text-neutral-500 hover:text-white ml-2"
                  >
                    ×
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => introInputRef.current?.click()}
                  className="w-full py-2 border border-dashed border-neutral-700 rounded-lg text-sm text-neutral-500 hover:border-neutral-500 hover:text-neutral-300 transition-colors"
                >
                  Add MP4 intro
                </button>
              )}
              <input
                ref={introInputRef}
                type="file"
                accept="video/mp4"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.length) setIntroCard(e.target.files[0]);
                }}
              />
            </div>

            {/* End card */}
            <div>
              <label className="text-xs text-neutral-500 uppercase tracking-wider block mb-2">
                End Card (optional)
              </label>
              {endCard ? (
                <div className="flex items-center justify-between bg-neutral-800 rounded-lg px-3 py-2 text-sm">
                  <span className="truncate text-neutral-300">
                    {endCard.name}
                  </span>
                  <button
                    onClick={() => {
                      setEndCard(null);
                      if (endInputRef.current) endInputRef.current.value = "";
                    }}
                    className="text-neutral-500 hover:text-white ml-2"
                  >
                    ×
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => endInputRef.current?.click()}
                  className="w-full py-2 border border-dashed border-neutral-700 rounded-lg text-sm text-neutral-500 hover:border-neutral-500 hover:text-neutral-300 transition-colors"
                >
                  Add MP4 outro
                </button>
              )}
              <input
                ref={endInputRef}
                type="file"
                accept="video/mp4"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.length) setEndCard(e.target.files[0]);
                }}
              />
            </div>
          </>
        )}

        {/* Error */}
        {error && (
          <div className="text-sm text-red-400 bg-red-400/10 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        {/* Progress */}
        {processState === "processing" && inputMode === "video" && (
          <div>
            <div className="w-full h-2 bg-neutral-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-white transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="text-xs text-neutral-500 mt-1">{progressText}</p>
          </div>
        )}

        {/* Action buttons */}
        <div className="space-y-2 pt-2">
          {processState === "done" ? (
            <>
              <button
                onClick={handleDownload}
                className="w-full py-3 bg-green-600 hover:bg-green-500 text-white font-semibold rounded-xl transition-colors"
              >
                Download {inputMode === "image" ? "Image" : "Video"}
              </button>
              <button
                onClick={handleReset}
                className="w-full py-3 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-medium rounded-xl transition-colors"
              >
                Create Another
              </button>
            </>
          ) : (
            <button
              onClick={handleProcess}
              disabled={!file || processState === "processing"}
              className="w-full py-3 bg-white text-black font-semibold rounded-xl hover:bg-neutral-200 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              {processState === "processing"
                ? "Processing..."
                : inputMode === "image"
                ? "Create Image"
                : inputMode === "video"
                ? "Create Video"
                : "Upload a file to start"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
