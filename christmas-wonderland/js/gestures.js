// Real-time Webcam Hand Gesture Recognition using MediaPipe Tasks Vision (HandLandmarker)
// Draws a glowing 21-point hand wireframe in the bottom-right HUD and emits debounced gestures.

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8],       // Index
  [5, 9], [9, 10], [10, 11], [11, 12],  // Middle
  [9, 13], [13, 14], [14, 15], [15, 16],// Ring
  [13, 17], [17, 18], [18, 19], [19, 20],// Pinky
  [0, 17],
];

const GESTURE_LABELS = {
  fist: '✊ 握拳 · 星河圣诞树',
  open: '🖐️ 张开手掌 · 星环漫游',
  victory: '✌️ 比耶 · 心形照片墙',
  pinch: '👌 捏合 · 聚焦照片',
  point: '☝️ 食指 · 燃放烟花',
};

function dist2D(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function classifyGesture(lm) {
  const wrist = lm[0];
  const palmSize = dist2D(wrist, lm[9]) || 0.1;

  // Finger extension check: tip significantly farther from wrist than PIP joint
  const indexExt = dist2D(lm[8], wrist) > dist2D(lm[6], wrist) * 1.12;
  const middleExt = dist2D(lm[12], wrist) > dist2D(lm[10], wrist) * 1.12;
  const ringExt = dist2D(lm[16], wrist) > dist2D(lm[14], wrist) * 1.12;
  const pinkyExt = dist2D(lm[20], wrist) > dist2D(lm[18], wrist) * 1.12;
  const thumbExt = dist2D(lm[4], lm[17]) > dist2D(lm[3], lm[17]) * 1.08;

  const pinchDist = dist2D(lm[4], lm[8]) / palmSize;

  // Pinch (thumb tip & index tip close together, others relaxed/open)
  if (pinchDist < 0.36 && (middleExt || ringExt)) {
    return 'pinch';
  }

  // Victory / Peace sign (index + middle up, ring + pinky down)
  if (indexExt && middleExt && !ringExt && !pinkyExt) {
    return 'victory';
  }

  // Pointing (only index up)
  if (indexExt && !middleExt && !ringExt && !pinkyExt) {
    return 'point';
  }

  // Open Palm (at least 4 fingers extended)
  const extCount = [indexExt, middleExt, ringExt, pinkyExt, thumbExt].filter(Boolean).length;
  if (extCount >= 4) {
    return 'open';
  }

  // Closed Fist (no main fingers extended)
  if (!indexExt && !middleExt && !ringExt && !pinkyExt) {
    return 'fist';
  }

  return null;
}

export class GestureController {
  constructor({ videoEl, canvasEl, onStatus, onGesture, onHandMove }) {
    this.videoEl = videoEl;
    this.canvasEl = canvasEl;
    this.ctx = canvasEl.getContext('2d');
    this.onStatus = onStatus;
    this.onGesture = onGesture;
    this.onHandMove = onHandMove;

    this.running = false;
    this.handLandmarker = null;
    this.stream = null;
    this.rafId = null;

    this._lastGesture = null;
    this._gestureHoldFrames = 0;
    this._lastEmittedGesture = null;
    this._lastEmitTime = 0;
    this._lastHandX = null;
  }

  async _loadModel() {
    if (this.handLandmarker) return this.handLandmarker;
    this.onStatus?.('loading', '正在加载手势识别模型...');

    const vision = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs');
    const { FilesetResolver, HandLandmarker } = vision;

    const filesetResolver = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
    );

    this.handLandmarker = await HandLandmarker.createFromOptions(filesetResolver, {
      baseOptions: {
        modelAssetPath:
          'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
        delegate: 'GPU',
      },
      runningMode: 'VIDEO',
      numHands: 1,
      minHandDetectionConfidence: 0.55,
      minHandPresenceConfidence: 0.55,
      minTrackingConfidence: 0.5,
    });

    return this.handLandmarker;
  }

  async start() {
    if (this.running) return true;
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('HTTPS_REQUIRED');
      }
      await this._loadModel();
      this.onStatus?.('loading', '正在请求摄像头权限...');

      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 320 }, height: { ideal: 240 }, facingMode: 'user' },
        audio: false,
      });

      this.videoEl.setAttribute('playsinline', '');
      this.videoEl.muted = true;
      this.videoEl.srcObject = this.stream;
      await this.videoEl.play();

      this.running = true;
      this._lastHandX = null;
      this.onStatus?.('active', '手势识别运行中');
      this._loop();
      return true;
    } catch (err) {
      console.error('Gesture start failed:', err);
      this.stop();
      let msg = '无法开启摄像头或加载识别模型，请检查网络与权限';
      if (err?.message === 'HTTPS_REQUIRED') {
        msg = '手机浏览器调用摄像头需要 HTTPS 链接（或 localhost）';
      } else if (err?.name === 'NotAllowedError') {
        msg = '摄像头权限被拒绝，请在浏览器设置中允许访问';
      }
      this.onStatus?.('error', msg);
      return false;
    }
  }

  stop() {
    this.running = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    this.videoEl.srcObject = null;
    this.ctx.clearRect(0, 0, this.canvasEl.width, this.canvasEl.height);
    this.onStatus?.('idle', '手势未开启');
  }

  _drawSkeleton(landmarks) {
    const w = this.canvasEl.width;
    const h = this.canvasEl.height;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, w, h);

    if (!landmarks || landmarks.length === 0) return;

    // Subtle grid backdrop
    ctx.strokeStyle = 'rgba(246, 211, 101, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 20; x < w; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // Mirror X for natural selfie feel
    const pt = (i) => ({
      x: (1 - landmarks[i].x) * w,
      y: landmarks[i].y * h,
    });

    // Glowing connections
    ctx.save();
    ctx.strokeStyle = '#ffd970';
    ctx.shadowColor = '#f6d365';
    ctx.shadowBlur = 8;
    ctx.lineWidth = 2;

    HAND_CONNECTIONS.forEach(([a, b]) => {
      const pa = pt(a);
      const pb = pt(b);
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.stroke();
    });

    // Landmarks dots
    landmarks.forEach((_, idx) => {
      const p = pt(idx);
      const isTip = [4, 8, 12, 16, 20].includes(idx);
      ctx.fillStyle = isTip ? '#7dd3fc' : '#fff4d2';
      ctx.beginPath();
      ctx.arc(p.x, p.y, isTip ? 3.5 : 2.2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  _loop() {
    if (!this.running) return;
    this.rafId = requestAnimationFrame(() => this._loop());

    if (this.videoEl.readyState < 2 || !this.handLandmarker) return;

    const nowMs = performance.now();
    const result = this.handLandmarker.detectForVideo(this.videoEl, nowMs);

    if (result?.landmarks && result.landmarks.length > 0) {
      const lm = result.landmarks[0];
      this._drawSkeleton(lm);

      // Track palm horizontal movement to rotate 3D scene
      const palmX = 1 - lm[9].x; // mirrored
      if (this._lastHandX !== null) {
        const dx = palmX - this._lastHandX;
        if (Math.abs(dx) > 0.004 && Math.abs(dx) < 0.25) {
          this.onHandMove?.(dx);
        }
      }
      this._lastHandX = palmX;

      const detected = classifyGesture(lm);
      if (detected && detected === this._lastGesture) {
        this._gestureHoldFrames++;
      } else {
        this._lastGesture = detected;
        this._gestureHoldFrames = 0;
      }

      // Require 6 consecutive frames (~180ms) and cooldown to prevent jitter
      const cooldown = detected === 'point' || detected === 'pinch' ? 1400 : 750;
      if (
        detected &&
        this._gestureHoldFrames === 6 &&
        (detected !== this._lastEmittedGesture || nowMs - this._lastEmitTime > cooldown)
      ) {
        this._lastEmittedGesture = detected;
        this._lastEmitTime = nowMs;
        this.onGesture?.(detected, GESTURE_LABELS[detected] || detected);
      }
    } else {
      this.ctx.clearRect(0, 0, this.canvasEl.width, this.canvasEl.height);
      this._lastHandX = null;
      this._lastGesture = null;
      this._gestureHoldFrames = 0;
    }
  }
}
