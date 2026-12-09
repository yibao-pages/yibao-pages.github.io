/**
 * 奇妙太空站 · 五大低龄儿童天文互动展项逻辑（正规温柔科普播音版）
 * 1. 星球游乐园 (solar)   - 点按太阳与八大行星趣味玩具互动
 * 2. 白天和黑夜 (daynight)- 拨动/旋转地球观察小熊猫昼夜作息
 * 3. 月亮变变变 (moon)    - 阴晴圆缺魔法变形 + 地月跳高重力对比
 * 4. 造火箭去太空 (rocket)- 自由涂装拼装火箭 + 加油 + 321倒数点火升空
 * 5. 星空动物园 (stars)   - 大触控引导连星星，点亮大熊座/狮子座/天鹅座
 */
const SpaceActivities = (() => {
  const PLANETS = [
    {
      id: "sun",
      name: "太阳",
      nick: "温暖的大火球",
      story: "我是发光发热的太阳，八大行星都围绕着我旋转，是我给地球送去了光明和温暖。",
      toyBtn: "🕶️ 给太阳戴墨镜",
      toyStory: "太阳戴上小墨镜啦。平时千万不要用眼睛直接看太阳，要保护好亮晶晶的眼睛哦。",
      introKey: "planet_sun_intro",
      toyKey: "planet_sun_toy",
    },
    {
      id: "mercury",
      name: "水星",
      nick: "跑得最快的行星",
      story: "我是个头最小的水星，离太阳最近。虽然名字里有水，但我表面一滴水也没有，到处都是环形山。",
      toyBtn: "💨 看我跑得快",
      toyStory: "看，水星跑得多快呀！它是太阳系里的跑步冠军，绕太阳转一圈只需要八十八天。",
      introKey: "planet_mercury_intro",
      toyKey: "planet_mercury_toy",
    },
    {
      id: "venus",
      name: "金星",
      nick: "夜空最亮的星",
      story: "我是金星，身上裹着厚厚的金色云层，是夜空中除了月亮以外最明亮的星星。",
      toyBtn: "✨ 一闪一闪亮晶晶",
      toyStory: "在清晨太阳升起前，或者傍晚太阳落山后，常常能在天边看到明亮的金星。",
      introKey: "planet_venus_intro",
      toyKey: "planet_venus_toy",
    },
    {
      id: "earth",
      name: "地球",
      nick: "我们美丽的家园",
      story: "我是蓝色的地球，身上有蔚蓝的海洋和绿色的森林，小朋友和可爱的大熊猫都生活在这里。",
      toyBtn: "🌧️ 浇浇水长小树",
      toyStory: "春雨轻轻落下，小树发芽了，天空还架起了美丽的彩虹。让我们一起爱护地球家园吧。",
      introKey: "planet_earth_intro",
      toyKey: "planet_earth_toy",
    },
    {
      id: "mars",
      name: "火星",
      nick: "红色的沙漠星球",
      story: "我是红彤彤的火星，表面覆盖着红色的氧化铁沙土，就像一片神秘的红色沙漠。",
      toyBtn: "🚙 派火星车寻宝",
      toyStory: "祝融号火星车出发啦，它正在红色的火星地面上慢慢行驶，为我们拍下珍贵的照片。",
      introKey: "planet_mars_intro",
      toyKey: "planet_mars_toy",
    },
    {
      id: "jupiter",
      name: "木星",
      nick: "太阳系的大个子",
      story: "我是体积最大的木星，身上的彩色条纹是流动的云带，我能装下一千三百多个地球呢。",
      toyBtn: "🌀 看看大红斑风暴",
      toyStory: "你看到的这个大红斑，其实是木星上一场已经吹了好几百年的巨大风暴。",
      introKey: "planet_jupiter_intro",
      toyKey: "planet_jupiter_toy",
    },
    {
      id: "saturn",
      name: "土星",
      nick: "戴光环的行星",
      story: "我是优雅的土星，腰间宽宽的光环，是由无数亮晶晶的冰块和岩石颗粒组成的。",
      toyBtn: "💫 转转冰雪光环",
      toyStory: "美丽的光环轻轻旋转起来了，无数细小的太空冰晶正围绕着土星跳舞呢。",
      introKey: "planet_saturn_intro",
      toyKey: "planet_saturn_toy",
    },
    {
      id: "uranus",
      name: "天王星",
      nick: "躺着转的冰行星",
      story: "我是淡蓝色的天王星，别的行星大多立着自转，而我却是侧躺着在太空里滚动的。",
      toyBtn: "🤸 侧着身子转一转",
      toyStory: "看，天王星侧着身子轻轻转动，它是一颗温度非常低的冰巨星。",
      introKey: "planet_uranus_intro",
      toyKey: "planet_uranus_toy",
    },
    {
      id: "neptune",
      name: "海王星",
      nick: "遥远的蓝色星球",
      story: "我是深蓝色的海王星，住在离太阳最遥远的地方，这里非常寒冷，还常常刮起猛烈的大风。",
      toyBtn: "🧣 围上温暖大围巾",
      toyStory: "给遥远寒冷的海王星围上温暖的围巾吧，谢谢你的爱心，小宇航员。",
      introKey: "planet_neptune_intro",
      toyKey: "planet_neptune_toy",
    },
  ];

  // ==================== 分龄分级数据（一级=小班：讲解更短、操作更简单；二级=中班/大班：完整版） ====================
  // 语音沿用现有 45 段录音资产不新增，分级体现在屏幕文字深度与互动复杂度上。
  const Fam = () => window.MomoFamily || null;
  function tier() {
    const f = Fam();
    return f ? f.tier() : 2;
  }
  function ageGroup() {
    const f = Fam();
    return f ? f.group() : null;
  }

  const PLANET_EASY = {
    sun: { story: "我是太阳，圆圆的大火球，给你们送来光和温暖。", toy: "太阳戴墨镜啦！记住，不能盯着太阳看哦。" },
    mercury: { story: "我是水星，个头最小，跑得最快。", toy: "水星跑得飞快，是跑步冠军！" },
    venus: { story: "我是金星，夜空里最亮的星星。", toy: "金星一闪一闪，亮晶晶。" },
    earth: { story: "我是地球，蓝蓝的，是我们共同的家。", toy: "下雨啦，小树发芽啦！" },
    mars: { story: "我是火星，红红的沙漠星球。", toy: "火星车出发，去火星上散步啦！" },
    jupiter: { story: "我是木星，个头最大最大。", toy: "大红斑是木星上的一场大风暴。" },
    saturn: { story: "我是土星，戴着漂亮的大光环。", toy: "光环转呀转，冰晶在跳舞。" },
    uranus: { story: "我是天王星，躺着转圈圈。", toy: "天王星侧着身子转，好有趣！" },
    neptune: { story: "我是海王星，住得最远，蓝蓝的。", toy: "给海王星围上暖暖的围巾吧。" },
  };

  const PHASE_EASY = {
    new: "月亮躲起来啦，夜空里看不见它。",
    crescent: "弯弯的月牙，像一艘小船。",
    half: "月亮亮了一半，像半块甜甜的西瓜。",
    full: "圆圆的满月像玉盘，上面住着玉兔。",
  };

  const CONST_EASY = {
    bear: "点一点发光的星星，连出一把大勺子。",
    lion: "点一点发光的星星，变出一头大狮子。",
    swan: "点一点发光的星星，变出一只白天鹅。",
  };

  const CHALLENGE = {
    solar: "⭐ 大班小任务：先点一点个头最小的水星，再点一点个头最大的木星！",
    daynight: "⭐ 大班小任务：不用按钮，自己慢慢拖动滑块，把白天变成黑夜！",
    moon: "⭐ 大班小任务：看完四种月亮，再说一说今晚的月亮像哪一种！",
    rocket: "⭐ 大班小任务：自己选一套颜色，再把能量全部加满！",
    stars: "⭐ 大班小任务：连完以后说一说，北斗七星像什么？",
  };

  function challengeHTML(zone) {
    return ageGroup() === "da" ? `<p class="zone-challenge">${CHALLENGE[zone]}</p>` : "";
  }

  const CONSTELLATIONS = [
    {
      id: "bear",
      name: "大熊座 · 北斗七星",
      emoji: "🐻",
      intro: "请顺着发光的金色圆圈，按顺序点亮星星，找出像大勺子一样的北斗七星吧。",
      doneText: "七颗明亮的星星连成了一把大勺子，它就是大熊座里的北斗七星，顺着勺口还能找到北极星呢。",
      introKey: "star_bear_intro",
      doneKey: "star_bear_done",
      stars: [
        { x: 110, y: 155 },
        { x: 195, y: 135 },
        { x: 265, y: 168 },
        { x: 340, y: 195 },
        { x: 355, y: 278 },
        { x: 468, y: 285 },
        { x: 488, y: 192 },
      ],
      extraLines: [[3, 6]],
      animalOverlay: `
        <g opacity="0.34">
          <ellipse cx="365" cy="242" rx="145" ry="88" fill="#ffb74d"/>
          <circle cx="515" cy="188" r="50" fill="#ffb74d"/>
          <circle cx="495" cy="145" r="16" fill="#ffa726"/>
          <circle cx="538" cy="148" r="16" fill="#ffa726"/>
        </g>
        <text x="485" y="206" font-size="56">🐻</text>
      `,
    },
    {
      id: "lion",
      name: "狮子座",
      emoji: "🦁",
      intro: "请跟着金色光圈一颗一颗点亮星星，看看夜空中会浮现出哪只威风的动物吧。",
      doneText: "真棒，你点亮了勇敢的狮子座！每年春天的夜晚，抬头就有机会在夜空中看到它。",
      introKey: "star_lion_intro",
      doneKey: "star_lion_done",
      stars: [
        { x: 445, y: 115 },
        { x: 385, y: 92 },
        { x: 345, y: 145 },
        { x: 375, y: 215 },
        { x: 225, y: 225 },
        { x: 145, y: 285 },
      ],
      extraLines: [[3, 5]],
      animalOverlay: `
        <g opacity="0.34">
          <circle cx="388" cy="155" r="72" fill="#ffd54f"/>
          <ellipse cx="268" cy="242" rx="115" ry="56" fill="#ffb300"/>
        </g>
        <text x="355" y="176" font-size="62">🦁</text>
      `,
    },
    {
      id: "swan",
      name: "天鹅座",
      emoji: "🦢",
      intro: "请点亮银河中的五颗星星，唤醒正在夜空中展翅飞翔的美丽天鹅吧。",
      doneText: "太美了，洁白的天鹅座张开翅膀，正沿着亮晶晶的银河轻轻飞翔呢。",
      introKey: "star_swan_intro",
      doneKey: "star_swan_done",
      stars: [
        { x: 165, y: 205 },
        { x: 295, y: 202 },
        { x: 455, y: 198 },
        { x: 295, y: 92 },
        { x: 298, y: 315 },
      ],
      extraLines: [
        [0, 1],
        [1, 2],
        [3, 1],
        [1, 4],
      ],
      customSequential: false,
      animalOverlay: `
        <g opacity="0.34">
          <polygon points="295,72 410,198 298,332 180,202" fill="#80deea"/>
        </g>
        <text x="268" y="218" font-size="60">🦢</text>
      `,
    },
  ];

  // ==================== 1. 星球游乐园 ====================
  function renderSolar(mount, ctxApi) {
    const T = tier();
    const badgeNeed = T === 1 ? 2 : 3; // 一级：认识 2 颗星即可得勋章；二级：3 颗
    let currentIdx = 3;
    let toyActive = false;
    const visited = new Set(["earth"]);

    mount.innerHTML = `
      <div class="zone-panel solar-layout" data-tier="${T}">
        <div class="planet-stage">
          <div class="planet-hero-box" id="planet-poke-area">
            <div class="planet-hero-svg" id="planet-hero-svg"></div>
            <div class="planet-tap-hint">👆 轻触星球，或点击右侧互动按钮</div>
          </div>
          <div class="planet-info-card">
            <div class="planet-title-row">
              <span class="planet-name" id="planet-name"></span>
              <span class="planet-nick" id="planet-nick"></span>
            </div>
            <p class="planet-story" id="planet-story"></p>
            <button class="planet-toy-btn" id="planet-toy-btn" type="button"></button>
            ${challengeHTML("solar")}
          </div>
        </div>
        <div class="planet-carousel" id="planet-carousel">
          ${PLANETS.map(
            (p, idx) => `
            <button class="planet-thumb ${idx === currentIdx ? "active" : ""}" data-idx="${idx}" type="button">
              <div class="planet-thumb-icon">${SpaceArt.planetSVG(p.id, "happy", false)}</div>
              <span class="planet-thumb-label">${p.name}</span>
            </button>
          `
          ).join("")}
        </div>
      </div>
    `;

    const heroSvg = mount.querySelector("#planet-hero-svg");
    const nameEl = mount.querySelector("#planet-name");
    const nickEl = mount.querySelector("#planet-nick");
    const storyEl = mount.querySelector("#planet-story");
    const toyBtn = mount.querySelector("#planet-toy-btn");
    const pokeArea = mount.querySelector("#planet-poke-area");
    const thumbs = mount.querySelectorAll(".planet-thumb");

    function storyText(p, toy) {
      if (T === 1) return toy ? PLANET_EASY[p.id].toy : PLANET_EASY[p.id].story;
      return toy ? p.toyStory : p.story;
    }

    function updateView(speakIntro = true) {
      const p = PLANETS[currentIdx];
      heroSvg.innerHTML = SpaceArt.planetSVG(p.id, toyActive ? "laugh" : "happy", toyActive);
      nameEl.textContent = p.name;
      nickEl.textContent = p.nick;
      storyEl.textContent = storyText(p, toyActive);
      toyBtn.textContent = p.toyBtn;

      thumbs.forEach((btn, i) => btn.classList.toggle("active", i === currentIdx));

      if (speakIntro) {
        SpaceAudio.speak(p.introKey);
      }
    }

    function triggerToy(ev) {
      const p = PLANETS[currentIdx];
      toyActive = !toyActive;
      heroSvg.classList.remove("boing");
      void heroSvg.offsetWidth;
      heroSvg.classList.add("boing");

      SpaceAudio.playBoing();
      const rect = pokeArea.getBoundingClientRect();
      const bx = ev && ev.clientX ? ev.clientX : rect.left + rect.width / 2;
      const by = ev && ev.clientY ? ev.clientY : rect.top + rect.height / 2;
      ctxApi.burstParticles(bx, by, 18);

      heroSvg.innerHTML = SpaceArt.planetSVG(p.id, "laugh", true);
      storyEl.textContent = storyText(p, true);
      SpaceAudio.speak(p.toyKey);

      visited.add(p.id);
      if (visited.size >= badgeNeed) {
        ctxApi.awardBadge("solar");
      }
    }

    pokeArea.addEventListener("click", triggerToy);
    toyBtn.addEventListener("click", triggerToy);

    thumbs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.idx);
        currentIdx = idx;
        toyActive = false;
        SpaceAudio.playPop();
        visited.add(PLANETS[idx].id);
        updateView(true);
        if (visited.size >= badgeNeed) {
          ctxApi.awardBadge("solar");
        }
      });
    });

    updateView(true);
  }

  // ==================== 2. 白天和黑夜 ====================
  function renderDayNight(mount, ctxApi) {
    const T = tier();
    let angle = 0;
    let triedDay = false;
    let triedNight = false;

    mount.innerHTML = `
      <div class="zone-panel">
        <div class="daynight-stage">
          <div class="dn-sky-viewport" id="dn-viewport">
            <svg viewBox="0 0 620 340" width="100%" height="100%" id="dn-svg">
              <defs>
                <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stop-color="#fff59d" stop-opacity="1"/>
                  <stop offset="55%" stop-color="#ffb300" stop-opacity="0.7"/>
                  <stop offset="100%" stop-color="#ff8f00" stop-opacity="0"/>
                </radialGradient>
              </defs>
              <circle cx="95" cy="170" r="92" fill="url(#sunGlow)"/>
              <polygon points="145,120 430,45 430,295 145,220" fill="rgba(255,238,136,0.16)"/>
              <g transform="translate(20, 95) scale(0.75)">
                ${SpaceArt.planetSVG("sun", "happy", false)}
              </g>

              <g id="dn-night-stars" opacity="0.85">
                <text x="530" y="68" font-size="22">✨</text>
                <text x="568" y="135" font-size="18">⭐</text>
                <text x="520" y="275" font-size="22">🌙</text>
                <text x="565" y="225" font-size="18">✨</text>
              </g>

              <g id="dn-earth-rot" transform="translate(410, 170)">
                <circle cx="0" cy="0" r="96" fill="#2596ff" stroke="#8be9ff" stroke-width="4"/>
                <path d="M-55 -45 Q-15 -65 10 -30 Q35 5 -20 45 Q-65 30 -55 -45 Z" fill="#4ad672"/>
                <path d="M25 -35 Q68 -20 62 32 Q35 65 18 35 Z" fill="#52df7a"/>
                <g id="panda-marker" transform="rotate(0)">
                  <rect x="-118" y="-16" width="24" height="32" rx="8" fill="#fff3d1" stroke="#ff8a3d" stroke-width="3"/>
                  <text id="panda-icon" x="-148" y="12" font-size="36">🐼</text>
                  <text id="panda-state-bubble" x="-165" y="-22" font-size="24">🎋</text>
                </g>
              </g>

              <path d="M410 74 A96 96 0 0 1 410 266 Z" fill="rgba(7, 11, 38, 0.72)" pointer-events="none"/>
              <text x="275" y="42" fill="#ffe66d" font-size="20" font-weight="900">☀️ 面向太阳 = 白天</text>
              <text x="435" y="42" fill="#a6baff" font-size="20" font-weight="900">🌙 背对太阳 = 黑夜</text>
            </svg>
          </div>

          <div class="dn-controls-box">
            <div class="dn-status-pill" id="dn-status-pill">☀️ 明亮的白天</div>
            <p style="font-size:clamp(16px,1.8vw,22px);font-weight:700;line-height:1.4;color:#dce4ff;" id="dn-desc">
              ${T === 1 ? "点一点大按钮，或者点一点画面，让地球转起来！白天小熊猫吃竹子，黑夜小熊猫睡觉觉。" : "请拖动下方圆球转转地球，观察小熊猫转到背光面时的变化。"}
            </p>
            <input type="range" min="0" max="180" value="0" class="kid-slider" id="dn-slider" aria-label="旋转地球滑块" ${T === 1 ? 'style="display:none"' : ""} />
            <div class="dn-quick-btns">
              <button class="chunky-action-btn sun-btn" id="btn-go-day" type="button">☀️ 转到白天</button>
              <button class="chunky-action-btn night-btn" id="btn-go-night" type="button">🌙 转到黑夜</button>
            </div>
            ${challengeHTML("daynight")}
          </div>
        </div>
      </div>
    `;

    const viewport = mount.querySelector("#dn-viewport");
    const slider = mount.querySelector("#dn-slider");
    const pandaMarker = mount.querySelector("#panda-marker");
    const bubble = mount.querySelector("#panda-state-bubble");
    const statusPill = mount.querySelector("#dn-status-pill");
    const descEl = mount.querySelector("#dn-desc");

    function applyAngle(deg, announce = false) {
      angle = deg;
      slider.value = String(deg);
      pandaMarker.setAttribute("transform", `rotate(${deg})`);

      const isNight = deg > 95;
      if (isNight) {
        viewport.style.background = "linear-gradient(90deg, #253678 0%, #090e2c 100%)";
        bubble.textContent = "💤";
        statusPill.textContent = "🌙 安静的黑夜 · 小熊猫休息";
        descEl.textContent = "小熊猫转到了背对太阳的一面，照不到阳光的地方变成了安静的黑夜。";
        triedNight = true;
        if (announce) {
          SpaceAudio.playSparkle(2);
          SpaceAudio.speak("dn_night");
        }
      } else {
        viewport.style.background = "linear-gradient(90deg, #4fc3f7 0%, #1b3a8a 100%)";
        bubble.textContent = "🎋";
        statusPill.textContent = "☀️ 明亮的白天 · 阳光照耀";
        descEl.textContent = "小熊猫转到了面向太阳的一面，温暖的阳光照耀大地，现在是明亮的白天。";
        triedDay = true;
        if (announce) {
          SpaceAudio.playSparkle(5);
          SpaceAudio.speak("dn_day");
        }
      }

      if (triedDay && triedNight) {
        ctxApi.awardBadge("daynight");
      }
    }

    let lastWasNight = false;
    slider.addEventListener("input", () => {
      const val = Number(slider.value);
      const nowNight = val > 95;
      const crossed = nowNight !== lastWasNight;
      lastWasNight = nowNight;
      applyAngle(val, crossed);
    });

    mount.querySelector("#btn-go-day").addEventListener("click", () => {
      lastWasNight = false;
      applyAngle(0, true);
    });

    mount.querySelector("#btn-go-night").addEventListener("click", () => {
      lastWasNight = true;
      applyAngle(180, true);
    });

    viewport.addEventListener("click", (e) => {
      ctxApi.burstParticles(e.clientX, e.clientY, 12);
      const target = angle > 95 ? 0 : 180;
      lastWasNight = target > 95;
      applyAngle(target, true);
    });

    applyAngle(0, false);
    SpaceAudio.speak("dn_intro");
  }

  // ==================== 3. 月亮变变变 & 月球大跳高 ====================
  function renderMoon(mount, ctxApi) {
    const PHASES = [
      {
        id: "new",
        voiceKey: "moon_new",
        label: "🌑 新月",
        title: "新月 · 看不见的月亮",
        desc: "月亮运行到太阳和地球中间，明亮的一面背对着我们，所以在夜空里看不见它。",
        svg: `
          <circle cx="110" cy="110" r="76" fill="#232c5c" stroke="#5b6bb0" stroke-width="4" stroke-dasharray="10 8"/>
          <text x="86" y="122" font-size="42">🌑</text>
        `,
      },
      {
        id: "crescent",
        voiceKey: "moon_crescent",
        label: "🌙 峨眉月",
        title: "峨眉月 · 弯弯像小船",
        desc: "弯弯的月牙露出细细的亮边，就像一艘弯弯的小船，轻轻挂在夜空上。",
        svg: `
          <circle cx="110" cy="110" r="76" fill="#1b224a"/>
          <path d="M110 34 A76 76 0 0 1 110 186 A48 76 0 0 0 110 34 Z" fill="#ffe66d"/>
          <text x="132" y="120" font-size="34">⛵</text>
        `,
      },
      {
        id: "half",
        voiceKey: "moon_half",
        label: "🌓 上弦月",
        title: "上弦月 · 半圆像西瓜",
        desc: "月亮亮起了半张圆圆的脸庞，就像半块切开的甜甜西瓜。",
        svg: `
          <circle cx="110" cy="110" r="76" fill="#1b224a"/>
          <path d="M110 34 A76 76 0 0 1 110 186 Z" fill="#ffe66d"/>
          <circle cx="136" cy="98" r="5" fill="#4a3508"/>
          <path d="M128 115 Q140 125 152 115" stroke="#4a3508" stroke-width="4" stroke-linecap="round" fill="none"/>
        `,
      },
      {
        id: "full",
        voiceKey: "moon_full",
        label: "🌕 满月",
        title: "满月 · 圆圆像玉盘",
        desc: "十五的月亮又大又圆，像一面明亮的玉盘，古人还想象上面住着可爱的玉兔呢。",
        svg: `
          <circle cx="110" cy="110" r="78" fill="#ffe66d" stroke="#fff7bf" stroke-width="6"/>
          <circle cx="76" cy="84" r="14" fill="#f2ca46" opacity="0.55"/>
          <circle cx="144" cy="138" r="18" fill="#f2ca46" opacity="0.5"/>
          <circle cx="88" cy="112" r="5.5" fill="#4a3508"/>
          <circle cx="122" cy="112" r="5.5" fill="#4a3508"/>
          <path d="M94 126 Q105 138 116 126" stroke="#4a3508" stroke-width="4" stroke-linecap="round" fill="none"/>
          <text x="128" y="88" font-size="42">🐰</text>
        `,
      },
    ];

    const T = tier();
    const needPhases = T === 1 ? 1 : 2; // 一级：看 1 种月相+跳高即可；二级：2 种月相+跳高
    let phaseIdx = 1;
    let phaseCount = 0;
    let jumpedMoon = false;

    mount.innerHTML = `
      <div class="zone-panel">
        <div class="moon-layout">
          <div class="moon-phase-card">
            <h3 id="moon-phase-title" class="zone-sub-heading gold"></h3>
            <svg viewBox="0 0 220 220" class="moon-svg-hero" id="moon-svg-box"></svg>
            <p id="moon-phase-desc" class="zone-body-text center"></p>
            <div class="moon-phase-btns" id="moon-phase-btns">
              ${PHASES.map(
                (p, i) => `
                <button class="phase-btn ${i === phaseIdx ? "active" : ""}" data-idx="${i}" type="button">
                  <span>${p.label}</span>
                </button>
              `
              ).join("")}
            </div>
          </div>

          <div class="moon-jump-card">
            <h3 class="zone-sub-heading cyan">🦘 地月跳高对比：轻触宇航员</h3>
            <div class="gravity-arena">
              <div class="gravity-lane earth-lane" id="lane-earth">
                <span class="lane-label">🌍 在地球上跳</span>
                <div class="jumper-sprite" id="jumper-earth">🧑‍🚀</div>
              </div>
              <div class="gravity-lane moon-lane" id="lane-moon">
                <span class="lane-label">🌕 在月球上跳</span>
                <div class="jumper-sprite" id="jumper-moon">🧑‍🚀</div>
              </div>
            </div>
            <p class="zone-hint-text">
              分别点击左右两侧的宇航员，感受地球与月球引力的不同吧！
            </p>
            ${challengeHTML("moon")}
          </div>
        </div>
      </div>
    `;

    const titleEl = mount.querySelector("#moon-phase-title");
    const svgBox = mount.querySelector("#moon-svg-box");
    const descEl = mount.querySelector("#moon-phase-desc");
    const phaseBtns = mount.querySelectorAll(".phase-btn");

    function renderPhase(speakNow = true) {
      const p = PHASES[phaseIdx];
      titleEl.textContent = p.title;
      svgBox.innerHTML = p.svg;
      descEl.textContent = T === 1 ? PHASE_EASY[p.id] : p.desc;
      phaseBtns.forEach((b, i) => b.classList.toggle("active", i === phaseIdx));
      if (speakNow) {
        SpaceAudio.playSparkle(phaseIdx + 2);
        SpaceAudio.speak(p.voiceKey);
      }
    }

    phaseBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        phaseIdx = Number(btn.dataset.idx);
        phaseCount++;
        renderPhase(true);
        if (phaseCount >= needPhases && jumpedMoon) ctxApi.awardBadge("moon");
      });
    });

    svgBox.addEventListener("click", (e) => {
      phaseIdx = (phaseIdx + 1) % PHASES.length;
      phaseCount++;
      ctxApi.burstParticles(e.clientX, e.clientY, 14);
      renderPhase(true);
      if (phaseCount >= needPhases && jumpedMoon) ctxApi.awardBadge("moon");
    });

    const jumperEarth = mount.querySelector("#jumper-earth");
    const jumperMoon = mount.querySelector("#jumper-moon");

    mount.querySelector("#lane-earth").addEventListener("click", () => {
      jumperEarth.classList.remove("jump-earth");
      void jumperEarth.offsetWidth;
      jumperEarth.classList.add("jump-earth");
      SpaceAudio.playPop();
      SpaceAudio.speak("jump_earth");
    });

    mount.querySelector("#lane-moon").addEventListener("click", (e) => {
      jumperMoon.classList.remove("jump-moon");
      void jumperMoon.offsetWidth;
      jumperMoon.classList.add("jump-moon");
      jumpedMoon = true;
      SpaceAudio.playBoing();
      ctxApi.burstParticles(e.clientX, e.clientY - 60, 16);
      SpaceAudio.speak("jump_moon");
      if (phaseCount >= needPhases) ctxApi.awardBadge("moon");
    });

    renderPhase(false);
    SpaceAudio.speak("moon_intro");
  }

  // ==================== 4. 造火箭去太空 ====================
  function renderRocket(mount, ctxApi) {
    const T = tier();
    const state = {
      noseColor: "#ff5e7e",
      bodyColor: "#ffffff",
      wingColor: "#47e5ff",
      fuel: 0,
      launching: false,
    };

    mount.innerHTML = `
      <div class="zone-panel" data-tier="${T}">
        <div class="rocket-layout">
          <div class="rocket-pad" id="rocket-pad">
            <div class="countdown-banner" id="countdown-banner">
              ${T === 1 ? "🛠️ 选颜色，拼出一支小火箭！" : "🛠️ 准备拼装小火箭"}
            </div>
            <div class="rocket-assembly" id="rocket-assembly"></div>
          </div>

          <div class="rocket-builder-controls">
            <div class="part-row">
              <span class="part-row-label">🔺 火箭头</span>
              <button class="swatch-btn selected" data-part="noseColor" data-val="#ff5e7e" style="background:#ff5e7e;">草莓红</button>
              <button class="swatch-btn" data-part="noseColor" data-val="#ffd447" style="background:#e6a800;">柠檬黄</button>
              <button class="swatch-btn" data-part="noseColor" data-val="#b57bff" style="background:#8c4ce8;">葡萄紫</button>
            </div>

            <div class="part-row">
              <span class="part-row-label">🛸 火箭肚</span>
              <button class="swatch-btn selected" data-part="bodyColor" data-val="#ffffff" style="background:#5a6b9c;">云朵白</button>
              <button class="swatch-btn" data-part="bodyColor" data-val="#70e1ff" style="background:#1c8db8;">天空蓝</button>
              <button class="swatch-btn" data-part="bodyColor" data-val="#7bf1a8" style="background:#219e59;">薄荷绿</button>
            </div>

            <div class="part-row">
              <span class="part-row-label">⚡ 小尾翼</span>
              <button class="swatch-btn selected" data-part="wingColor" data-val="#47e5ff" style="background:#179cb8;">闪电青</button>
              <button class="swatch-btn" data-part="wingColor" data-val="#ff8a3d" style="background:#d96216;">活力橙</button>
              <button class="swatch-btn" data-part="wingColor" data-val="#ff66a3" style="background:#c93471;">糖果粉</button>
            </div>

            <div style="display:flex;flex-direction:column;gap:8px;margin-top:4px;">
              <div style="display:flex;justify-content:space-between;font-weight:900;font-size:18px;">
                <span>⛽ 推进能量槽</span>
                <span id="fuel-text">0%</span>
              </div>
              <div class="fuel-bar-wrap">
                <div class="fuel-bar-fill" id="fuel-bar-fill"></div>
              </div>
            </div>

            <div style="display:flex;gap:14px;margin-top:4px;">
              <button class="giant-cta-btn small" id="btn-fuel-or-launch" type="button" style="flex:1;">
                ⛽ 点击注入推进能量
              </button>
            </div>
            ${challengeHTML("rocket")}
          </div>
        </div>
      </div>
    `;

    const rocketEl = mount.querySelector("#rocket-assembly");
    const padEl = mount.querySelector("#rocket-pad");
    const bannerEl = mount.querySelector("#countdown-banner");
    const fuelFill = mount.querySelector("#fuel-bar-fill");
    const fuelText = mount.querySelector("#fuel-text");
    const actionBtn = mount.querySelector("#btn-fuel-or-launch");

    function updateRocket(flame = false) {
      rocketEl.innerHTML = SpaceArt.rocketSVG({
        noseColor: state.noseColor,
        bodyColor: state.bodyColor,
        wingColor: state.wingColor,
        flame,
      });
    }

    mount.querySelectorAll(".swatch-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.launching) return;
        const part = btn.dataset.part;
        state[part] = btn.dataset.val;
        mount
          .querySelectorAll(`.swatch-btn[data-part="${part}"]`)
          .forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        SpaceAudio.playPop();
        updateRocket(false);
      });
    });

    actionBtn.addEventListener("click", (ev) => {
      if (state.launching) return;

      if (state.fuel < 100) {
        state.fuel = Math.min(100, state.fuel + (T === 1 ? 50 : 35)); // 一级点 2 下加满，二级 3 下
        if (state.fuel > 95) state.fuel = 100;
        fuelFill.style.width = `${state.fuel}%`;
        fuelText.textContent = `${state.fuel}%`;
        SpaceAudio.playSparkle(Math.floor(state.fuel / 25));
        ctxApi.burstParticles(ev.clientX, ev.clientY, 10);

        if (state.fuel >= 100) {
          actionBtn.innerHTML = "🚀 准备就绪！点火发射！";
          bannerEl.textContent = "✅ 能量已满，请按发射！";
          SpaceAudio.speak("rocket_fuel_full");
        } else {
          SpaceAudio.speak("rocket_fuel_more");
        }
        return;
      }

      state.launching = true;
      actionBtn.disabled = true;
      padEl.classList.add("rocket-Assembly-shake");
      updateRocket(true);

      SpaceAudio.speak("rocket_countdown");
      bannerEl.textContent = "🔥 3...";
      SpaceAudio.playBeep(false);

      setTimeout(() => {
        if (!mount.isConnected) return;
        bannerEl.textContent = "🔥 2...";
        SpaceAudio.playBeep(false);
      }, 750);

      setTimeout(() => {
        if (!mount.isConnected) return;
        bannerEl.textContent = "🔥 1...";
        SpaceAudio.playBeep(true);
      }, 1500);

      setTimeout(() => {
        if (!mount.isConnected) return;
        bannerEl.textContent = "🚀 点火升空！飞向太空！";
        padEl.classList.remove("rocket-Assembly-shake");
        rocketEl.classList.add("launching");
        SpaceAudio.playRocketLaunch();

        const rect = padEl.getBoundingClientRect();
        ctxApi.burstParticles(rect.left + rect.width / 2, rect.bottom - 50, 32);
        ctxApi.awardBadge("rocket");

        setTimeout(() => {
          if (!mount.isConnected) return;
          state.launching = false;
          state.fuel = 0;
          fuelFill.style.width = "0%";
          fuelText.textContent = "0%";
          rocketEl.style.transition = "none";
          rocketEl.classList.remove("launching");
          updateRocket(false);
          void rocketEl.offsetWidth;
          rocketEl.style.transition = "";
          actionBtn.disabled = false;
          actionBtn.innerHTML = "⛽ 再给新火箭加能量";
          bannerEl.textContent = "🎉 发射成功！可以继续拼装新火箭";
        }, 2800);
      }, 2200);
    });

    updateRocket(false);
    SpaceAudio.speak("rocket_intro");
  }

  // ==================== 5. 星空动物园（星座连线） ====================
  function renderStars(mount, ctxApi) {
    const T = tier();
    let currentConstIdx = 0;
    let litCount = 0;

    mount.innerHTML = `
      <div class="zone-panel">
        <div class="stars-layout">
          <div class="constellation-board">
            <svg viewBox="0 0 600 400" class="constellation-svg" id="const-svg"></svg>
          </div>
          <div class="constellation-Pick-list">
            <h3 class="zone-sub-heading mint">✨ 点亮星星认识星座</h3>
            <p id="const-guide-text" class="zone-body-text"></p>
            ${challengeHTML("stars")}
            <div class="const-cards-group">
              ${CONSTELLATIONS.map(
                (c, i) => `
                <button class="const-card-btn ${i === 0 ? "active" : ""}" data-idx="${i}" type="button">
                  <span class="const-emoji">${c.emoji}</span>
                  <span class="const-label">${c.name}</span>
                </button>
              `
              ).join("")}
            </div>
            <button class="secondary-kiosk-btn const-reset-btn" id="btn-replay-const" type="button">
              🔄 重新连一次这组星星
            </button>
          </div>
        </div>
      </div>
    `;

    const svgEl = mount.querySelector("#const-svg");
    const guideText = mount.querySelector("#const-guide-text");
    const cardBtns = mount.querySelectorAll(".const-card-btn");

    function drawBoard() {
      const c = CONSTELLATIONS[currentConstIdx];
      const total = c.stars.length;
      const finished = litCount >= total;

      const bgDots = Array.from({ length: 18 })
        .map((_, i) => {
          const x = (i * 97 + 43) % 580;
          const y = (i * 67 + 29) % 370;
          return `<circle cx="${x}" cy="${y}" r="2" fill="#ffffff" opacity="0.35"/>`;
        })
        .join("");

      const lines = [];
      if (c.customSequential === false) {
        (c.extraLines || []).forEach(([a, b]) => {
          if (litCount > Math.max(a, b)) {
            lines.push(
              `<line x1="${c.stars[a].x}" y1="${c.stars[a].y}" x2="${c.stars[b].x}" y2="${c.stars[b].y}" stroke="#72efdd" stroke-width="6" stroke-linecap="round"/>`
            );
          }
        });
      } else {
        for (let i = 0; i < litCount - 1; i++) {
          lines.push(
            `<line x1="${c.stars[i].x}" y1="${c.stars[i].y}" x2="${c.stars[i + 1].x}" y2="${c.stars[i + 1].y}" stroke="#72efdd" stroke-width="6" stroke-linecap="round"/>`
          );
        }
        if (finished && c.extraLines) {
          c.extraLines.forEach(([a, b]) => {
            lines.push(
              `<line x1="${c.stars[a].x}" y1="${c.stars[a].y}" x2="${c.stars[b].x}" y2="${c.stars[b].y}" stroke="#72efdd" stroke-width="5" stroke-dasharray="10 8" stroke-linecap="round"/>`
            );
          });
        }
      }

      const nodes = c.stars
        .map((s, idx) => {
          const isLit = idx < litCount;
          const isNext = idx === litCount;
          return `
            <g class="star-node-target" data-star="${idx}">
              <circle cx="${s.x}" cy="${s.y}" r="52" fill="transparent"/>
              ${
                isNext
                  ? `<circle class="star-pulse-ring" cx="${s.x}" cy="${s.y}" r="28" fill="rgba(255,212,71,0.25)" stroke="#ffd447" stroke-width="4"/>`
                  : ""
              }
              <circle cx="${s.x}" cy="${s.y}" r="${isLit ? 15 : isNext ? 16 : 11}" fill="${
            isLit ? "#ffe66d" : isNext ? "#ffd447" : "#6c7ec7"
          }" stroke="#ffffff" stroke-width="3"/>
              <text x="${s.x}" y="${s.y + 6}" text-anchor="middle" font-size="16" font-weight="900" fill="#1b1447" pointer-events="none">${
            idx + 1
          }</text>
            </g>
          `;
        })
        .join("");

      svgEl.innerHTML = `
        ${bgDots}
        ${finished ? c.animalOverlay : ""}
        ${lines.join("")}
        ${nodes}
      `;

      svgEl.querySelectorAll(".star-node-target").forEach((node) => {
        node.addEventListener("click", (ev) => {
          const idx = Number(node.dataset.star);
          if (idx >= litCount && litCount < total) {
            // 一级（小班）：点中哪颗就连到哪颗，不必严格按顺序；二级：必须逐颗按顺序点亮
            litCount = T === 1 ? idx + 1 : litCount + 1;
            SpaceAudio.playSparkle(litCount);
            ctxApi.burstParticles(ev.clientX, ev.clientY, 14);
            drawBoard();

            if (litCount >= total) {
              guideText.textContent = c.doneText;
              SpaceAudio.playFanfare();
              SpaceAudio.speak(c.doneKey);
              ctxApi.awardBadge("stars");
            }
          }
        });
      });
    }

    function selectConstellation(idx, speakIntro = true) {
      currentConstIdx = idx;
      litCount = 0;
      const c = CONSTELLATIONS[idx];
      guideText.textContent = T === 1 ? CONST_EASY[c.id] : c.intro;
      cardBtns.forEach((b, i) => b.classList.toggle("active", i === idx));
      drawBoard();
      if (speakIntro) {
        SpaceAudio.speak(c.introKey);
      }
    }

    cardBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        SpaceAudio.playPop();
        selectConstellation(Number(btn.dataset.idx), true);
      });
    });

    mount.querySelector("#btn-replay-const").addEventListener("click", () => {
      SpaceAudio.playPop();
      selectConstellation(currentConstIdx, true);
    });

    selectConstellation(0, true);
  }

  function mountZone(zoneId, mountEl, ctxApi) {
    switch (zoneId) {
      case "solar":
        renderSolar(mountEl, ctxApi);
        break;
      case "daynight":
        renderDayNight(mountEl, ctxApi);
        break;
      case "moon":
        renderMoon(mountEl, ctxApi);
        break;
      case "rocket":
        renderRocket(mountEl, ctxApi);
        break;
      case "stars":
        renderStars(mountEl, ctxApi);
        break;
    }
  }

  return {
    mountZone,
  };
})();
