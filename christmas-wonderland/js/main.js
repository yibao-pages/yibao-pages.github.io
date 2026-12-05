import { PhotoStore } from './photoStore.js';
import { ChristmasScene } from './scene.js';
import { MusicBox } from './audio.js';
import { GestureController } from './gestures.js';

const MODE_LABELS = {
  tree: '星河圣诞树',
  ring: '星环漫游',
  heart: '3D 心形照片墙',
};

const dom = {
  canvasContainer: document.getElementById('canvas-container'),
  greetingModal: document.getElementById('greeting-modal'),
  enterBtn: document.getElementById('enter-btn'),
  hud: document.getElementById('hud'),
  modeName: document.getElementById('mode-name'),
  photoCountBadge: document.getElementById('photo-count-badge'),
  topPhotoBtn: document.getElementById('top-photo-btn'),
  musicBtn: document.getElementById('music-btn'),
  musicIcon: document.getElementById('music-icon'),
  musicLabel: document.getElementById('music-label'),
  cardBtn: document.getElementById('card-btn'),
  toast: document.getElementById('toast'),

  // Dock buttons
  modeButtons: Array.from(document.querySelectorAll('.dock-btn[data-mode]')),
  fireworkBtn: document.getElementById('firework-btn'),
  gestureToggleBtn: document.getElementById('gesture-toggle-btn'),
  gestureBtnLabel: document.getElementById('gesture-btn-label'),
  photoManagerBtn: document.getElementById('photo-manager-btn'),
  focusPhotoBtn: document.getElementById('focus-photo-btn'),

  // Gesture HUD
  gestureDot: document.getElementById('gesture-dot'),
  gestureStatusText: document.getElementById('gesture-status-text'),
  gestureCollapseBtn: document.getElementById('gesture-collapse-btn'),
  gestureBody: document.getElementById('gesture-body'),
  webcamVideo: document.getElementById('webcam-video'),
  handCanvas: document.getElementById('hand-canvas'),
  skeletonPlaceholder: document.getElementById('skeleton-placeholder'),
  detectedGestureTag: document.getElementById('detected-gesture-tag'),

  // Lightbox
  lightboxModal: document.getElementById('lightbox-modal'),
  lightboxBackdrop: document.getElementById('lightbox-backdrop'),
  lightboxClose: document.getElementById('lightbox-close'),
  lightboxPrev: document.getElementById('lightbox-prev'),
  lightboxNext: document.getElementById('lightbox-next'),
  lightboxImg: document.getElementById('lightbox-img'),
  lightboxCaption: document.getElementById('lightbox-caption'),
  lightboxCounter: document.getElementById('lightbox-counter'),
  lightboxThumbs: document.getElementById('lightbox-thumbs'),

  // Photo Manager Modal
  photoModal: document.getElementById('photo-modal'),
  photoModalBackdrop: document.getElementById('photo-modal-backdrop'),
  pmClose: document.getElementById('pm-close'),
  photoAddInput: document.getElementById('photo-add-input'),
  photoReplaceInput: document.getElementById('photo-replace-input'),
  pmResetBtn: document.getElementById('pm-reset-btn'),
  pmCount: document.getElementById('pm-count'),
  pmDropzone: document.getElementById('pm-dropzone'),
  pmGrid: document.getElementById('pm-grid'),

  // Global drag & drop
  dropOverlay: document.getElementById('drop-overlay'),
};

const photoStore = new PhotoStore();
const musicBox = new MusicBox();
let scene = null;
let gestureCtrl = null;
let lightboxIndex = 0;
let toastTimer = null;

function showToast(msg, duration = 2600) {
  dom.toast.textContent = msg;
  dom.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => dom.toast.classList.add('hidden'), duration);
}

function switchMode(mode) {
  if (!scene) return;
  scene.setMode(mode);
  dom.modeName.textContent = MODE_LABELS[mode] || mode;
  dom.modeButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });
}

function syncPhotosToSceneAndUI() {
  const photos = photoStore.photos;
  dom.photoCountBadge.textContent = String(photos.length);
  dom.pmCount.textContent = `当前共 ${photos.length} 张照片`;
  if (scene) {
    scene.setPhotos(photos);
  }
  renderPhotoManagerGrid();
  if (!dom.lightboxModal.classList.contains('hidden')) {
    openLightbox(Math.min(lightboxIndex, photos.length - 1));
  }
}

// ---------- Lightbox ----------
function openLightbox(index = 0) {
  const photos = photoStore.photos;
  if (!photos.length) return;
  lightboxIndex = ((index % photos.length) + photos.length) % photos.length;
  const item = photos[lightboxIndex];

  dom.lightboxImg.src = item.dataUrl;
  dom.lightboxCaption.textContent = item.title || '冬日回忆';
  dom.lightboxCounter.textContent = `${lightboxIndex + 1} / ${photos.length}`;

  dom.lightboxThumbs.innerHTML = '';
  photos.forEach((p, idx) => {
    const thumb = document.createElement('img');
    thumb.src = p.dataUrl;
    thumb.alt = p.title;
    thumb.className = `lightbox-thumb ${idx === lightboxIndex ? 'active' : ''}`;
    thumb.addEventListener('click', () => openLightbox(idx));
    dom.lightboxThumbs.appendChild(thumb);
  });

  dom.lightboxModal.classList.remove('hidden');
}

function closeLightbox() {
  dom.lightboxModal.classList.add('hidden');
}

// ---------- Photo Manager ----------
function openPhotoManager() {
  renderPhotoManagerGrid();
  dom.photoModal.classList.remove('hidden');
}

function closePhotoManager() {
  dom.photoModal.classList.add('hidden');
}

function renderPhotoManagerGrid() {
  dom.pmGrid.innerHTML = '';
  photoStore.photos.forEach((photo, idx) => {
    const card = document.createElement('div');
    card.className = 'pm-item';

    const imgWrap = document.createElement('div');
    imgWrap.className = 'pm-item-img-wrap';

    const img = document.createElement('img');
    img.src = photo.dataUrl;
    img.alt = photo.title;
    img.addEventListener('click', () => {
      closePhotoManager();
      openLightbox(idx);
    });

    const delBtn = document.createElement('button');
    delBtn.className = 'pm-delete-btn';
    delBtn.title = '删除此照片';
    delBtn.textContent = '✕';
    delBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      await photoStore.removePhoto(photo.id);
      syncPhotosToSceneAndUI();
      showToast('已删除照片并更新 3D 照片墙');
    });

    imgWrap.append(img, delBtn);

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'pm-caption-input';
    input.value = photo.title;
    input.placeholder = '输入照片标题...';
    input.addEventListener('change', async () => {
      await photoStore.updateTitle(photo.id, input.value);
    });

    card.append(imgWrap, input);
    dom.pmGrid.appendChild(card);
  });
}

async function handleImageFiles(files, replaceAll = false) {
  if (!files || files.length === 0) return;
  showToast('正在处理并同步到 3D 照片墙...');
  const added = await photoStore.addFiles(files, replaceAll);
  if (added.length > 0) {
    syncPhotosToSceneAndUI();
    showToast(
      replaceAll
        ? `已替换为你的 ${added.length} 张照片 ✨`
        : `已添加 ${added.length} 张照片到 3D 照片墙 ✨`
    );
  } else {
    showToast('未检测到有效图片文件（支持 JPG/PNG/WebP）');
  }
}

// ---------- Gesture Integration ----------
function initGestureController() {
  gestureCtrl = new GestureController({
    videoEl: dom.webcamVideo,
    canvasEl: dom.handCanvas,
    onStatus: (state, text) => {
      dom.gestureStatusText.textContent = text;
      dom.gestureDot.className = 'gesture-status-dot';
      if (state === 'active') {
        dom.gestureDot.classList.add('active');
        dom.skeletonPlaceholder.classList.add('hidden');
        dom.detectedGestureTag.classList.remove('hidden');
        dom.gestureToggleBtn.classList.add('active-gesture');
        dom.gestureBtnLabel.textContent = '关闭手势';
      } else if (state === 'loading') {
        dom.gestureDot.classList.add('loading');
      } else {
        dom.skeletonPlaceholder.classList.remove('hidden');
        dom.detectedGestureTag.classList.add('hidden');
        dom.gestureToggleBtn.classList.remove('active-gesture');
        dom.gestureBtnLabel.textContent = '开启手势';
        if (state === 'error') {
          showToast(text, 4000);
        }
      }
    },
    onGesture: (gesture, label) => {
      dom.detectedGestureTag.textContent = label;
      showToast(`识别手势：${label}`, 1800);

      if (gesture === 'fist') {
        closeLightbox();
        switchMode('tree');
      } else if (gesture === 'open') {
        closeLightbox();
        switchMode('ring');
      } else if (gesture === 'victory') {
        closeLightbox();
        switchMode('heart');
      } else if (gesture === 'pinch') {
        if (dom.lightboxModal.classList.contains('hidden')) {
          const frontIdx = scene.getFrontPhotoIndex();
          openLightbox(frontIdx);
        } else {
          openLightbox(lightboxIndex + 1);
        }
      } else if (gesture === 'point') {
        scene.launchFirework();
        setTimeout(() => scene.launchFirework(), 260);
      }
    },
    onHandMove: (dx) => {
      if (scene && dom.lightboxModal.classList.contains('hidden')) {
        scene.addHandSpin(dx * 0.55);
      }
    },
  });
}

// ---------- Boot ----------
async function boot() {
  await photoStore.init();

  scene = new ChristmasScene(dom.canvasContainer, {
    onPhotoClick: (idx) => openLightbox(idx),
  });
  syncPhotosToSceneAndUI();
  initGestureController();

  // Opening Greeting Card
  dom.enterBtn.addEventListener('click', () => {
    dom.greetingModal.classList.add('fade-out');
    dom.hud.classList.remove('hidden');
    // Launch a welcoming firework burst
    setTimeout(() => scene.launchFirework(), 350);
    setTimeout(() => scene.launchFirework(), 750);
  });

  dom.cardBtn.addEventListener('click', () => {
    dom.greetingModal.classList.remove('fade-out');
  });

  // Mode buttons
  dom.modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => switchMode(btn.dataset.mode));
  });

  // Fireworks
  dom.fireworkBtn.addEventListener('click', () => {
    scene.launchFirework();
    setTimeout(() => scene.launchFirework(), 240);
    setTimeout(() => scene.launchFirework(), 520);
  });

  // Music toggle
  dom.musicBtn.addEventListener('click', () => {
    const playing = musicBox.toggle();
    dom.musicIcon.textContent = playing ? '🎶' : '🎵';
    dom.musicLabel.textContent = playing ? '音乐开' : '音乐关';
  });

  // Gesture toggle & collapse
  dom.gestureToggleBtn.addEventListener('click', async () => {
    if (gestureCtrl.running) {
      gestureCtrl.stop();
      showToast('已关闭摄像头手势识别');
    } else {
      dom.gestureBody.classList.remove('collapsed');
      await gestureCtrl.start();
    }
  });

  // Collapse gesture panel by default on mobile so it doesn't obscure the 3D scene
  if (window.innerWidth <= 768) {
    dom.gestureBody.classList.add('collapsed');
    dom.gestureCollapseBtn.textContent = '▸';
  }

  dom.gestureCollapseBtn.addEventListener('click', () => {
    const collapsed = dom.gestureBody.classList.toggle('collapsed');
    dom.gestureCollapseBtn.textContent = collapsed ? '▸' : '▾';
  });

  // Photo Manager triggers
  dom.topPhotoBtn.addEventListener('click', openPhotoManager);
  dom.photoManagerBtn.addEventListener('click', openPhotoManager);
  dom.pmClose.addEventListener('click', closePhotoManager);
  dom.photoModalBackdrop.addEventListener('click', closePhotoManager);

  dom.photoAddInput.addEventListener('change', async (e) => {
    await handleImageFiles(e.target.files, false);
    e.target.value = '';
  });

  dom.photoReplaceInput.addEventListener('change', async (e) => {
    await handleImageFiles(e.target.files, true);
    e.target.value = '';
  });

  dom.pmResetBtn.addEventListener('click', async () => {
    await photoStore.resetToDefaults();
    syncPhotosToSceneAndUI();
    showToast('已恢复默认示例图片');
  });

  // Photo Manager Dropzone
  ['dragenter', 'dragover'].forEach((ev) => {
    dom.pmDropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      dom.pmDropzone.classList.add('dragover');
    });
  });
  ['dragleave', 'drop'].forEach((ev) => {
    dom.pmDropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      dom.pmDropzone.classList.remove('dragover');
    });
  });
  dom.pmDropzone.addEventListener('drop', async (e) => {
    await handleImageFiles(e.dataTransfer.files, false);
  });

  // Global drag & drop directly onto the 3D scene
  let dragCounter = 0;
  window.addEventListener('dragenter', (e) => {
    if (e.dataTransfer?.types?.includes('Files')) {
      dragCounter++;
      dom.dropOverlay.classList.remove('hidden');
    }
  });
  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('dragleave', () => {
    dragCounter = Math.max(0, dragCounter - 1);
    if (dragCounter === 0) dom.dropOverlay.classList.add('hidden');
  });
  window.addEventListener('drop', async (e) => {
    e.preventDefault();
    dragCounter = 0;
    dom.dropOverlay.classList.add('hidden');
    if (e.dataTransfer?.files?.length) {
      await handleImageFiles(e.dataTransfer.files, false);
    }
  });

  // Focus Photo button & Lightbox controls
  dom.focusPhotoBtn.addEventListener('click', () => openLightbox(scene.getFrontPhotoIndex()));
  dom.lightboxClose.addEventListener('click', closeLightbox);
  dom.lightboxBackdrop.addEventListener('click', closeLightbox);
  dom.lightboxPrev.addEventListener('click', () => openLightbox(lightboxIndex - 1));
  dom.lightboxNext.addEventListener('click', () => openLightbox(lightboxIndex + 1));

  // Touch swipe left/right inside Lightbox for mobile
  let touchStartX = 0;
  dom.lightboxModal.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0]?.clientX || 0;
  }, { passive: true });
  dom.lightboxModal.addEventListener('touchend', (e) => {
    const dx = (e.changedTouches[0]?.clientX || 0) - touchStartX;
    if (Math.abs(dx) > 45) {
      openLightbox(dx < 0 ? lightboxIndex + 1 : lightboxIndex - 1);
    }
  }, { passive: true });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closePhotoManager();
    } else if (!dom.lightboxModal.classList.contains('hidden')) {
      if (e.key === 'ArrowLeft') openLightbox(lightboxIndex - 1);
      if (e.key === 'ArrowRight') openLightbox(lightboxIndex + 1);
    }
  });
}

boot();
