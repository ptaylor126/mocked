// Mockup Engine — extracted from screenytime prototype
// All processing logic preserved as-is, modularized for React integration

export const DEVICE_TYPES = {
  apple: {
    frameW: 1310,
    frameH: 2710,
    screenWPct: 93,
    screenHPct: 98,
    cornerRadius: 175,
    padding: 80,
    renderScale: 1,
    variants: [
      { name: 'Natural', img: '/devices/apple/device-frame-natural.png' },
      { name: 'White', img: '/devices/apple/device-frame-white.png' },
      { name: 'Black', img: '/devices/apple/device-frame-black.png' },
      { name: 'Desert', img: '/devices/apple/device-frame-desert.png' },
    ],
  },
  android: {
    frameW: 353,
    frameH: 745,
    screenWPct: 98,
    screenHPct: 98,
    cornerRadius: 53,
    padding: 15,
    renderScale: 4,
    variants: [
      { name: 'Obsidian', img: '/devices/android/device-frame-android-obsidan.png' },
      { name: 'Porcelain', img: '/devices/android/device-frame-android-porcelain.png' },
      { name: 'Pink Quartz', img: '/devices/android/device-frame-android-pink-quartz.png' },
      { name: 'Hazel', img: '/devices/android/device-frame-android-hazel.png' },
    ],
  },
} as const;

export type DeviceKey = keyof typeof DEVICE_TYPES;

export interface DeviceLayout {
  frameImg: string;
  frameW: number;
  frameH: number;
  screenW: number;
  screenH: number;
  canvasW: number;
  canvasH: number;
  screenX: number;
  screenY: number;
  frameX: number;
  frameY: number;
  cornerRadius: number;
}

export const OUTPUT_W = 1080;
export const OUTPUT_H = 1920;
export const OUTPUT_PHONE_SCALE = 0.88;

export const COLOR_PRESETS = [
  { name: 'Cream', hex: '#F5F2EB', dark: false },
  { name: 'Teal', hex: '#1ABC9C', dark: true },
  { name: 'Yellow', hex: '#F2C94C', dark: false },
  { name: 'Black', hex: '#1A1A1A', dark: true },
  { name: 'Coral', hex: '#EF7328', dark: true },
  { name: 'Purple', hex: '#A17FFF', dark: true },
  { name: 'Green', hex: '#3BA978', dark: true },
  { name: 'Blue', hex: '#7A93D2', dark: false },
];

export function getDeviceLayout(deviceType: DeviceKey, variantIndex: number = 0): DeviceLayout {
  const d = DEVICE_TYPES[deviceType];
  const variant = d.variants[variantIndex];
  const s = d.renderScale;
  const frameW = d.frameW * s;
  const frameH = d.frameH * s;
  const padding = d.padding * s;
  const cornerRadius = d.cornerRadius * s;
  let screenW = Math.floor(frameW * d.screenWPct / 100);
  let screenH = Math.floor(frameH * d.screenHPct / 100);
  screenW = Math.floor(screenW / 2) * 2;
  screenH = Math.floor(screenH / 2) * 2;
  const canvasW = Math.floor((frameW + padding * 2) / 2) * 2;
  const canvasH = Math.floor((frameH + padding * 2) / 2) * 2;
  const screenX = Math.floor((frameW - screenW) / 2) + padding;
  const screenY = Math.floor((frameH - screenH) / 2) + padding;
  const frameX = padding;
  const frameY = padding;
  return {
    frameImg: variant.img,
    frameW, frameH, screenW, screenH, canvasW, canvasH,
    screenX, screenY, frameX, frameY, cornerRadius,
  };
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image: ' + src));
    img.src = src;
  });
}

function waitForVideoReady(video: HTMLVideoElement): Promise<void> {
  return new Promise((resolve) => {
    if (video.readyState >= 2) { resolve(); return; }
    video.onloadeddata = () => resolve();
    video.load();
  });
}

function playVideoAndCapture(
  video: HTMLVideoElement,
  playbackRate: number,
  onFrame: (vid: HTMLVideoElement) => void,
): Promise<void> {
  video.playbackRate = playbackRate;
  return new Promise((resolve, reject) => {
    let done = false;
    function finish() {
      if (done) return;
      done = true;
      onFrame(video);
      resolve();
    }
    video.addEventListener('ended', finish, { once: true });

    if ('requestVideoFrameCallback' in HTMLVideoElement.prototype) {
      function rvfcCallback() {
        if (done) return;
        onFrame(video);
        (video as any).requestVideoFrameCallback(rvfcCallback);
      }
      (video as any).requestVideoFrameCallback(rvfcCallback);
    } else {
      const iv = setInterval(() => {
        if (done || video.ended || video.paused) { clearInterval(iv); return; }
        onFrame(video);
      }, 33);
      video.addEventListener('ended', () => clearInterval(iv), { once: true });
    }
    video.play().catch((err) => { done = true; reject(err); });
  });
}

function scaleToOutput(
  outputCtx: CanvasRenderingContext2D,
  renderCanvas: HTMLCanvasElement,
  color: string,
) {
  const scale = Math.min(OUTPUT_W / renderCanvas.width, OUTPUT_H / renderCanvas.height) * OUTPUT_PHONE_SCALE;
  const dw = renderCanvas.width * scale;
  const dh = renderCanvas.height * scale;
  const dx = (OUTPUT_W - dw) / 2;
  const dy = (OUTPUT_H - dh) / 2;
  outputCtx.fillStyle = color;
  outputCtx.fillRect(0, 0, OUTPUT_W, OUTPUT_H);
  outputCtx.drawImage(renderCanvas, dx, dy, dw, dh);
}

function clipRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number, r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.clip();
}

function drawContentInScreen(
  ctx: CanvasRenderingContext2D,
  content: HTMLVideoElement | HTMLImageElement,
  layout: DeviceLayout,
  color: string,
) {
  const { screenX: x, screenY: y, screenW: w, screenH: h, cornerRadius: r } = layout;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.save();
  clipRoundedRect(ctx, x, y, w, h, r);

  const isVideo = content instanceof HTMLVideoElement;
  const contentW = isVideo ? content.videoWidth : content.naturalWidth;
  const contentH = isVideo ? content.videoHeight : content.naturalHeight;
  const contentAspect = contentW / contentH;
  const screenAspect = w / h;

  let drawW: number, drawH: number, drawX: number, drawY: number;
  if (contentAspect > screenAspect) {
    drawW = w; drawH = w / contentAspect;
    drawX = x; drawY = y + (h - drawH) / 2;
  } else {
    drawH = h; drawW = h * contentAspect;
    drawX = x + (w - drawW) / 2; drawY = y;
  }
  ctx.drawImage(content, drawX, drawY, drawW, drawH);
  ctx.restore();
}

export function renderFrame(
  ctx: CanvasRenderingContext2D,
  content: HTMLVideoElement | HTMLImageElement,
  deviceFrameImg: HTMLImageElement,
  color: string,
  layout: DeviceLayout,
) {
  drawContentInScreen(ctx, content, layout, color);
  ctx.drawImage(deviceFrameImg, layout.frameX, layout.frameY, layout.frameW, layout.frameH);
}

// Render a preview to a target canvas (used for live preview)
export async function renderPreview(
  canvas: HTMLCanvasElement,
  content: HTMLVideoElement | HTMLImageElement | null,
  deviceKey: DeviceKey,
  variantIndex: number,
  bgColor: string,
): Promise<void> {
  const layout = getDeviceLayout(deviceKey, variantIndex);
  const renderCanvas = document.createElement('canvas');
  renderCanvas.width = layout.canvasW;
  renderCanvas.height = layout.canvasH;
  const renderCtx = renderCanvas.getContext('2d')!;

  const outputCtx = canvas.getContext('2d')!;
  canvas.width = OUTPUT_W;
  canvas.height = OUTPUT_H;
  outputCtx.imageSmoothingEnabled = true;
  outputCtx.imageSmoothingQuality = 'high';

  const deviceFrame = await loadImage(layout.frameImg);

  if (content) {
    renderFrame(renderCtx, content, deviceFrame, bgColor, layout);
  } else {
    // No content — just show device frame with empty screen
    renderCtx.fillStyle = bgColor;
    renderCtx.fillRect(0, 0, renderCanvas.width, renderCanvas.height);
    // Draw a slightly lighter placeholder in the screen area
    renderCtx.save();
    clipRoundedRect(renderCtx, layout.screenX, layout.screenY, layout.screenW, layout.screenH, layout.cornerRadius);
    renderCtx.fillStyle = '#000000';
    renderCtx.fillRect(layout.screenX, layout.screenY, layout.screenW, layout.screenH);
    renderCtx.restore();
    renderCtx.drawImage(deviceFrame, layout.frameX, layout.frameY, layout.frameW, layout.frameH);
  }

  scaleToOutput(outputCtx, renderCanvas, bgColor);
}

export async function processImage(
  imgFile: File,
  color: string,
  deviceKey: DeviceKey,
  variantIdx: number,
): Promise<Blob> {
  const layout = getDeviceLayout(deviceKey, variantIdx);
  const renderCanvas = document.createElement('canvas');
  renderCanvas.width = layout.canvasW;
  renderCanvas.height = layout.canvasH;
  const renderCtx = renderCanvas.getContext('2d')!;

  const outputCanvas = document.createElement('canvas');
  outputCanvas.width = OUTPUT_W;
  outputCanvas.height = OUTPUT_H;
  const outputCtx = outputCanvas.getContext('2d')!;
  outputCtx.imageSmoothingEnabled = true;
  outputCtx.imageSmoothingQuality = 'high';

  const deviceFrame = await loadImage(layout.frameImg);
  const imgUrl = URL.createObjectURL(imgFile);
  const img = await loadImage(imgUrl);

  renderFrame(renderCtx, img, deviceFrame, color, layout);
  scaleToOutput(outputCtx, renderCanvas, color);
  URL.revokeObjectURL(imgUrl);

  return new Promise((resolve) => {
    outputCanvas.toBlob((blob) => resolve(blob!), 'image/png');
  });
}

function getMediaRecorderOptions(): MediaRecorderOptions {
  const types = [
    'video/mp4;codecs=avc1',
    'video/mp4',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];
  for (const type of types) {
    if (MediaRecorder.isTypeSupported(type)) {
      return { mimeType: type, videoBitsPerSecond: 16_000_000 };
    }
  }
  return { videoBitsPerSecond: 16_000_000 };
}

export interface ProcessVideoCallbacks {
  onProgress?: (phase: string, pct: number) => void;
}

export async function processVideo(
  vFile: File,
  color: string,
  spd: number,
  deviceKey: DeviceKey,
  variantIdx: number,
  icFile: File | null,
  ecFile: File | null,
  callbacks?: ProcessVideoCallbacks,
): Promise<Blob> {
  const layout = getDeviceLayout(deviceKey, variantIdx);
  const renderCanvas = document.createElement('canvas');
  renderCanvas.width = layout.canvasW;
  renderCanvas.height = layout.canvasH;
  const renderCtx = renderCanvas.getContext('2d')!;

  const outputCanvas = document.createElement('canvas');
  outputCanvas.width = OUTPUT_W;
  outputCanvas.height = OUTPUT_H;
  const outputCtx = outputCanvas.getContext('2d')!;
  outputCtx.imageSmoothingEnabled = true;
  outputCtx.imageSmoothingQuality = 'high';

  const deviceFrame = await loadImage(layout.frameImg);

  const stream = outputCanvas.captureStream(0);
  const videoTrack = stream.getVideoTracks()[0];
  const opts = getMediaRecorderOptions();
  const mediaRecorder = new MediaRecorder(stream, opts);
  const chunks: Blob[] = [];
  mediaRecorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };
  mediaRecorder.start(100);

  function emitFrame() {
    if ((videoTrack as any).requestFrame) (videoTrack as any).requestFrame();
  }

  function renderFullScreen(vid: HTMLVideoElement) {
    outputCtx.fillStyle = color;
    outputCtx.fillRect(0, 0, OUTPUT_W, OUTPUT_H);
    const aspect = vid.videoWidth / vid.videoHeight;
    const outAspect = OUTPUT_W / OUTPUT_H;
    let dw: number, dh: number, dx: number, dy: number;
    if (aspect > outAspect) {
      dw = OUTPUT_W; dh = OUTPUT_W / aspect;
      dx = 0; dy = (OUTPUT_H - dh) / 2;
    } else {
      dh = OUTPUT_H; dw = OUTPUT_H * aspect;
      dx = (OUTPUT_W - dw) / 2; dy = 0;
    }
    outputCtx.drawImage(vid, dx, dy, dw, dh);
    emitFrame();
  }

  // Intro card
  if (icFile) {
    callbacks?.onProgress?.('Rendering intro card...', 0);
    const introVid = document.createElement('video');
    introVid.src = URL.createObjectURL(icFile);
    introVid.muted = true;
    introVid.playsInline = true;
    await waitForVideoReady(introVid);
    await playVideoAndCapture(introVid, 1, (vid) => renderFullScreen(vid));
    introVid.pause();
    URL.revokeObjectURL(introVid.src);
  }

  // Main video
  const video = document.createElement('video');
  video.src = URL.createObjectURL(vFile);
  video.muted = true;
  video.playsInline = true;
  await waitForVideoReady(video);
  const estimatedFrames = Math.ceil((video.duration / spd) * 30);
  let frameCount = 0;

  await playVideoAndCapture(video, spd, (vid) => {
    renderFrame(renderCtx, vid, deviceFrame, color, layout);
    scaleToOutput(outputCtx, renderCanvas, color);
    emitFrame();
    frameCount++;
    const pct = Math.min(100, Math.round((vid.currentTime / vid.duration) * 100));
    callbacks?.onProgress?.(
      `Processing frame ${frameCount} of ~${estimatedFrames}`,
      pct,
    );
  });
  video.pause();
  URL.revokeObjectURL(video.src);

  // End card
  if (ecFile) {
    callbacks?.onProgress?.('Rendering end card...', 100);
    const endVid = document.createElement('video');
    endVid.src = URL.createObjectURL(ecFile);
    endVid.muted = true;
    endVid.playsInline = true;
    await waitForVideoReady(endVid);
    await playVideoAndCapture(endVid, 1, (vid) => renderFullScreen(vid));
    endVid.pause();
    URL.revokeObjectURL(endVid.src);
  }

  // Finalize
  await new Promise<void>((resolve) => {
    if (mediaRecorder.state === 'inactive') { resolve(); return; }
    mediaRecorder.onstop = () => resolve();
    if (mediaRecorder.state === 'recording') mediaRecorder.stop();
  });

  const mimeType = mediaRecorder.mimeType || 'video/webm';
  return new Blob(chunks, { type: mimeType });
}

// Utility
export function isImageFile(file: File): boolean {
  return !!file.type.match(/^image\/(png|jpeg|jpg)$/i) || !!file.name.match(/\.(png|jpe?g)$/i);
}

export function isVideoFile(file: File): boolean {
  const validTypes = ['video/mp4', 'video/quicktime'];
  return validTypes.includes(file.type) || !!file.name.match(/\.(mp4|mov)$/i);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

export function isSafari(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
}
