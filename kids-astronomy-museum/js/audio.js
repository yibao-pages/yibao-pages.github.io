/**
 * 奇妙太空站 · 正规温柔普通话播音引擎 + 合成互动音效
 * 优先播放预合成的专业温柔女播音员神经网络离线录音 (assets/voice/*.mp3)
 * 同时内置柔和标准普通话系统语音平滑兜底，100% 适配科技馆离线触屏一体机
 */
const SpaceAudio = (() => {
  let ctx = null;
  let enabled = true;
  let lastKeyOrText = "welcome_enter";
  let lastDisplayText = "欢迎来到奇妙太空站。我是你的太空向导星宝，请轻轻点击屏幕上的卡片，我们一起去探索神奇的宇宙吧。";
  let preferredVoice = null;
  let speakingTimer = null;
  const audioPlayer = new Audio();
  audioPlayer.preload = "auto";

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
  }

  function loadVoices() {
    if (!("speechSynthesis" in window)) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || !voices.length) return;
    // 严格排除搞怪/机械音色，挑选端庄温柔的标准普通话女声作为兜底
    const zhVoices = voices.filter(
      (v) => /zh/i.test(v.lang) && !/Eddy|Flo|Rocko|Reed|Shelley|Grandma|Grandpa/i.test(v.name)
    );
    preferredVoice =
      zhVoices.find((v) => /Xiaoxiao|Xiaoyi|Tingting|Ting-Ting/i.test(v.name) && /Premium|Enhanced/i.test(v.name)) ||
      zhVoices.find((v) => /Xiaoxiao|Xiaoyi|Tingting|Ting-Ting/i.test(v.name)) ||
      zhVoices.find((v) => v.lang === "zh-CN") ||
      zhVoices[0] ||
      null;
  }

  if ("speechSynthesis" in window) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function setSpeakingUI(isSpeaking) {
    const avatar = document.getElementById("mascot-btn");
    const wave = document.getElementById("speech-wave");
    if (avatar) avatar.classList.toggle("speaking", isSpeaking);
    if (wave) wave.classList.toggle("active", isSpeaking);
  }

  audioPlayer.addEventListener("playing", () => setSpeakingUI(true));
  audioPlayer.addEventListener("ended", () => setSpeakingUI(false));
  audioPlayer.addEventListener("pause", () => setSpeakingUI(false));

  function fallbackWebSpeech(text) {
    if (!("speechSynthesis" in window)) {
      setSpeakingUI(false);
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "zh-CN";
      if (preferredVoice) utter.voice = preferredVoice;
      // 正规温柔播音腔参数：自然中音调(1.0) + 舒缓亲切语速(0.90)
      utter.rate = 0.9;
      utter.pitch = 1.0;
      utter.volume = 1.0;

      utter.onstart = () => setSpeakingUI(true);
      utter.onend = () => setSpeakingUI(false);
      utter.onerror = () => setSpeakingUI(false);

      setSpeakingUI(true);
      window.speechSynthesis.speak(utter);
      speakingTimer = setTimeout(() => setSpeakingUI(false), Math.max(2600, text.length * 290));
    } catch (e) {
      setSpeakingUI(false);
    }
  }

  function resolveVoiceItem(keyOrText, overrideText) {
    const manifest = typeof SpaceVoiceManifest !== "undefined" ? SpaceVoiceManifest : null;
    if (manifest) {
      if (manifest.byKey && manifest.byKey[keyOrText]) {
        return {
          src: manifest.byKey[keyOrText],
          text: overrideText || manifest.texts[keyOrText] || keyOrText,
        };
      }
      if (manifest.byText && manifest.byText[keyOrText]) {
        return {
          src: manifest.byText[keyOrText],
          text: overrideText || keyOrText,
        };
      }
    }
    return { src: null, text: overrideText || keyOrText };
  }

  /**
   * 播报温柔正规播音语音并同步底部字幕
   * @param {string} keyOrText 语音清单键名（如 "planet_earth_intro"）或直接文本
   * @param {boolean} forceReplay 是否由“重播”按钮强制触发
   */
  function speak(keyOrText, forceReplay = false) {
    const resolved = resolveVoiceItem(keyOrText);
    if (keyOrText) {
      lastKeyOrText = keyOrText;
      lastDisplayText = resolved.text;
      const el = document.getElementById("speech-text");
      if (el) el.textContent = resolved.text;
    }

    if (!enabled && !forceReplay) return;

    stopSpeech();

    if (resolved.src) {
      audioPlayer.src = resolved.src;
      audioPlayer.currentTime = 0;
      const playPromise = audioPlayer.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          fallbackWebSpeech(resolved.text);
        });
      }
      return;
    }

    fallbackWebSpeech(resolved.text);
  }

  function replay() {
    playPop();
    speak(lastKeyOrText, true);
  }

  function stopSpeech() {
    clearTimeout(speakingTimer);
    try {
      audioPlayer.pause();
      audioPlayer.currentTime = 0;
    } catch (e) {}
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingUI(false);
  }

  function toggleSound() {
    enabled = !enabled;
    if (!enabled) stopSpeech();
    else playSparkle();
    return enabled;
  }

  function isEnabled() {
    return enabled;
  }

  // ==================== 柔和童趣合成音效 ====================

  function playTone(freqStart, freqEnd, duration = 0.16, type = "sine", gainPeak = 0.16) {
    if (!enabled) return;
    ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playPop() {
    playTone(440, 720, 0.1, "sine", 0.15);
  }

  function playBoing() {
    if (!enabled) return;
    ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.26);
    osc.frequency.exponentialRampToValueAtTime(460, now + 0.35);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.37);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.39);
  }

  function playSparkle(step = 0) {
    if (!enabled) return;
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
    const base = scale[step % scale.length];
    playTone(base, base * 1.5, 0.2, "sine", 0.14);
    setTimeout(() => playTone(base * 1.25, base * 2, 0.16, "triangle", 0.1), 65);
  }

  function playBeep(high = false) {
    playTone(high ? 880 : 520, high ? 920 : 520, high ? 0.28 : 0.16, "sine", 0.14);
  }

  function playRocketLaunch() {
    if (!enabled) return;
    ensureContext();
    if (!ctx) return;
    const duration = 2.0;
    const bufferSize = ctx.sampleRate * duration;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    const now = ctx.currentTime;
    filter.frequency.setValueAtTime(200, now);
    filter.frequency.exponentialRampToValueAtTime(1200, now + 1.3);
    filter.frequency.exponentialRampToValueAtTime(320, now + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.02, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + duration);
  }

  function playFanfare() {
    if (!enabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => playTone(n, n * 1.01, 0.3, "triangle", 0.16), idx * 110);
    });
  }

  function playWhoosh() {
    playTone(260, 660, 0.24, "sine", 0.14);
  }

  return {
    ensureContext,
    speak,
    replay,
    stopSpeech,
    toggleSound,
    isEnabled,
    playPop,
    playBoing,
    playSparkle,
    playBeep,
    playRocketLaunch,
    playFanfare,
    playWhoosh,
  };
})();
