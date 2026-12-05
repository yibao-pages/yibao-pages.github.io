/**
 * 奇妙太空站 · 童趣卡通星球、吉祥物与太空元素 SVG 矢量库
 * 色彩鲜明、圆润大眼睛表情，专为 3-6 岁低龄儿童认知设计
 */
const SpaceArt = (() => {
  // 可爱卡通五官生成器
  function cuteFace(cx = 100, cy = 104, mood = "happy", scale = 1) {
    const mouth =
      mood === "wow"
        ? `<ellipse cx="${cx}" cy="${cy + 14 * scale}" rx="${7 * scale}" ry="${9 * scale}" fill="#3b1728"/>`
        : mood === "laugh"
        ? `<path d="M${cx - 14 * scale} ${cy + 8 * scale} Q${cx} ${cy + 26 * scale} ${cx + 14 * scale} ${cy + 8 * scale} Z" fill="#4a1525"/>
           <ellipse cx="${cx}" cy="${cy + 16 * scale}" rx="${7 * scale}" ry="${4 * scale}" fill="#ff7aa2"/>`
        : `<path d="M${cx - 12 * scale} ${cy + 9 * scale} Q${cx} ${cy + 21 * scale} ${cx + 12 * scale} ${cy + 9 * scale}" stroke="#2d142c" stroke-width="${4 * scale}" stroke-linecap="round" fill="none"/>`;

    return `
      <g class="cute-face">
        <ellipse cx="${cx - 22 * scale}" cy="${cy + 6 * scale}" rx="${8 * scale}" ry="${4.5 * scale}" fill="#ff7aa2" opacity="0.65"/>
        <ellipse cx="${cx + 22 * scale}" cy="${cy + 6 * scale}" rx="${8 * scale}" ry="${4.5 * scale}" fill="#ff7aa2" opacity="0.65"/>
        <circle cx="${cx - 16 * scale}" cy="${cy - 4 * scale}" r="${6.5 * scale}" fill="#1f1429"/>
        <circle cx="${cx - 18 * scale}" cy="${cy - 6.5 * scale}" r="${2.5 * scale}" fill="#ffffff"/>
        <circle cx="${cx + 16 * scale}" cy="${cy - 4 * scale}" r="${6.5 * scale}" fill="#1f1429"/>
        <circle cx="${cx + 14 * scale}" cy="${cy - 6.5 * scale}" r="${2.5 * scale}" fill="#ffffff"/>
        ${mouth}
      </g>
    `;
  }

  // 吉祥物“星宝”（穿宇航服的小太空狗向导）
  function mascotSVG() {
    return `
      <svg viewBox="0 0 160 160" width="100%" height="100%">
        <defs>
          <radialGradient id="helmetGlass" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#fffdf5"/>
            <stop offset="100%" stop-color="#ffd99c"/>
          </radialGradient>
        </defs>
        <!-- 天线星星 -->
        <line x1="80" y1="8" x2="80" y2="26" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
        <circle cx="80" cy="10" r="8" fill="#ffd447"/>
        <!-- 宇航头盔外圈 -->
        <circle cx="80" cy="84" r="58" fill="#ffffff" stroke="#8be9ff" stroke-width="6"/>
        <circle cx="80" cy="84" r="46" fill="url(#helmetGlass)"/>
        <!-- 小狗垂耳 -->
        <ellipse cx="44" cy="86" rx="11" ry="20" transform="rotate(18 44 86)" fill="#e68a3e"/>
        <ellipse cx="116" cy="86" rx="11" ry="20" transform="rotate(-18 116 86)" fill="#e68a3e"/>
        <!-- 五官 -->
        <circle cx="64" cy="80" r="6.5" fill="#2b192e"/>
        <circle cx="62" cy="78" r="2.4" fill="#fff"/>
        <circle cx="96" cy="80" r="6.5" fill="#2b192e"/>
        <circle cx="94" cy="78" r="2.4" fill="#fff"/>
        <ellipse cx="80" cy="90" rx="6" ry="4.5" fill="#4a2511"/>
        <path d="M70 98 Q80 109 90 98" stroke="#4a2511" stroke-width="4" stroke-linecap="round" fill="none"/>
        <ellipse cx="54" cy="92" rx="7" ry="4" fill="#ff85a2" opacity="0.65"/>
        <ellipse cx="106" cy="92" rx="7" ry="4" fill="#ff85a2" opacity="0.65"/>
        <!-- 头盔高光 -->
        <path d="M46 56 Q62 42 84 44" stroke="#ffffff" stroke-width="6" stroke-linecap="round" fill="none" opacity="0.75"/>
      </svg>
    `;
  }

  // 太阳与八大行星卡通SVG
  function planetSVG(id, mood = "happy", extraActive = false) {
    switch (id) {
      case "sun":
        return `
          <svg viewBox="0 0 200 200" width="100%" height="100%">
            <defs>
              <radialGradient id="sunGrad" cx="40%" cy="35%" r="65%">
                <stop offset="0%" stop-color="#fff59d"/>
                <stop offset="55%" stop-color="#ffb300"/>
                <stop offset="100%" stop-color="#ff6d00"/>
              </radialGradient>
            </defs>
            <g class="${extraActive ? "sun-rays-spin" : ""}">
              ${Array.from({ length: 12 })
                .map((_, i) => {
                  const angle = i * 30;
                  return `<polygon points="100,8 90,34 110,34" fill="#ffd54f" transform="rotate(${angle} 100 100)"/>`;
                })
                .join("")}
            </g>
            <circle cx="100" cy="100" r="64" fill="url(#sunGrad)" stroke="#ffe082" stroke-width="4"/>
            ${
              extraActive
                ? `<g>
                    <rect x="64" y="82" width="30" height="18" rx="6" fill="#221933" stroke="#fff" stroke-width="2"/>
                    <rect x="106" y="82" width="30" height="18" rx="6" fill="#221933" stroke="#fff" stroke-width="2"/>
                    <line x1="94" y1="90" x2="106" y2="90" stroke="#fff" stroke-width="3"/>
                    <path d="M84 112 Q100 128 116 112 Z" fill="#5c1624"/>
                  </g>`
                : cuteFace(100, 102, mood, 1.08)
            }
          </svg>
        `;

      case "mercury":
        return `
          <svg viewBox="0 0 200 200" width="100%" height="100%">
            <defs>
              <radialGradient id="mercGrad" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stop-color="#e2e6f0"/>
                <stop offset="100%" stop-color="#8b93a8"/>
              </radialGradient>
            </defs>
            ${extraActive ? `<path d="M18 92 H48 M12 112 H44" stroke="#67ebff" stroke-width="6" stroke-linecap="round"/>` : ""}
            <circle cx="100" cy="100" r="54" fill="url(#mercGrad)"/>
            <circle cx="72" cy="70" r="9" fill="#70788c" opacity="0.55"/>
            <circle cx="128" cy="76" r="7" fill="#70788c" opacity="0.5"/>
            <circle cx="122" cy="128" r="11" fill="#70788c" opacity="0.45"/>
            <!-- 飞毛腿运动头带 -->
            <path d="M49 82 Q100 68 151 82" stroke="#ff5c8a" stroke-width="10" stroke-linecap="round" fill="none"/>
            ${cuteFace(100, 108, mood, 0.95)}
          </svg>
        `;

      case "venus":
        return `
          <svg viewBox="0 0 200 200" width="100%" height="100%">
            <defs>
              <radialGradient id="venusGrad" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stop-color="#fff0b3"/>
                <stop offset="60%" stop-color="#ffc45c"/>
                <stop offset="100%" stop-color="#e88735"/>
              </radialGradient>
            </defs>
            <circle cx="100" cy="100" r="62" fill="url(#venusGrad)"/>
            <path d="M46 76 Q100 62 154 78" stroke="#ffe799" stroke-width="10" stroke-linecap="round" fill="none" opacity="0.7"/>
            <path d="M48 128 Q100 142 152 126" stroke="#ffd275" stroke-width="9" stroke-linecap="round" fill="none" opacity="0.65"/>
            <!-- 闪亮小皇冠 -->
            <polygon points="78,42 88,24 100,36 112,24 122,42" fill="#ffe66d" stroke="#ff9900" stroke-width="2.5"/>
            ${extraActive ? `<text x="145" y="55" font-size="28">✨</text><text x="32" y="65" font-size="24">💖</text>` : ""}
            ${cuteFace(100, 104, mood, 1)}
          </svg>
        `;

      case "earth":
        return `
          <svg viewBox="0 0 200 200" width="100%" height="100%">
            <defs>
              <radialGradient id="earthGrad" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stop-color="#56dcff"/>
                <stop offset="70%" stop-color="#1e88e5"/>
                <stop offset="100%" stop-color="#1054a8"/>
              </radialGradient>
              <clipPath id="earthClip"><circle cx="100" cy="100" r="66"/></clipPath>
            </defs>
            <circle cx="100" cy="100" r="66" fill="url(#earthGrad)"/>
            <g clip-path="url(#earthClip)">
              <path d="M42 64 Q76 52 84 80 Q92 104 64 118 Q38 112 42 64 Z" fill="#52df7a"/>
              <path d="M116 58 Q158 68 156 108 Q138 142 114 128 Q104 96 116 58 Z" fill="#4ad672"/>
              <path d="M68 148 Q100 136 132 152 L132 170 L68 170 Z" fill="#e8f8ff"/>
              <path d="M52 82 Q78 76 94 84" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity="0.8"/>
            </g>
            ${
              extraActive
                ? `<g>
                    <polygon points="100,14 86,36 114,36" fill="#4ee889"/>
                    <rect x="96" y="34" width="8" height="8" fill="#8d5524"/>
                    <text x="142" y="52" font-size="24">🌈</text>
                  </g>`
                : ""
            }
            ${cuteFace(100, 105, mood, 1.05)}
          </svg>
        `;

      case "mars":
        return `
          <svg viewBox="0 0 200 200" width="100%" height="100%">
            <defs>
              <radialGradient id="marsGrad" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stop-color="#ff9770"/>
                <stop offset="65%" stop-color="#e8503a"/>
                <stop offset="100%" stop-color="#9e261b"/>
              </radialGradient>
            </defs>
            <circle cx="100" cy="100" r="58" fill="url(#marsGrad)"/>
            <ellipse cx="100" cy="48" rx="22" ry="6" fill="#fff3eb" opacity="0.85"/>
            <circle cx="68" cy="84" r="9" fill="#bd3426" opacity="0.55"/>
            <circle cx="132" cy="120" r="11" fill="#bd3426" opacity="0.5"/>
            ${
              extraActive
                ? `<g transform="translate(82, 16)">
                    <rect x="4" y="10" width="28" height="14" rx="5" fill="#ffd447"/>
                    <circle cx="10" cy="26" r="5" fill="#333"/><circle cx="26" cy="26" r="5" fill="#333"/>
                    <line x1="18" y1="2" x2="18" y2="10" stroke="#fff" stroke-width="3"/>
                    <circle cx="18" cy="2" r="3.5" fill="#47e5ff"/>
                  </g>`
                : ""
            }
            ${cuteFace(100, 105, mood, 0.98)}
          </svg>
        `;

      case "jupiter":
        return `
          <svg viewBox="0 0 200 200" width="100%" height="100%">
            <defs>
              <clipPath id="jupClip"><circle cx="100" cy="100" r="74"/></clipPath>
            </defs>
            <g clip-path="url(#jupClip)">
              <circle cx="100" cy="100" r="74" fill="#f3c68f"/>
              <rect x="20" y="44" width="160" height="16" fill="#d98952"/>
              <rect x="20" y="72" width="160" height="14" fill="#fff0d6"/>
              <rect x="20" y="114" width="160" height="18" fill="#cc7743"/>
              <rect x="20" y="144" width="160" height="14" fill="#e6a670"/>
              <!-- 大红斑风暴 -->
              <ellipse cx="132" cy="124" rx="${extraActive ? 22 : 16}" ry="${extraActive ? 14 : 10}" fill="#ff5436" stroke="#ffd2b8" stroke-width="3"/>
            </g>
            <circle cx="100" cy="100" r="74" fill="none" stroke="rgba(255,255,255,0.25)" stroke-width="3"/>
            ${cuteFace(96, 98, mood, 1.12)}
          </svg>
        `;

      case "saturn":
        return `
          <svg viewBox="0 0 220 200" width="100%" height="100%">
            <defs>
              <radialGradient id="satGrad" cx="38%" cy="32%" r="68%">
                <stop offset="0%" stop-color="#fff0a8"/>
                <stop offset="70%" stop-color="#e9b95b"/>
                <stop offset="100%" stop-color="#b88028"/>
              </radialGradient>
            </defs>
            <!-- 后半光环 -->
            <path d="M16 112 A96 30 -14 0 1 204 86" fill="none" stroke="#ffd97d" stroke-width="15" opacity="0.75"/>
            <path d="M26 110 A84 23 -14 0 1 194 88" fill="none" stroke="#ff9f68" stroke-width="7" opacity="0.75"/>
            <!-- 星球本体 -->
            <circle cx="110" cy="100" r="54" fill="url(#satGrad)"/>
            ${cuteFace(110, 102, mood, 0.98)}
            <!-- 前半光环遮罩前景 -->
            <path d="M204 86 A96 30 -14 0 1 16 112" fill="none" stroke="#ffe599" stroke-width="15"/>
            <path d="M194 88 A84 23 -14 0 1 26 110" fill="none" stroke="#ff9f68" stroke-width="6"/>
            ${extraActive ? `<text x="166" y="48" font-size="26">💎</text><text x="26" y="64" font-size="24">🧊</text>` : ""}
          </svg>
        `;

      case "uranus":
        return `
          <svg viewBox="0 0 200 200" width="100%" height="100%">
            <defs>
              <radialGradient id="uraGrad" cx="35%" cy="35%" r="68%">
                <stop offset="0%" stop-color="#b8fbff"/>
                <stop offset="70%" stop-color="#4dd6e8"/>
                <stop offset="100%" stop-color="#1ca0b8"/>
              </radialGradient>
            </defs>
            <!-- 躺着转的竖直光环 -->
            <ellipse cx="100" cy="100" rx="22" ry="86" transform="rotate(14 100 100)" fill="none" stroke="#aef7ff" stroke-width="8" opacity="0.75"/>
            <circle cx="100" cy="100" r="56" fill="url(#uraGrad)"/>
            <!-- 躺着转的可爱表情 -->
            <g transform="${extraActive ? "rotate(82 100 100)" : "rotate(68 100 100)"}">
              ${cuteFace(100, 102, mood, 0.98)}
            </g>
          </svg>
        `;

      case "neptune":
        return `
          <svg viewBox="0 0 200 200" width="100%" height="100%">
            <defs>
              <radialGradient id="nepGrad" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stop-color="#7aa6ff"/>
                <stop offset="65%" stop-color="#355ce8"/>
                <stop offset="100%" stop-color="#182b94"/>
              </radialGradient>
            </defs>
            <circle cx="100" cy="100" r="58" fill="url(#nepGrad)"/>
            <path d="M54 78 Q100 66 146 80" stroke="#9ec0ff" stroke-width="6" stroke-linecap="round" fill="none" opacity="0.7"/>
            <path d="M58 130 Q100 140 142 126" stroke="#9ec0ff" stroke-width="6" stroke-linecap="round" fill="none" opacity="0.6"/>
            ${
              extraActive
                ? `<path d="M52 134 Q100 152 148 134" stroke="#ff6b9d" stroke-width="16" stroke-linecap="round" fill="none"/>
                   <rect x="122" y="134" width="18" height="32" rx="8" fill="#ff6b9d"/>`
                : `<text x="142" y="60" font-size="24">❄️</text>`
            }
            ${cuteFace(100, 104, mood, 0.98)}
          </svg>
        `;

      default:
        return "";
    }
  }

  // 可拼装火箭 SVG（支持更换头锥颜色、舱体图案、尾翼喷射火焰）
  function rocketSVG({ noseColor = "#ff5e7e", bodyColor = "#ffffff", wingColor = "#47e5ff", flame = false }) {
    return `
      <svg viewBox="0 0 180 260" width="100%" height="100%">
        <!-- 尾焰 -->
        ${
          flame
            ? `<g class="rocket-flame">
                <path d="M64 205 Q90 268 116 205 Z" fill="#ff7b00"/>
                <path d="M74 205 Q90 248 106 205 Z" fill="#ffe652"/>
              </g>`
            : ""
        }
        <!-- 左右尾翼 -->
        <path d="M52 152 L22 198 L56 192 Z" fill="${wingColor}" stroke="#1a2456" stroke-width="4"/>
        <path d="M128 152 L158 198 L124 192 Z" fill="${wingColor}" stroke="#1a2456" stroke-width="4"/>
        <!-- 推进喷口 -->
        <rect x="66" y="190" width="48" height="16" rx="6" fill="#576574"/>
        <!-- 箭体主舱 -->
        <path d="M52 78 L128 78 L128 192 L52 192 Z" fill="${bodyColor}" stroke="#dce6ff" stroke-width="4"/>
        <!-- 头锥 -->
        <path d="M52 80 Q90 10 128 80 Z" fill="${noseColor}" stroke="#ffffff" stroke-width="3"/>
        <!-- 圆形舷窗里的星宝笑脸 -->
        <circle cx="90" cy="124" r="24" fill="#6ef2ff" stroke="#ffd447" stroke-width="6"/>
        <circle cx="82" cy="121" r="3.5" fill="#1e272e"/>
        <circle cx="98" cy="121" r="3.5" fill="#1e272e"/>
        <path d="M82 130 Q90 137 98 130" stroke="#1e272e" stroke-width="3" stroke-linecap="round" fill="none"/>
        <!-- 装饰星星贴纸 -->
        <text x="80" y="176" font-size="20">⭐</text>
      </svg>
    `;
  }

  // 大厅五大岛屿主题缩略插画
  function hubIcons() {
    return {
      solar: planetSVG("saturn", "laugh", false),
      daynight: `
        <svg viewBox="0 0 180 180" width="100%" height="100%">
          <circle cx="52" cy="54" r="30" fill="#ffd447"/>
          <circle cx="114" cy="108" r="46" fill="#2596ff"/>
          <path d="M114 62 A46 46 0 0 1 114 154 Z" fill="#192a6b"/>
          <circle cx="128" cy="96" r="10" fill="#ffe66d"/>
          <circle cx="133" cy="93" r="8" fill="#192a6b"/>
        </svg>
      `,
      moon: `
        <svg viewBox="0 0 180 180" width="100%" height="100%">
          <path d="M118 32 A62 62 0 1 0 148 130 A48 48 0 1 1 118 32 Z" fill="#ffe66d" stroke="#fff5b8" stroke-width="4"/>
          <circle cx="78" cy="96" r="4.5" fill="#3a2808"/>
          <path d="M74 108 Q84 116 94 108" stroke="#3a2808" stroke-width="4" stroke-linecap="round" fill="none"/>
          <text x="114" y="88" font-size="34">🐰</text>
        </svg>
      `,
      rocket: rocketSVG({ noseColor: "#ff5e7e", bodyColor: "#ffffff", wingColor: "#47e5ff", flame: true }),
      stars: `
        <svg viewBox="0 0 180 180" width="100%" height="100%">
          <polyline points="28,118 62,82 104,92 146,48" fill="none" stroke="#72efdd" stroke-width="5" stroke-dasharray="8 6"/>
          <circle cx="28" cy="118" r="11" fill="#ffd447"/>
          <circle cx="62" cy="82" r="11" fill="#ffd447"/>
          <circle cx="104" cy="92" r="11" fill="#ffd447"/>
          <circle cx="146" cy="48" r="13" fill="#ffe985"/>
          <text x="86" y="150" font-size="40">🐻</text>
        </svg>
      `,
    };
  }

  return {
    mascotSVG,
    planetSVG,
    rocketSVG,
    hubIcons,
  };
})();
