/**
 * 奇妙太空站 · 科技馆触屏主控与粒子特效引擎
 * 包含：
 *  - 背景互动星空（随便点空白夜空也会划过彩色小流星！）
 *  - 星星烟花粒子画布
 *  - 5枚太空勋章收集与毕业烟花盛典
 *  - 科技馆无人值守待机吸引屏（Attract Mode，60秒无操作自动归位）
 *  - 一键全屏展项模式（Fullscreen Kiosk API）
 */
(() => {
  const IDLE_TIMEOUT_MS = 60000; // 60秒无人触碰自动回到待机吸引屏，迎接下一位小朋友
  let idleTimer = null;
  let currentZone = null;
  let celebrationShown = false;
  const earnedBadges = new Set();

  // DOM 引用
  const attractScreen = document.getElementById("attract-screen");
  const startBtn = document.getElementById("start-journey-btn");
  const hubScreen = document.getElementById("hub-screen");
  const activityScreen = document.getElementById("activity-screen");
  const activityMount = document.getElementById("activity-mount");
  const btnHome = document.getElementById("btn-home");
  const brandBadge = document.getElementById("brand-badge");
  const btnReplay = document.getElementById("btn-replay-voice");
  const btnSound = document.getElementById("btn-toggle-sound");
  const soundIcon = document.getElementById("sound-icon");
  const soundLabel = document.getElementById("sound-label");
  const btnFullscreen = document.getElementById("btn-fullscreen");
  const btnReset = document.getElementById("btn-reset-kiosk");
  const mascotBtn = document.getElementById("mascot-btn");
  const celebrationModal = document.getElementById("celebration-modal");

  // 注入矢量插画（吉祥物、待机屏星球、大厅五大岛屿）
  document.getElementById("mascot-svg-wrap").innerHTML = SpaceArt.mascotSVG();
  document.getElementById("attract-saturn").innerHTML = SpaceArt.planetSVG("saturn", "laugh", true);
  document.getElementById("attract-earth").innerHTML = SpaceArt.planetSVG("earth", "happy", true);
  document.getElementById("attract-rocket").innerHTML = SpaceArt.rocketSVG({
    noseColor: "#ff5e7e",
    bodyColor: "#ffffff",
    wingColor: "#ffd447",
    flame: true,
  });

  const icons = SpaceArt.hubIcons();
  Object.keys(icons).forEach((key) => {
    const el = document.getElementById(`hub-art-${key}`);
    if (el) el.innerHTML = icons[key];
  });

  // ==================== 背景星空 + 彩色粒子画布 ====================
  const starCanvas = document.getElementById("starfield-canvas");
  const fxCanvas = document.getElementById("fx-canvas");
  const sCtx = starCanvas.getContext("2d");
  const fCtx = fxCanvas.getContext("2d");

  let stars = [];
  let meteors = [];
  let particles = [];

  function resizeCanvases() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    starCanvas.width = vw * dpr;
    starCanvas.height = vh * dpr;
    fxCanvas.width = vw * dpr;
    fxCanvas.height = vh * dpr;
    sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const starCount = vw < 600 ? 50 : 85;
    stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * vw,
      y: Math.random() * vh,
      r: Math.random() * 2.2 + 0.8,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.03 + 0.01,
    }));
  }

  window.addEventListener("resize", resizeCanvases);
  window.addEventListener("orientationchange", () => setTimeout(resizeCanvases, 150));
  resizeCanvases();

  function burstParticles(x, y, count = 18) {
    const px = typeof x === "number" && x > 0 ? x : window.innerWidth / 2;
    const py = typeof y === "number" && y > 0 ? y : window.innerHeight / 2;
    const palette = ["#ffd447", "#ff66a3", "#47e5ff", "#4ee889", "#ffffff", "#ff9f43"];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = Math.random() * 5.5 + 2.2;
      particles.push({
        x: px,
        y: py,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        size: Math.random() * 6 + 3.5,
        color: palette[i % palette.length],
        alpha: 1,
        life: Math.random() * 26 + 24,
      });
    }
  }

  function spawnMeteor(x, y) {
    meteors.push({
      x,
      y,
      vx: 6 + Math.random() * 4,
      vy: 3 + Math.random() * 3,
      life: 28,
    });
  }

  // 点击背景空白星空也能触发小流星和叮咚音，满足低龄儿童好奇探索
  starCanvas.addEventListener("pointerdown", (e) => {
    spawnMeteor(e.clientX - 40, e.clientY - 20);
    burstParticles(e.clientX, e.clientY, 10);
    SpaceAudio.playSparkle(Math.floor(Math.random() * 8));
  });

  function renderLoop() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    // 1. 绘制呼吸闪烁星空
    sCtx.clearRect(0, 0, vw, vh);
    for (const st of stars) {
      st.phase += st.speed;
      const alpha = 0.35 + 0.65 * Math.abs(Math.sin(st.phase));
      sCtx.fillStyle = `rgba(255, 250, 220, ${alpha.toFixed(2)})`;
      sCtx.beginPath();
      sCtx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      sCtx.fill();
    }

    // 流星尾迹
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      sCtx.strokeStyle = `rgba(255, 230, 120, ${m.life / 28})`;
      sCtx.lineWidth = 3;
      sCtx.beginPath();
      sCtx.moveTo(m.x, m.y);
      sCtx.lineTo(m.x - m.vx * 5, m.y - m.vy * 5);
      sCtx.stroke();
      m.x += m.vx;
      m.y += m.vy;
      m.life--;
      if (m.life <= 0) meteors.splice(i, 1);
    }

    // 2. 绘制前景庆祝粒子
    fCtx.clearRect(0, 0, vw, vh);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.14; // 柔和重力
      p.life--;
      p.alpha = Math.max(0, p.life / 45);

      fCtx.save();
      fCtx.globalAlpha = p.alpha;
      fCtx.fillStyle = p.color;
      fCtx.beginPath();
      fCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      fCtx.fill();
      fCtx.restore();

      if (p.life <= 0) particles.splice(i, 1);
    }

    requestAnimationFrame(renderLoop);
  }
  requestAnimationFrame(renderLoop);

  // ==================== 勋章与展区导航 ====================
  function updateBadgeUI() {
    document.querySelectorAll(".badge-slot").forEach((slot) => {
      const zone = slot.dataset.zone;
      slot.classList.toggle("earned", earnedBadges.has(zone));
    });
    ["solar", "daynight", "moon", "rocket", "stars"].forEach((zone) => {
      const check = document.getElementById(`check-${zone}`);
      if (check) check.classList.toggle("show", earnedBadges.has(zone));
    });
  }

  function awardBadge(zoneId) {
    if (earnedBadges.has(zoneId)) return;
    earnedBadges.add(zoneId);
    updateBadgeUI();
    SpaceAudio.playFanfare();
    burstParticles(window.innerWidth / 2, 70, 28);

    if (earnedBadges.size === 5 && !celebrationShown) {
      celebrationShown = true;
      setTimeout(() => {
        celebrationModal.classList.remove("hidden");
        SpaceAudio.playFanfare();
        burstParticles(window.innerWidth * 0.3, window.innerHeight * 0.4, 34);
        burstParticles(window.innerWidth * 0.7, window.innerHeight * 0.4, 34);
        SpaceAudio.speak("celebration_all");
      }, 1200);
    }
  }

  function goHub(announce = true) {
    currentZone = null;
    activityMount.innerHTML = "";
    activityScreen.classList.remove("active");
    hubScreen.classList.add("active");
    hubScreen.scrollTop = 0;
    btnHome.classList.add("hidden");
    brandBadge.classList.remove("hidden");
    if (announce) {
      SpaceAudio.speak("hub_return");
    }
  }

  function openZone(zoneId) {
    currentZone = zoneId;
    hubScreen.classList.remove("active");
    activityScreen.classList.add("active");
    activityScreen.scrollTop = 0;
    btnHome.classList.remove("hidden");
    brandBadge.classList.add("hidden");

    SpaceActivities.mountZone(zoneId, activityMount, {
      awardBadge,
      burstParticles,
    });
  }

  document.querySelectorAll(".island-card").forEach((card) => {
    card.addEventListener("click", (e) => {
      SpaceAudio.playPop();
      burstParticles(e.clientX, e.clientY, 14);
      openZone(card.dataset.target);
    });
  });

  // 顶部勋章槽也可直接点击跳转到对应展区
  document.querySelectorAll(".badge-slot").forEach((slot) => {
    slot.addEventListener("click", () => {
      SpaceAudio.playPop();
      openZone(slot.dataset.zone);
    });
  });

  btnHome.addEventListener("click", () => {
    SpaceAudio.playPop();
    goHub(true);
  });

  // ==================== 科技馆展项控制功能 ====================
  function enterHubAfterGate() {
    goHub(false);
    SpaceAudio.speak("welcome_enter");
    // 进入主流程后开始用眼健康计时（连续使用 15 分钟弹休息提示）
    if (window.MomoFamily) MomoFamily.startSessionTimer();
  }

  function enterFromAttract(e) {
    if (!attractScreen.classList.contains("active")) return;
    SpaceAudio.ensureContext();
    SpaceAudio.playFanfare();
    if (e && e.clientX) burstParticles(e.clientX, e.clientY, 26);
    attractScreen.classList.remove("active");
    // 增补流程：吸引屏之后先过分龄选择（已选过年龄则直接进大厅）
    if (window.MomoFamily && MomoFamily.needsAgeSelection()) {
      MomoFamily.showAgeScreen(enterHubAfterGate);
      SpaceAudio.speak("小朋友，你上小班、中班还是大班呀？请爸爸妈妈帮忙，在屏幕上选一选吧。");
    } else {
      enterHubAfterGate();
    }
    resetIdleTimer();
  }

  attractScreen.addEventListener("click", enterFromAttract);
  startBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    enterFromAttract(e);
  });

  function resetKioskToAttract() {
    SpaceAudio.stopSpeech();
    if (window.MomoFamily) MomoFamily.stopSessionTimer();
    earnedBadges.clear();
    celebrationShown = false;
    celebrationModal.classList.add("hidden");
    updateBadgeUI();
    goHub(false);
    attractScreen.classList.add("active");
  }

  function resetIdleTimer() {
    clearTimeout(idleTimer);
    if (!attractScreen.classList.contains("active")) {
      idleTimer = setTimeout(() => {
        resetKioskToAttract();
      }, IDLE_TIMEOUT_MS);
    }
  }

  ["pointerdown", "pointermove", "keydown", "touchstart"].forEach((evt) => {
    window.addEventListener(evt, resetIdleTimer, { passive: true });
  });

  btnReplay.addEventListener("click", () => {
    SpaceAudio.replay();
  });

  const mascotTipKeys = ["tip_0", "tip_1", "tip_2", "tip_3"];
  let tipIdx = 0;

  mascotBtn.addEventListener("click", (e) => {
    SpaceAudio.playBoing();
    burstParticles(e.clientX, e.clientY, 12);
    SpaceAudio.speak(mascotTipKeys[tipIdx % mascotTipKeys.length]);
    tipIdx++;
  });

  btnSound.addEventListener("click", () => {
    const on = SpaceAudio.toggleSound();
    soundIcon.textContent = on ? "🎵" : "🔇";
    soundLabel.textContent = on ? "声音开" : "已静音";
  });

  // iOS iPhone Safari 不支持全屏 API 时自动隐藏全屏按钮，为手机顶部栏留出更宽裕空间
  const docEl = document.documentElement;
  const canFullscreen = Boolean(docEl.requestFullscreen || docEl.webkitRequestFullscreen);
  if (!canFullscreen && btnFullscreen) {
    btnFullscreen.classList.add("hidden");
  }

  btnFullscreen.addEventListener("click", () => {
    SpaceAudio.playPop();
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (!fsEl) {
      if (docEl.requestFullscreen) {
        docEl.requestFullscreen().catch(() => {});
      } else if (docEl.webkitRequestFullscreen) {
        docEl.webkitRequestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
    }
  });

  btnReset.addEventListener("click", () => {
    SpaceAudio.playPop();
    resetKioskToAttract();
  });

  document.getElementById("btn-close-celebration").addEventListener("click", () => {
    SpaceAudio.playPop();
    celebrationModal.classList.add("hidden");
  });

  document.getElementById("btn-finish-turn").addEventListener("click", () => {
    SpaceAudio.playPop();
    resetKioskToAttract();
  });

  // 禁用科技馆触屏长按右键菜单，防止儿童误触跳出系统菜单
  window.addEventListener("contextmenu", (e) => e.preventDefault());
})();
