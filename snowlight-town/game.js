let THREE;

try {
  THREE = await import("./vendor/three.module.js");
} catch (localError) {
  THREE = await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js");
}

window.__snowlightModulesLoaded = true;

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const ui = {
  loading: $("#loadingScreen"),
  welcome: $("#welcomeScreen"),
  startForm: $("#startForm"),
  startTo: $("#startTo"),
  startFrom: $("#startFrom"),
  startBlessing: $("#startBlessing"),
  gameHud: $("#gameHud"),
  questTitle: $("#questTitle"),
  questText: $("#questText"),
  questPercent: $("#questPercent"),
  questBar: $("#questBar"),
  starCount: $("#starCount"),
  giftCount: $("#giftCount"),
  snowmanCount: $("#snowmanCount"),
  crystalCount: $("#crystalCount"),
  bellState: $("#bellState"),
  deerState: $("#deerState"),
  interactionPrompt: $("#interactionPrompt"),
  interactButton: $("#interactButton"),
  interactText: $("#interactText"),
  dialogue: $("#dialogue"),
  dialoguePortrait: $("#dialoguePortrait"),
  dialogueLocation: $("#dialogueLocation"),
  dialogueName: $("#dialogueName"),
  dialogueText: $("#dialogueText"),
  dialogueNext: $("#dialogueNext"),
  toast: $("#toast"),
  toastIcon: $("#toastIcon"),
  toastText: $("#toastText"),
  openMap: $("#openMap"),
  mapLayer: $("#mapLayer"),
  openPersonalize: $("#openPersonalize"),
  editorLayer: $("#editorLayer"),
  editorForm: $("#editorForm"),
  editorTo: $("#editorTo"),
  editorFrom: $("#editorFrom"),
  editorBlessing: $("#editorBlessing"),
  copyLink: $("#copyLink"),
  shareLinkText: $("#shareLinkText"),
  openGestures: $("#openGestures"),
  gesturePanel: $("#gesturePanel"),
  closeGestures: $("#closeGestures"),
  gestureVideo: $("#gestureVideo"),
  gestureCanvas: $("#gestureCanvas"),
  gesturePlaceholder: $("#gesturePlaceholder"),
  enableGestures: $("#enableGestures"),
  gestureStatus: $("#gestureStatus"),
  gestureName: $("#gestureName"),
  gestureMeter: $("#gestureMeter"),
  magicCursor: $("#magicCursor"),
  musicToggle: $("#musicToggle"),
  joystickBase: $("#joystickBase"),
  joystickStick: $("#joystickStick"),
  throwButton: $("#throwButton"),
  jumpButton: $("#jumpButton"),
  wishLayer: $("#wishLayer"),
  wishForm: $("#wishForm"),
  wishInput: $("#wishInput"),
  endingScreen: $("#endingScreen"),
  endingKicker: $("#endingKicker"),
  endingTo: $("#endingTo"),
  endingBlessing: $("#endingBlessing"),
  endingWish: $("#endingWish"),
  endingFrom: $("#endingFrom"),
  stayInTown: $("#stayInTown"),
  savePhoto: $("#savePhoto"),
  shareTown: $("#shareTown"),
  photoFlash: $("#photoFlash")
};

const defaultData = {
  to: "亲爱的你",
  from: "你远方的好朋友",
  blessing: "愿你的冬天永远有热可可与拥抱，愿每一盏为你亮起的灯，都刚好照在回家的路上。"
};

const state = {
  data: JSON.parse(JSON.stringify(defaultData)),
  gameStarted: false,
  startedAt: 0,
  paused: false,
  modalOpen: false,
  dialogueOpen: false,
  questStarted: false,
  stars: 0,
  gifts: 0,
  carriedGift: null,
  snowmen: 0,
  crystals: 0,
  bellRung: false,
  deerFed: false,
  easterEggs: 0,
  wish: "",
  endingCutscene: false,
  endingStartedAt: 0,
  endingShown: false,
  playerOnGround: true,
  verticalVelocity: 0,
  playerYaw: Math.PI,
  cameraYaw: 0,
  cameraPitch: 0.28,
  cameraDistance: 8.8,
  gestureMove: { x: 0, y: 0 },
  keyboardMove: { x: 0, y: 0 },
  joystickMove: { x: 0, y: 0 },
  currentInteraction: null,
  dialogueQueue: [],
  toastTimer: null,
  gestureOpen: false,
  gestureReady: false,
  gestureDetector: null,
  gestureDetectorPromise: null,
  gestureStream: null,
  gestureAnimation: null,
  gestureLastVideoTime: -1,
  gestureCandidate: null,
  gestureHeldAt: 0,
  gestureLastAction: 0,
  gestureLastPoint: 0,
  lastInteractionAt: 0,
  debug: new URLSearchParams(window.location.search).has("debug")
};

const input = {
  keys: new Set(),
  lookPointerId: null,
  lookX: 0,
  lookY: 0,
  lookDragged: false,
  joystickPointerId: null
};

const palette = {
  snow: 0xb9c9cb,
  snowShade: 0x96adaf,
  ice: 0x9bc6ce,
  pineDark: 0x123d35,
  pineMid: 0x205548,
  pineLight: 0x2e6a55,
  wood: 0x684333,
  woodDark: 0x38251f,
  cream: 0xf2e6c8,
  fur: 0xeadfc6,
  furShade: 0xd6c4a2,
  peach: 0xf0bb9b,
  orange: 0xe9a126,
  tan: 0xb58e68,
  blue: 0x304c83,
  red: 0xa34c4c,
  gold: 0xe5c474,
  goldBright: 0xffe3a0,
  window: 0xffd37a
};

let scene;
let camera;
let renderer;
let player;
let selectionRing;
let snowParticles;
let snowPositions;
let snowSpeeds;
let clock = 0;
let previousFrame = performance.now();
let houseCounter = 0;

const world = {
  houses: [],
  collisions: [],
  stars: [],
  starDefs: [
    { x: 4.5, z: 14.5, y: 0.95 },
    { x: -7.4, z: 12.1, y: 0.95 },
    { x: -11.8, z: 9.4, y: 0.95 },
    { x: 7.7, z: 11.2, y: 2.6, elevated: true },
    { x: -4.2, z: 6.0, y: 0.95 },
    { x: 4.0, z: 2.8, y: 0.95 },
    { x: -13.0, z: -1.3, y: 0.95 },
    { x: 11.8, z: -4.6, y: 0.95 },
    { x: -7.8, z: -13.4, y: 0.95 },
    { x: 8.8, z: -13.8, y: 0.95 },
    { x: -10.7, z: -9.8, y: 0.95 },
    { x: -21.0, z: -3.8, y: 1.2 }
  ],
  gifts: [],
  giftPile: null,
  giftMaterials: [palette.red, 0x355f69, 0xb8893e],
  npcs: [],
  snowmen: [],
  crystals: [],
  deer: null,
  bell: null,
  bellTower: null,
  tree: null,
  treeLights: [],
  treeLightBands: [[], [], [], [], []],
  treeGlow: null,
  windows: [],
  hidden: [],
  snowballs: [],
  fireworks: [],
  auroras: [],
  doors: [],
  fallingSnow: [],
  lastFirework: 0
};

const material = (color, options = {}) => new THREE.MeshStandardMaterial({
  color,
  roughness: options.roughness ?? 0.86,
  metalness: options.metalness ?? 0,
  flatShading: options.flatShading ?? true,
  emissive: options.emissive ?? 0x000000,
  emissiveIntensity: options.emissiveIntensity ?? 0,
  transparent: options.transparent ?? false,
  opacity: options.opacity ?? 1,
  side: options.side ?? THREE.FrontSide,
  depthWrite: options.depthWrite ?? true
});

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const lerp = (a, b, t) => a + (b - a) * t;
const seeded = (index) => {
  const value = Math.sin(index * 113.71) * 43758.5453;
  return value - Math.floor(value);
};

function decodePayload() {
  if (!window.location.hash.startsWith("#town=")) {
    return;
  }
  try {
    const encoded = window.location.hash.slice(6);
    const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4));
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    const data = JSON.parse(new TextDecoder().decode(bytes));
    state.data = {
      to: String(data.to || defaultData.to).slice(0, 18),
      from: String(data.from || defaultData.from).slice(0, 18),
      blessing: String(data.blessing || defaultData.blessing).slice(0, 220)
    };
  } catch (error) {
    console.warn("Unable to read the personalized town link.", error);
  }
}

function encodePayload() {
  const bytes = new TextEncoder().encode(JSON.stringify(state.data));
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function buildShareUrl() {
  return `${window.location.href.split("#")[0]}#town=${encodePayload()}`;
}

function setAddress(url) {
  try {
    history.replaceState(null, "", url);
  } catch (error) {
    window.location.hash = url.slice(url.indexOf("#"));
  }
}

function fillPersonalizationFields() {
  ui.startTo.value = state.data.to;
  ui.startFrom.value = state.data.from;
  ui.startBlessing.value = state.data.blessing;
  ui.editorTo.value = state.data.to;
  ui.editorFrom.value = state.data.from;
  ui.editorBlessing.value = state.data.blessing;
  document.title = `${state.data.to} 的雪夜星光小镇`;
}

function readPersonalization(prefix) {
  const to = prefix === "start" ? ui.startTo.value : ui.editorTo.value;
  const from = prefix === "start" ? ui.startFrom.value : ui.editorFrom.value;
  const blessing = prefix === "start" ? ui.startBlessing.value : ui.editorBlessing.value;
  state.data = {
    to: to.trim().slice(0, 18) || defaultData.to,
    from: from.trim().slice(0, 18) || defaultData.from,
    blessing: blessing.trim().slice(0, 220) || defaultData.blessing
  };
  fillPersonalizationFields();
  setAddress(buildShareUrl());
}

function createSky() {
  const skyMaterial = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(0x153c50) },
      middleColor: { value: new THREE.Color(0x0a2633) },
      bottomColor: { value: new THREE.Color(0x041219) }
    },
    vertexShader: `
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 middleColor;
      uniform vec3 bottomColor;
      varying vec3 vWorldPosition;
      void main() {
        float h = normalize(vWorldPosition + vec3(0.0, 22.0, 0.0)).y;
        vec3 lower = mix(bottomColor, middleColor, smoothstep(-0.12, 0.24, h));
        vec3 color = mix(lower, topColor, smoothstep(0.2, 0.8, h));
        gl_FragColor = vec4(color, 1.0);
      }
    `
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(120, 32, 18), skyMaterial));

  const positions = [];
  for (let index = 0; index < 900; index += 1) {
    const theta = seeded(index + 20) * Math.PI * 2;
    const phi = Math.acos(1 - seeded(index + 400) * 0.92);
    const radius = 70 + seeded(index + 900) * 32;
    positions.push(
      Math.sin(phi) * Math.cos(theta) * radius,
      Math.cos(phi) * radius + 8,
      Math.sin(phi) * Math.sin(theta) * radius
    );
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  const starMaterial = new THREE.PointsMaterial({
    color: 0xffefbc,
    size: 0.45,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
    sizeAttenuation: true
  });
  scene.add(new THREE.Points(starGeometry, starMaterial));

  createMoon();
  createAurora(0x5e9c86, -13, 19, -38, -0.1, 0.09);
  createAurora(0x708eb3, 13, 24, -46, 0.22, 0.06);
  createAurora(0x6f746d, 0, 16, -34, -0.3, 0.055);
}

function createMoon() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  const glow = ctx.createRadialGradient(128, 128, 6, 128, 128, 124);
  glow.addColorStop(0, "rgba(255,244,202,1)");
  glow.addColorStop(0.23, "rgba(255,238,188,0.98)");
  glow.addColorStop(0.42, "rgba(247,222,164,0.3)");
  glow.addColorStop(1, "rgba(247,222,164,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 256, 256);
  const texture = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: texture,
    color: 0xffffff,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  }));
  sprite.position.set(-25, 27, -52);
  sprite.scale.set(11, 11, 1);
  scene.add(sprite);
}

function createAurora(color, x, y, z, rotationZ, opacity) {
  const geometry = new THREE.PlaneGeometry(48, 9, 32, 4);
  const position = geometry.attributes.position;
  for (let index = 0; index < position.count; index += 1) {
    const px = position.getX(index);
    position.setY(index, position.getY(index) + Math.sin(px * 0.25) * 1.2);
  }
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  }));
  mesh.position.set(x, y, z);
  mesh.rotation.set(-0.16, rotationZ, 0.05);
  mesh.userData.baseY = y;
  mesh.userData.phase = seeded(Math.abs(x + z)) * Math.PI * 2;
  scene.add(mesh);
  world.auroras.push(mesh);
}

function createGround() {
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(32, 96),
    material(palette.snow, { roughness: 0.96, flatShading: false })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const plaza = new THREE.Mesh(
    new THREE.CircleGeometry(7.2, 64),
    material(0xcbd2ca, { roughness: 0.9, flatShading: false })
  );
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.set(0, 0.025, -1);
  plaza.receiveShadow = true;
  scene.add(plaza);

  for (let index = 0; index < 28; index += 1) {
    const angle = seeded(index + 20) * Math.PI * 2;
    const radius = 23 + seeded(index + 90) * 10;
    const mound = new THREE.Mesh(
      new THREE.DodecahedronGeometry(1.3 + seeded(index) * 2.2, 0),
      material(index % 3 === 0 ? 0xd2d9d0 : palette.snow, { roughness: 1 })
    );
    mound.scale.set(1.8, 0.35 + seeded(index + 4) * 0.4, 1.2);
    mound.position.set(Math.cos(angle) * radius, 0.15, Math.sin(angle) * radius);
    mound.rotation.y = angle;
    mound.receiveShadow = true;
    scene.add(mound);
  }

  for (let index = 0; index < 26; index += 1) {
    const angle = (index / 26) * Math.PI * 2;
    const radius = 38 + (index % 4) * 4;
    const mountain = new THREE.Mesh(
      new THREE.ConeGeometry(6 + seeded(index) * 7, 16 + seeded(index + 6) * 18, 6),
      material(index % 2 ? 0x102e37 : 0x16404a, { roughness: 1 })
    );
    mountain.position.set(Math.cos(angle) * radius, 4, Math.sin(angle) * radius);
    mountain.rotation.y = angle;
    scene.add(mountain);
  }

  createLake();
  createSnowPaths();
}

function createLake() {
  const ice = new THREE.Mesh(
    new THREE.CircleGeometry(6.4, 64),
    new THREE.MeshStandardMaterial({
      color: palette.ice,
      roughness: 0.22,
      metalness: 0.12,
      transparent: true,
      opacity: 0.56,
      side: THREE.DoubleSide
    })
  );
  ice.rotation.x = -Math.PI / 2;
  ice.scale.set(1.35, 0.75, 1);
  ice.position.set(-10.5, 0.035, -9.5);
  ice.receiveShadow = true;
  scene.add(ice);

  for (let index = 0; index < 7; index += 1) {
    const crack = new THREE.Mesh(
      new THREE.PlaneGeometry(0.03, 1.2 + seeded(index) * 2.4),
      new THREE.MeshBasicMaterial({ color: 0xe3f2ef, transparent: true, opacity: 0.28 })
    );
    crack.rotation.x = -Math.PI / 2;
    crack.rotation.z = seeded(index + 30) * Math.PI;
    crack.position.set(
      -10.5 + (seeded(index + 12) - 0.5) * 11,
      0.045,
      -9.5 + (seeded(index + 22) - 0.5) * 6
    );
    scene.add(crack);
  }
}

function createSnowPaths() {
  const pathMaterial = new THREE.MeshBasicMaterial({
    color: 0xbac7c1,
    transparent: true,
    opacity: 0.22,
    depthWrite: false
  });
  const paths = [
    { x: 0, z: 8.5, w: 2.2, h: 15, r: 0 },
    { x: -7, z: 5, w: 1.8, h: 14, r: -0.62 },
    { x: 7, z: 4, w: 1.8, h: 14, r: 0.56 },
    { x: 0, z: -9.5, w: 1.8, h: 12, r: 0 }
  ];
  paths.forEach((config) => {
    const path = new THREE.Mesh(new THREE.PlaneGeometry(config.w, config.h), pathMaterial);
    path.rotation.x = -Math.PI / 2;
    path.rotation.z = config.r;
    path.position.set(config.x, 0.04, config.z);
    scene.add(path);
  });
}

function createTextSprite(text, options = {}) {
  const canvas = document.createElement("canvas");
  canvas.width = options.width || 512;
  canvas.height = options.height || 128;
  const ctx = canvas.getContext("2d");
  if (options.background) {
    ctx.fillStyle = options.background;
    ctx.beginPath();
    ctx.roundRect(8, 8, canvas.width - 16, canvas.height - 16, 36);
    ctx.fill();
  }
  ctx.font = `${options.weight || 500} ${options.fontSize || 48}px "PingFang SC", "Microsoft YaHei", serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = options.color || "#f4ead7";
  ctx.shadowColor = options.shadow || "rgba(0,0,0,.5)";
  ctx.shadowBlur = options.shadowBlur ?? 8;
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false
  }));
  sprite.scale.set(options.scaleX || 2.8, options.scaleY || 0.7, 1);
  return sprite;
}

function createHouse(config) {
  const { x, z, width = 4.2, depth = 4, height = 2.4, color = 0x765343, roofColor = 0x61403b } = config;
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = Math.atan2(-x, -z);

  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material(color));
  body.position.y = height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const roofRadius = Math.max(width, depth) * 0.72;
  const roofHeight = 2 + Math.min(width, depth) * 0.18;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(roofRadius, roofHeight, 4), material(roofColor));
  roof.rotation.y = Math.PI / 4;
  roof.position.y = height + roofHeight / 2;
  roof.castShadow = true;
  group.add(roof);

  const roofSnow = new THREE.Mesh(
    new THREE.ConeGeometry(roofRadius * 0.92, roofHeight * 0.32, 4),
    material(0xe8e9df)
  );
  roofSnow.rotation.y = Math.PI / 4;
  roofSnow.position.y = height + roofHeight * 0.77;
  roofSnow.castShadow = true;
  group.add(roofSnow);

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 1.35, 0.1),
    material(config.doorColor || 0x382b29)
  );
  door.position.set(0, 0.68, depth / 2 + 0.055);
  door.castShadow = true;
  group.add(door);

  const wreath = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.055, 6, 18),
    material(0x2d6b4c)
  );
  wreath.position.set(0, 1.05, depth / 2 + 0.12);
  group.add(wreath);

  const windowMaterial = new THREE.MeshBasicMaterial({ color: 0x665c47, toneMapped: false });
  const windowPositions = [
    [-width * 0.32, height * 0.58, depth / 2 + 0.06],
    [width * 0.32, height * 0.58, depth / 2 + 0.06],
    [width / 2 + 0.055, height * 0.62, 0]
  ];
  windowPositions.forEach((position, index) => {
    const geometry = index === 2
      ? new THREE.PlaneGeometry(0.64, 0.72)
      : new THREE.PlaneGeometry(0.72, 0.75);
    const windowMesh = new THREE.Mesh(geometry, windowMaterial);
    windowMesh.position.set(...position);
    if (index === 2) {
      windowMesh.rotation.y = Math.PI / 2;
    }
    group.add(windowMesh);
    world.windows.push(windowMesh);
  });

  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 1.4, 0.52),
    material(0x6d4a3c)
  );
  chimney.position.set(width * 0.24, height + roofHeight * 0.58, -depth * 0.12);
  chimney.castShadow = true;
  group.add(chimney);

  const porchLight = new THREE.PointLight(0xffbc62, 1.15, 7, 2);
  porchLight.position.set(0, 1.75, depth / 2 + 0.6);
  group.add(porchLight);

  const doorMarker = config.doorIndex ? createTextSprite(String(config.doorIndex), {
    width: 128,
    height: 128,
    fontSize: 64,
    color: "#f8e6b9",
    background: "rgba(126,59,55,.82)",
    scaleX: 0.72,
    scaleY: 0.72
  }) : null;
  if (doorMarker) {
    doorMarker.position.set(0, 2.02, depth / 2 + 0.08);
    group.add(doorMarker);
  }

  scene.add(group);
  group.updateMatrixWorld(true);
  const doorPosition = new THREE.Vector3();
  door.getWorldPosition(doorPosition);
  const house = {
    group,
    door,
    doorPosition,
    doorIndex: config.doorIndex || null,
    windowMaterial,
    porchLight,
    radius: Math.max(width, depth) * 0.7
  };
  world.houses.push(house);
  world.collisions.push({ x, z, radius: house.radius });
  if (house.doorIndex) {
    world.doors.push(house);
  }
  return house;
}

function createPine(x, z, scale = 1, snowy = true) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17 * scale, 0.24 * scale, 1.4 * scale, 6),
    material(palette.woodDark)
  );
  trunk.position.y = 0.7 * scale;
  trunk.castShadow = true;
  group.add(trunk);
  for (let layer = 0; layer < 3; layer += 1) {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry((1.15 - layer * 0.23) * scale, (2.2 - layer * 0.3) * scale, 8),
      material(layer % 2 ? palette.pineMid : palette.pineDark)
    );
    cone.position.y = (1.2 + layer * 0.78) * scale;
    cone.castShadow = true;
    group.add(cone);
    if (snowy) {
      const cap = new THREE.Mesh(
        new THREE.ConeGeometry((0.92 - layer * 0.2) * scale, (0.45 - layer * 0.05) * scale, 8),
        material(0xdde2da)
      );
      cap.position.y = (2.25 + layer * 0.78) * scale;
      group.add(cap);
    }
  }
  scene.add(group);
  return group;
}

function createLamp(x, z) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 2.8, 8), material(0x26302e, { metalness: 0.55, roughness: 0.4 }));
  pole.position.y = 1.4;
  pole.castShadow = true;
  group.add(pole);
  const lantern = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.28, 0),
    new THREE.MeshBasicMaterial({ color: 0xffd57c, toneMapped: false })
  );
  lantern.position.y = 2.9;
  group.add(lantern);
  const glow = new THREE.PointLight(0xffc66d, 1.5, 7, 2);
  glow.position.y = 2.8;
  group.add(glow);
  scene.add(group);
  return group;
}

function createBellTower() {
  const group = new THREE.Group();
  group.position.set(-4, 0, -16);
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.4, 7.5, 3.4), material(0x705344));
  base.position.y = 3.75;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.38, 3.9), material(0xd3b879));
  trim.position.y = 7.45;
  group.add(trim);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.7, 2.5, 4), material(0x533b39));
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 8.8;
  roof.castShadow = true;
  group.add(roof);
  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(0.75, 0.23, 8, 24, Math.PI),
    material(0xe4d6b7)
  );
  arch.position.set(0, 5.8, 1.72);
  group.add(arch);
  const bell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 0.72, 1.05, 24, 1, true),
    material(0xd3af5c, { metalness: 0.65, roughness: 0.26, side: THREE.DoubleSide })
  );
  bell.position.set(0, 6.3, 1.7);
  group.add(bell);
  const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), material(0x45362d));
  clapper.position.set(0, 5.82, 1.7);
  group.add(clapper);
  scene.add(group);
  world.collisions.push({ x: -4, z: -16, radius: 2.2 });
  world.bell = { group, bell, baseY: 6.3 };
  world.bellTower = group;
  return group;
}

function createChristmasTree() {
  const group = new THREE.Group();
  group.position.set(0, 0, -1);
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.58, 0.82, 3.3, 9),
    material(0x58392d)
  );
  trunk.position.y = 1.6;
  trunk.castShadow = true;
  group.add(trunk);

  for (let layer = 0; layer < 5; layer += 1) {
    const radius = 4.2 - layer * 0.62;
    const height = 3.8 - layer * 0.25;
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(radius, height, 10),
      material(layer % 2 ? palette.pineMid : palette.pineDark)
    );
    cone.position.y = 3.25 + layer * 1.52;
    cone.castShadow = true;
    cone.receiveShadow = true;
    group.add(cone);
    const snowCap = new THREE.Mesh(
      new THREE.ConeGeometry(radius * 0.9, 0.45, 10),
      material(0xdde4da, { transparent: true, opacity: 0.91 })
    );
    snowCap.position.y = 3.25 + layer * 1.52 + height * 0.44;
    group.add(snowCap);
  }

  const starPoints = [];
  for (let index = 0; index < 10; index += 1) {
    const outer = index % 2 === 0;
    const radius = outer ? 0.58 : 0.24;
    const angle = -Math.PI / 2 + index * Math.PI / 5;
    starPoints.push(new THREE.Vector2(Math.cos(angle) * radius, Math.sin(angle) * radius));
  }
  const starGeometry = new THREE.ShapeGeometry(new THREE.Shape(starPoints));
  const treeStar = new THREE.Mesh(starGeometry, new THREE.MeshBasicMaterial({
    color: palette.goldBright,
    side: THREE.DoubleSide,
    toneMapped: false
  }));
  treeStar.position.set(0, 10.23, 0);
  treeStar.scale.set(1.15, 1.15, 1);
  group.add(treeStar);

  const lightGeometry = new THREE.SphereGeometry(0.078, 8, 6);
  for (let index = 0; index < 84; index += 1) {
    const layer = index % 5;
    const radius = (3.65 - layer * 0.57) * (0.28 + seeded(index + 4) * 0.7);
    const angle = seeded(index + 100) * Math.PI * 2;
    const baseY = 2.55 + layer * 1.45 + (seeded(index + 80) - 0.5) * 1.2;
    const light = new THREE.Mesh(
      lightGeometry,
      new THREE.MeshBasicMaterial({ color: 0x4b594c, toneMapped: false })
    );
    light.position.set(Math.cos(angle) * radius, baseY, Math.sin(angle) * radius);
    light.userData.baseY = baseY;
    light.userData.delay = seeded(index) * 0.9;
    light.userData.colorIndex = index % 3;
    group.add(light);
    world.treeLights.push(light);
    world.treeLightBands[Math.max(0, Math.min(4, Math.floor((baseY - 2) / 1.5)))].push(light);
  }

  const ornamentGeometry = new THREE.SphereGeometry(0.14, 10, 8);
  for (let index = 0; index < 14; index += 1) {
    const layer = index % 4;
    const radius = 3.45 - layer * 0.65;
    const angle = seeded(index + 210) * Math.PI * 2;
    const ornament = new THREE.Mesh(
      ornamentGeometry,
      material([palette.red, palette.gold, 0x2e6b63][index % 3], {
        roughness: 0.35,
        metalness: 0.2
      })
    );
    ornament.position.set(
      Math.cos(angle) * radius * (0.52 + seeded(index + 13) * 0.25),
      3 + layer * 1.5,
      Math.sin(angle) * radius * (0.52 + seeded(index + 13) * 0.25)
    );
    group.add(ornament);
  }

  const glow = new THREE.PointLight(0xffca70, 2.1, 20, 2);
  glow.position.set(0, 6.2, 0);
  group.add(glow);
  scene.add(group);
  world.collisions.push({ x: 0, z: -1, radius: 1.5 });
  world.tree = { group, star: treeStar, lights: world.treeLights };
  world.treeGlow = glow;
}

function createMascot(options = {}) {
  const group = new THREE.Group();
  const fur = material(options.furColor || palette.fur, { roughness: 0.98 });
  const furDark = material(options.furShade || palette.furShade, { roughness: 1 });
  const peach = material(options.peachColor || palette.peach, { roughness: 0.88 });
  const orange = material(palette.orange, { roughness: 0.68 });
  const dark = material(0x2a2528, { roughness: 0.7 });
  const white = material(0xf9f4e7, { roughness: 0.5 });
  const blue = material(palette.blue, { roughness: 0.35 });
  const pink = material(0xe7aa9d, { roughness: 0.8 });
  const scarf = material(options.scarfColor || palette.red, { roughness: 0.76 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.72, 14, 12), fur);
  body.scale.set(0.85, 1.08, 0.7);
  body.position.y = 1.05;
  body.castShadow = true;
  group.add(body);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.51, 12, 10), material(0xf2e7cf, { roughness: 0.96 }));
  belly.scale.set(0.83, 0.9, 0.34);
  belly.position.set(0, 1.0, 0.55);
  group.add(belly);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.8, 18, 14), fur);
  head.scale.set(1, 0.94, 0.9);
  head.position.y = 1.95;
  head.castShadow = true;
  group.add(head);

  const face = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 12), peach);
  face.scale.set(0.92, 0.78, 0.2);
  face.position.set(0, 1.94, 0.73);
  group.add(face);

  const earGeometry = new THREE.CapsuleGeometry(0.19, 0.72, 4, 8);
  const innerEarGeometry = new THREE.CapsuleGeometry(0.105, 0.54, 4, 8);
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(earGeometry, fur);
    ear.position.set(side * 0.34, 2.82, -0.02);
    ear.rotation.z = side * 0.09;
    ear.castShadow = true;
    group.add(ear);
    const inner = new THREE.Mesh(innerEarGeometry, pink);
    inner.position.set(side * 0.34, 2.84, 0.12);
    inner.rotation.z = side * 0.09;
    group.add(inner);
  });

  [-1, 1].forEach((side) => {
    const pompom = new THREE.Group();
    pompom.position.set(side * 0.88, 2.38, -0.05);
    for (let index = 0; index < 8; index += 1) {
      const tuft = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.17 + seeded(index + side * 7) * 0.06, 0),
        index % 2 ? furDark : material(palette.tan, { roughness: 1 })
      );
      const angle = seeded(index + side * 40) * Math.PI * 2;
      const radius = seeded(index + side * 91) * 0.2;
      tuft.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, (seeded(index + 70) - 0.5) * 0.18);
      pompom.add(tuft);
    }
    group.add(pompom);
  });

  [-1, 1].forEach((side) => {
    const eyeWhite = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 10), white);
    eyeWhite.scale.set(0.78, 1.08, 0.25);
    eyeWhite.position.set(side * 0.29, 2.04, 0.88);
    group.add(eyeWhite);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), blue);
    pupil.scale.set(0.72, 1.03, 0.28);
    pupil.position.set(side * 0.28, 2.03, 1.0);
    group.add(pupil);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.047, 8, 6), white);
    glint.position.set(side * 0.25, 2.1, 1.12);
    group.add(glint);
    const blush = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), pink);
    blush.scale.set(1.2, 0.5, 0.08);
    blush.position.set(side * 0.49, 1.86, 0.86);
    blush.material.transparent = true;
    blush.material.opacity = 0.4;
    group.add(blush);
  });

  const nose = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), orange);
  nose.scale.set(1, 0.75, 0.65);
  nose.position.set(0, 1.88, 1.02);
  group.add(nose);

  for (let index = 0; index < 5; index += 1) {
    const mouthDot = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), dark);
    const x = (index - 2) * 0.12;
    mouthDot.position.set(x, 1.72 + Math.abs(x) * 0.34, 1.0);
    group.add(mouthDot);
  }
  for (let index = 0; index < 4; index += 1) {
    const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 4), white);
    tooth.position.set(-0.27 + index * 0.18, 1.66, 1.02);
    tooth.rotation.z = Math.PI;
    group.add(tooth);
  }

  const armGeometry = new THREE.CapsuleGeometry(0.16, 0.45, 4, 8);
  const armLeft = new THREE.Mesh(armGeometry, fur);
  armLeft.position.set(-0.69, 1.23, 0.02);
  armLeft.rotation.z = -0.42;
  armLeft.castShadow = true;
  group.add(armLeft);
  const armRight = new THREE.Mesh(armGeometry, fur);
  armRight.position.set(0.69, 1.23, 0.02);
  armRight.rotation.z = 0.42;
  armRight.castShadow = true;
  group.add(armRight);

  const pawGeometry = new THREE.SphereGeometry(0.17, 10, 8);
  const pawLeft = new THREE.Mesh(pawGeometry, peach);
  pawLeft.position.set(-0.88, 1.04, 0.06);
  group.add(pawLeft);
  const pawRight = new THREE.Mesh(pawGeometry, peach);
  pawRight.position.set(0.88, 1.04, 0.06);
  group.add(pawRight);

  const footGeometry = new THREE.SphereGeometry(0.2, 10, 8);
  const footLeft = new THREE.Mesh(footGeometry, orange);
  footLeft.scale.set(1.2, 0.55, 1.7);
  footLeft.position.set(-0.32, 0.18, 0.25);
  footLeft.castShadow = true;
  group.add(footLeft);
  const footRight = new THREE.Mesh(footGeometry, orange);
  footRight.scale.set(1.2, 0.55, 1.7);
  footRight.position.set(0.32, 0.18, 0.25);
  footRight.castShadow = true;
  group.add(footRight);

  const neckScarf = new THREE.Mesh(
    new THREE.TorusGeometry(0.5, 0.105, 8, 24),
    scarf
  );
  neckScarf.rotation.x = Math.PI / 2;
  neckScarf.position.set(0, 1.42, 0);
  group.add(neckScarf);
  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.65, 0.09), scarf);
  scarfTail.position.set(0.38, 1.09, 0.54);
  scarfTail.rotation.z = -0.18;
  group.add(scarfTail);

  const satchel = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.2), material(0x5a3d2f));
  satchel.position.set(-0.6, 0.78, 0.62);
  satchel.rotation.z = 0.12;
  group.add(satchel);
  const satchelStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.07, 0), material(palette.gold));
  satchelStar.position.set(-0.6, 0.84, 0.74);
  group.add(satchelStar);

  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.55, 0.8, -0.55),
    new THREE.Vector3(1.0, 0.92, -0.72),
    new THREE.Vector3(1.4, 0.62, -0.5),
    new THREE.Vector3(1.26, 0.28, -0.3)
  ]);
  const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 16, 0.07, 6, false), material(0x8c6148));
  tail.castShadow = true;
  group.add(tail);

  group.scale.setScalar(options.scale || 1);
  return {
    group,
    body,
    head,
    armLeft,
    armRight,
    footLeft,
    footRight,
    ears: group.children.filter((child) => child.geometry === earGeometry)
  };
}

function createPlayer() {
  const root = new THREE.Group();
  root.position.set(0, 0, 14);
  const mascot = createMascot({ scale: 0.72 });
  root.add(mascot.group);
  const glow = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.65, 32),
    new THREE.MeshBasicMaterial({
      color: palette.gold,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = 0.035;
  root.add(glow);
  root.rotation.y = Math.PI;
  scene.add(root);
  player = {
    root,
    mascot,
    glow,
    speed: 4.15,
    radius: 0.65,
    walkPhase: 0,
    x: 0,
    z: 14,
    y: 0
  };
}

function createVillager(type, x, z, color) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  const coat = material(color);
  const skin = material(0xe9b493);
  const dark = material(0x2d2927);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.42, 0.9, 8), coat);
  body.position.y = 0.56;
  body.castShadow = true;
  group.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), skin);
  head.position.y = 1.18;
  head.castShadow = true;
  group.add(head);
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.29, 0.42, 7), material(type === "postman" ? 0x35556b : 0x7a3b3d));
  hat.position.y = 1.48;
  group.add(hat);
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.06, 6, 16), material(type === "postman" ? 0x9e4645 : 0xe5c77e));
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.97;
  group.add(scarf);
  const eyeGeometry = new THREE.SphereGeometry(0.025, 6, 5);
  [-0.09, 0.09].forEach((eyeX) => {
    const eye = new THREE.Mesh(eyeGeometry, dark);
    eye.position.set(eyeX, 1.2, 0.26);
    group.add(eye);
  });
  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.35, 3, 6), coat);
    arm.position.set(side * 0.32, 0.73, 0.02);
    arm.rotation.z = side * 0.35;
    group.add(arm);
    const mitten = new THREE.Mesh(new THREE.SphereGeometry(0.08, 7, 5), skin);
    mitten.position.set(side * 0.43, 0.52, 0.03);
    group.add(mitten);
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 7, 5), dark);
    foot.scale.set(1.15, 0.55, 1.5);
    foot.position.set(side * 0.15, 0.08, 0.1);
    group.add(foot);
  });
  scene.add(group);
  const names = { postman: "邮差阿岚", baker: "面包师米娅", grandpa: "守灯人老约", child: "小雪团" };
  const sprite = createTextSprite(
    names[type] || "",
    { width: 320, height: 96, fontSize: 33, color: "#f4ead7", scaleX: 2.2, scaleY: 0.66 }
  );
  sprite.position.set(0, 2.05, 0);
  group.add(sprite);
  return { group, type, name: names[type] || type, baseX: x, baseZ: z, talkCount: 0 };
}

function createGuide() {
  const mascot = createMascot({ scale: 0.55, scarfColor: 0xc7a456 });
  mascot.group.position.set(3.4, 0, 12.5);
  mascot.group.rotation.y = 0;
  scene.add(mascot.group);
  const label = createTextSprite("星使绒绒", {
    width: 300,
    height: 92,
    fontSize: 34,
    color: "#f7e3a7",
    scaleX: 2.1,
    scaleY: 0.64
  });
  label.position.set(0, 2.25, 0);
  mascot.group.add(label);
  return {
    group: mascot.group,
    mascot,
    type: "guide",
    name: "星使绒绒",
    baseX: 3.4,
    baseZ: 12.5,
    talkCount: 0
  };
}

function createDeer(x, z) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  const brown = material(0x9b6946);
  const lightBrown = material(0xc99d75);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 9), brown);
  body.scale.set(1.3, 0.7, 0.65);
  body.position.y = 0.72;
  body.castShadow = true;
  group.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.33, 12, 9), lightBrown);
  head.position.set(0.75, 1.12, 0);
  head.castShadow = true;
  group.add(head);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), material(0x201b19));
  eye.position.set(0.95, 1.18, 0.24);
  group.add(eye);
  const earGeometry = new THREE.CapsuleGeometry(0.07, 0.25, 3, 6);
  [-0.18, 0.18].forEach((zOffset) => {
    const ear = new THREE.Mesh(earGeometry, brown);
    ear.position.set(0.65, 1.45, zOffset);
    ear.rotation.x = zOffset * 1.5;
    group.add(ear);
  });
  for (let index = 0; index < 4; index += 1) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.62, 6), brown);
    leg.position.set((index - 1.5) * 0.28, 0.3, index < 2 ? -0.25 : 0.25);
    group.add(leg);
  }
  const antlerMaterial = material(0x5f4432);
  [-1, 1].forEach((side) => {
    const antler = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.55, 5), antlerMaterial);
    antler.position.set(0.72, 1.64, side * 0.16);
    antler.rotation.z = side * 0.25;
    group.add(antler);
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.025, 0.3, 5), antlerMaterial);
    branch.position.set(0.76, 1.78, side * 0.3);
    branch.rotation.z = 0.8;
    group.add(branch);
  });
  scene.add(group);
  world.deer = { group, baseX: x, baseZ: z };
}

function createSnowman(x, z, index) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  const snow = material(0xdfe6e1, { roughness: 0.92 });
  const dark = material(0x252522);
  const scarf = material(index % 2 ? 0xa74e50 : 0x3a6670);
  const spheres = [
    [0.6, 0.58],
    [0.43, 1.34],
    [0.31, 1.92]
  ];
  spheres.forEach(([radius, y]) => {
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(radius, 14, 10), snow);
    sphere.position.y = y;
    sphere.castShadow = true;
    group.add(sphere);
  });
  [-0.12, 0.12].forEach((eyeX) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), dark);
    eye.position.set(eyeX, 2.02, 0.28);
    group.add(eye);
  });
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.3, 7), material(0xe89d2d));
  nose.position.set(0, 1.9, 0.38);
  nose.rotation.x = Math.PI / 2;
  group.add(nose);
  const neckScarf = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.06, 6, 16), scarf);
  neckScarf.rotation.x = Math.PI / 2;
  neckScarf.position.y = 1.66;
  group.add(neckScarf);
  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.9, 5), material(0x5a4030));
    arm.position.set(side * 0.68, 1.42, 0);
    arm.rotation.z = side * 1.1;
    group.add(arm);
  });
  scene.add(group);
  const snowman = { group, index, hit: false, baseX: x, baseZ: z };
  world.snowmen.push(snowman);
  return snowman;
}

function createStar(def, index) {
  const group = new THREE.Group();
  group.position.set(def.x, def.y, def.z);
  const star = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.21, 0),
    new THREE.MeshBasicMaterial({ color: palette.goldBright, toneMapped: false })
  );
  star.scale.set(1.0, 1.4, 1.0);
  group.add(star);
  const haloCanvas = document.createElement("canvas");
  haloCanvas.width = 128;
  haloCanvas.height = 128;
  const haloCtx = haloCanvas.getContext("2d");
  const gradient = haloCtx.createRadialGradient(64, 64, 3, 64, 64, 64);
  gradient.addColorStop(0, "rgba(255,236,171,.95)");
  gradient.addColorStop(0.24, "rgba(255,220,126,.45)");
  gradient.addColorStop(1, "rgba(255,220,126,0)");
  haloCtx.fillStyle = gradient;
  haloCtx.fillRect(0, 0, 128, 128);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(haloCanvas),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  }));
  halo.scale.set(1.4, 1.4, 1);
  group.add(halo);
  scene.add(group);
  const item = {
    group,
    star,
    halo,
    index,
    baseY: def.y,
    collected: false,
    position: new THREE.Vector3(def.x, def.y, def.z),
    elevated: Boolean(def.elevated)
  };
  world.stars.push(item);
  return item;
}

function createGift(color, index) {
  const group = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.48, 0.58), material(color, { roughness: 0.55 }));
  box.position.y = 0.25;
  box.castShadow = true;
  group.add(box);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.13, 0.66), material(color, { roughness: 0.5 }));
  lid.position.y = 0.54;
  group.add(lid);
  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.58, 0.61), material(palette.gold));
  ribbon.position.y = 0.32;
  group.add(ribbon);
  const crossRibbon = new THREE.Mesh(new THREE.BoxGeometry(0.61, 0.58, 0.11), material(palette.gold));
  crossRibbon.position.y = 0.32;
  group.add(crossRibbon);
  [-1, 1].forEach((side) => {
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 5, 12), material(palette.goldBright));
    bow.position.set(side * 0.1, 0.67, 0);
    bow.rotation.z = side * 0.35;
    bow.rotation.x = Math.PI / 2;
    group.add(bow);
  });
  group.userData.giftIndex = index;
  return group;
}

function createGiftPile() {
  const group = new THREE.Group();
  group.position.set(-10.1, 0, 7.7);
  world.giftMaterials.forEach((color, index) => {
    const gift = createGift(color, index);
    gift.position.set((index - 1) * 0.55, 0, (index % 2) * 0.35);
    group.add(gift);
    world.gifts.push({ group: gift, index, delivered: false, picked: false });
  });
  scene.add(group);
  world.giftPile = group;
}

function createCrystal(x, z, index) {
  const group = new THREE.Group();
  group.position.set(x, 0.18, z);
  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.26, 0),
    new THREE.MeshStandardMaterial({
      color: 0x97d9de,
      emissive: 0x4ab9c8,
      emissiveIntensity: 0.8,
      roughness: 0.15,
      metalness: 0.18,
      transparent: true,
      opacity: 0.82
    })
  );
  crystal.scale.y = 1.6;
  crystal.castShadow = true;
  group.add(crystal);
  const halo = new THREE.PointLight(0x75d4de, 1.2, 4, 2);
  halo.position.y = 0.35;
  group.add(halo);
  scene.add(group);
  const item = { group, crystal, index, collected: false, position: new THREE.Vector3(x, 0.45, z) };
  world.crystals.push(item);
  return item;
}

function createHiddenObjects() {
  const bearGroup = new THREE.Group();
  bearGroup.position.set(-21.6, 0, -4.5);
  const bear = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), material(0xb78358));
  bear.position.y = 0.32;
  bearGroup.add(bear);
  [-0.14, 0.14].forEach((x) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), material(0x6e4c37));
    ear.position.set(x, 0.57, 0);
    bearGroup.add(ear);
  });
  const bearEye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 5), material(0x211b18));
  bearEye.position.set(0, 0.37, 0.27);
  bearGroup.add(bearEye);
  scene.add(bearGroup);
  world.hidden.push({
    group: bearGroup,
    type: "bear",
    label: "抱一抱藏在雪洞里的小熊",
    found: false,
    position: bearGroup.position.clone()
  });

  const cookie = new THREE.Group();
  cookie.position.set(8.7, 1.85, -12.7);
  const gingerbread = new THREE.Mesh(new THREE.CircleGeometry(0.25, 8), material(0x9b5f36));
  gingerbread.rotation.x = -Math.PI / 2;
  cookie.add(gingerbread);
  const frosting = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 5, 12), new THREE.MeshBasicMaterial({ color: 0xf2e6cf }));
  frosting.rotation.x = Math.PI / 2;
  frosting.position.y = 0.03;
  cookie.add(frosting);
  scene.add(cookie);
  world.hidden.push({
    group: cookie,
    type: "cookie",
    label: "找到屋顶边的姜饼人",
    found: false,
    position: cookie.position.clone()
  });
}

function createCave() {
  const group = new THREE.Group();
  group.position.set(-21.5, 0, -4.2);
  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(1.6, 0.65, 6, 12, Math.PI),
    material(0x4a5551)
  );
  arch.rotation.z = Math.PI;
  arch.rotation.x = Math.PI / 2;
  arch.position.y = 0.45;
  group.add(arch);
  for (let index = 0; index < 5; index += 1) {
    const rock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.6 + seeded(index) * 0.45, 0),
      material(index % 2 ? 0x52605a : 0x3f4b48)
    );
    rock.position.set(-1.8 + index * 0.9, 0.2, -0.7 + seeded(index + 8) * 0.6);
    rock.scale.y = 0.65;
    group.add(rock);
  }
  scene.add(group);
}

function createSnowfall() {
  const count = window.innerWidth <= 700 ? 720 : 1400;
  const geometry = new THREE.BufferGeometry();
  snowPositions = new Float32Array(count * 3);
  snowSpeeds = new Float32Array(count);
  for (let index = 0; index < count; index += 1) {
    snowPositions[index * 3] = (Math.random() - 0.5) * 58;
    snowPositions[index * 3 + 1] = Math.random() * 24;
    snowPositions[index * 3 + 2] = (Math.random() - 0.5) * 58;
    snowSpeeds[index] = 0.55 + Math.random() * 1.7;
  }
  geometry.setAttribute("position", new THREE.BufferAttribute(snowPositions, 3));
  const materialPoints = new THREE.PointsMaterial({
    color: 0xf8f7ec,
    size: 0.13,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    sizeAttenuation: true
  });
  snowParticles = new THREE.Points(geometry, materialPoints);
  scene.add(snowParticles);
}

function createSelectionRing() {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.54, 0.69, 40),
    new THREE.MeshBasicMaterial({
      color: palette.goldBright,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.visible = false;
  scene.add(ring);
  selectionRing = ring;
}

function buildTown() {
  const rendererOptions = {
    canvas: $("#gameCanvas"),
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
    preserveDrawingBuffer: true
  };
  renderer = new THREE.WebGLRenderer(rendererOptions);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth <= 700 ? 1.35 : 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.88;
  renderer.shadowMap.enabled = window.innerWidth > 720;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x081b25, 0.018);
  camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 170);
  camera.position.set(0, 4.1, 23);
  camera.lookAt(0, 2.2, 0);

  const hemisphere = new THREE.HemisphereLight(0x9fc7d1, 0x07131b, 0.86);
  scene.add(hemisphere);
  const moonLight = new THREE.DirectionalLight(0xb8d4dd, 1.35);
  moonLight.position.set(-12, 22, 14);
  moonLight.castShadow = renderer.shadowMap.enabled;
  moonLight.shadow.mapSize.set(1536, 1536);
  moonLight.shadow.camera.left = -30;
  moonLight.shadow.camera.right = 30;
  moonLight.shadow.camera.top = 30;
  moonLight.shadow.camera.bottom = -30;
  moonLight.shadow.camera.far = 70;
  scene.add(moonLight);
  const warmFill = new THREE.PointLight(0xe1b56d, 0.6, 24, 2);
  warmFill.position.set(0, 5.2, -1);
  scene.add(warmFill);

  createSky();
  createGround();
  createSnowfall();
  createSelectionRing();
  createPlayer();
  createChristmasTree();
  createBellTower();
  createCave();
  createGiftPile();

  createHouse({ x: -13, z: 8, width: 4.8, depth: 4.2, height: 2.8, color: 0x926044, roofColor: 0x5e3d3b, doorIndex: 1 });
  createHouse({ x: 12.2, z: 8, width: 5, depth: 4.5, height: 2.6, color: 0xa47a56, roofColor: 0x6f4340, doorIndex: 2 });
  createHouse({ x: -14.5, z: -2.2, width: 4.5, depth: 4.2, height: 2.5, color: 0x7d8b75, roofColor: 0x4c5550, doorIndex: 3 });
  createHouse({ x: 12, z: -5.2, width: 4.3, depth: 4.5, height: 2.6, color: 0x8c5145, roofColor: 0x5a3939 });
  createHouse({ x: 17.4, z: 0.1, width: 4.1, depth: 3.9, height: 2.4, color: 0x8aa0a1, roofColor: 0x4f6065 });
  createHouse({ x: -5.6, z: 16.7, width: 4.2, depth: 4, height: 2.5, color: 0x8b6e4a, roofColor: 0x603e35 });

  [
    [-8, 11, 0.9], [8.5, 10.3, 0.8], [-15.7, 4.7, 0.88],
    [16.6, -1.8, 0.78], [-9.7, -6, 0.82], [9.8, -0.6, 0.75]
  ].forEach(([x, z, scale]) => createPine(x, z, scale, true));

  [
    [-13, 18, 0.75], [-17, 12, 0.85], [16.5, 14, 0.9], [20, 7, 0.65],
    [19, -11, 0.9], [-19, -11, 0.82], [14, -17, 0.74], [-2, -22, 0.9]
  ].forEach(([x, z, scale], index) => createPine(x, z, scale, index % 3 !== 0));

  [
    [-6.5, 12], [6.2, 7.8], [-3.8, 4.6], [6.2, -5.8],
    [-12.8, -6.8], [9.8, -12.2], [-0.6, 10.8]
  ].forEach(([x, z]) => createLamp(x, z));

  world.starDefs.forEach((def, index) => createStar(def, index));
  createCrystal(-14.2, -10.6, 0);
  createCrystal(-8.0, -8.0, 1);
  createCrystal(-11.7, -6.6, 2);

  [
    [5.2, 9.1], [-4.8, 4.7], [1.8, 7.5], [7.2, -2.4], [-15.7, -7.9]
  ].forEach(([x, z], index) => createSnowman(x, z, index));

  createDeer(14.8, -10);
  createHiddenObjects();

  world.npcs.push(createVillager("postman", -2.1, 12.2, 0x35566a));
  world.npcs.push(createGuide());
  world.npcs.push(createVillager("baker", 9.7, 9.2, 0x9b5d52));
  world.npcs.push(createVillager("grandpa", -12, 0, 0x6d7665));
  world.npcs.push(createVillager("child", 6.6, -8.8, 0x5f7c71));

  window.addEventListener("resize", onResize);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      music.pauseForVisibility();
    } else if (music.started && music.enabled) {
      music.resumeFromVisibility();
    }
  });
}

function onResize() {
  if (!renderer || !camera) {
    return;
  }
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth <= 700 ? 1.35 : 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = window.innerWidth > 720;
}

function startGame() {
  if (state.gameStarted) {
    return;
  }
  readPersonalization("start");
  state.gameStarted = true;
  state.startedAt = performance.now();
  state.paused = false;
  ui.welcome.classList.add("is-hidden");
  ui.gameHud.classList.remove("is-hidden");
  music.start().catch(() => {});
  setQuest("先去找钟楼下的邮差阿岚", "他说，今晚的所有灯光都在等一个愿意帮忙的人。", 0);
  showToast("地图已收好 · 先去邮差那里领取第一束星光", "✦");
  if (!state.debug) {
    window.setTimeout(() => {
      const postman = world.npcs.find((npc) => npc.type === "postman");
      if (postman) {
        openDialogue(postman);
      }
    }, 900);
  }
  if (window.innerWidth <= 700) {
    ui.throwButton.classList.add("is-visible");
  }
}

function setQuest(title, text, percent) {
  ui.questTitle.textContent = title;
  ui.questText.textContent = text;
  ui.questPercent.textContent = `${Math.round(percent)}%`;
  ui.questBar.style.width = `${clamp(percent, 0, 100)}%`;
}

function updateHUD() {
  ui.starCount.textContent = String(state.stars);
  ui.giftCount.textContent = String(state.gifts);
  ui.snowmanCount.textContent = String(state.snowmen);
  ui.crystalCount.textContent = String(state.crystals);
  ui.bellState.textContent = state.bellRung ? "已响" : "未响";
  ui.deerState.textContent = state.deerFed ? "已喂" : "未喂";
  const mainPercent = ((state.stars / 12) * 0.5 + (state.gifts / 3) * 0.5) * 100;
  if (!state.questStarted) {
    setQuest("先去找钟楼下的邮差阿岚", "他说，今晚的所有灯光都在等一个愿意帮忙的人。", 0);
  } else if (state.stars < 12 || state.gifts < 3) {
    const remainingParts = [];
    if (state.stars < 12) remainingParts.push(`找回 ${12 - state.stars} 颗星光`);
    if (state.gifts < 3) remainingParts.push(`送出 ${3 - state.gifts} 份礼物`);
    setQuest("让小镇重新亮起来", remainingParts.join("，再") + "。", mainPercent);
  } else {
    setQuest(
      "走到圣诞树前许愿",
      state.bellRung ? "整座小镇都在等最后那一下光。" : "巨杉已经听见了愿望；如果愿意，也可以先去钟楼补一声晚钟。",
      mainPercent
    );
  }
}

function showToast(text, icon = "✦") {
  window.clearTimeout(state.toastTimer);
  ui.toastText.textContent = text;
  ui.toastIcon.textContent = icon;
  ui.toast.classList.add("is-visible");
  state.toastTimer = window.setTimeout(() => {
    ui.toast.classList.remove("is-visible");
  }, 3000);
}

function openModal(layer) {
  layer.classList.add("is-open");
  layer.setAttribute("aria-hidden", "false");
  state.paused = true;
  state.modalOpen = true;
}

function closeModal(layer) {
  layer.classList.remove("is-open");
  layer.setAttribute("aria-hidden", "true");
  state.modalOpen = false;
  state.paused = state.dialogueOpen;
}

function openMap() {
  if (!state.gameStarted) return;
  openModal(ui.mapLayer);
}

function openEditor() {
  ui.editorTo.value = state.data.to;
  ui.editorFrom.value = state.data.from;
  ui.editorBlessing.value = state.data.blessing;
  ui.shareLinkText.classList.remove("is-visible");
  openModal(ui.editorLayer);
}

function saveEditor() {
  readPersonalization("editor");
  closeModal(ui.editorLayer);
  showToast("祝福已经换成了你们的版本", "✓");
}

async function copyShareLink() {
  readPersonalization("editor");
  const url = buildShareUrl();
  setAddress(url);
  ui.shareLinkText.textContent = url;
  ui.shareLinkText.classList.add("is-visible");
  try {
    await navigator.clipboard.writeText(url);
    showToast("专属小镇链接已复制", "✓");
  } catch (error) {
    showToast("链接已生成，请手动复制", "↗");
  }
}

function getDialogue(npc) {
  npc.talkCount += 1;
  if (npc.type === "postman") {
    if (!state.questStarted) {
      state.questStarted = true;
      return [
        {
          icon: "✉",
          location: "钟楼广场",
          name: "邮差阿岚",
          text: "你终于来了。雾把小镇的路灯一颗一颗吹灭了，连那棵巨杉都睡着了。"
        },
        {
          icon: "✦",
          location: "邮差阿岚的任务",
          name: "星光信使",
          text: "帮我找回 12 颗散落的星光，再把这 3 份礼物送到门牌对应的屋子。都完成后，去树下许愿。"
        }
      ];
    }
    if (state.stars < 12 || state.gifts < 3) {
      return [
        {
          icon: "✉",
          location: "钟楼广场",
          name: "邮差阿岚",
          text: `还差 ${Math.max(0, 12 - state.stars)} 颗星光、${Math.max(0, 3 - state.gifts)} 份礼物。别担心，镇上的人都会帮你。`
        }
      ];
    }
    return [
      {
        icon: "✦",
        location: "钟楼广场",
        name: "邮差阿岚",
        text: "听见了吗？巨杉在呼吸。去树前许愿吧，今晚的第一束光，应该由你点亮。"
      }
    ];
  }
  if (npc.type === "baker") {
    const lines = [
      "阿岚每天都最后一个来买面包，还总说是顺路。可邮局明明在反方向呀。",
      "今天多烤了一个星星饼干，偷偷放在窗台上了。你要是找到它，就替我保密吧。"
    ];
    return [{
      icon: "♨",
      location: "暖灯面包房",
      name: "面包师米娅",
      text: lines[(npc.talkCount - 1) % lines.length]
    }];
  }
  if (npc.type === "guide") {
    const guideLines = [
      "我是今晚的星光信使。把散落的星收回来，小镇就会一点点醒过来。",
      "如果打开右上角的手势魔法：张开手掌就是走路，握拳能拾取，竖拇指可以和我聊天。",
      "食指指向雪人就能扔雪球。别担心不准，雪夜的魔法会帮你追上它。"
    ];
    return [{
      icon: "✦",
      location: "入口雪径",
      name: "星使绒绒",
      text: guideLines[(npc.talkCount - 1) % guideLines.length]
    }];
  }
  if (npc.type === "grandpa") {
    return [{
      icon: "✦",
      location: "老屋门前",
      name: "守灯人老约",
      text: npc.talkCount % 3 === 1
        ? "我孙女说，只要雪夜里有一颗星亮着，明年就一定会回来。所以这些灯，我一盏都没关。"
        : "那棵巨杉年轻的时候，比钟楼还高。现在它只是在等一个愿意相信愿望的人。"
    }];
  }
  return [{
    icon: "⛄",
    location: "雪地边",
    name: "小雪团",
    text: npc.talkCount % 2
      ? "我堆了五个雪人靶！用食指指向它们就能扔雪球，真的超准。"
      : "你见过湖边的小鹿吗？它只吃最甜的那一口雪。"
  }];
}

function openDialogue(npc) {
  if (state.dialogueOpen || state.endingCutscene) {
    return;
  }
  state.paused = true;
  state.dialogueOpen = true;
  state.dialogueQueue = getDialogue(npc);
  ui.dialogue.classList.remove("is-hidden");
  updateHUD();
  renderDialogue();
}

function showDialogueLine(line) {
  state.paused = true;
  state.dialogueOpen = true;
  state.dialogueQueue = [line];
  ui.dialogue.classList.remove("is-hidden");
  renderDialogue();
}

function renderDialogue() {
  const line = state.dialogueQueue[0];
  if (!line) {
    closeDialogue();
    return;
  }
  ui.dialoguePortrait.textContent = line.icon;
  ui.dialogueLocation.textContent = line.location;
  ui.dialogueName.textContent = line.name;
  ui.dialogueText.textContent = line.text;
  ui.dialogueNext.innerHTML = state.dialogueQueue.length > 1
    ? '继续 <span>→</span>'
    : '明白了 <span>→</span>';
}

function advanceDialogue() {
  state.dialogueQueue.shift();
  if (!state.dialogueQueue.length) {
    closeDialogue();
  } else {
    renderDialogue();
  }
}

function closeDialogue() {
  state.dialogueQueue = [];
  state.dialogueOpen = false;
  state.paused = state.modalOpen;
  ui.dialogue.classList.add("is-hidden");
  if (state.questStarted && !state.stars && !state.gifts) {
    showToast("手绘地图在右上角 · 先去找第一颗星光", "✦");
  }
}

function collectStar(item) {
  if (item.collected) return;
  item.collected = true;
  item.group.visible = false;
  state.stars += 1;
  updateHUD();
  music.collectChime(state.stars);
  const blessings = [
    "星光替你收好了一句：愿普通的日子也有亮晶晶的瞬间。",
    "这一颗，送给所有被认真记住的小事。",
    "雪会停，灯会亮，想见的人也会再见面。",
    "愿你永远拥有重新出发的勇气。",
    "今晚的风很轻，适合把想念说给星星听。",
    "有些温暖不需要理由，比如你点亮的这一颗。"
  ];
  showToast(blessings[(state.stars - 1) % blessings.length], "✦");
  updateTreeLights();
  if (state.stars === 12 && state.gifts === 3) {
    showToast("十二颗星光已经齐了，去巨杉前许个愿吧", "✧");
  }
}

function updateTreeLights() {
  const visibleCount = Math.round((state.stars / 12) * 72);
  const colors = [0xffd477, 0xffb57b, 0x9dd7cf];
  world.treeLights.forEach((light, index) => {
    if (index < visibleCount) {
      light.material.color.setHex(colors[light.userData.colorIndex]);
      light.scale.setScalar(1.12);
    } else {
      light.material.color.setHex(0x4b594c);
      light.scale.setScalar(1);
    }
  });
  world.treeGlow.intensity = 1.7 + state.stars * 0.12;
}

function pickUpGift() {
  if (!state.questStarted || state.carriedGift !== null) return;
  const next = world.gifts.find((gift) => !gift.picked && !gift.delivered);
  if (!next) {
    showToast("礼物都已经送出去啦", "✓");
    return;
  }
  next.picked = true;
  next.group.visible = false;
  state.carriedGift = next.index + 1;
  const carried = createGift(world.giftMaterials[next.index], next.index);
  carried.scale.setScalar(0.65);
  carried.position.set(0, 2.92, 0.02);
  carried.rotation.y = 0.35;
  player.root.add(carried);
  next.carriedMesh = carried;
  showToast(`抱起了 ${state.carriedGift} 号礼物 · 找对应的门牌`, "🎁");
}

function deliverGift(house) {
  if (!state.carriedGift) return;
  if (house.doorIndex !== state.carriedGift) {
    showDialogueLine({
      icon: "⌂",
      location: `${house.doorIndex} 号门`,
      name: "门里的声音",
      text: `这里的门牌是 ${house.doorIndex} 号，你手里的礼物写着 ${state.carriedGift} 号。去对应的门牌看看吧。`
    });
    return;
  }
  const gift = world.gifts[state.carriedGift - 1];
  if (gift?.carriedMesh) {
    player.root.remove(gift.carriedMesh);
  }
  gift.delivered = true;
  house.porchLight.color.setHex(0xffd37a);
  house.porchLight.intensity = 2.4;
  house.door.material.color.setHex(0x8d5a42);
  house.door.userData.deliveryAt = performance.now();
  state.carriedGift = null;
  state.gifts += 1;
  updateHUD();
  music.collectChime(8 + state.gifts);
  burstSparkles(house.doorPosition, 0xe6c678, 26);
  showToast(`门开了。屋里的人说：“谢谢你，今晚也来敲门。”`, "⌂");
  if (state.gifts === 3) {
    if (state.stars === 12) {
      showToast("所有礼物都送到了，去巨杉前许愿吧", "✦");
    } else {
      showToast("三份礼物都送到了，还差最后几颗星光", "✦");
    }
  }
}

function ringBell() {
  if (state.bellRung) {
    showToast("钟声还在雪里回荡", "♢");
    return;
  }
  state.bellRung = true;
  world.bell.group.userData.ringingAt = performance.now();
  updateHUD();
  music.bell(130, 0.22);
  showToast("钟声响了 · 整座小镇都听见了", "♢");
}

function feedDeer() {
  if (state.deerFed) {
    showToast("小鹿已经吃得饱饱的啦", "♡");
    return;
  }
  state.deerFed = true;
  updateHUD();
  showToast("小鹿蹭了蹭你的手，留下了一枚暖烘烘的脚印", "♡");
}

function collectCrystal(item) {
  if (item.collected) return;
  item.collected = true;
  item.group.visible = false;
  state.crystals += 1;
  updateHUD();
  music.collectChime(4 + state.crystals);
  showToast(`收集冰晶 ${state.crystals} / 3`, "◈");
}

function revealHidden(item) {
  if (item.found) return;
  item.found = true;
  state.easterEggs += 1;
  item.group.scale.setScalar(1.2);
  showToast(item.type === "bear" ? "雪洞里的小熊抱住了你" : "姜饼人朝你眨了眨眼", "✦");
}

function nearestUnhitSnowman(point) {
  const unHit = world.snowmen.filter((snowman) => !snowman.hit);
  unHit.sort((a, b) => a.group.position.distanceTo(point) - b.group.position.distanceTo(point));
  return unHit[0] || null;
}

function throwSnowballAt(snowman) {
  if (!snowman || snowman.hit || state.endingCutscene) return;
  const now = performance.now();
  if (now - state.lastInteractionAt < 450) return;
  state.lastInteractionAt = now;
  const start = new THREE.Vector3(player.root.position.x, 1.35, player.root.position.z);
  const target = snowman.group.position.clone();
  target.y = 1.05;
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xf9f6e9 })
  );
  ball.position.copy(start);
  scene.add(ball);
  world.snowballs.push({ mesh: ball, start, target, startedAt: now, duration: 520 });
}

function throwAtNearestSnowman() {
  const target = nearestUnhitSnowman(player.root.position);
  if (!target) {
    showToast("雪人靶都已经被你打中啦", "⛄");
    return;
  }
  throwSnowballAt(target);
}

function hitSnowman(snowman) {
  if (snowman.hit) return;
  snowman.hit = true;
  state.snowmen += 1;
  snowman.group.userData.hitAt = performance.now();
  updateHUD();
  music.collectChime(10 + state.snowmen);
  burstSparkles(new THREE.Vector3(snowman.group.position.x, 1.4, snowman.group.position.z), 0xe4f1ee, 18);
  showToast(`雪人靶 ${state.snowmen} / 5`, "☃");
}

function snowmanAtNormalized(normalizedX, normalizedY) {
  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(new THREE.Vector2(normalizedX, normalizedY), camera);
  const snowMeshes = world.snowmen.flatMap((snowman) => {
    const meshes = [];
    snowman.group.traverse((child) => {
      if (child.isMesh) meshes.push(child);
    });
    return meshes;
  });
  const hit = raycaster.intersectObjects(snowMeshes, false)[0];
  if (!hit) return null;
  return world.snowmen.find((item) => {
    let found = false;
    item.group.traverse((child) => {
      if (child === hit.object) found = true;
    });
    return found;
  }) || null;
}

function rowHitAtPointer(event) {
  if (!state.gameStarted || state.modalOpen || state.paused) return;
  const rect = renderer.domElement.getBoundingClientRect();
  const normalizedX =
    ((event.clientX - rect.left) / rect.width) * 2 - 1;
  const normalizedY =
    -((event.clientY - rect.top) / rect.height) * 2 + 1;
  const snowman = snowmanAtNormalized(normalizedX, normalizedY);
  if (snowman) throwSnowballAt(snowman);
}

function addFirework(position, color) {
  const count = 56;
  const positions = new Float32Array(count * 3);
  const velocities = [];
  for (let index = 0; index < count; index += 1) {
    positions[index * 3] = position.x;
    positions[index * 3 + 1] = position.y;
    positions[index * 3 + 2] = position.z;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(1 - Math.random() * 1.6);
    const speed = 2.2 + Math.random() * 5.7;
    velocities.push(new THREE.Vector3(
      Math.sin(phi) * Math.cos(theta) * speed,
      Math.cos(phi) * speed + 1.2,
      Math.sin(phi) * Math.sin(theta) * speed
    ));
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const points = new THREE.Points(geometry, new THREE.PointsMaterial({
    color,
    size: 0.2,
    transparent: true,
    opacity: 1,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  }));
  scene.add(points);
  world.fireworks.push({ points, velocities, age: 0, duration: 2.2 });
}

function updateFireworks(dt) {
  for (let index = world.fireworks.length - 1; index >= 0; index -= 1) {
    const firework = world.fireworks[index];
    firework.age += dt;
    const positionAttribute = firework.points.geometry.attributes.position;
    for (let particle = 0; particle < firework.velocities.length; particle += 1) {
      const velocity = firework.velocities[particle];
      positionAttribute.array[particle * 3] += velocity.x * dt;
      positionAttribute.array[particle * 3 + 1] += (velocity.y - firework.age * 3.4) * dt;
      positionAttribute.array[particle * 3 + 2] += velocity.z * dt;
      velocity.multiplyScalar(0.992);
    }
    positionAttribute.needsUpdate = true;
    firework.points.material.opacity = Math.max(0, 1 - firework.age / firework.duration);
    if (firework.age >= firework.duration) {
      scene.remove(firework.points);
      firework.points.geometry.dispose();
      firework.points.material.dispose();
      world.fireworks.splice(index, 1);
    }
  }
}

function burstSparkles(position, color = 0xe6c678, count = 20) {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  for (let index = 0; index < count; index += 1) {
    positions[index * 3] = position.x;
    positions[index * 3 + 1] = position.y;
    positions[index * 3 + 2] = position.z;
  }
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const points = new THREE.Points(geometry, new THREE.PointsMaterial({
    color,
    size: 0.12,
    transparent: true,
    opacity: 1,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  }));
  scene.add(points);
  const velocities = Array.from({ length: count }, () => new THREE.Vector3(
    (Math.random() - 0.5) * 2.4,
    Math.random() * 2 + 0.6,
    (Math.random() - 0.5) * 2.4
  ));
  world.snowballs.push({ sparkle: true, mesh: points, velocities, age: 0, duration: 1.1 });
}

function updateSnowballs(dt) {
  for (let index = world.snowballs.length - 1; index >= 0; index -= 1) {
    const effect = world.snowballs[index];
    if (effect.sparkle) {
      effect.age += dt;
      const positionAttribute = effect.mesh.geometry.attributes.position;
      effect.velocities.forEach((velocity, particle) => {
        positionAttribute.array[particle * 3] += velocity.x * dt;
        positionAttribute.array[particle * 3 + 1] += velocity.y * dt;
        positionAttribute.array[particle * 3 + 2] += velocity.z * dt;
        velocity.y -= 2.8 * dt;
      });
      positionAttribute.needsUpdate = true;
      effect.mesh.material.opacity = Math.max(0, 1 - effect.age / effect.duration);
      if (effect.age >= effect.duration) {
        scene.remove(effect.mesh);
        effect.mesh.geometry.dispose();
        effect.mesh.material.dispose();
        world.snowballs.splice(index, 1);
      }
      continue;
    }

    const elapsed = (performance.now() - effect.startedAt) / effect.duration;
    const t = clamp(elapsed, 0, 1);
    effect.mesh.position.lerpVectors(effect.start, effect.target, t);
    effect.mesh.position.y += Math.sin(t * Math.PI) * 1.5;
    if (t >= 1) {
      scene.remove(effect.mesh);
      effect.mesh.geometry.dispose();
      effect.mesh.material.dispose();
      world.snowballs.splice(index, 1);
      const snowman = nearestUnhitSnowman(effect.target);
      if (snowman && snowman.group.position.distanceTo(effect.target) < 1.5) {
        hitSnowman(snowman);
      }
    }
  }
}

function updateSnow(dt, time) {
  if (!snowParticles) return;
  const positions = snowParticles.geometry.attributes.position;
  for (let index = 0; index < positions.count; index += 1) {
    let y = positions.getY(index) - snowSpeeds[index] * dt;
    if (y < 0.05) y = 24;
    positions.setY(index, y);
    positions.setX(index, positions.getX(index) + Math.sin(time * 0.2 + index) * 0.003);
  }
  positions.needsUpdate = true;
}

function updateCollectibles(time) {
  world.stars.forEach((item, index) => {
    if (item.collected) return;
    item.group.position.y = item.baseY + Math.sin(time * 1.6 + index) * 0.08;
    item.group.rotation.y = time * 0.7 + index;
    item.halo.scale.setScalar(1.32 + Math.sin(time * 2.2 + index) * 0.12);
  });
  world.crystals.forEach((item, index) => {
    if (item.collected) return;
    item.group.rotation.y = time * 0.6 + index;
    item.group.position.y = 0.22 + Math.sin(time * 1.4 + index) * 0.05;
  });
  world.snowmen.forEach((item, index) => {
    if (!item.hit) return;
    item.group.rotation.z = lerp(item.group.rotation.z, Math.PI / 2.2, 0.07);
    item.group.rotation.x = lerp(item.group.rotation.x, 0.05, 0.05);
  });
  world.doors.forEach((house) => {
    if (house.door.userData.deliveryAt) {
      house.door.rotation.y = lerp(
        house.door.rotation.y,
        1.18,
        Math.min(1, 0.065 + (performance.now() - house.door.userData.deliveryAt) / 18000)
      );
    }
  });
}

function updateAurora(time) {
  world.auroras.forEach((aurora, index) => {
    aurora.position.y = aurora.userData.baseY + Math.sin(time * 0.18 + aurora.userData.phase) * 1.1;
    aurora.rotation.z += Math.sin(time * 0.1 + index) * 0.0004;
  });
}

function updateTree(time) {
  if (!world.tree) return;
  const pulse = 1 + Math.sin(time * 2) * 0.015;
  world.tree.star.scale.setScalar(1.1 * pulse);
  if (state.endingCutscene) {
    const elapsed = (performance.now() - state.endingStartedAt) / 1000;
    const bandsOn = Math.min(5, Math.floor(elapsed / 0.85) + 1);
    for (let band = 0; band < 5; band += 1) {
      const active = band < bandsOn;
      world.treeLightBands[band].forEach((light) => {
        if (active) {
          light.material.color.setHex(band % 2 ? 0xffe4a0 : 0xffc56d);
        }
      });
    }
    world.treeGlow.intensity = 2.3 + bandsOn * 0.9 + Math.sin(time * 3) * 0.3;
  }
  if (state.bellRung) {
    world.bell.bell.rotation.z = Math.sin(time * 4) * 0.08 * Math.max(0, 1 - (performance.now() - world.bell.group.userData.ringingAt) / 3000);
  }
}

function updateWorld(dt, time) {
  updateSnow(dt, time);
  updateAurora(time);
  updateCollectibles(time);
  updateTree(time);
  updateSnowballs(dt);
  updateFireworks(dt);
  updateNPCs(dt);
  if (state.endingCutscene) {
    updateEndingCamera(dt);
    if (time * 1000 - world.lastFirework > 850) {
      world.lastFirework = time * 1000;
      addFirework(
        new THREE.Vector3((Math.random() - 0.5) * 30, 10 + Math.random() * 8, -12 - Math.random() * 18),
        [0xf4c96d, 0xaed9d5, 0xe58e8f, 0xf4ead7][Math.floor(Math.random() * 4)]
      );
    }
  }
}

function updateNPCs(dt) {
  world.npcs.forEach((npc, index) => {
    if (!state.gameStarted && npc.type === "guide") {
      npc.group.rotation.y = 0;
      return;
    }
    if (state.endingCutscene) {
      const angle = (index / world.npcs.length) * Math.PI * 2;
      const targetX = Math.cos(angle) * 4.6;
      const targetZ = -1 + Math.sin(angle) * 4.6;
      npc.group.position.x = lerp(npc.group.position.x, targetX, 0.035);
      npc.group.position.z = lerp(npc.group.position.z, targetZ, 0.035);
      npc.group.rotation.y = Math.atan2(0 - npc.group.position.x, -1 - npc.group.position.z);
    } else if (player && player.root.position.distanceTo(npc.group.position) < 4.5) {
      npc.group.rotation.y = Math.atan2(
        player.root.position.x - npc.group.position.x,
        player.root.position.z - npc.group.position.z
      );
    } else {
      npc.group.position.y = 0;
    }
  });
  if (world.deer) {
    world.deer.group.rotation.y = Math.sin(clock * 0.3) * 0.08;
    if (state.deerFed) {
      world.deer.group.position.y = Math.max(0, Math.sin(clock * 2) * 0.04);
    }
  }
}

function updatePlayer(dt) {
  if (state.paused || state.endingCutscene) {
    animateMascot(dt, false);
    return;
  }

  const keyboardForward = (input.keys.has("KeyW") ? 1 : 0) - (input.keys.has("KeyS") ? 1 : 0);
  const keyboardSide = (input.keys.has("KeyD") ? 1 : 0) - (input.keys.has("KeyA") ? 1 : 0);
  let forward = keyboardForward + state.joystickMove.y + state.gestureMove.y;
  let side = keyboardSide + state.joystickMove.x + state.gestureMove.x;
  if (Math.abs(forward) < 0.08) forward = 0;
  if (Math.abs(side) < 0.08) side = 0;
  forward = clamp(forward, -1, 1);
  side = clamp(side, -1, 1);

  const magnitude = Math.hypot(forward, side);
  if (magnitude > 0) {
    const normalizedForward = forward / Math.max(1, magnitude);
    const normalizedSide = side / Math.max(1, magnitude);
    const forwardVector = new THREE.Vector3(-Math.sin(state.cameraYaw), 0, -Math.cos(state.cameraYaw));
    const rightVector = new THREE.Vector3(Math.cos(state.cameraYaw), 0, -Math.sin(state.cameraYaw));
    const direction = forwardVector.multiplyScalar(normalizedForward).add(rightVector.multiplyScalar(normalizedSide));
    const speed = player.speed * (input.keys.has("ShiftLeft") || input.keys.has("ShiftRight") ? 1.55 : 1);
    const next = player.root.position.clone().add(direction.normalize().multiplyScalar(speed * dt));
    const resolved = resolveCollision(next.x, next.z);
    player.root.position.x = resolved.x;
    player.root.position.z = resolved.z;
    const targetRotation = Math.atan2(direction.x, direction.z);
    player.root.rotation.y = rotateToward(player.root.rotation.y, targetRotation, dt * 8);
    player.walkPhase += dt * speed * 2.2;
    animateMascot(dt, true);
  } else {
    animateMascot(dt, false);
  }

  if (input.keys.has("Space") && state.playerOnGround) {
    state.verticalVelocity = 4.8;
    state.playerOnGround = false;
    input.keys.delete("Space");
  }
  if (!state.playerOnGround) {
    state.verticalVelocity -= 12.5 * dt;
    player.root.position.y += state.verticalVelocity * dt;
    if (player.root.position.y <= 0) {
      player.root.position.y = 0;
      state.verticalVelocity = 0;
      state.playerOnGround = true;
    }
  }
  player.root.position.y = Math.max(0, player.root.position.y);
  state.gestureMove.x *= Math.pow(0.18, dt);
  state.gestureMove.y *= Math.pow(0.18, dt);
}

function animateMascot(dt, moving) {
  if (!player) return;
  const mascot = player.mascot;
  const bob = moving ? Math.sin(player.walkPhase * 2.1) * 0.035 : Math.sin(clock * 2.3) * 0.018;
  mascot.group.position.y = bob;
  mascot.armLeft.rotation.x = moving ? Math.sin(player.walkPhase) * 0.55 : -0.08;
  mascot.armRight.rotation.x = moving ? -Math.sin(player.walkPhase) * 0.55 : -0.08;
  mascot.footLeft.rotation.x = moving ? Math.sin(player.walkPhase) * 0.35 : 0;
  mascot.footRight.rotation.x = moving ? -Math.sin(player.walkPhase) * 0.35 : 0;
  mascot.head.rotation.z = moving ? Math.sin(player.walkPhase * 0.6) * 0.035 : Math.sin(clock * 1.2) * 0.025;
}

function rotateToward(current, target, factor) {
  let delta = target - current;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  return current + delta * Math.min(1, factor);
}

function resolveCollision(x, z) {
  let nextX = x;
  let nextZ = z;
  for (const collider of world.collisions) {
    const dx = nextX - collider.x;
    const dz = nextZ - collider.z;
    const distance = Math.hypot(dx, dz);
    const minimum = collider.radius + player.radius;
    if (distance < minimum && distance > 0.001) {
      nextX = collider.x + (dx / distance) * minimum;
      nextZ = collider.z + (dz / distance) * minimum;
    }
  }
  const radius = Math.hypot(nextX, nextZ);
  if (radius > 28) {
    nextX = (nextX / radius) * 28;
    nextZ = (nextZ / radius) * 28;
  }
  return { x: nextX, z: nextZ };
}

function updateCamera(dt) {
  if (!player || state.endingCutscene) return;
  if (!state.gameStarted) {
    const angle = 0.42 + clock * 0.025;
    const desired = new THREE.Vector3(Math.sin(angle) * 24, 7.5 + Math.sin(clock * 0.18) * 0.4, Math.cos(angle) * 26);
    const smoothing = 1 - Math.pow(0.012, dt);
    camera.position.lerp(desired, smoothing);
    camera.lookAt(0, 2.2, 5);
    return;
  }
  const distance = state.cameraDistance * (window.innerWidth <= 700 ? 1.2 : 1);
  const horizontal = Math.cos(state.cameraPitch) * distance;
  const desired = new THREE.Vector3(
    player.root.position.x + Math.sin(state.cameraYaw) * horizontal,
    player.root.position.y + 3.2 + Math.sin(state.cameraPitch) * distance,
    player.root.position.z + Math.cos(state.cameraYaw) * horizontal
  );
  const target = new THREE.Vector3(player.root.position.x, player.root.position.y + 1.25, player.root.position.z);
  const smoothing = 1 - Math.pow(0.001, dt);
  camera.position.lerp(desired, smoothing);
  camera.lookAt(target);
}

function updateEndingCamera(dt) {
  if (!camera) return;
  const elapsed = (performance.now() - state.endingStartedAt) / 1000;
  const angle = elapsed * 0.22;
  const radius = 16 + Math.sin(elapsed * 0.12) * 1.5;
  const desired = new THREE.Vector3(
    Math.sin(angle) * radius,
    7.8 + Math.sin(elapsed * 0.18) * 0.8,
    -1 + Math.cos(angle) * radius
  );
  camera.position.lerp(desired, 1 - Math.pow(0.001, dt));
  camera.lookAt(0, 4.8, -1);
}

function updateSelection(time) {
  if (!selectionRing) return;
  const item = state.currentInteraction;
  if (!item || !item.position || state.modalOpen || state.dialogueOpen || state.endingCutscene) {
    selectionRing.visible = false;
    return;
  }
  selectionRing.visible = true;
  selectionRing.position.set(item.position.x, 0.06, item.position.z);
  selectionRing.scale.setScalar(1 + Math.sin(time * 3) * 0.1);
  selectionRing.material.opacity = 0.4 + Math.sin(time * 3) * 0.12;
}

function getInteractionCandidates() {
  const candidates = [];
  const playerPosition = player.root.position;
  const add = (type, item, position, radius, label, meta = {}) => {
    const distance = Math.hypot(playerPosition.x - position.x, playerPosition.z - position.z);
    if (distance <= radius) {
      candidates.push({ type, item, position, radius, label, distance, ...meta });
    }
  };

  world.stars.forEach((star) => {
    if (!star.collected) {
      const verticalDistance = Math.abs((player.root.position.y + 1) - star.baseY);
      if (verticalDistance < 1.85) {
        add("star", star, star.position, 2.3, star.elevated ? "跳起来收下屋顶的星光" : "收下星光");
      }
    }
  });

  if (state.questStarted) {
    world.npcs.forEach((npc) => {
      add("npc", npc, npc.group.position, 2.5, `和${npc.type === "postman" ? "邮差" : "镇上的人"}说话`);
    });

    if (!state.carriedGift && state.gifts < 3) {
      add("giftPile", world.giftPile, world.giftPile.position, 2.4, "抱起一份礼物");
    }
    if (state.carriedGift) {
      world.doors.forEach((house) => {
        add("door", house, house.doorPosition, 2.1, `敲响 ${house.doorIndex} 号门`);
      });
    }
  }

  world.crystals.forEach((item) => {
    if (!item.collected) add("crystal", item, item.position, 1.9, "收下冰晶");
  });

  if (world.deer) add("deer", world.deer, world.deer.group.position, 2.5, "喂小鹿一口雪");
  if (!state.bellRung) add("bell", world.bell, new THREE.Vector3(-4, 0, -14.8), 2.7, "敲响钟楼的大钟");
  if (state.stars === 12 && state.gifts === 3) {
    add("wish", world.tree, new THREE.Vector3(0, 0, -1), 4.4, "在巨杉前许愿");
  }
  world.hidden.forEach((item) => {
    if (!item.found) add("hidden", item, item.position, 2.1, item.label);
  });

  return candidates.sort((a, b) => a.distance - b.distance);
}

function updateInteraction() {
  if (!state.gameStarted || state.paused || state.modalOpen || state.dialogueOpen || state.endingCutscene) {
    ui.interactionPrompt.classList.remove("is-visible");
    state.currentInteraction = null;
    return;
  }
  const candidates = getInteractionCandidates();
  const next = candidates[0] || null;
  state.currentInteraction = next;
  if (!next) {
    ui.interactionPrompt.classList.remove("is-visible");
    return;
  }
  ui.interactText.textContent = next.label;
  ui.interactionPrompt.classList.add("is-visible");
}

function performInteraction(source = "keyboard") {
  if (!state.currentInteraction || state.paused || state.endingCutscene) return;
  const interaction = state.currentInteraction;
  if (source === "fist" && !["star", "giftPile", "door"].includes(interaction.type)) {
    showToast("握拳更适合拾取东西 · 竖拇指可以互动", "✊");
    return;
  }
  if (performance.now() - state.lastInteractionAt < 200) return;
  state.lastInteractionAt = performance.now();
  switch (interaction.type) {
    case "star":
      collectStar(interaction.item);
      break;
    case "npc":
      openDialogue(interaction.item);
      break;
    case "giftPile":
      pickUpGift();
      break;
    case "door":
      deliverGift(interaction.item);
      break;
    case "crystal":
      collectCrystal(interaction.item);
      break;
    case "deer":
      feedDeer();
      break;
    case "bell":
      ringBell();
      break;
    case "wish":
      openWish();
      break;
    case "hidden":
      revealHidden(interaction.item);
      break;
    default:
      break;
  }
  updateHUD();
}

function openWish() {
  if (state.stars < 12 || state.gifts < 3) {
    showToast(`巨杉还在等：${12 - state.stars} 颗星光、${3 - state.gifts} 份礼物`, "✦");
    return;
  }
  state.paused = true;
  state.modalOpen = true;
  ui.wishInput.value = state.wish || "";
  ui.wishLayer.classList.add("is-open");
  ui.wishLayer.setAttribute("aria-hidden", "false");
  window.setTimeout(() => ui.wishInput.focus(), 200);
}

function submitWish(event) {
  event.preventDefault();
  state.wish = ui.wishInput.value.trim().slice(0, 100);
  try {
    if (state.wish) {
      localStorage.setItem(`snowtown-wish-${state.data.to}`, state.wish);
    }
  } catch (error) {
    console.warn("Wish storage is unavailable.", error);
  }
  ui.wishLayer.classList.remove("is-open");
  ui.wishLayer.setAttribute("aria-hidden", "true");
  state.modalOpen = false;
  state.paused = true;
  startEnding();
}

function startEnding() {
  state.endingCutscene = true;
  state.endingStartedAt = performance.now();
  state.paused = true;
  state.currentInteraction = null;
  ui.interactionPrompt.classList.remove("is-visible");
  ui.gameHud.style.opacity = "0.28";
  world.lastFirework = 0;
  showToast("整座小镇，正在为你亮起来", "✦");
  window.setTimeout(showEnding, 5600);
}

function endingTier() {
  const sideScore = state.snowmen + state.crystals + (state.bellRung ? 1 : 0) + (state.deerFed ? 1 : 0) + state.easterEggs;
  if (sideScore >= 11) {
    return ["THE WHOLE TOWN REMEMBERS", "奇迹满城"];
  }
  if (sideScore >= 5) {
    return ["A LITTLE CHRISTMAS MIRACLE", "温柔回响"];
  }
  return ["A QUIET NIGHT, FULL OF STARS", "静雪有光"];
}

function showEnding() {
  if (!state.endingCutscene || state.endingShown) return;
  state.endingShown = true;
  const [kicker, title] = endingTier();
  ui.endingKicker.textContent = `${kicker} · ${title}`;
  ui.endingTo.textContent = state.data.to;
  ui.endingBlessing.textContent = state.data.blessing;
  ui.endingWish.textContent = state.wish ? `“${state.wish}”` : "";
  ui.endingFrom.textContent = state.data.from;
  ui.endingScreen.classList.add("is-visible");
  ui.endingScreen.setAttribute("aria-hidden", "false");
  ui.gameHud.style.opacity = "0";
}

function stayInTown() {
  ui.endingScreen.classList.remove("is-visible");
  ui.endingScreen.setAttribute("aria-hidden", "true");
  ui.gameHud.style.opacity = "1";
  state.endingCutscene = false;
  state.paused = false;
  state.cameraYaw = 0;
  state.endingShown = false;
}

async function shareTown() {
  const url = buildShareUrl();
  setAddress(url);
  try {
    if (navigator.share) {
      await navigator.share({
        title: `${state.data.to} 的雪夜星光小镇`,
        text: "一座需要你亲手点亮的圣诞小镇。徇着星光来找我。",
        url
      });
    } else {
      await navigator.clipboard.writeText(url);
      showToast("小镇链接已复制", "✓");
    }
  } catch (error) {
    if (error?.name !== "AbortError") {
      showToast("请复制浏览器地址栏中的链接", "↗");
    }
  }
}

function savePhoto() {
  renderer.render(scene, camera);
  const source = renderer.domElement;
  const output = document.createElement("canvas");
  output.width = 1600;
  output.height = 1000;
  const ctx = output.getContext("2d");
  const sourceRatio = source.width / source.height;
  const targetRatio = output.width / output.height;
  let drawWidth = output.width;
  let drawHeight = output.height;
  let offsetX = 0;
  let offsetY = 0;
  if (sourceRatio > targetRatio) {
    drawWidth = output.height * sourceRatio;
    offsetX = (output.width - drawWidth) / 2;
  } else {
    drawHeight = output.width / sourceRatio;
    offsetY = (output.height - drawHeight) / 2;
  }
  ctx.drawImage(source, offsetX, offsetY, drawWidth, drawHeight);
  const gradient = ctx.createLinearGradient(0, 0, 0, output.height);
  gradient.addColorStop(0, "rgba(3,18,27,.55)");
  gradient.addColorStop(0.45, "rgba(3,18,27,.08)");
  gradient.addColorStop(1, "rgba(3,18,27,.8)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, output.width, output.height);
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255,244,217,.92)";
  ctx.font = '24px Georgia, "Songti SC", serif';
  ctx.fillText("SNOWLIGHT TOWN · CHRISTMAS EVE 2026", 800, 70);
  ctx.fillStyle = "#fff5df";
  ctx.font = '62px Georgia, "Songti SC", serif';
  ctx.fillText(`给 ${state.data.to}`, 800, 815);
  ctx.fillStyle = "rgba(244,234,215,.68)";
  ctx.font = '22px Georgia, "Songti SC", serif';
  ctx.fillText(state.data.blessing.split("\n")[0].slice(0, 38), 800, 863);
  ctx.fillStyle = "rgba(230,198,120,.85)";
  ctx.font = '18px Georgia, "Songti SC", serif';
  ctx.fillText(`FROM ${state.data.from}`, 800, 922);
  const link = document.createElement("a");
  link.download = `snowlight-town-${state.data.to.replace(/\s+/g, "-")}.png`;
  link.href = output.toDataURL("image/png");
  link.click();
  ui.photoFlash.classList.remove("is-active");
  void ui.photoFlash.offsetWidth;
  ui.photoFlash.classList.add("is-active");
  showToast("今晚的合影已经保存", "↓");
}

class SilentNightMusic {
  constructor() {
    this.context = null;
    this.master = null;
    this.started = false;
    this.enabled = true;
    this.timer = null;
    this.nextNote = 0;
    this.noteIndex = 0;
    this.phrase = [
      [67, 0.7], [69, 0.7], [67, 1.0], [64, 1.0],
      [67, 0.7], [69, 0.7], [67, 1.0], [64, 1.0],
      [74, 1.0], [74, 1.0], [71, 1.5],
      [72, 1.0], [72, 1.0], [67, 1.5],
      [69, 0.65], [69, 0.65], [72, 1.0], [71, 1.0],
      [69, 1.2], [67, 1.2], [69, 1.0], [64, 1.8],
      [69, 0.65], [69, 0.65], [72, 1.0], [71, 1.0],
      [69, 1.2], [67, 1.2], [69, 1.0], [64, 1.8]
    ];
  }

  async start() {
    if (!this.context) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return false;
      this.context = new AudioContextClass();
      this.master = this.context.createGain();
      this.master.gain.value = 0;
      const delay = this.context.createDelay(1.8);
      delay.delayTime.value = 0.34;
      const feedback = this.context.createGain();
      feedback.gain.value = 0.22;
      const wet = this.context.createGain();
      wet.gain.value = 0.18;
      this.master.connect(this.context.destination);
      this.master.connect(delay);
      delay.connect(feedback);
      feedback.connect(delay);
      delay.connect(wet);
      wet.connect(this.context.destination);
      this.nextNote = this.context.currentTime + 0.2;
      this.timer = window.setInterval(() => this.schedule(), 700);
      this.schedule();
    }
    await this.context.resume();
    this.started = true;
    this.enabled = true;
    this.master.gain.cancelScheduledValues(this.context.currentTime);
    this.master.gain.setTargetAtTime(0.09, this.context.currentTime, 0.9);
    ui.musicToggle.setAttribute("aria-pressed", "true");
    ui.musicToggle.setAttribute("aria-label", "关闭音乐");
    return true;
  }

  async toggle() {
    if (!this.started) {
      await this.start();
      return true;
    }
    if (this.enabled) {
      this.enabled = false;
      this.master.gain.setTargetAtTime(0, this.context.currentTime, 0.25);
      ui.musicToggle.setAttribute("aria-pressed", "false");
      ui.musicToggle.setAttribute("aria-label", "开启音乐");
      return false;
    }
    await this.context.resume();
    this.enabled = true;
    this.master.gain.setTargetAtTime(0.09, this.context.currentTime, 0.4);
    ui.musicToggle.setAttribute("aria-pressed", "true");
    ui.musicToggle.setAttribute("aria-label", "关闭音乐");
    return true;
  }

  schedule() {
    if (!this.context) return;
    while (this.nextNote < this.context.currentTime + 1.2) {
      const [midi, duration] = this.phrase[this.noteIndex % this.phrase.length];
      this.playBell(this.midiToFrequency(midi), this.nextNote, 0.032, Math.min(2.2, duration * 1.7));
      if (this.noteIndex % 8 === 0) {
        const root = [48, 53, 55, 48][Math.floor(this.noteIndex / 8) % 4];
        [0, 4, 7].forEach((offset, index) => {
          this.playPad(this.midiToFrequency(root + offset), this.nextNote, duration * 6.4, 0.012 - index * 0.002, index * 0.05);
        });
      }
      this.nextNote += duration;
      this.noteIndex += 1;
    }
  }

  midiToFrequency(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  playBell(frequency, time, volume, duration = 1.8) {
    if (!this.context) return;
    [1, 2.01, 3.98].forEach((multiple, index) => {
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency * multiple;
      const noteVolume = volume / (index + 1.55);
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(noteVolume, time + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
      oscillator.connect(gain);
      gain.connect(this.master);
      oscillator.start(time);
      oscillator.stop(time + duration + 0.05);
    });
  }

  playPad(frequency, time, duration, volume, offset = 0) {
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    const filter = this.context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 800;
    oscillator.type = "triangle";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0, time + offset);
    gain.gain.linearRampToValueAtTime(volume, time + offset + 1.4);
    gain.gain.setValueAtTime(volume, time + offset + duration - 1.1);
    gain.gain.linearRampToValueAtTime(0, time + offset + duration);
    oscillator.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    oscillator.start(time + offset);
    oscillator.stop(time + offset + duration + 0.08);
  }

  collectChime(index) {
    if (!this.context || !this.enabled) return;
    const notes = [79, 81, 84, 86, 88];
    this.playBell(this.midiToFrequency(notes[index % notes.length]), this.context.currentTime + 0.02, 0.06, 1.5);
  }

  bell(frequency, volume) {
    if (!this.context || !this.enabled) return;
    this.playBell(frequency, this.context.currentTime + 0.02, volume, 3);
  }

  pauseForVisibility() {
    if (this.context?.state === "running") {
      this.context.suspend();
    }
  }

  resumeFromVisibility() {
    this.context?.resume();
  }
}

const music = new SilentNightMusic();

function startKeyboardControls() {
  window.addEventListener("keydown", (event) => {
    if (!state.gameStarted) return;
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
    if (event.code === "KeyE" && !event.repeat) {
      performInteraction("keyboard");
      return;
    }
    if (event.code === "Escape") {
      if (ui.mapLayer.classList.contains("is-open")) closeModal(ui.mapLayer);
      if (ui.editorLayer.classList.contains("is-open")) closeModal(ui.editorLayer);
      if (state.dialogueOpen) closeDialogue();
      return;
    }
    input.keys.add(event.code);
    if (["Space", "ArrowUp", "ArrowDown"].includes(event.code)) {
      event.preventDefault();
    }
  });
  window.addEventListener("keyup", (event) => {
    input.keys.delete(event.code);
  });
  window.addEventListener("blur", () => {
    input.keys.clear();
    state.joystickMove.x = 0;
    state.joystickMove.y = 0;
    if (input.joystickPointerId !== null) {
      resetJoystick();
    }
  });
}

function startPointerControls() {
  const canvas = renderer.domElement;
  canvas.addEventListener("pointerdown", (event) => {
    if (!state.gameStarted || state.modalOpen || state.paused) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    input.lookPointerId = event.pointerId;
    input.lookX = event.clientX;
    input.lookY = event.clientY;
    input.lookDragged = false;
    canvas.setPointerCapture?.(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (event.pointerId !== input.lookPointerId || state.modalOpen) return;
    const dx = event.clientX - input.lookX;
    const dy = event.clientY - input.lookY;
    if (Math.abs(dx) + Math.abs(dy) > 2) {
      input.lookDragged = true;
      state.cameraYaw -= dx * 0.0045;
      state.cameraPitch = clamp(state.cameraPitch - dy * 0.0025, 0.05, 0.85);
      input.lookX = event.clientX;
      input.lookY = event.clientY;
    }
  });
  canvas.addEventListener("pointerup", (event) => {
    if (event.pointerId !== input.lookPointerId) return;
    if (!input.lookDragged) {
      rowHitAtPointer(event);
    }
    input.lookPointerId = null;
    input.lookDragged = false;
  });
  canvas.addEventListener("pointercancel", () => {
    input.lookPointerId = null;
    input.lookDragged = false;
  });

  const baseRect = () => ui.joystickBase.getBoundingClientRect();
  const updateJoystick = (event) => {
    const rect = baseRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    let dx = event.clientX - centerX;
    let dy = event.clientY - centerY;
    const max = rect.width * 0.34;
    const length = Math.hypot(dx, dy);
    if (length > max) {
      dx = (dx / length) * max;
      dy = (dy / length) * max;
    }
    ui.joystickStick.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    state.joystickMove.x = dx / max;
    state.joystickMove.y = -dy / max;
  };
  ui.joystickBase.addEventListener("pointerdown", (event) => {
    input.joystickPointerId = event.pointerId;
    ui.joystickBase.setPointerCapture?.(event.pointerId);
    updateJoystick(event);
  });
  ui.joystickBase.addEventListener("pointermove", (event) => {
    if (event.pointerId === input.joystickPointerId) updateJoystick(event);
  });
  ui.joystickBase.addEventListener("pointerup", (event) => {
    if (event.pointerId === input.joystickPointerId) resetJoystick();
  });
  ui.joystickBase.addEventListener("pointercancel", resetJoystick);
}

function resetJoystick() {
  input.joystickPointerId = null;
  state.joystickMove.x = 0;
  state.joystickMove.y = 0;
  ui.joystickStick.style.transform = "translate(-50%, -50%)";
}

function bindUI() {
  ui.startForm.addEventListener("submit", (event) => {
    event.preventDefault();
    startGame();
  });
  ui.openMap.addEventListener("click", openMap);
  ui.openPersonalize.addEventListener("click", openEditor);
  ui.editorForm.addEventListener("submit", (event) => {
    event.preventDefault();
    saveEditor();
  });
  ui.copyLink.addEventListener("click", copyShareLink);
  ui.musicToggle.addEventListener("click", () => music.toggle());
  ui.dialogueNext.addEventListener("click", advanceDialogue);
  ui.interactButton.addEventListener("click", () => performInteraction("touch"));
  ui.throwButton.addEventListener("click", throwAtNearestSnowman);
  ui.jumpButton.addEventListener("click", () => {
    if (state.playerOnGround && !state.paused && !state.endingCutscene) {
      state.verticalVelocity = 4.8;
      state.playerOnGround = false;
    }
  });
  ui.openGestures.addEventListener("click", () => toggleGestures(true));
  ui.closeGestures.addEventListener("click", () => toggleGestures(false));
  ui.enableGestures.addEventListener("click", startGestures);
  ui.wishForm.addEventListener("submit", submitWish);
  ui.stayInTown.addEventListener("click", stayInTown);
  ui.savePhoto.addEventListener("click", savePhoto);
  ui.shareTown.addEventListener("click", shareTown);

  $$("[data-close]").forEach((element) => {
    element.addEventListener("click", () => {
      const layer = document.getElementById(element.dataset.close);
      if (layer) closeModal(layer);
    });
  });
}

function toggleGestures(open) {
  if (!state.gameStarted) return;
  state.gestureOpen = open;
  ui.gesturePanel.classList.toggle("is-hidden", !open);
  if (open) {
    state.paused = state.dialogueOpen || state.modalOpen;
    ui.gesturePlaceholder.classList.remove("is-hidden");
  } else {
    stopGestures();
    state.paused = state.dialogueOpen || state.modalOpen;
  }
}

async function startGestures() {
  ui.enableGestures.disabled = true;
  ui.enableGestures.textContent = "正在唤醒镜头…";
  ui.gestureStatus.textContent = "正在请求摄像头权限";
  try {
    if (!window.isSecureContext) throw new Error("insecure-context");
    if (!navigator.mediaDevices?.getUserMedia) throw new Error("camera-unsupported");
    if (state.gestureStream) {
      state.gestureStream.getTracks().forEach((track) => track.stop());
    }
    state.gestureStream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } }
    });
    ui.gestureVideo.srcObject = state.gestureStream;
    await ui.gestureVideo.play();
    ui.gesturePlaceholder.classList.add("is-hidden");
    ui.gestureStatus.textContent = "正在加载视觉模型…";
    state.gestureDetector = await loadGestureDetector();
    state.gestureReady = true;
    ui.gestureStatus.textContent = "面向镜头，使用手势魔法";
    runGestureDetection();
  } catch (error) {
    ui.gesturePlaceholder.classList.remove("is-hidden");
    ui.enableGestures.disabled = false;
    ui.enableGestures.textContent = "重新尝试";
    if (error?.name === "NotAllowedError") {
      ui.gestureStatus.textContent = "摄像头权限未开启";
      showToast("手势需要摄像头权限，也可以继续用键盘和触屏", "✋");
    } else if (error?.message === "insecure-context") {
      ui.gestureStatus.textContent = "请使用 HTTPS 打开";
    } else {
      ui.gestureStatus.textContent = "视觉模型加载失败";
    }
  }
}

function stopGestures() {
  state.gestureReady = false;
  if (state.gestureAnimation) {
    cancelAnimationFrame(state.gestureAnimation);
    state.gestureAnimation = null;
  }
  if (state.gestureStream) {
    state.gestureStream.getTracks().forEach((track) => track.stop());
    state.gestureStream = null;
  }
  ui.gestureVideo.srcObject = null;
  if (ui.gestureCanvas.getContext("2d")) {
    ui.gestureCanvas.getContext("2d").clearRect(0, 0, ui.gestureCanvas.width, ui.gestureCanvas.height);
  }
  ui.gesturePlaceholder.classList.remove("is-hidden");
  state.gestureMove.x = 0;
  state.gestureMove.y = 0;
  ui.magicCursor.classList.remove("is-visible");
}

async function loadGestureDetector() {
  if (state.gestureDetector) return state.gestureDetector;
  if (state.gestureDetectorPromise) return state.gestureDetectorPromise;
  state.gestureDetectorPromise = (async () => {
    const createDetector = async (vision, wasmPath, modelPath) => {
      const fileset = await vision.FilesetResolver.forVisionTasks(wasmPath);
      const options = {
        baseOptions: { modelAssetPath: modelPath, delegate: "GPU" },
        runningMode: "VIDEO",
        numHands: 1,
        minHandDetectionConfidence: 0.55,
        minHandPresenceConfidence: 0.55,
        minTrackingConfidence: 0.5
      };
      try {
        return await vision.HandLandmarker.createFromOptions(fileset, options);
      } catch (error) {
        options.baseOptions.delegate = "CPU";
        return vision.HandLandmarker.createFromOptions(fileset, options);
      }
    };
    try {
      const bundle = new URL("./vendor/mediapipe/vision_bundle.mjs", window.location.href).href;
      const wasm = new URL("./vendor/mediapipe/wasm", window.location.href).href;
      const model = new URL("./vendor/mediapipe/hand_landmarker.task", window.location.href).href;
      const vision = await import(bundle);
      return await createDetector(vision, wasm, model);
    } catch (localError) {
      const vision = await import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14");
      return createDetector(
        vision,
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm",
        "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task"
      );
    }
  })();
  try {
    return await state.gestureDetectorPromise;
  } catch (error) {
    state.gestureDetectorPromise = null;
    throw error;
  }
}

function runGestureDetection() {
  if (!state.gestureOpen || !state.gestureReady) return;
  if (ui.gestureVideo.readyState >= 2 && ui.gestureVideo.currentTime !== state.gestureLastVideoTime) {
    state.gestureLastVideoTime = ui.gestureVideo.currentTime;
    const result = state.gestureDetector.detectForVideo(ui.gestureVideo, performance.now());
    const landmarks = result.landmarks?.[0] || null;
    drawHand(landmarks);
    processGesture(landmarks, performance.now());
  }
  state.gestureAnimation = requestAnimationFrame(runGestureDetection);
}

function drawHand(landmarks) {
  const canvas = ui.gestureCanvas;
  const ctx = canvas.getContext("2d");
  if (ui.gestureVideo.videoWidth && canvas.width !== ui.gestureVideo.videoWidth) {
    canvas.width = ui.gestureVideo.videoWidth;
    canvas.height = ui.gestureVideo.videoHeight;
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!landmarks) return;
  const connections = [
    [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8],
    [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15],
    [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]
  ];
  ctx.strokeStyle = "rgba(230,198,120,.86)";
  ctx.lineWidth = Math.max(2, canvas.width / 250);
  ctx.shadowColor = "rgba(230,198,120,.6)";
  ctx.shadowBlur = 7;
  connections.forEach(([from, to]) => {
    ctx.beginPath();
    ctx.moveTo(landmarks[from].x * canvas.width, landmarks[from].y * canvas.height);
    ctx.lineTo(landmarks[to].x * canvas.width, landmarks[to].y * canvas.height);
    ctx.stroke();
  });
  ctx.shadowBlur = 0;
  landmarks.forEach((landmark, index) => {
    ctx.beginPath();
    ctx.arc(landmark.x * canvas.width, landmark.y * canvas.height, index === 0 ? 5 : 3, 0, Math.PI * 2);
    ctx.fillStyle = index % 4 === 0 ? "#f4ead7" : "#f7e3a7";
    ctx.fill();
  });
}

function fingerExtended(landmarks, indices) {
  const [mcp, pip, dip, tip] = indices.map((index) => landmarks[index]);
  const angle = jointAngle(mcp, pip, dip);
  const wristDistance = Math.hypot(tip.x - landmarks[0].x, tip.y - landmarks[0].y);
  const pipDistance = Math.hypot(pip.x - landmarks[0].x, pip.y - landmarks[0].y);
  return angle > 145 && wristDistance > pipDistance * 1.08;
}

function jointAngle(a, b, c) {
  const first = { x: a.x - b.x, y: a.y - b.y };
  const second = { x: c.x - b.x, y: c.y - b.y };
  const firstLength = Math.hypot(first.x, first.y);
  const secondLength = Math.hypot(second.x, second.y);
  if (!firstLength || !secondLength) return 0;
  const cosine = (first.x * second.x + first.y * second.y) / (firstLength * secondLength);
  return Math.acos(clamp(cosine, -1, 1)) * 180 / Math.PI;
}

function classifyGesture(landmarks) {
  if (!landmarks) return null;
  const index = fingerExtended(landmarks, [5, 6, 7, 8]);
  const middle = fingerExtended(landmarks, [9, 10, 11, 12]);
  const ring = fingerExtended(landmarks, [13, 14, 15, 16]);
  const pinky = fingerExtended(landmarks, [17, 18, 19, 20]);
  const thumbAngle = jointAngle(landmarks[2], landmarks[3], landmarks[4]);
  const thumbReach = Math.hypot(landmarks[4].x - landmarks[0].x, landmarks[4].y - landmarks[0].y) >
    Math.hypot(landmarks[3].x - landmarks[0].x, landmarks[3].y - landmarks[0].y) * 1.03;
  const thumb = thumbAngle > 140 && thumbReach;
  const count = [index, middle, ring, pinky].filter(Boolean).length;
  const thumbTip = landmarks[4];
  const wrist = landmarks[0];
  const thumbUpright = Math.abs(thumbTip.y - wrist.y) > Math.abs(thumbTip.x - wrist.x) * 0.9;
  if (count >= 4) return "palm";
  if (thumb && count === 0 && thumbUpright && thumbTip.y < wrist.y - 0.06) return "thumbsUp";
  if (index && !middle && !ring && !pinky) return "point";
  if (count === 0) return "fist";
  return null;
}

function processGesture(landmarks, now) {
  if (!landmarks) {
    state.gestureMove.x = 0;
    state.gestureMove.y = 0;
    state.gestureCandidate = null;
    ui.gestureName.textContent = "· · ·";
    ui.gestureStatus.textContent = "把手放进画面";
    ui.gestureMeter.style.width = "0%";
    ui.magicCursor.classList.remove("is-visible");
    return;
  }
  const gesture = classifyGesture(landmarks);
  const names = { palm: "✋ 手掌", fist: "✊ 握拳", thumbsUp: "👍 竖拇指", point: "☝ 指向" };
  ui.gestureName.textContent = gesture ? names[gesture] : "· · ·";
  ui.gestureStatus.textContent = gesture ? "保持一下，正在施法" : "再试一个手势";

  if (gesture === "palm") {
    const dx = 0.5 - landmarks[9].x;
    const dy = 0.5 - landmarks[9].y;
    const deadZone = 0.06;
    state.gestureMove.x = Math.abs(dx) > deadZone ? clamp(dx * 3.2, -1, 1) : 0;
    state.gestureMove.y = Math.abs(dy) > deadZone ? clamp(dy * 3.2, -1, 1) : 0;
  } else {
    state.gestureMove.x *= 0.72;
    state.gestureMove.y *= 0.72;
  }

  if (gesture !== state.gestureCandidate) {
    state.gestureCandidate = gesture;
    state.gestureHeldAt = now;
  }
  const held = now - state.gestureHeldAt;
  ui.gestureMeter.style.width = `${clamp(held / 520, 0, 1) * 100}%`;

  if (gesture === "fist" && held > 480 && now - state.gestureLastAction > 1200) {
    state.gestureLastAction = now;
    performInteraction("fist");
  }
  if (gesture === "thumbsUp" && held > 480 && now - state.gestureLastAction > 1200) {
    state.gestureLastAction = now;
    performInteraction("thumb");
  }
  if (gesture === "point") {
    const x = 1 - landmarks[8].x;
    const y = landmarks[8].y;
    ui.magicCursor.style.left = `${x * window.innerWidth}px`;
    ui.magicCursor.style.top = `${y * window.innerHeight}px`;
    ui.magicCursor.classList.add("is-visible");
    if (held > 480 && now - state.gestureLastPoint > 1400) {
      state.gestureLastPoint = now;
      const snowman = snowmanAtNormalized(x * 2 - 1, 1 - y * 2);
      if (snowman) {
        throwSnowballAt(snowman);
      } else {
        ui.gestureStatus.textContent = "把指尖对准雪人再试一次";
      }
    }
  } else if (gesture !== "point") {
    ui.magicCursor.classList.remove("is-visible");
  }
}

function animate(now) {
  const delta = Math.min((now - previousFrame) / 1000, 0.045);
  previousFrame = now;
  clock = now / 1000;
  updatePlayer(delta);
  updateCamera(delta);
  updateInteraction();
  updateSelection(clock);
  updateWorld(delta, clock);
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

function setupInitialUI() {
  decodePayload();
  fillPersonalizationFields();
  bindUI();
  startKeyboardControls();
  startPointerControls();
  const savedWish = (() => {
    try {
      return localStorage.getItem(`snowtown-wish-${state.data.to}`) || "";
    } catch (error) {
      return "";
    }
  })();
  state.wish = savedWish;
  updateHUD();
}

async function boot() {
  try {
    buildTown();
    setupInitialUI();
    window.__snowlightBooted = true;
    ui.loading.classList.add("is-hidden");
    window.setTimeout(() => {
      requestAnimationFrame(animate);
    }, 160);
  } catch (error) {
    window.__bootError = error?.stack || String(error);
    console.error(error);
    ui.loading.querySelector("p").textContent = "小镇的雪没有落下来，请刷新页面重试。";
  }
}

boot();

if (state.debug) {
  window.__snowTown = {
    state,
    world,
    player: () => player,
    enter: startGame,
    collectAllStars: () => world.stars.forEach((item) => collectStar(item)),
    deliverAllGifts: () => {
      state.carriedGift = null;
      world.gifts.forEach((gift) => {
        gift.delivered = true;
        gift.picked = true;
      });
      state.gifts = 3;
      updateHUD();
    },
    completeSideQuests: () => {
      state.snowmen = 5;
      world.snowmen.forEach((item) => { item.hit = true; });
      state.crystals = 3;
      world.crystals.forEach((item) => { item.collected = true; item.group.visible = false; });
      state.bellRung = true;
      state.deerFed = true;
      state.easterEggs = 2;
      updateHUD();
    },
    loadGestureModel: loadGestureDetector,
    classifyGesture,
    updateInteraction,
    performInteraction,
    candidates: getInteractionCandidates,
    throwAtNearestSnowman,
    startEnding,
    showEnding,
    openWish,
    savePhoto
  };
}
