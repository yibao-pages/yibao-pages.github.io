/**
 * 摸摸科学岛 · 家庭层（设计方案增补项落地）
 * 1. 分龄分级：吸引屏之后选择 小班/中班/大班，存 localStorage；
 *    小班 = 一级（讲解更短、操作更简单），中班/大班 = 二级（完整讲解），大班另有「小任务」。
 *    语音沿用现有 45 段录音资产，分级体现在屏幕文字深度与互动复杂度（见 activities.js）。
 * 2. 家长角：顶栏入口弹窗，每展区陪玩提示与知识点说明，不进入儿童主流程。
 * 3. 用眼健康：连续使用满 15 分钟，星宝在全局弹窗层弹休息提示；关闭后重新计时。
 */
const MomoFamily = (() => {
  const AGE_KEY = "momo-age-group";
  const GROUPS = {
    xiao: { label: "小班", ages: "3–4 岁", tier: 1 },
    zhong: { label: "中班", ages: "4–5 岁", tier: 2 },
    da: { label: "大班", ages: "5–6 岁", tier: 2 },
  };

  // 休息计时：默认 15 分钟；可用 ?restsec=秒 覆盖（仅便于演示/验收）
  const params = new URLSearchParams(window.location.search);
  const restSecParam = Number(params.get("restsec"));
  const REST_MS = restSecParam > 0 ? restSecParam * 1000 : 15 * 60 * 1000;

  let restTimer = null;
  let sessionActive = false;
  let ageDoneCallback = null;

  const ageScreen = document.getElementById("age-screen");
  const parentModal = document.getElementById("parent-modal");
  const restModal = document.getElementById("rest-modal");
  const parentAgeLabel = document.getElementById("parent-age-label");

  // 休息弹窗里的星宝形象与底部向导同一套 SVG
  const restMascotWrap = document.getElementById("rest-mascot-wrap");
  if (restMascotWrap && typeof SpaceArt !== "undefined") {
    restMascotWrap.innerHTML = SpaceArt.mascotSVG();
  }

  // ==================== 分龄状态 ====================
  function group() {
    try {
      const g = window.localStorage.getItem(AGE_KEY);
      return GROUPS[g] ? g : null;
    } catch (e) {
      return null;
    }
  }

  function tier() {
    const g = group();
    return g ? GROUPS[g].tier : 2; // 未选择时按完整版，保证原有体验不变
  }

  function isDa() {
    return group() === "da";
  }

  function needsAgeSelection() {
    return !group();
  }

  function refreshParentAgeLabel() {
    if (!parentAgeLabel) return;
    const g = group();
    parentAgeLabel.textContent = g
      ? `${GROUPS[g].label}（${GROUPS[g].ages}）`
      : "尚未选择（下次进入时会先选年龄）";
  }

  function showAgeScreen(onDone) {
    ageDoneCallback = typeof onDone === "function" ? onDone : null;
    ageScreen.classList.add("active");
  }

  function hideAgeScreen() {
    ageScreen.classList.remove("active");
  }

  ageScreen.querySelectorAll(".age-option").forEach((btn) => {
    btn.addEventListener("click", () => {
      const g = btn.dataset.age;
      if (!GROUPS[g]) return;
      try {
        window.localStorage.setItem(AGE_KEY, g);
      } catch (e) {}
      if (typeof SpaceAudio !== "undefined") SpaceAudio.playFanfare();
      refreshParentAgeLabel();
      hideAgeScreen();
      const cb = ageDoneCallback;
      ageDoneCallback = null;
      if (cb) cb();
    });
  });

  // ==================== 家长角 ====================
  function openParent() {
    refreshParentAgeLabel();
    parentModal.classList.remove("hidden");
    if (typeof SpaceAudio !== "undefined") SpaceAudio.playPop();
  }

  function closeParent() {
    parentModal.classList.add("hidden");
  }

  document.getElementById("btn-parent-corner").addEventListener("click", openParent);
  document.getElementById("btn-parent-close").addEventListener("click", () => {
    if (typeof SpaceAudio !== "undefined") SpaceAudio.playPop();
    closeParent();
  });
  document.getElementById("btn-parent-done").addEventListener("click", () => {
    if (typeof SpaceAudio !== "undefined") SpaceAudio.playPop();
    closeParent();
  });
  document.getElementById("btn-parent-reselect").addEventListener("click", () => {
    closeParent();
    // 重新选择：选完直接回到当前页面（展区会在下次进入时按新年龄分级）
    showAgeScreen(null);
  });

  // ==================== 用眼健康休息提示 ====================
  function startSessionTimer() {
    sessionActive = true;
    clearTimeout(restTimer);
    restTimer = setTimeout(showRestModal, REST_MS);
  }

  function stopSessionTimer() {
    sessionActive = false;
    clearTimeout(restTimer);
    restTimer = null;
    hideRestModal();
  }

  function showRestModal() {
    if (!sessionActive && !params.get("shot")) return;
    restModal.classList.remove("hidden");
    if (typeof SpaceAudio !== "undefined") {
      SpaceAudio.speak("小眼睛累啦，和星宝一起休息一下吧。看看远方，眨眨眼睛，休息好了再继续玩。");
    }
  }

  function hideRestModal() {
    restModal.classList.add("hidden");
  }

  document.getElementById("btn-rest-done").addEventListener("click", () => {
    if (typeof SpaceAudio !== "undefined") SpaceAudio.playPop();
    hideRestModal();
    // 关闭后重新计时：再满 15 分钟会再次提醒
    if (sessionActive) startSessionTimer();
  });

  document.addEventListener("visibilitychange", () => {
    if (!sessionActive) return;
    if (document.hidden) {
      clearTimeout(restTimer);
    } else if (restModal.classList.contains("hidden")) {
      startSessionTimer();
    }
  });

  refreshParentAgeLabel();

  return {
    group,
    tier,
    isDa,
    needsAgeSelection,
    showAgeScreen,
    hideAgeScreen,
    openParent,
    closeParent,
    startSessionTimer,
    stopSessionTimer,
    showRestModal,
    hideRestModal,
    REST_MS,
    GROUPS,
  };
})();

// 顶层 const 不会自动挂到 window，这里显式暴露给 app.js / activities.js 跨文件调用
window.MomoFamily = MomoFamily;

/**
 * 验收/演示驱动（仅当 URL 带 ?shot= 时生效，正常访问无任何影响）
 * 用法：?shot=attract|age|hub|solar|parent|rest
 * 会把关键尺寸测量结果写入 #measure-report，便于无头渲染核对规格数值。
 */
(() => {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get("shot");
  if (!shot) return;

  function measure() {
    const out = {};
    const btns = Array.from(document.querySelectorAll(".kiosk-icon-btn:not(.hidden)"));
    out.topbarIconBtnHeights = btns.map((b) => Math.round(b.getBoundingClientRect().height));
    const right = document.querySelector(".topbar-right");
    if (right) out.topbarRightGap = getComputedStyle(right).gap;
    const parentBtn = document.getElementById("btn-parent-corner");
    if (parentBtn) out.parentBtnHeight = Math.round(parentBtn.getBoundingClientRect().height);
    const chunky = document.querySelector(".chunky-action-btn");
    if (chunky) {
      const r = chunky.getBoundingClientRect();
      out.chunkyBtnSize = [Math.round(r.width), Math.round(r.height)];
      out.chunkyMinHeight = getComputedStyle(chunky).minHeight;
      out.chunkyPadding = getComputedStyle(chunky).padding;
    }
    const toyBtn = document.getElementById("planet-toy-btn");
    if (toyBtn) out.toyBtnHeight = Math.round(toyBtn.getBoundingClientRect().height);
    const cta = document.querySelector(".giant-cta-btn");
    if (cta) {
      const r = cta.getBoundingClientRect();
      out.ctaSize = [Math.round(r.width), Math.round(r.height)];
    }
    const storyEl = document.getElementById("planet-story");
    if (storyEl) out.planetStory = storyEl.textContent;
    const sliderEl = document.getElementById("dn-slider");
    if (sliderEl) out.dnSliderDisplay = getComputedStyle(sliderEl).display;
    const firstRow = document.querySelector(".part-row");
    if (firstRow) {
      out.rocketSwatchesVisible = Array.from(firstRow.querySelectorAll(".swatch-btn")).filter(
        (b) => getComputedStyle(b).display !== "none"
      ).length;
    }
    const guideEl = document.getElementById("const-guide-text");
    if (guideEl) out.constGuide = guideEl.textContent;
    out.challengeVisible = Array.from(document.querySelectorAll(".zone-challenge")).some(
      (el) => el.offsetParent !== null
    );
    out.ageGroup = MomoFamily.group();
    out.ageTier = MomoFamily.tier();
    out.restModalVisible = !document.getElementById("rest-modal").classList.contains("hidden");
    out.parentModalVisible = !document.getElementById("parent-modal").classList.contains("hidden");
    out.ageScreenVisible = document.getElementById("age-screen").classList.contains("active");
    const as = document.getElementById("attract-screen");
    out.attractActive = as.classList.contains("active");
    out.attractOpacity = getComputedStyle(as).opacity;
    out.hubActive = document.getElementById("hub-screen").classList.contains("active");
    out.activityActive = document.getElementById("activity-screen").classList.contains("active");
    let el = document.getElementById("measure-report");
    if (!el) {
      el = document.createElement("pre");
      el.id = "measure-report";
      el.style.cssText = "position:fixed;left:0;bottom:0;z-index:999;background:#000;color:#0f0;font-size:12px;padding:4px;";
      document.body.appendChild(el);
    }
    el.textContent = "MEASURE " + JSON.stringify(out);
  }

  function clickStart() {
    const btn = document.getElementById("start-journey-btn");
    if (btn) btn.click();
  }

  // 无头虚拟时钟下 CSS 过渡/动画会被定格在中间帧，验收截图时禁用（仅 ?shot 模式，不影响正常访问）
  const killTransition = document.createElement("style");
  killTransition.textContent =
    "*,*::before,*::after{animation:none !important;transition:none !important}";
  document.head.appendChild(killTransition);

  window.addEventListener("load", () => {
    setTimeout(() => {
      try {
        if (shot === "attract") {
          // 保持吸引屏原样
        } else if (shot === "age") {
          MomoFamily.showAgeScreen(null);
        } else if (
          shot === "hub" ||
          shot === "solar" ||
          shot === "parent" ||
          shot === "rest" ||
          shot === "restauto" ||
          shot.indexOf("zone-") === 0
        ) {
          const presetAge = params.get("age");
          if (presetAge && MomoFamily.GROUPS[presetAge]) {
            try {
              window.localStorage.setItem("momo-age-group", presetAge);
            } catch (e) {}
          } else if (!MomoFamily.group()) {
            try {
              window.localStorage.setItem("momo-age-group", "zhong");
            } catch (e) {}
          }
          clickStart();
          setTimeout(() => {
            if (shot === "solar" || shot.indexOf("zone-") === 0) {
              const zone = shot === "solar" ? "solar" : shot.slice(5);
              const card = document.querySelector(`.island-card[data-target="${zone}"]`);
              if (card) card.click();
            } else if (shot === "parent") {
              MomoFamily.openParent();
            } else if (shot === "rest") {
              MomoFamily.startSessionTimer();
              MomoFamily.showRestModal();
            }
            // restauto：什么都不点，等 ?restsec= 设定的休息计时自己触发
            setTimeout(measure, shot === "restauto" ? 4500 : 500);
          }, 700);
          return;
        }
      } catch (e) {}
      setTimeout(measure, 500);
    }, 600);
  });
})();
