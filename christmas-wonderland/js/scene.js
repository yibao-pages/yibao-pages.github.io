import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

function createGlowTexture(inner = 'rgba(255,255,255,1)', mid = 'rgba(255,242,200,0.75)', outer = 'rgba(255,210,120,0)') {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.3, mid);
  grad.addColorStop(1, outer);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFivePointStarGeometry(outerR = 0.85, innerR = 0.36, depth = 0.24) {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

function createStripedCanopyTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const stripes = 16;
  const w = canvas.width / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#b91c26' : '#f7eed9';
    ctx.fillRect(i * w, 0, w, canvas.height);
  }
  // Gold trim at bottom edge
  ctx.fillStyle = '#f6d365';
  ctx.fillRect(0, canvas.height - 14, canvas.width, 14);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

function createSkyGradientTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#030614');
  grad.addColorStop(0.28, '#08122b');
  grad.addColorStop(0.52, '#0f2447');
  grad.addColorStop(0.72, '#173459');
  grad.addColorStop(0.88, '#1e3554');
  grad.addColorStop(1.0, '#0c162b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 512);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class ChristmasScene {
  constructor(container, { onPhotoClick } = {}) {
    this.container = container;
    this.onPhotoClick = onPhotoClick;

    this.mode = 'tree'; // 'tree' | 'ring' | 'heart'
    this.clock = new THREE.Clock();
    this.elapsed = 0;

    this.photoGroups = [];
    this.photoHitMeshes = [];
    this.photosData = [];

    this.handSpinVelocity = 0;
    this.ringAngle = 0;

    this.fireworks = [];
    this.shootingStars = [];
    this.snowParticles = null;
    this.ambientSparkles = null;
    this.ferrisWheelGroup = null;
    this.carouselGroup = null;
    this.carouselHorses = [];
    this.auroraMeshes = [];
    this.treeSolidGroup = null;
    this.treeStarGroup = null;
    this.treeLightBulbs = [];
    this.sleighGroup = null;
    this.castleFlags = [];

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this._pointerDownPos = { x: 0, y: 0 };

    this._initRenderer();
    this._initLighting();
    this._initSkyAndAurora();
    this._initMountainsAndForest();
    this._initEnvironment();
    this._initVillageCabins();
    this._initCastle();
    this._initFerrisWheel();
    this._initCarousel();
    this._initSolidChristmasTree();
    this._initGiftsAndCharacters();
    this._initMagicParticles();
    this._initSnowAndSparkles();
    this._bindEvents();

    this._animate();
  }

  _initRenderer() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    const isPortrait = width / height < 0.85;
    const isMobile = width <= 768;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x050b1c);
    this.scene.fog = new THREE.FogExp2(0x0b1730, 0.0085);

    this.camera = new THREE.PerspectiveCamera(isPortrait ? 58 : 47, width / height, 0.1, 360);
    this.camera.position.set(0, isPortrait ? 9.4 : 8.6, isPortrait ? 33.0 : 25.0);

    this.renderer = new THREE.WebGLRenderer({ antialias: !isMobile, powerPreference: 'high-performance' });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.container.appendChild(this.renderer.domElement);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.65, 0.55, 0.28);
    this.composer.addPass(this.bloomPass);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.055;
    this.controls.target.set(0, 5.4, 0);
    this.controls.minDistance = 8;
    this.controls.maxDistance = 60;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.025;

    this.glowTex = createGlowTexture();
  }

  _initLighting() {
    const hemi = new THREE.HemisphereLight(0x9ec5ff, 0x1b2640, 0.95);
    this.scene.add(hemi);

    const moonDir = new THREE.DirectionalLight(0xdbeafe, 0.85);
    moonDir.position.set(-22, 32, -26);
    this.scene.add(moonDir);

    const warmFront = new THREE.DirectionalLight(0xffe7ba, 0.72);
    warmFront.position.set(14, 18, 20);
    this.scene.add(warmFront);

    this.treeLight = new THREE.PointLight(0xffcb66, 4.5, 30, 1.4);
    this.treeLight.position.set(0, 6.2, 0);
    this.scene.add(this.treeLight);

    const treeTopLight = new THREE.PointLight(0xfff1a8, 2.8, 18, 1.5);
    treeTopLight.position.set(0, 13.0, 0);
    this.scene.add(treeTopLight);

    const castleLight = new THREE.PointLight(0xffca6b, 4.2, 48, 1.35);
    castleLight.position.set(9, 11, -21);
    this.scene.add(castleLight);

    const carouselLight = new THREE.PointLight(0xffb85c, 2.6, 22, 1.5);
    carouselLight.position.set(-14, 4.5, -5);
    this.scene.add(carouselLight);

    const villageLight = new THREE.PointLight(0xffb35c, 2.2, 24, 1.5);
    villageLight.position.set(-16, 4.0, -18);
    this.scene.add(villageLight);
  }

  _initSkyAndAurora() {
    // Rich gradient night sky dome
    const skyGeo = new THREE.SphereGeometry(185, 32, 24);
    const skyMat = new THREE.MeshBasicMaterial({
      map: createSkyGradientTexture(),
      side: THREE.BackSide,
      fog: false,
    });
    this.scene.add(new THREE.Mesh(skyGeo, skyMat));

    // Dense starfield
    const starCount = 1800;
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);
    const palette = [
      new THREE.Color(0xffffff),
      new THREE.Color(0xffe9ad),
      new THREE.Color(0x93c5fd),
      new THREE.Color(0xfbcfe8),
    ];

    for (let i = 0; i < starCount; i++) {
      const r = 95 + Math.random() * 75;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.48;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi) + 5;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const c = palette[i % palette.length];
      starCol[i * 3] = c.r;
      starCol[i * 3 + 1] = c.g;
      starCol[i * 3 + 2] = c.b;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.9,
      map: this.glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
    this.scene.add(new THREE.Points(starGeo, starMat));

    // Glowing Full Moon + Soft Halo
    const moonGroup = new THREE.Group();
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(3.2, 32, 32),
      new THREE.MeshBasicMaterial({ color: 0xfff6d6, fog: false })
    );
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowTexture('rgba(255,246,210,0.65)', 'rgba(186,230,253,0.22)', 'rgba(186,230,253,0)'),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    );
    halo.scale.set(22, 22, 1);
    moonGroup.add(moon, halo);
    moonGroup.position.set(-34, 34, -76);
    this.scene.add(moonGroup);

    // Multi-layered Aurora Borealis Curtains
    const auroraConfigs = [
      { y: 26, z: -64, rotY: 0.12, c1: '#10b981', c2: '#22d3ee', c3: '#34d399', speed: 0.36, amp: 3.2, opacity: 0.45 },
      { y: 31, z: -72, rotY: -0.1, c1: '#8b5cf6', c2: '#2dd4bf', c3: '#ec4899', speed: 0.25, amp: 3.8, opacity: 0.38 },
      { y: 23, z: -56, rotY: 0.22, c1: '#34d399', c2: '#38bdf8', c3: '#a78bfa', speed: 0.44, amp: 2.5, opacity: 0.32 },
    ];

    auroraConfigs.forEach((cfg, idx) => {
      const geo = new THREE.PlaneGeometry(145, 22, 64, 10);
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 128;
      const ctx = canvas.getContext('2d');

      const grad = ctx.createLinearGradient(0, 0, 512, 0);
      grad.addColorStop(0.0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.2, cfg.c1);
      grad.addColorStop(0.5, cfg.c2);
      grad.addColorStop(0.8, cfg.c3);
      grad.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 128);

      // Vertical aurora curtain rays
      for (let r = 0; r < 60; r++) {
        const rx = (r / 60) * 512;
        ctx.fillStyle = `rgba(255,255,255,${0.05 + (r % 4) * 0.04})`;
        ctx.fillRect(rx, 0, 3, 128);
      }

      // Soft vertical fade mask
      ctx.globalCompositeOperation = 'destination-in';
      const vGrad = ctx.createLinearGradient(0, 0, 0, 128);
      vGrad.addColorStop(0.0, 'rgba(0,0,0,0)');
      vGrad.addColorStop(0.35, 'rgba(0,0,0,0.85)');
      vGrad.addColorStop(0.75, 'rgba(0,0,0,0.55)');
      vGrad.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = vGrad;
      ctx.fillRect(0, 0, 512, 128);

      const tex = new THREE.CanvasTexture(canvas);
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: cfg.opacity,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(0, cfg.y, cfg.z);
      mesh.rotation.x = 0.28 + idx * 0.06;
      mesh.rotation.y = cfg.rotY;
      mesh.userData = {
        basePositions: Float32Array.from(geo.attributes.position.array),
        speed: cfg.speed,
        amp: cfg.amp,
        phase: idx * 2.1,
      };
      this.scene.add(mesh);
      this.auroraMeshes.push(mesh);
    });

    // Flying Santa Sleigh Silhouette + Sparkle Trail in the sky (visible in reference video!)
    this.sleighGroup = new THREE.Group();
    const silMat = new THREE.MeshBasicMaterial({ color: 0x0b1228, fog: false });
    const sleighBody = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 0.65), silMat);
    const sleighGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffd970, fog: false })
    );
    sleighGlow.position.set(-0.9, 0.1, 0);
    this.sleighGroup.add(sleighBody, sleighGlow);
    // Reindeer silhouettes ahead of sleigh
    for (let i = 0; i < 3; i++) {
      const deer = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.35, 0.25), silMat);
      deer.position.set(1.6 + i * 1.15, Math.sin(i * 1.3) * 0.15, 0);
      this.sleighGroup.add(deer);
    }
    // Red Rudolph nose!
    const rudolphNose = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xff3b30, fog: false })
    );
    rudolphNose.position.set(4.3, 0.12, 0);
    this.sleighGroup.add(rudolphNose);
    this.sleighGroup.position.set(-35, 22, -45);
    this.scene.add(this.sleighGroup);
  }

  _initMountainsAndForest() {
    // Distant snow-capped mountain ring around the horizon
    const mountainMat = new THREE.MeshStandardMaterial({
      color: 0x162544,
      roughness: 0.92,
      metalness: 0.05,
    });
    const peakSnowMat = new THREE.MeshStandardMaterial({
      color: 0xcbe0f7,
      roughness: 0.85,
    });

    const peakCount = 28;
    for (let i = 0; i < peakCount; i++) {
      const angle = (i / peakCount) * Math.PI * 2;
      const dist = 78 + (i % 3) * 14;
      const h = 16 + ((i * 7) % 15);
      const r = 13 + ((i * 5) % 9);

      const mGroup = new THREE.Group();
      const base = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mountainMat);
      base.position.y = h / 2 - 1;
      mGroup.add(base);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.45, h * 0.42, 7), peakSnowMat);
      cap.position.y = h * 0.78 - 1;
      mGroup.add(cap);

      mGroup.position.set(Math.cos(angle) * dist, 0, Math.sin(angle) * dist);
      mGroup.rotation.y = i * 0.9;
      this.scene.add(mGroup);
    }
  }

  _initEnvironment() {
    // Undulating snow terrain
    const groundGeo = new THREE.CircleGeometry(105, 84);
    groundGeo.rotateX(-Math.PI / 2);
    const pos = groundGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const dist = Math.hypot(x, z);
      if (dist > 13.5) {
        const hill =
          (Math.sin(x * 0.09) * Math.cos(z * 0.09) + 0.55) * Math.min((dist - 13.5) * 0.09, 3.0);
        pos.setY(i, hill);
      }
    }
    groundGeo.computeVertexNormals();

    const groundMat = new THREE.MeshStandardMaterial({
      color: 0xdbe9fa,
      roughness: 0.86,
      metalness: 0.06,
    });
    this.scene.add(new THREE.Mesh(groundGeo, groundMat));

    // Central stone/ice plaza disc + glowing gold border rings
    const plaza = new THREE.Mesh(
      new THREE.CylinderGeometry(6.2, 6.6, 0.16, 48),
      new THREE.MeshStandardMaterial({ color: 0xc2d8f0, roughness: 0.55, metalness: 0.15 })
    );
    plaza.position.y = 0.06;
    this.scene.add(plaza);

    const innerGoldRing = new THREE.Mesh(
      new THREE.RingGeometry(5.85, 6.22, 64),
      new THREE.MeshBasicMaterial({ color: 0xffdc78, transparent: true, opacity: 0.65, side: THREE.DoubleSide })
    );
    innerGoldRing.rotation.x = -Math.PI / 2;
    innerGoldRing.position.y = 0.15;
    this.scene.add(innerGoldRing);

    // Shimmering Frozen Skating Pond / Ice River in foreground-right
    const pondGeo = new THREE.CircleGeometry(7.2, 40);
    pondGeo.scale(1.65, 0.72, 1);
    pondGeo.rotateX(-Math.PI / 2);
    const pondMat = new THREE.MeshStandardMaterial({
      color: 0x5ea2d8,
      emissive: 0x102a4c,
      emissiveIntensity: 0.55,
      roughness: 0.12,
      metalness: 0.78,
    });
    const pond = new THREE.Mesh(pondGeo, pondMat);
    pond.position.set(6.5, 0.05, 11.5);
    pond.rotation.y = -0.25;
    this.scene.add(pond);

    // Arched Wooden Bridge with Lanterns over the frozen stream
    this._createArchedBridge(4.5, 0.05, 11.2, -0.35);

    // Glowing snow pathways radiating from plaza
    const pathMat = new THREE.MeshStandardMaterial({ color: 0xe6effa, roughness: 0.75 });
    [0, -0.8, 0.9, Math.PI].forEach((ang) => {
      const path = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 14), pathMat);
      path.rotation.x = -Math.PI / 2;
      path.rotation.z = ang;
      path.position.set(Math.sin(ang) * 10, 0.03, Math.cos(ang) * 10);
      this.scene.add(path);
    });

    // Lush snowy pine trees around the winter park
    const pineCoords = [
      [-18, -8, 1.2], [-23, -15, 1.4], [-11, -24, 1.3], [-27, 2, 1.15], [-19, 9, 1.05],
      [-12, 14, 0.95], [22, -7, 1.25], [27, -14, 1.45], [20, 7, 1.1], [16, 15, 1.0],
      [-5, -26, 1.35], [1, -28, 1.1], [-24, -24, 1.5], [29, 2, 1.3], [-15, 18, 1.15],
    ];
    pineCoords.forEach(([x, z, s], idx) => {
      this._createSnowyPine(x, z, s, idx % 2 === 0);
    });

    // Ornate Victorian Glowing Streetlamps along walkways
    const lampCoords = [
      [-7.2, 5.5], [7.2, 5.5], [-8.8, -3.5], [8.8, -3.5],
      [-3.5, 12.5], [12.5, 9.0], [-11.5, -13.5], [13.0, -14.0],
    ];
    lampCoords.forEach(([x, z]) => this._createStreetLamp(x, z));
  }

  _createArchedBridge(x, y, z, rotY) {
    const bridge = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.8 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0x7c4f2b, roughness: 0.7 });
    const lanternMat = new THREE.MeshBasicMaterial({ color: 0xffe49e });

    const plankCount = 11;
    for (let i = 0; i < plankCount; i++) {
      const t = i / (plankCount - 1) - 0.5;
      const archY = (0.25 - t * t) * 2.8 + 0.15;
      const plank = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.42), woodMat);
      plank.position.set(0, archY, t * 5.2);
      plank.rotation.x = t * 0.55;
      bridge.add(plank);

      if (i % 2 === 0) {
        [-1.02, 1.02].forEach((side) => {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.95, 6), railMat);
          post.position.set(side, archY + 0.48, t * 5.2);
          bridge.add(post);

          if (i === 0 || i === plankCount - 1 || i === Math.floor(plankCount / 2)) {
            const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), lanternMat);
            bulb.position.set(side, archY + 1.0, t * 5.2);
            bridge.add(bulb);
          }
        });
      }
    }

    bridge.position.set(x, y, z);
    bridge.rotation.y = rotY;
    this.scene.add(bridge);
  }

  _createSnowyPine(x, z, scale = 1, hasLights = false) {
    const group = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18 * scale, 0.3 * scale, 1.3 * scale, 8),
      new THREE.MeshStandardMaterial({ color: 0x452a18 })
    );
    trunk.position.y = 0.65 * scale;
    group.add(trunk);

    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x113d30, roughness: 0.88 });
    const snowCapMat = new THREE.MeshStandardMaterial({ color: 0xedf6ff, roughness: 0.9 });

    for (let i = 0; i < 4; i++) {
      const r = (1.75 - i * 0.36) * scale;
      const h = (1.85 - i * 0.2) * scale;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), foliageMat);
      cone.position.y = (1.45 + i * 1.05) * scale;
      group.add(cone);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.68, h * 0.42, 9), snowCapMat);
      cap.position.y = cone.position.y + h * 0.31;
      group.add(cap);

      if (hasLights && i < 3) {
        for (let b = 0; b < 4; b++) {
          const a = (b / 4) * Math.PI * 2 + i;
          const bulb = new THREE.Mesh(
            new THREE.SphereGeometry(0.08, 6, 6),
            new THREE.MeshBasicMaterial({ color: b % 2 === 0 ? 0xffe08a : 0xff758f })
          );
          bulb.position.set(Math.cos(a) * r * 0.85, cone.position.y - h * 0.25, Math.sin(a) * r * 0.85);
          group.add(bulb);
        }
      }
    }
    group.position.set(x, 0, z);
    this.scene.add(group);
  }

  _createStreetLamp(x, z) {
    const g = new THREE.Group();
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x1f273d, metalness: 0.72, roughness: 0.32 });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.55, 8), metalMat);
    base.position.y = 0.27;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 3.6, 8), metalMat);
    pole.position.y = 2.0;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.28, 6), metalMat);
    cap.position.y = 4.15;

    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.16, 0.42, 6),
      new THREE.MeshBasicMaterial({ color: 0xffe6a3 })
    );
    glass.position.y = 3.85;

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowTexture('rgba(255,230,150,0.85)', 'rgba(255,196,90,0.28)', 'rgba(255,196,90,0)'),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    halo.position.y = 3.85;
    halo.scale.set(2.2, 2.2, 1);

    g.add(base, pole, glass, cap, halo);
    g.position.set(x, 0, z);
    this.scene.add(g);
  }

  _initVillageCabins() {
    // Cozy snow-roofed wooden chalets on the left/back-left
    const cabinConfigs = [
      { x: -16.5, z: -17.5, rotY: 0.48, scale: 1.05 },
      { x: -22.0, z: -11.5, rotY: 0.85, scale: 0.9 },
    ];

    const logMat = new THREE.MeshStandardMaterial({ color: 0x5c3822, roughness: 0.85 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xebf4ff, roughness: 0.88 });
    const winMat = new THREE.MeshBasicMaterial({ color: 0xffd166 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x3b2213, roughness: 0.7 });

    cabinConfigs.forEach((cfg) => {
      const c = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.5, 3.2), logMat);
      body.position.y = 1.25;
      c.add(body);

      const roof = new THREE.Mesh(new THREE.ConeGeometry(3.3, 2.0, 4), roofMat);
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 3.4;
      c.add(roof);

      const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.4, 0.55), trimMat);
      chimney.position.set(0.95, 3.6, -0.5);
      c.add(chimney);

      // Glowing windows & warm door
      [-1.0, 1.0].forEach((wx) => {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75), winMat);
        win.position.set(wx, 1.45, 1.63);
        c.add(win);
      });
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.45, 0.12), trimMat);
      door.position.set(0, 0.72, 1.6);
      c.add(door);

      // Roofline fairy lights
      for (let i = -3; i <= 3; i++) {
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.06, 6, 6),
          new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xffe08a : 0xff6b6b })
        );
        bulb.position.set(i * 0.55, 2.48, 1.72);
        c.add(bulb);
      }

      c.position.set(cfg.x, 0, cfg.z);
      c.rotation.y = cfg.rotY;
      c.scale.setScalar(cfg.scale);
      this.scene.add(c);
    });
  }

  _initCastle() {
    const castle = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x334166, roughness: 0.68, metalness: 0.18 });
    const lightStoneMat = new THREE.MeshStandardMaterial({ color: 0x4b5c8a, roughness: 0.65, metalness: 0.15 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x1b3b7a, roughness: 0.38, metalness: 0.42 });
    const winMat = new THREE.MeshBasicMaterial({ color: 0xffd978 });
    const goldMat = new THREE.MeshBasicMaterial({ color: 0xffe596 });
    const flagMat = new THREE.MeshBasicMaterial({ color: 0xe63946, side: THREE.DoubleSide });

    // Stepped citadel walls
    const lowerWall = new THREE.Mesh(new THREE.BoxGeometry(20, 6.2, 7.5), stoneMat);
    lowerWall.position.y = 3.1;
    castle.add(lowerWall);

    const upperKeep = new THREE.Mesh(new THREE.BoxGeometry(11.5, 5.2, 5.5), lightStoneMat);
    upperKeep.position.set(0, 8.2, -0.5);
    castle.add(upperKeep);

    // Battlements along front wall
    for (let i = -9; i <= 9; i += 1.5) {
      const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.75, 0.7), lightStoneMat);
      merlon.position.set(i, 6.55, 3.5);
      castle.add(merlon);
    }

    // Grand glowing entrance gate arch
    const gate = new THREE.Mesh(new THREE.BoxGeometry(3.0, 3.8, 0.45), winMat);
    gate.position.set(0, 1.9, 3.65);
    const gateFrame = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.25, 8, 20, Math.PI), lightStoneMat);
    gateFrame.position.set(0, 3.6, 3.8);
    castle.add(gate, gateFrame);

    // Rose window on upper keep
    const roseWin = new THREE.Mesh(new THREE.CircleGeometry(1.15, 20), winMat);
    roseWin.position.set(0, 8.6, 2.3);
    const roseFrame = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.14, 8, 24), goldMat);
    roseFrame.position.set(0, 8.6, 2.32);
    castle.add(roseWin, roseFrame);

    // Multi-tiered Fairy Spires & Towers
    const towers = [
      { x: 0, z: -0.6, r: 2.35, h: 16.5, roofH: 7.2 },
      { x: -4.8, z: 0.4, r: 1.65, h: 13.0, roofH: 5.4 },
      { x: 4.8, z: 0.4, r: 1.65, h: 13.0, roofH: 5.4 },
      { x: -9.2, z: 1.8, r: 1.35, h: 10.2, roofH: 4.3 },
      { x: 9.2, z: 1.8, r: 1.35, h: 10.2, roofH: 4.3 },
      { x: -6.8, z: -2.2, r: 1.1, h: 14.5, roofH: 5.0 },
      { x: 6.8, z: -2.2, r: 1.1, h: 14.5, roofH: 5.0 },
    ];

    towers.forEach((t, idx) => {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(t.r, t.r * 1.06, t.h, 18), lightStoneMat);
      body.position.set(t.x, t.h / 2, t.z);
      castle.add(body);

      const collar = new THREE.Mesh(new THREE.TorusGeometry(t.r * 1.04, 0.14, 8, 24), goldMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(t.x, t.h - 0.15, t.z);
      castle.add(collar);

      const roof = new THREE.Mesh(new THREE.ConeGeometry(t.r * 1.24, t.roofH, 18), roofMat);
      roof.position.set(t.x, t.h + t.roofH / 2, t.z);
      castle.add(roof);

      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 10), goldMat);
      finial.position.set(t.x, t.h + t.roofH + 0.18, t.z);
      castle.add(finial);

      // Fluttering pennant flag on tallest towers
      if (idx < 3) {
        const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.48), flagMat);
        flag.position.set(t.x + 0.58, t.h + t.roofH + 0.55, t.z);
        castle.add(flag);
        this.castleFlags.push(flag);
      }

      // Warm lit arched windows
      for (let w = 0; w < 3; w++) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 1.15), winMat);
        win.position.set(t.x, 4.2 + w * 2.6, t.z + t.r + 0.08);
        castle.add(win);
      }
    });

    // Wall facade windows
    for (let i = -4; i <= 4; i++) {
      if (Math.abs(i) <= 1) continue;
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 1.25), winMat);
      win.position.set(i * 2.0, 4.1, 3.8);
      castle.add(win);
    }

    castle.position.set(8.5, 0, -28);
    castle.rotation.y = -0.22;
    this.scene.add(castle);
  }

  _initFerrisWheel() {
    const root = new THREE.Group();
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x3b4d78, metalness: 0.65, roughness: 0.3 });
    const glowGold = new THREE.MeshBasicMaterial({ color: 0xffe082 });
    const glowCyan = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });

    // Support A-frame legs
    const legGeo = new THREE.CylinderGeometry(0.16, 0.25, 11.5, 8);
    [[-2.5, 0.23], [2.5, -0.23]].forEach(([x, rz]) => {
      const leg = new THREE.Mesh(legGeo, frameMat);
      leg.position.set(x, 5.2, 0);
      leg.rotation.z = rz;
      root.add(leg);
    });

    const wheel = new THREE.Group();
    wheel.position.set(0, 10.2, 0);

    const outerRim = new THREE.Mesh(new THREE.TorusGeometry(6.8, 0.14, 10, 56), glowGold);
    const midRim = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.09, 8, 42), glowCyan);
    const innerRim = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.08, 8, 28), glowGold);
    const hub = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), glowGold);
    wheel.add(outerRim, midRim, innerRim, hub);

    const gondolaColors = [0xff6b6b, 0xffd93d, 0x6bcb77, 0x4d96ff, 0xf472b6, 0xc084fc];
    const spokes = 14;
    for (let i = 0; i < spokes; i++) {
      const angle = (i / spokes) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 13.6, 6), frameMat);
      spoke.rotation.z = angle;
      wheel.add(spoke);

      // Rim fairy bulb
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), glowGold);
      bulb.position.set(Math.cos(angle) * 6.8, Math.sin(angle) * 6.8, 0.16);
      wheel.add(bulb);

      const gondola = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.85, 0.75),
        new THREE.MeshBasicMaterial({ color: gondolaColors[i % gondolaColors.length] })
      );
      gondola.position.set(Math.cos(angle) * 6.8, Math.sin(angle) * 6.8, 0);
      wheel.add(gondola);
    }

    root.add(wheel);
    root.position.set(21.5, 0, -14.5);
    root.rotation.y = -0.58;
    this.scene.add(root);
    this.ferrisWheelGroup = wheel;
  }

  _initCarousel() {
    const root = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(3.7, 4.0, 0.72, 28),
      new THREE.MeshStandardMaterial({ color: 0x7c1d24, roughness: 0.42 })
    );
    base.position.y = 0.36;
    const baseTrim = new THREE.Mesh(
      new THREE.TorusGeometry(3.72, 0.09, 8, 36),
      new THREE.MeshBasicMaterial({ color: 0xffe08a })
    );
    baseTrim.rotation.x = Math.PI / 2;
    baseTrim.position.y = 0.72;
    root.add(base, baseTrim);

    const spinner = new THREE.Group();
    const centerPillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.74, 4.4, 16),
      new THREE.MeshStandardMaterial({ color: 0xe6b84c, metalness: 0.75, roughness: 0.22 })
    );
    centerPillar.position.y = 2.7;
    spinner.add(centerPillar);

    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(4.1, 2.45, 24),
      new THREE.MeshStandardMaterial({ map: createStripedCanopyTexture(), roughness: 0.45 })
    );
    canopy.position.y = 5.65;
    spinner.add(canopy);

    const canopyFinial = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xffe699 })
    );
    canopyFinial.position.y = 6.95;
    spinner.add(canopyFinial);

    // Fairy bulbs around canopy rim
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xffe699 })
      );
      bulb.position.set(Math.cos(a) * 4.02, 4.45, Math.sin(a) * 4.02);
      spinner.add(bulb);
    }

    const poleMat = new THREE.MeshStandardMaterial({ color: 0xffd970, metalness: 0.82, roughness: 0.18 });
    const horseColors = [0xfff5e4, 0xfde68a, 0xfbcfe8, 0xbae6fd];

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const px = Math.cos(a) * 2.65;
      const pz = Math.sin(a) * 2.65;

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.9, 8), poleMat);
      pole.position.set(px, 2.6, pz);
      spinner.add(pole);

      const horseGroup = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.24, 0.55, 6, 10),
        new THREE.MeshStandardMaterial({ color: horseColors[i % horseColors.length], roughness: 0.35 })
      );
      body.rotation.z = Math.PI / 2;
      const neck = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.15, 0.42, 8),
        new THREE.MeshStandardMaterial({ color: horseColors[i % horseColors.length], roughness: 0.35 })
      );
      neck.position.set(0.32, 0.25, 0);
      neck.rotation.z = -0.35;
      const saddle = new THREE.Mesh(
        new THREE.BoxGeometry(0.26, 0.12, 0.42),
        new THREE.MeshStandardMaterial({ color: 0xc92a2a })
      );
      saddle.position.y = 0.2;
      horseGroup.add(body, neck, saddle);
      horseGroup.position.set(px, 1.9, pz);
      horseGroup.rotation.y = -a + Math.PI / 2;
      horseGroup.userData = { baseY: 1.9, phase: i * 0.9 };
      spinner.add(horseGroup);
      this.carouselHorses.push(horseGroup);
    }

    root.add(spinner);
    root.position.set(-14.2, 0, -5.2);
    this.scene.add(root);
    this.carouselGroup = spinner;
  }

  // ---------- Detailed Solid Layered Christmas Tree (morphs gracefully with mode!) ----------
  _initSolidChristmasTree() {
    const tree = new THREE.Group();

    // Trunk
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.72, 1.8, 12),
      new THREE.MeshStandardMaterial({ color: 0x4b2c19, roughness: 0.9 })
    );
    trunk.position.y = 0.9;
    tree.add(trunk);

    // 7 sculpted pine bough tiers with frosted snow tips
    const tierCount = 7;
    const pineMatDark = new THREE.MeshStandardMaterial({ color: 0x0d422e, roughness: 0.82, metalness: 0.05 });
    const pineMatMid = new THREE.MeshStandardMaterial({ color: 0x14573c, roughness: 0.8, metalness: 0.05 });
    const frostMat = new THREE.MeshStandardMaterial({ color: 0xe2f0ff, roughness: 0.9 });

    for (let i = 0; i < tierCount; i++) {
      const t = i / (tierCount - 1);
      const radius = 4.2 * (1 - t * 0.78);
      const height = 2.65 - t * 0.55;
      const yPos = 2.0 + i * 1.48;

      // Fluted pine tier (12-sided cone with scalloped rim feel)
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(radius, height, 14, 1),
        i % 2 === 0 ? pineMatDark : pineMatMid
      );
      cone.position.y = yPos;
      cone.rotation.y = i * 0.35;
      tree.add(cone);

      // Subtle snow dusting on upper slopes of each tier
      const snowDust = new THREE.Mesh(
        new THREE.ConeGeometry(radius * 0.62, height * 0.34, 14),
        frostMat
      );
      snowDust.position.y = yPos + height * 0.34;
      snowDust.rotation.y = i * 0.35;
      tree.add(snowDust);
    }

    // Glowing Golden Ribbon Garland spiraling from bottom to top
    const ribbonPoints = [];
    const turns = 6.5;
    const segments = 140;
    for (let i = 0; i <= segments; i++) {
      const u = i / segments;
      const angle = u * Math.PI * 2 * turns;
      const r = (1 - u) * 4.25 + 0.16;
      const y = 1.2 + u * 10.6;
      ribbonPoints.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
    }
    const ribbonCurve = new THREE.CatmullRomCurve3(ribbonPoints);
    const ribbonGeo = new THREE.TubeGeometry(ribbonCurve, 180, 0.065, 6, false);
    const ribbonMat = new THREE.MeshBasicMaterial({ color: 0xffdf7a });
    tree.add(new THREE.Mesh(ribbonGeo, ribbonMat));

    // Metallic Christmas Baubles / Ornaments + Twinkling Fairy Bulbs
    const baubleGeo = new THREE.SphereGeometry(0.19, 14, 14);
    const baubleMaterials = [
      new THREE.MeshStandardMaterial({ color: 0xd92638, metalness: 0.78, roughness: 0.18, emissive: 0x3d080e, emissiveIntensity: 0.35 }),
      new THREE.MeshStandardMaterial({ color: 0xf6c959, metalness: 0.88, roughness: 0.14, emissive: 0x5c3e08, emissiveIntensity: 0.35 }),
      new THREE.MeshStandardMaterial({ color: 0xf4f9ff, metalness: 0.65, roughness: 0.2, emissive: 0x263a52, emissiveIntensity: 0.25 }),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.8, roughness: 0.18, emissive: 0x0c3452, emissiveIntensity: 0.35 }),
    ];

    for (let i = 0; i < 68; i++) {
      const u = 0.05 + (i / 68) * 0.88;
      const angle = i * 2.39996; // golden angle for natural distribution
      const r = (1 - u) * 4.18 + 0.08;
      const y = 1.35 + u * 10.35;

      const bauble = new THREE.Mesh(baubleGeo, baubleMaterials[i % baubleMaterials.length]);
      bauble.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      const s = 0.85 + (i % 3) * 0.22;
      bauble.scale.setScalar(s);
      tree.add(bauble);
    }

    // Twinkling Fairy Light Bulbs
    const bulbGeo = new THREE.SphereGeometry(0.085, 8, 8);
    const bulbPalette = [0xfff3b0, 0xffd166, 0xff6b8b, 0x93c5fd];
    for (let i = 0; i < 95; i++) {
      const u = 0.04 + (i / 95) * 0.91;
      const angle = i * 1.618 * Math.PI * 2;
      const r = (1 - u) * 4.25 + 0.12;
      const y = 1.25 + u * 10.5;

      const mat = new THREE.MeshBasicMaterial({ color: bulbPalette[i % bulbPalette.length] });
      const bulb = new THREE.Mesh(bulbGeo, mat);
      bulb.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      bulb.userData = { phase: i * 0.73 };
      tree.add(bulb);
      this.treeLightBulbs.push(bulb);
    }

    this.scene.add(tree);
    this.treeSolidGroup = tree;

    // Extruded 3D 5-Pointed Glowing Star Topper + Radiant Halo
    const starGroup = new THREE.Group();
    const starMesh = new THREE.Mesh(
      createFivePointStarGeometry(0.95, 0.42, 0.26),
      new THREE.MeshBasicMaterial({ color: 0xfff3a8 })
    );
    const starHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowTexture('rgba(255,248,200,0.95)', 'rgba(255,210,100,0.42)', 'rgba(255,210,100,0)'),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    starHalo.scale.set(5.2, 5.2, 1);
    starGroup.add(starMesh, starHalo);
    starGroup.position.set(0, 12.65, 0);
    this.scene.add(starGroup);
    this.treeStarGroup = starGroup;
  }

  _initGiftsAndCharacters() {
    // Rich stacked gift boxes with 3D bow toppers around the tree base
    const giftColors = [0xd62828, 0xf77f00, 0x1d8a6e, 0xe9c46a, 0x8b5cf6, 0xef476f, 0x2563eb];
    const ribbonMat = new THREE.MeshBasicMaterial({ color: 0xffe699 });

    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2 + (i % 2) * 0.12;
      const r = 2.6 + (i % 3) * 1.15;
      const w = 0.72 + (i % 3) * 0.34;
      const h = 0.62 + ((i + 1) % 3) * 0.36;
      const d = 0.72 + ((i + 2) % 3) * 0.28;

      const g = new THREE.Group();
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({
          color: giftColors[i % giftColors.length],
          roughness: 0.38,
          metalness: 0.18,
        })
      );
      g.add(box);

      const rib1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, h + 0.04, 0.12), ribbonMat);
      const rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, h + 0.04, d + 0.04), ribbonMat);
      const bowL = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 6, 12), ribbonMat);
      bowL.position.set(-0.12, h / 2 + 0.09, 0);
      bowL.rotation.z = 0.5;
      const bowR = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 6, 12), ribbonMat);
      bowR.position.set(0.12, h / 2 + 0.09, 0);
      bowR.rotation.z = -0.5;
      g.add(rib1, rib2, bowL, bowR);

      g.position.set(Math.cos(a) * r, h / 2 + 0.14, Math.sin(a) * r);
      g.rotation.y = a + i * 0.5;
      this.scene.add(g);
    }

    // Cute Snowman (moved left-front so it's never hidden behind the bottom-right gesture panel!)
    this._createSnowman(-6.2, 0.05, 8.6);

    // Cute Santa Claus figure near the tree plaza!
    this._createSanta(5.2, 0.14, 5.2);
  }

  _createSnowman(x, y, z) {
    const g = new THREE.Group();
    const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4f9ff, roughness: 0.8 });
    const coalMat = new THREE.MeshStandardMaterial({ color: 0x181c28, roughness: 0.5 });

    const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.78, 16, 16), snowMat);
    b1.position.y = 0.68;
    const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 16), snowMat);
    b2.position.y = 1.65;
    const b3 = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 16), snowMat);
    b3.position.y = 2.36;
    g.add(b1, b2, b3);

    // Eyes & buttons
    [-0.12, 0.12].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), coalMat);
      eye.position.set(ex, 2.44, 0.34);
      g.add(eye);
    });
    [1.82, 1.58, 1.35].forEach((by) => {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), coalMat);
      btn.position.set(0, by, 0.52);
      g.add(btn);
    });

    // Twig arms
    const twigMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21 });
    [-1, 1].forEach((dir) => {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.95, 6), twigMat);
      arm.position.set(dir * 0.72, 1.82, 0);
      arm.rotation.z = dir * -0.95;
      g.add(arm);
    });

    // Red scarf + tail
    const scarfMat = new THREE.MeshStandardMaterial({ color: 0xd62828 });
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.085, 8, 20), scarfMat);
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 2.04;
    const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.55, 0.07), scarfMat);
    scarfTail.position.set(0.28, 1.78, 0.34);
    scarfTail.rotation.z = -0.2;
    g.add(scarf, scarfTail);

    // Top hat with gold band
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.07, 16), coalMat);
    hatBrim.position.y = 2.68;
    const hatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.48, 16), coalMat);
    hatTop.position.y = 2.94;
    const hatBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.305, 0.305, 0.09, 16),
      new THREE.MeshBasicMaterial({ color: 0xffd970 })
    );
    hatBand.position.y = 2.76;
    g.add(hatBrim, hatTop, hatBand);

    // Carrot nose
    const nose = new THREE.Mesh(
      new THREE.ConeGeometry(0.065, 0.34, 8),
      new THREE.MeshStandardMaterial({ color: 0xf97316 })
    );
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 2.35, 0.46);
    g.add(nose);

    g.position.set(x, y, z);
    g.rotation.y = 0.55;
    this.scene.add(g);
  }

  _createSanta(x, y, z) {
    const g = new THREE.Group();
    const redMat = new THREE.MeshStandardMaterial({ color: 0xc92027, roughness: 0.5 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.85 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffd6ba, roughness: 0.7 });
    const beltMat = new THREE.MeshStandardMaterial({ color: 0x1a1a24, roughness: 0.4 });
    const goldMat = new THREE.MeshBasicMaterial({ color: 0xffd970 });

    const coat = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.55, 16), redMat);
    coat.position.y = 0.85;
    const trim = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.09, 8, 20), whiteMat);
    trim.rotation.x = Math.PI / 2;
    trim.position.y = 0.14;
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.48, 0.18, 16), beltMat);
    belt.position.y = 0.82;
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.1), goldMat);
    buckle.position.set(0, 0.82, 0.45);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 16), skinMat);
    head.position.y = 1.78;
    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.46, 12), whiteMat);
    beard.rotation.x = Math.PI;
    beard.position.set(0, 1.52, 0.18);

    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.33, 0.65, 14), redMat);
    hat.position.set(0, 2.24, -0.04);
    hat.rotation.x = -0.18;
    const hatRim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.075, 8, 18), whiteMat);
    hatRim.rotation.x = Math.PI / 2;
    hatRim.position.y = 1.98;
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), whiteMat);
    pom.position.set(0, 2.55, -0.12);

    g.add(coat, trim, belt, buckle, head, beard, hat, hatRim, pom);
    g.position.set(x, y, z);
    g.rotation.y = -0.55;
    this.scene.add(g);
  }

  _initMagicParticles() {
    const count = 4800;
    this.particleCount = count;

    this.treeTargets = new Float32Array(count * 3);
    this.ringTargets = new Float32Array(count * 3);
    this.heartTargets = new Float32Array(count * 3);

    this.treeColors = new Float32Array(count * 3);
    this.ringColors = new Float32Array(count * 3);
    this.heartColors = new Float32Array(count * 3);

    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const cGold = new THREE.Color(0xffd970);
    const cWarm = new THREE.Color(0xfff5d6);
    const cGreen = new THREE.Color(0x22c57e);
    const cRed = new THREE.Color(0xff4d6d);
    const cPink = new THREE.Color(0xff85c0);
    const cCyan = new THREE.Color(0x7dd3fc);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;

      // 1) Tree Halo & Swirling Fairy Stardust around the detailed Christmas Tree
      const isGarland = i < 1600;
      const height = 11.4;
      let tx, ty, tz, tc;

      if (isGarland) {
        const gt = i / 1600;
        const angle = gt * Math.PI * 18;
        const radius = (1 - gt) * 4.55 + 0.18;
        tx = Math.cos(angle) * radius;
        ty = 0.8 + gt * height;
        tz = Math.sin(angle) * radius;
        tc = i % 3 === 0 ? cWarm : cGold;
      } else {
        const yNorm = Math.pow(Math.random(), 0.85);
        const maxR = (1 - yNorm) * 4.7 + 0.35;
        const r = maxR * (0.72 + Math.random() * 0.35);
        const angle = Math.random() * Math.PI * 2;
        tx = Math.cos(angle) * r;
        ty = 0.7 + yNorm * height;
        tz = Math.sin(angle) * r;
        const pick = Math.random();
        tc = pick < 0.42 ? cGold : pick < 0.68 ? cWarm : pick < 0.86 ? cGreen : cRed;
      }

      this.treeTargets[i3] = tx;
      this.treeTargets[i3 + 1] = ty;
      this.treeTargets[i3 + 2] = tz;
      this.treeColors[i3] = tc.r;
      this.treeColors[i3 + 1] = tc.g;
      this.treeColors[i3 + 2] = tc.b;

      // 2) Ring / Scatter Nebula formation
      const ringA = Math.random() * Math.PI * 2;
      const ringR = 5.5 + Math.random() * 12.0;
      const ringY = 2.2 + Math.random() * 10.5 + Math.sin(ringA * 3) * 1.2;
      this.ringTargets[i3] = Math.cos(ringA) * ringR;
      this.ringTargets[i3 + 1] = ringY;
      this.ringTargets[i3 + 2] = Math.sin(ringA) * ringR;
      const rc = i % 3 === 0 ? cGold : i % 3 === 1 ? cCyan : cWarm;
      this.ringColors[i3] = rc.r;
      this.ringColors[i3 + 1] = rc.g;
      this.ringColors[i3 + 2] = rc.b;

      // 3) Double 3D Heart Aura formation
      const u = (i / count) * Math.PI * 2;
      const isOuter = i % 2 === 0;
      const scale = isOuter ? 0.56 : 0.43;
      const jitter = (Math.random() - 0.5) * 0.55;
      const hx = 16 * Math.pow(Math.sin(u), 3) * scale + jitter;
      const hy =
        (13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u)) * scale +
        8.6 +
        jitter;
      const hz = (Math.random() - 0.5) * (isOuter ? 2.4 : 1.5);
      this.heartTargets[i3] = hx;
      this.heartTargets[i3 + 1] = hy;
      this.heartTargets[i3 + 2] = hz;
      const hc = isOuter ? (i % 4 === 0 ? cWarm : cPink) : cGold;
      this.heartColors[i3] = hc.r;
      this.heartColors[i3 + 1] = hc.g;
      this.heartColors[i3 + 2] = hc.b;

      positions[i3] = tx;
      positions[i3 + 1] = ty;
      positions[i3 + 2] = tz;
      colors[i3] = tc.r;
      colors[i3 + 1] = tc.g;
      colors[i3 + 2] = tc.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.34,
      map: this.glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.magicParticles = new THREE.Points(geo, mat);
    this.scene.add(this.magicParticles);
  }

  _initSnowAndSparkles() {
    // Soft falling snow
    const count = 2000;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 90;
      pos[i * 3 + 1] = Math.random() * 36;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 90;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.28,
      map: this.glowTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.snowParticles = new THREE.Points(geo, mat);
    this.scene.add(this.snowParticles);

    // Rising golden fireflies / stardust near ground
    const sparkCount = 240;
    const sPos = new Float32Array(sparkCount * 3);
    for (let i = 0; i < sparkCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 4 + Math.random() * 24;
      sPos[i * 3] = Math.cos(a) * r;
      sPos[i * 3 + 1] = Math.random() * 10;
      sPos[i * 3 + 2] = Math.sin(a) * r;
    }
    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    const sMat = new THREE.PointsMaterial({
      size: 0.24,
      map: this.glowTex,
      color: 0xffe082,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.ambientSparkles = new THREE.Points(sGeo, sMat);
    this.scene.add(this.ambientSparkles);
  }

  // ---------- Photo Wall & Golden 3D Frames ----------
  setPhotos(photos) {
    this.photosData = photos || [];

    this.photoGroups.forEach((g) => {
      this.scene.remove(g);
      g.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (obj.material.map) obj.material.map.dispose();
          obj.material.dispose();
        }
      });
    });
    this.photoGroups = [];
    this.photoHitMeshes = [];

    const loader = new THREE.TextureLoader();
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0xf6c959,
      metalness: 0.8,
      roughness: 0.22,
      emissive: 0x5c3e08,
      emissiveIntensity: 0.35,
    });
    const backMat = new THREE.MeshStandardMaterial({ color: 0x24190a, roughness: 0.7 });

    this.photosData.forEach((photo, idx) => {
      const group = new THREE.Group();
      const frameW = 2.05;
      const frameH = 2.55;

      const border = new THREE.Mesh(
        new THREE.BoxGeometry(frameW + 0.22, frameH + 0.22, 0.12),
        frameMat.clone()
      );
      group.add(border);

      const back = new THREE.Mesh(new THREE.PlaneGeometry(frameW, frameH), backMat.clone());
      back.position.z = -0.065;
      back.rotation.y = Math.PI;
      group.add(back);

      const tex = loader.load(photo.dataUrl, (loadedTex) => {
        const img = loadedTex.image;
        if (img && img.width && img.height) {
          const aspect = img.width / img.height;
          const maxW = 2.3;
          const maxH = 2.6;
          let pw = maxW;
          let ph = pw / aspect;
          if (ph > maxH) {
            ph = maxH;
            pw = ph * aspect;
          }
          border.scale.set((pw + 0.22) / (frameW + 0.22), (ph + 0.22) / (frameH + 0.22), 1);
          front.scale.set(pw / frameW, ph / frameH, 1);
          back.scale.set(pw / frameW, ph / frameH, 1);
        }
      });
      tex.colorSpace = THREE.SRGBColorSpace;

      const front = new THREE.Mesh(
        new THREE.PlaneGeometry(frameW, frameH),
        new THREE.MeshBasicMaterial({ map: tex })
      );
      front.position.z = 0.068;
      front.userData = { photoIndex: idx };
      group.add(front);

      group.userData = {
        photoIndex: idx,
        targetPos: new THREE.Vector3(),
        targetScale: 1,
      };

      this.scene.add(group);
      this.photoGroups.push(group);
      this.photoHitMeshes.push(front);
    });

    this._computePhotoTargets();
  }

  _computePhotoTargets() {
    const count = this.photoGroups.length;
    if (count === 0) return;

    this.photoGroups.forEach((group, idx) => {
      const targetPos = group.userData.targetPos;

      if (this.mode === 'tree') {
        const t = (idx + 0.5) / count;
        const angle = idx * 2.15 + this.ringAngle * 0.5;
        const r = 4.9 - t * 2.1 + 1.15;
        const y = 2.4 + t * 7.8;
        targetPos.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
        group.userData.targetScale = 0.58;
      } else if (this.mode === 'ring') {
        const angle = (idx / count) * Math.PI * 2 + this.ringAngle;
        const r = Math.max(8.4, Math.min(12.5, count * 0.92));
        const y = 5.6 + Math.sin(angle * 2 + this.elapsed) * 0.55;
        targetPos.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
        group.userData.targetScale = 1.05;
      } else if (this.mode === 'heart') {
        const u = ((idx + 0.5) / count) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(u), 3) * 0.44;
        const hy =
          (13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u)) * 0.44 +
          8.6;
        const hz = Math.sin(idx * 1.4) * 0.65 + 2.4;
        targetPos.set(hx, hy, hz);
        group.userData.targetScale = 0.8;
      }
    });
  }

  setMode(newMode) {
    if (!['tree', 'ring', 'heart'].includes(newMode)) return;
    this.mode = newMode;
    this._computePhotoTargets();

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    const isPortrait = width / height < 0.85;

    if (newMode === 'heart') {
      this._desiredCamPos = new THREE.Vector3(0, isPortrait ? 9.4 : 8.6, isPortrait ? 35.5 : 25.5);
    } else if (newMode === 'ring') {
      this._desiredCamPos = new THREE.Vector3(0, isPortrait ? 9.2 : 8.2, isPortrait ? 33.5 : 24.5);
    } else {
      this._desiredCamPos = new THREE.Vector3(0, isPortrait ? 9.4 : 8.6, isPortrait ? 33.0 : 25.0);
    }
  }

  addHandSpin(delta) {
    this.handSpinVelocity = THREE.MathUtils.clamp(this.handSpinVelocity + delta, -0.09, 0.09);
  }

  getFrontPhotoIndex() {
    if (this.photoGroups.length === 0) return 0;
    let bestIdx = 0;
    let bestDist = Infinity;
    this.photoGroups.forEach((g, idx) => {
      const d = g.position.distanceTo(this.camera.position);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = idx;
      }
    });
    return bestIdx;
  }

  // ---------- Fireworks ----------
  launchFirework() {
    const origin = new THREE.Vector3(
      (Math.random() - 0.5) * 26,
      14 + Math.random() * 8,
      -10 - Math.random() * 14
    );
    const count = 100;
    const positions = new Float32Array(count * 3);
    const velocities = [];
    const hue = Math.random();
    const baseColor = new THREE.Color().setHSL(hue, 0.95, 0.68);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = origin.x;
      positions[i * 3 + 1] = origin.y;
      positions[i * 3 + 2] = origin.z;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 3.4 + Math.random() * 4.8;
      velocities.push(
        new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta) * speed,
          Math.cos(phi) * speed,
          Math.sin(phi) * Math.sin(theta) * speed
        )
      );
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.48,
      map: this.glowTex,
      color: baseColor,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const points = new THREE.Points(geo, mat);
    this.scene.add(points);
    this.fireworks.push({ points, velocities, life: 0, maxLife: 2.0 });
  }

  _updateFireworks(dt) {
    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const fw = this.fireworks[i];
      fw.life += dt;
      if (fw.life >= fw.maxLife) {
        this.scene.remove(fw.points);
        fw.points.geometry.dispose();
        fw.points.material.dispose();
        this.fireworks.splice(i, 1);
        continue;
      }

      const pos = fw.points.geometry.attributes.position;
      for (let j = 0; j < fw.velocities.length; j++) {
        const v = fw.velocities[j];
        v.y -= 2.4 * dt;
        v.multiplyScalar(0.985);
        pos.setXYZ(
          j,
          pos.getX(j) + v.x * dt,
          pos.getY(j) + v.y * dt,
          pos.getZ(j) + v.z * dt
        );
      }
      pos.needsUpdate = true;
      fw.points.material.opacity = Math.max(0, 1 - fw.life / fw.maxLife);
    }
  }

  _maybeSpawnShootingStar() {
    if (this.shootingStars.length >= 2 || Math.random() > 0.008) return;
    const start = new THREE.Vector3((Math.random() - 0.5) * 90, 32 + Math.random() * 18, -70);
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-4.5, 1.8, 0),
    ]);
    const mat = new THREE.LineBasicMaterial({ color: 0xfff6d6, transparent: true, opacity: 0.9, fog: false });
    const line = new THREE.Line(geo, mat);
    line.position.copy(start);
    this.scene.add(line);
    this.shootingStars.push({ line, life: 0, maxLife: 1.1 });
  }

  _bindEvents() {
    window.addEventListener('resize', () => {
      const width = this.container.clientWidth || window.innerWidth;
      const height = this.container.clientHeight || window.innerHeight;
      const isPortrait = width / height < 0.85;
      this.camera.fov = isPortrait ? 58 : 47;
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height);
      this.composer.setSize(width, height);
    });

    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', (e) => {
      this._pointerDownPos = { x: e.clientX, y: e.clientY };
      this._desiredCamPos = null;
    });

    dom.addEventListener('pointerup', (e) => {
      const moved = Math.hypot(e.clientX - this._pointerDownPos.x, e.clientY - this._pointerDownPos.y);
      if (moved > 8) return;

      const rect = dom.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.photoHitMeshes, false);
      if (hits.length > 0 && this.onPhotoClick) {
        const idx = hits[0].object.userData.photoIndex;
        this.onPhotoClick(idx);
      }
    });
  }

  _animate() {
    requestAnimationFrame(() => this._animate());
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.elapsed += dt;

    const baseSpin = this.mode === 'ring' ? 0.22 : this.mode === 'tree' ? 0.14 : 0;
    this.ringAngle += (baseSpin + this.handSpinVelocity * 18) * dt;
    this.handSpinVelocity *= 0.92;

    if (this._desiredCamPos) {
      this.camera.position.lerp(this._desiredCamPos, 0.045);
      if (this.camera.position.distanceTo(this._desiredCamPos) < 0.15) {
        this._desiredCamPos = null;
      }
    }

    // Solid Christmas Tree morph scale (full lush tree in 'tree' mode, shrinks cleanly away in 'ring'/'heart')
    if (this.treeSolidGroup) {
      const targetTreeScale = this.mode === 'tree' ? 1.0 : 0.001;
      this.treeSolidGroup.scale.lerp(
        new THREE.Vector3(targetTreeScale, targetTreeScale, targetTreeScale),
        0.075
      );
      this.treeSolidGroup.rotation.y += 0.12 * dt;
      this.treeSolidGroup.visible = this.treeSolidGroup.scale.x > 0.015;
    }

    // Twinkle tree fairy bulbs
    if (this.mode === 'tree') {
      for (let i = 0; i < this.treeLightBulbs.length; i++) {
        const b = this.treeLightBulbs[i];
        const pulse = 0.72 + Math.sin(this.elapsed * 4.2 + b.userData.phase) * 0.38;
        b.scale.setScalar(pulse);
      }
    }

    // Animate 5-Pointed Star Topper
    if (this.treeStarGroup) {
      this.treeStarGroup.rotation.y += 1.05 * dt;
      const sTarget = this.mode === 'tree' ? 1 + Math.sin(this.elapsed * 3.2) * 0.1 : 0.001;
      this.treeStarGroup.scale.lerp(new THREE.Vector3(sTarget, sTarget, sTarget), 0.08);
      this.treeStarGroup.visible = this.treeStarGroup.scale.x > 0.015;
    }

    // Ferris Wheel, Carousel, Castle Flags, Flying Santa Sleigh
    if (this.ferrisWheelGroup) {
      this.ferrisWheelGroup.rotation.z -= 0.18 * dt;
    }
    if (this.carouselGroup) {
      this.carouselGroup.rotation.y += 0.52 * dt;
      this.carouselHorses.forEach((h) => {
        h.position.y = h.userData.baseY + Math.sin(this.elapsed * 2.8 + h.userData.phase) * 0.28;
      });
    }
    this.castleFlags.forEach((flag, idx) => {
      flag.rotation.y = Math.sin(this.elapsed * 3.5 + idx) * 0.25;
    });
    if (this.sleighGroup) {
      this.sleighGroup.position.x += 2.6 * dt;
      this.sleighGroup.position.y = 22.5 + Math.sin(this.elapsed * 1.4) * 0.9;
      if (this.sleighGroup.position.x > 55) this.sleighGroup.position.x = -55;
    }

    // Aurora Borealis undulating curtains
    this.auroraMeshes.forEach((mesh) => {
      const pos = mesh.geometry.attributes.position;
      const base = mesh.userData.basePositions;
      const { speed, amp, phase } = mesh.userData;
      for (let i = 0; i < pos.count; i++) {
        const bx = base[i * 3];
        const by = base[i * 3 + 1];
        const wave = Math.sin(bx * 0.065 + this.elapsed * speed + phase) * amp;
        pos.setZ(i, wave);
        pos.setY(i, by + Math.cos(bx * 0.045 + this.elapsed * speed * 0.7) * 1.1);
      }
      pos.needsUpdate = true;
    });

    // Shooting stars
    this._maybeSpawnShootingStar();
    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const ss = this.shootingStars[i];
      ss.life += dt;
      ss.line.position.x += 28 * dt;
      ss.line.position.y -= 11 * dt;
      ss.line.material.opacity = Math.max(0, 1 - ss.life / ss.maxLife);
      if (ss.life >= ss.maxLife) {
        this.scene.remove(ss.line);
        ss.line.geometry.dispose();
        ss.line.material.dispose();
        this.shootingStars.splice(i, 1);
      }
    }

    // Morph magic particles
    const pPos = this.magicParticles.geometry.attributes.position;
    const pCol = this.magicParticles.geometry.attributes.color;
    const targetArr =
      this.mode === 'tree' ? this.treeTargets : this.mode === 'ring' ? this.ringTargets : this.heartTargets;
    const colorArr =
      this.mode === 'tree' ? this.treeColors : this.mode === 'ring' ? this.ringColors : this.heartColors;

    const lerpFactor = 0.055;
    for (let i = 0; i < this.particleCount; i++) {
      const i3 = i * 3;
      pPos.array[i3] += (targetArr[i3] - pPos.array[i3]) * lerpFactor;
      pPos.array[i3 + 1] += (targetArr[i3 + 1] - pPos.array[i3 + 1]) * lerpFactor;
      pPos.array[i3 + 2] += (targetArr[i3 + 2] - pPos.array[i3 + 2]) * lerpFactor;

      pCol.array[i3] += (colorArr[i3] - pCol.array[i3]) * 0.05;
      pCol.array[i3 + 1] += (colorArr[i3 + 1] - pCol.array[i3 + 1]) * 0.05;
      pCol.array[i3 + 2] += (colorArr[i3 + 2] - pCol.array[i3 + 2]) * 0.05;
    }
    pPos.needsUpdate = true;
    pCol.needsUpdate = true;

    if (this.mode === 'tree') {
      this.magicParticles.rotation.y += 0.14 * dt;
    } else if (this.mode === 'ring') {
      this.magicParticles.rotation.y += 0.22 * dt;
    } else {
      this.magicParticles.rotation.y = THREE.MathUtils.lerp(this.magicParticles.rotation.y % (Math.PI * 2), 0, 0.06);
    }

    // Update 3D Photo Frames
    this._computePhotoTargets();
    this.photoGroups.forEach((group, idx) => {
      group.position.lerp(group.userData.targetPos, 0.07);
      const s = group.userData.targetScale;
      group.scale.lerp(new THREE.Vector3(s, s, s), 0.08);
      if (this.mode === 'heart') {
        group.lookAt(group.position.x * 0.2, group.position.y, 26);
      } else {
        group.lookAt(this.camera.position.x, group.position.y, this.camera.position.z);
      }
      group.position.y += Math.sin(this.elapsed * 1.8 + idx) * 0.004;
    });

    // Snowfall
    if (this.snowParticles) {
      const sPos = this.snowParticles.geometry.attributes.position;
      for (let i = 0; i < sPos.count; i++) {
        let y = sPos.getY(i) - (1.2 + (i % 5) * 0.22) * dt;
        let x = sPos.getX(i) + Math.sin(this.elapsed + i) * 0.25 * dt;
        if (y < 0) {
          y = 34;
          x = (Math.random() - 0.5) * 90;
        }
        sPos.setXY(i, x, y);
      }
      sPos.needsUpdate = true;
    }

    // Rising golden sparkles
    if (this.ambientSparkles) {
      const spPos = this.ambientSparkles.geometry.attributes.position;
      for (let i = 0; i < spPos.count; i++) {
        let y = spPos.getY(i) + (0.35 + (i % 3) * 0.15) * dt;
        if (y > 11) y = 0.2;
        spPos.setY(i, y);
      }
      spPos.needsUpdate = true;
    }

    this._updateFireworks(dt);
    this.controls.update();
    this.composer.render();
  }
}
