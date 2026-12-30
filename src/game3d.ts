// Premium real-3D view (three.js) for Route to Barishal Engineering College.
//
// Why this exists (owner's words): "character ta ke besi boro lage, samne
// kisu asle dekha jacce na, campus er moddhe view ta change koro" +
// "game ta premium banao" + "3d ano dekhi cole kina".
// So the camera sits far behind and above a SMALL character: most of the
// frame is the road ahead (bus/truck/goat/crow visible long before they
// reach you), and inside the campus the camera automatically rises and
// pulls back into a wide angled campus view. Same game logic, same
// voices/modals/leaderboard — only the renderer changes. The old
// side/back/front 2D views stay available from the view button.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export interface Traffic3D { x: number; kind: "auto" | "car" | "rickshaw" | "bus" | "truck" | "crow"; lane: number; brokenUntil: number }
export interface Obstacle3D { x: number; kind: "goat" | "cow" | "pothole" | "puddle"; lane: number }
export interface Collectible3D { x: number; kind: "coin" | "cha" | "book" | "honey"; taken: boolean; lane: number }
export interface Particle3D { x: number; y: number; life: number; size: number }
export interface BreakFx3D { x: number; lane: number; kind: string; label: string; startedAt: number; until: number }
export interface Game3DState {
  x: number; y: number; lane: number; lanePos: number; dir: 1 | -1;
  vehicle: "none" | "van" | "rickshaw"; onBoat: boolean; trawlerPaid: boolean; fare2Paid: boolean;
  entered: boolean; exitedCampus: boolean; andolonDone: boolean; escort: boolean;
  moving: boolean; runPhase: number; stamps: string[]; teacherBlessed: boolean; fieldDone: boolean;
  traffic: Traffic3D[]; obstacles: Obstacle3D[]; collectibles: Collectible3D[]; particles: Particle3D[];
  shoutText: string; shoutUntil: number;
  energy: number; honeyCount: number; breakFx: BreakFx3D | null;
  boostFactor: number; // jore tan: 1 = normal, ~2.3 = full tan
}
export interface Cfg3D {
  mode: "day" | "night"; charId: string; name: string; rain: boolean;
  shirt: string; skin: string;
  // Shop theke kena jinish: rickshaw colour + LED glow (rainbow = rong bodlay)
  rickshawColor?: string | null;
  ledColor?: string | null;
}

const SCALE = 1 / 50; // game px -> world units (route = ~300 units)
const LANE_X = 3.2;
const GROUND_Y = 418;
// Lomba route — App.tsx-er sathe ek-i hisab (5 minute+ game, boro campus)
const LAUNCHGHAT_X = 20200;
const CHARKAUA_X = 29200;
const GATE_X = 49200;
const EEE_X = 51200;
const ANDOLON_X = 53200;
const CE_X = 55200;
const TEACHER_X = 57200;
const FIELD_X = 60200;
const CAMPUS_END_X = 61400;
const EXIT_X = 62460;
const FINISH_X = 100940;
const inRiverZone = (x: number) => x > 19900 && x < 29500;
const inCampusZone = (x: number) => x > 48700 && x < 62900;

function gz(gameX: number): number { return -gameX * SCALE; }
function laneX(lanePos: number): number { return (lanePos - 1) * LANE_X; }
function hash01(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

type Mat = THREE.MeshStandardMaterial;
function mat(color: string | number, rough = 0.75, metal = 0): Mat {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
}
function box(w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
function cyl(rt: number, rb: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0, seg = 14): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  return mesh;
}
function sph(r: number, m: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), m);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  return mesh;
}

function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const c = cv.getContext("2d");
  if (c) draw(c);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
function signTexture(text: string, bg: string, fg = "#ffffff", sub = ""): THREE.CanvasTexture {
  return canvasTexture(512, sub ? 192 : 144, (c) => {
    c.fillStyle = bg;
    c.beginPath(); c.roundRect(4, 4, 504, (sub ? 192 : 144) - 8, 26); c.fill();
    c.strokeStyle = "rgba(255,255,255,0.85)"; c.lineWidth = 6;
    c.beginPath(); c.roundRect(12, 12, 488, (sub ? 192 : 144) - 24, 20); c.stroke();
    c.fillStyle = fg;
    c.textAlign = "center"; c.textBaseline = "middle";
    c.font = `800 ${text.length > 18 ? 44 : 56}px "Baloo Da 2","Hind Siliguri",sans-serif`;
    c.fillText(text, 256, sub ? 62 : 74, 470);
    if (sub) {
      c.font = '600 38px "Hind Siliguri",sans-serif';
      c.fillText(sub, 256, 134, 470);
    }
  });
}
// PBR-ish brick facade texture (video-te blue/grey/orange brick building):
// prottek building-e it-er dag, mortar line, halka dag — premium look.
function brickTexture(base: string, brick: string, mortar: string): THREE.CanvasTexture {
  const tex = canvasTexture(512, 512, (c) => {
    c.fillStyle = mortar; c.fillRect(0, 0, 512, 512);
    const bh = 26; const bw = 86;
    for (let row = 0; row * bh < 512; row++) {
      const off = row % 2 ? -bw / 2 : 0;
      for (let col = -1; col * bw < 512 + bw; col++) {
        const v = hash01(row * 31 + col * 17);
        c.fillStyle = v > 0.82 ? base : brick;
        c.globalAlpha = 0.82 + v * 0.18;
        c.fillRect(off + col * bw + 3, row * bh + 3, bw - 6, bh - 6);
        c.globalAlpha = 0.16;
        c.fillStyle = "#000000";
        c.fillRect(off + col * bw + 3, row * bh + bh - 8, bw - 6, 4);
        c.globalAlpha = 1;
      }
    }
    for (let i = 0; i < 900; i++) {
      c.fillStyle = i % 2 ? "rgba(0,0,0,0.10)" : "rgba(255,255,255,0.10)";
      c.fillRect(hash01(i * 7) * 512, hash01(i * 11) * 512, 3, 3);
    }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.anisotropy = 8;
  return tex;
}
const glowTexCache = new Map<string, THREE.CanvasTexture>();
function glowSprite(color: string, scale: number, opacity = 0.75): THREE.Sprite {
  let tex = glowTexCache.get(color);
  if (!tex) {
    tex = canvasTexture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 2, 64, 64, 64);
    g.addColorStop(0, color);
    g.addColorStop(0.35, color);
    g.addColorStop(1, "rgba(255,217,59,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
    });
    glowTexCache.set(color, tex);
  }
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity, depthWrite: false }));
  sp.scale.set(scale, scale, 1);
  return sp;
}

interface PersonRig {
  group: THREE.Group;
  legL: THREE.Group; legR: THREE.Group; armL: THREE.Group; armR: THREE.Group;
  torsoMat: Mat; skinMat: Mat; hair: THREE.Mesh; backpack: THREE.Mesh; gamcha: THREE.Mesh;
}
function makePerson(shirt: string, skin: string, pants = "#263238"): PersonRig {
  const group = new THREE.Group();
  const torsoMat = mat(shirt, 0.65);
  const skinMat = mat(skin, 0.6);
  const pantsMat = mat(pants, 0.8);
  const mkLimb = (x: number, y: number, len: number, r: number, m: THREE.Material) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0);
    const limb = cyl(r * 0.82, r, len, m, 0, -len / 2, 0, 10);
    pivot.add(limb);
    group.add(pivot);
    return pivot;
  };
  const legL = mkLimb(-0.14, 0.88, 0.86, 0.105, pantsMat);
  const legR = mkLimb(0.14, 0.88, 0.86, 0.105, pantsMat);
  for (const leg of [legL, legR]) leg.add(box(0.17, 0.09, 0.3, mat("#1c262b", 0.5), 0, -0.87, 0.06));
  const torso = box(0.56, 0.72, 0.34, torsoMat, 0, 1.24, 0);
  torso.geometry = new THREE.BoxGeometry(0.56, 0.72, 0.34, 1, 1, 1);
  group.add(torso);
  group.add(box(0.58, 0.12, 0.36, mat("#f2b705", 0.55), 0, 0.94, 0)); // belt stripe
  const armL = mkLimb(-0.36, 1.52, 0.68, 0.09, torsoMat);
  const armR = mkLimb(0.36, 1.52, 0.68, 0.09, torsoMat);
  for (const arm of [armL, armR]) arm.add(sph(0.09, skinMat, 0, -0.7, 0));
  const head = sph(0.24, skinMat, 0, 1.86, 0);
  group.add(head);
  const hair = sph(0.255, mat("#1d1d1d", 0.85), 0, 1.94, -0.03);
  hair.scale.set(1, 0.78, 1);
  group.add(hair);
  const gamcha = box(0.54, 0.16, 0.54, mat("#e4572e", 0.8), 0, 2.02, 0);
  gamcha.visible = false;
  group.add(gamcha);
  const backpack = box(0.46, 0.58, 0.22, mat("#f2b705", 0.6), 0, 1.28, -0.3);
  group.add(backpack);
  // simple face (front = +z)
  const eyeM = mat("#161616", 0.4);
  group.add(sph(0.032, eyeM, -0.09, 1.88, 0.22));
  group.add(sph(0.032, eyeM, 0.09, 1.88, 0.22));
  return { group, legL, legR, armL, armR, torsoMat, skinMat, hair, backpack, gamcha };
}
function animateWalk(rig: PersonRig, phase: number, moving: boolean, amp = 0.75) {
  const s = moving ? Math.sin(phase) * amp : 0;
  rig.legL.rotation.x = s;
  rig.legR.rotation.x = -s;
  rig.armL.rotation.x = -s * 0.8;
  rig.armR.rotation.x = s * 0.8;
}
function poseSeated(rig: PersonRig, now: number, moving: boolean) {
  const dangle = moving ? Math.sin(now / 150) * 0.35 : 0.08;
  rig.legL.rotation.x = -1.35 + dangle;
  rig.legR.rotation.x = -1.35 - dangle;
  rig.armL.rotation.x = -0.55;
  rig.armR.rotation.x = moving ? -2.4 + Math.sin(now / 130) * 0.35 : -0.55; // waving arm
}
function posePedal(rig: PersonRig, now: number, moving: boolean) {
  const p = moving ? now / 95 : 0.7;
  rig.legL.rotation.x = -1.0 + Math.sin(p) * 0.55;
  rig.legR.rotation.x = -1.0 + Math.sin(p + Math.PI) * 0.55;
  rig.armL.rotation.x = -0.95;
  rig.armR.rotation.x = -0.95;
  rig.group.rotation.x = 0.14;
}

function makeWheel(r: number): THREE.Group {
  const g = new THREE.Group();
  const tyre = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.16, 10, 26), mat("#1a1f23", 0.9));
  tyre.castShadow = true;
  g.add(tyre);
  const hub = cyl(r * 0.18, r * 0.18, r * 0.3, mat("#cfd8dc", 0.35, 0.8));
  hub.rotation.x = Math.PI / 2;
  g.add(hub);
  for (let i = 0; i < 3; i++) {
    const spoke = box(r * 1.8, r * 0.09, r * 0.09, mat("#9fb6c9", 0.4, 0.7));
    spoke.rotation.z = (i * Math.PI) / 3;
    g.add(spoke);
  }
  return g;
}

// Rickshaw / van built facing -z (driver in front at -z, passenger behind).
function makeRickshaw(passenger: PersonRig): { group: THREE.Group; driver: PersonRig; passenger: PersonRig; wheels: THREE.Group[]; paintMats: Mat[] } {
  const group = new THREE.Group();
  const wheels: THREE.Group[] = [];
  for (const wx of [-0.95, 0.95]) {
    const w = makeWheel(0.42);
    w.position.set(wx, 0.42, 0.55);
    w.rotation.y = Math.PI / 2;
    group.add(w); wheels.push(w);
  }
  const front = makeWheel(0.42);
  front.position.set(0, 0.42, -1.55);
  front.rotation.y = Math.PI / 2;
  group.add(front); wheels.push(front);
  // passenger seat + backrest + painted side panels (premium rickshaw art)
  // paintMats: shop theke rickshaw colour kinle ei rong gulo bodle jabe
  const paintMats: Mat[] = [];
  const paint = (color: string, rough = 0.55, metal = 0): Mat => {
    const m = mat(color, rough, metal);
    m.userData.defaultColor = color;
    paintMats.push(m);
    return m;
  };
  group.add(box(1.9, 0.22, 0.95, paint("#7b2d8b"), 0, 0.92, 0.55));
  group.add(box(1.9, 0.95, 0.2, paint("#9b3db0"), 0, 1.35, 1.02));
  group.add(box(1.94, 0.5, 1.0, paint("#e4572e", 0.45, 0.15), 0, 0.62, 0.55));
  group.add(box(1.96, 0.14, 1.02, paint("#f2b705", 0.4, 0.25), 0, 0.9, 0.55));
  // canopy hood (half cylinder shell)
  const canopyMat = new THREE.MeshStandardMaterial({ color: "#f2b705", roughness: 0.55, side: THREE.DoubleSide });
  canopyMat.userData.defaultColor = "#f2b705";
  paintMats.push(canopyMat);
  const canopy = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.18, 1.95, 22, 1, true, 0, Math.PI),
    canopyMat,
  );
  canopy.rotation.z = Math.PI / 2;
  canopy.rotation.y = Math.PI / 2;
  canopy.position.set(0, 1.72, 0.62);
  canopy.castShadow = true;
  group.add(canopy);
  const stripe = new THREE.Mesh(
    new THREE.CylinderGeometry(1.2, 1.2, 0.5, 22, 1, true, 0, Math.PI),
    new THREE.MeshStandardMaterial({ color: "#e4572e", roughness: 0.55, side: THREE.DoubleSide }),
  );
  stripe.rotation.copy(canopy.rotation);
  stripe.position.copy(canopy.position);
  group.add(stripe);
  // frame + handlebar + lamp
  const frameM = mat("#263238", 0.4, 0.6);
  const bar = cyl(0.045, 0.045, 1.5, frameM, 0, 0.78, -0.55);
  bar.rotation.x = Math.PI / 2.6;
  group.add(bar);
  const handle = cyl(0.04, 0.04, 0.95, frameM, 0, 1.42, -1.42);
  handle.rotation.z = Math.PI / 2;
  group.add(handle);
  group.add(box(0.5, 0.12, 0.42, mat("#5b4a2f", 0.8), 0, 1.18, -0.95));
  const lamp = sph(0.13, new THREE.MeshStandardMaterial({ color: "#ffd93b", emissive: "#ffca28", emissiveIntensity: 0.7, roughness: 0.3 }), 0, 1.28, -1.62);
  group.add(lamp);
  passenger.group.position.set(0, 0.78, 0.5);
  passenger.group.rotation.y = Math.PI;
  group.add(passenger.group);
  const driver = makePerson("#f2b705", "#8d5524", "#2e7d32");
  driver.backpack.visible = false;
  driver.gamcha.visible = true;
  driver.group.position.set(0, 0.92, -0.95);
  driver.group.rotation.y = Math.PI;
  group.add(driver.group);
  return { group, driver, passenger, wheels, paintMats };
}
function makeVan(passenger: PersonRig): { group: THREE.Group; driver: PersonRig; passenger: PersonRig; wheels: THREE.Group[]; polapan: PersonRig[] } {
  const group = new THREE.Group();
  const wheels: THREE.Group[] = [];
  for (const wx of [-1.35, 1.35]) {
    const w = makeWheel(0.44);
    w.position.set(wx, 0.44, 0.5);
    w.rotation.y = Math.PI / 2;
    group.add(w); wheels.push(w);
  }
  const front = makeWheel(0.44);
  front.position.set(0, 0.44, -1.7);
  front.rotation.y = Math.PI / 2;
  group.add(front); wheels.push(front);
  group.add(box(2.9, 0.2, 1.05, mat("#8d5524", 0.8), 0, 0.86, 0.5));
  group.add(box(2.8, 0.24, 0.95, mat("#0e7c86", 0.55), 0, 1.02, 0.5));
  group.add(box(2.9, 0.85, 0.18, mat("#0a5d64", 0.55), 0, 1.45, 1.0));
  group.add(box(2.94, 0.42, 1.06, mat("#e4572e", 0.45, 0.15), 0, 0.6, 0.5));
  const canopy = new THREE.Mesh(
    new THREE.CylinderGeometry(1.62, 1.62, 2.95, 24, 1, true, 0, Math.PI),
    new THREE.MeshStandardMaterial({ color: "#e4572e", roughness: 0.55, side: THREE.DoubleSide }),
  );
  canopy.rotation.z = Math.PI / 2;
  canopy.rotation.y = Math.PI / 2;
  canopy.position.set(0, 1.95, 0.55);
  canopy.castShadow = true;
  group.add(canopy);
  const frameM = mat("#263238", 0.4, 0.6);
  const handle = cyl(0.04, 0.04, 0.95, frameM, 0, 1.45, -1.55);
  handle.rotation.z = Math.PI / 2;
  group.add(handle);
  group.add(box(0.5, 0.12, 0.42, mat("#5b4a2f", 0.8), 0, 1.2, -1.05));
  group.add(sph(0.13, new THREE.MeshStandardMaterial({ color: "#ffd93b", emissive: "#ffca28", emissiveIntensity: 0.7, roughness: 0.3 }), 0, 1.3, -1.78));
  const polapan: PersonRig[] = [];
  const seats: { dx: number; shirt: string; skin: string }[] = [
    { dx: -1.12, shirt: "#e4572e", skin: "#8d5524" },
    { dx: -0.56, shirt: "#7b2d8b", skin: "#e0ac69" },
    { dx: 0.56, shirt: "#2e7d32", skin: "#c68642" },
    { dx: 1.12, shirt: "#283593", skin: "#e0ac69" },
  ];
  for (const s of seats) {
    const p = makePerson(s.shirt, s.skin);
    p.group.scale.setScalar(0.86);
    p.group.position.set(s.dx, 0.88, 0.48);
    p.group.rotation.y = Math.PI;
    group.add(p.group);
    polapan.push(p);
  }
  passenger.group.position.set(0, 0.86, 0.46);
  passenger.group.rotation.y = Math.PI;
  group.add(passenger.group);
  const driver = makePerson("#e4572e", "#8d5524", "#5b4a8a");
  driver.backpack.visible = false;
  driver.group.position.set(0, 0.94, -1.05);
  driver.group.rotation.y = Math.PI;
  group.add(driver.group);
  return { group, driver, passenger, wheels, polapan };
}

function makeBusLike(kind: "bus" | "truck" | "auto"): THREE.Group {
  const g = new THREE.Group();
  const bodyColor = kind === "auto" ? "#2e9e4f" : "#e4572e";
  const w = kind === "bus" ? 2.5 : kind === "truck" ? 2.4 : 1.9;
  const h = kind === "bus" ? 2.5 : kind === "truck" ? 2.2 : 1.7;
  const len = kind === "bus" ? 6.4 : kind === "truck" ? 5.6 : 3.0;
  const body = box(w, h, len, mat(bodyColor, 0.38, 0.22), 0, h / 2 + 0.42, 0);
  g.add(body);
  if (kind === "truck") {
    g.add(box(w + 0.06, 1.15, len * 0.62, mat("#283593", 0.6), 0, h + 0.85, -len * 0.16));
    g.add(box(w + 0.1, 0.34, len * 0.62, mat("#f2b705", 0.5), 0, h + 1.35, -len * 0.16));
  }
  if (kind === "bus") g.add(box(w + 0.04, 0.34, len + 0.04, mat("#f2b705", 0.45, 0.2), 0, 1.25, 0));
  // windshield (front faces +z, toward the player)
  const glass = new THREE.MeshStandardMaterial({ color: "#bfe6e9", roughness: 0.12, metalness: 0.55 });
  g.add(box(w * 0.84, h * 0.36, 0.08, glass, 0, h * 0.72 + 0.42, len / 2 + 0.03));
  for (const sx of [-1, 1]) {
    for (let i = 0; i < (kind === "auto" ? 1 : 4); i++) {
      g.add(box(0.06, h * 0.3, len * 0.16, glass, sx * (w / 2 + 0.02), h * 0.72 + 0.42, len * 0.3 - i * len * 0.2));
    }
  }
  g.add(box(w * 0.55, 0.34, 0.08, mat("#37474f", 0.5, 0.4), 0, 0.82, len / 2 + 0.03));
  g.add(box(w * 0.4, 0.26, 0.06, mat("#ffffff", 0.4), 0, 0.5, len / 2 + 0.04));
  const lampM = new THREE.MeshStandardMaterial({ color: "#ffd93b", emissive: "#ffca28", emissiveIntensity: 1.4, roughness: 0.25 });
  for (const sx of [-1, 1]) {
    g.add(sph(0.17, lampM, sx * w * 0.38, 0.95, len / 2 + 0.06));
    const glow = glowSprite("rgba(255,217,59,0.9)", 1.7, 0.55);
    glow.position.set(sx * w * 0.38, 0.95, len / 2 + 0.25);
    glow.name = "headGlow";
    g.add(glow);
    for (const wz of [len * 0.34, -len * 0.34]) {
      const wheel = makeWheel(kind === "auto" ? 0.34 : 0.46);
      wheel.position.set(sx * (w / 2 - 0.05), kind === "auto" ? 0.34 : 0.46, wz);
      wheel.rotation.y = Math.PI / 2;
      g.add(wheel);
    }
  }
  const label = kind === "bus" ? "বরিশাল এক্সপ্রেস" : kind === "truck" ? "মালবাহী ট্রাক" : "গাড়ি";
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 0.92, w * 0.26),
    new THREE.MeshBasicMaterial({ map: signTexture(label, kind === "auto" ? "#1d6b35" : "#7a2d12"), transparent: false }),
  );
  sign.position.set(0, h + 0.62, len / 2 + 0.05);
  g.add(sign);
  return g;
}
function makeCrow(): { group: THREE.Group; wingL: THREE.Mesh; wingR: THREE.Mesh } {
  const group = new THREE.Group();
  const bodyM = mat("#263238", 0.7);
  const body = sph(0.34, bodyM, 0, 0, 0);
  body.scale.set(0.85, 0.8, 1.5);
  group.add(body);
  group.add(sph(0.21, bodyM, 0, 0.14, 0.48));
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.34, 10), mat("#f2b705", 0.5));
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.12, 0.78);
  group.add(beak);
  const wingGeo = new THREE.BoxGeometry(1.05, 0.05, 0.5);
  wingGeo.translate(0.52, 0, 0);
  const wingR = new THREE.Mesh(wingGeo, mat("#37474f", 0.75));
  wingR.castShadow = true;
  group.add(wingR);
  const wingL = new THREE.Mesh(wingGeo, mat("#37474f", 0.75));
  wingL.scale.x = -1;
  wingL.castShadow = true;
  group.add(wingL);
  return { group, wingL, wingR };
}
function makeGoat(): { group: THREE.Group; legs: THREE.Group[]; head: THREE.Group } {
  const group = new THREE.Group();
  const wool = mat("#f5f0e6", 0.95);
  const body = sph(0.42, wool, 0, 0.72, 0);
  body.scale.set(0.85, 0.85, 1.35);
  group.add(body);
  const head = new THREE.Group();
  head.position.set(0, 0.98, 0.62);
  head.add(sph(0.24, wool, 0, 0, 0.08));
  for (const sx of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 8, 14, Math.PI * 1.1), mat("#cbbfa5", 0.8));
    horn.position.set(sx * 0.14, 0.22, -0.02);
    horn.rotation.z = sx * 0.5;
    head.add(horn);
    head.add(sph(0.045, mat("#161616", 0.4), sx * 0.13, 0.05, 0.27));
  }
  group.add(head);
  const legs: THREE.Group[] = [];
  for (const [lx, lz] of [[-0.2, 0.34], [0.2, 0.34], [-0.2, -0.36], [0.2, -0.36]] as const) {
    const pivot = new THREE.Group();
    pivot.position.set(lx, 0.55, lz);
    pivot.add(cyl(0.06, 0.05, 0.55, mat("#e8e0cf", 0.9), 0, -0.27, 0, 8));
    group.add(pivot);
    legs.push(pivot);
  }
  const tail = cyl(0.05, 0.03, 0.4, wool, 0, 0.95, -0.58, 8);
  tail.rotation.x = -0.8;
  group.add(tail);
  return { group, legs, head };
}

function makeCar(color: string): THREE.Group {
  const g = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color, roughness: 0.28, metalness: 0.55 });
  const glass = new THREE.MeshStandardMaterial({ color: "#a8d8ea", roughness: 0.08, metalness: 0.7 });
  const body = box(2.05, 0.62, 4.1, paint, 0, 0.62, 0);
  g.add(body);
  g.add(box(1.86, 0.34, 1.15, paint, 0, 0.78, 1.62)); // bonnet
  const cabin = box(1.78, 0.72, 2.05, glass, 0, 1.24, -0.18);
  g.add(cabin);
  g.add(box(1.84, 0.14, 2.12, paint, 0, 1.66, -0.18)); // roof
  g.add(box(1.9, 0.2, 0.34, mat("#263238", 0.5, 0.4), 0, 0.42, 2.08)); // bumper
  g.add(box(1.9, 0.2, 0.3, mat("#263238", 0.5, 0.4), 0, 0.42, -2.08));
  g.add(box(1.15, 0.3, 0.08, mat("#37474f", 0.45, 0.5), 0, 0.72, 2.12)); // grille
  g.add(box(0.72, 0.24, 0.06, mat("#ffffff", 0.4), 0, 0.44, 2.24)); // plate
  const lampM = new THREE.MeshStandardMaterial({ color: "#fff8d6", emissive: "#ffca28", emissiveIntensity: 1.6, roughness: 0.2 });
  for (const sx of [-1, 1]) {
    g.add(box(0.42, 0.2, 0.1, lampM, sx * 0.72, 0.82, 2.12));
    const glow = glowSprite("rgba(255,217,59,0.9)", 1.5, 0.5);
    glow.position.set(sx * 0.72, 0.82, 2.35);
    glow.name = "headGlow";
    g.add(glow);
    g.add(box(0.34, 0.16, 0.08, new THREE.MeshStandardMaterial({ color: "#d32f2f", emissive: "#b71c1c", emissiveIntensity: 0.8 }), sx * 0.72, 0.82, -2.14));
    g.add(box(0.1, 0.22, 0.34, paint, sx * 1.06, 1.28, 0.72)); // mirror
    for (const wz of [1.32, -1.32]) {
      const wheel = makeWheel(0.4);
      wheel.position.set(sx * 0.98, 0.4, wz);
      wheel.rotation.y = Math.PI / 2;
      g.add(wheel);
    }
  }
  // driver silhouette behind windshield
  const driver = makePerson("#37474f", "#8d5524");
  driver.backpack.visible = false;
  driver.group.scale.setScalar(0.78);
  driver.group.position.set(-0.42, 0.62, 0.28);
  driver.group.rotation.y = 0;
  g.add(driver.group);
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7, 0.44),
    new THREE.MeshBasicMaterial({ map: signTexture("পিপ পিপ গাড়ি", "#7a2d12") }),
  );
  sign.position.set(0, 1.98, 0.9);
  g.add(sign);
  return g;
}

function makeCow(): { group: THREE.Group; legs: THREE.Group[]; head: THREE.Group } {
  const group = new THREE.Group();
  const hide = mat("#f7f3ea", 0.92);
  const patch = mat("#37474f", 0.92);
  const body = sph(0.62, hide, 0, 1.02, 0);
  body.scale.set(0.88, 0.82, 1.42);
  group.add(body);
  for (const [px, py, pz, ps] of [[-0.34, 1.22, 0.24, 0.34], [0.36, 0.94, -0.3, 0.3], [-0.2, 0.86, -0.62, 0.24]] as const) {
    const spot = sph(ps, patch, px, py, pz);
    spot.scale.set(0.55, 0.8, 1);
    group.add(spot);
  }
  const head = new THREE.Group();
  head.position.set(0, 1.32, 0.92);
  head.add(sph(0.34, hide, 0, 0, 0.1));
  const muzzle = sph(0.22, mat("#f4a6b7", 0.8), 0, -0.12, 0.36);
  muzzle.scale.set(1.05, 0.75, 0.8);
  head.add(muzzle);
  for (const sx of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 8, 14, Math.PI * 1.05), mat("#cbbfa5", 0.8));
    horn.position.set(sx * 0.2, 0.3, 0);
    horn.rotation.z = sx * 0.65;
    head.add(horn);
    const ear = sph(0.14, hide, sx * 0.36, 0.08, 0.02);
    ear.scale.set(1.25, 0.55, 0.7);
    head.add(ear);
    head.add(sph(0.055, mat("#161616", 0.4), sx * 0.18, 0.06, 0.36));
    head.add(sph(0.045, mat("#7a2d3a", 0.6), sx * 0.1, -0.14, 0.52));
  }
  group.add(head);
  const legs: THREE.Group[] = [];
  for (const [lx, lz] of [[-0.3, 0.52], [0.3, 0.52], [-0.3, -0.55], [0.3, -0.55]] as const) {
    const pivot = new THREE.Group();
    pivot.position.set(lx, 0.78, lz);
    pivot.add(cyl(0.09, 0.07, 0.78, hide, 0, -0.39, 0, 9));
    pivot.add(box(0.16, 0.1, 0.22, mat("#37474f", 0.8), 0, -0.78, 0.03));
    group.add(pivot);
    legs.push(pivot);
  }
  const udder = sph(0.24, mat("#f4a6b7", 0.85), 0, 0.62, -0.42);
  udder.scale.set(0.9, 0.75, 0.9);
  group.add(udder);
  const tail = cyl(0.045, 0.025, 0.85, patch, 0, 0.95, -0.92, 7);
  tail.rotation.x = 0.35;
  group.add(tail);
  return { group, legs, head };
}

// Halka background student (campus-e onek student, phone-eo smooth):
// body + matha + bag, bob kore hate.
function makeBackgroundStudent(shirt: string, skin: string, girl: boolean): THREE.Group {
  const g = new THREE.Group();
  const body = cyl(0.24, 0.3, 0.95, mat(shirt, 0.7), 0, 0.95, 0, 10);
  g.add(body);
  g.add(box(0.5, 0.72, 0.2, mat(girl ? "#7b2d8b" : "#263238", 0.8), 0, 0.42, 0)); // pants/skirt
  g.add(sph(0.23, mat(skin, 0.6), 0, 1.72, 0));
  const hair = sph(0.245, mat(girl ? "#4a2560" : "#1d1d1d", 0.85), 0, 1.8, -0.03);
  hair.scale.set(1, girl ? 1.25 : 0.78, 1);
  g.add(hair);
  g.add(box(0.42, 0.52, 0.18, mat(["#f2b705", "#e4572e", "#0e7c86"][Math.floor(hash01(shirt.length * 7 + skin.length) * 3)] ?? "#f2b705", 0.6), 0, 1.08, -0.3));
  for (const sx of [-1, 1]) {
    const arm = cyl(0.07, 0.06, 0.62, mat(shirt, 0.7), sx * 0.34, 1.08, 0, 7);
    arm.rotation.z = sx * 0.22;
    g.add(arm);
  }
  return g;
}

const STOPS_3D: { name: string; x: number }[] = [
  { name: "নথুল্লাবাদ", x: 200 }, { name: "BM College", x: 3500 }, { name: "জেলখানা মোড়", x: 6800 },
  { name: "নতুন বাজার", x: 10100 }, { name: "সদর রোড", x: 13400 }, { name: "কাকলীর মোড়", x: 16700 },
  { name: "লঞ্চঘাট", x: LAUNCHGHAT_X }, { name: "চরকাউয়া", x: CHARKAUA_X }, { name: "জিরো পয়েন্ট", x: 34200 },
  { name: "দিনারের পোল", x: 39200 }, { name: "দুর্গাপুর হাট", x: 44200 }, { name: "Engineering College", x: GATE_X },
  { name: "রায়পুরা", x: 68000 }, { name: "চরপত্তনিয়া", x: 73500 }, { name: "মোল্লারহাওলা", x: 79000 },
  { name: "সাহেবেরহাট", x: 84500 }, { name: "টুঙ্গিবাড়িয়া", x: 90000 }, { name: "লাহারহাট বাজার", x: 95500 },
  { name: "লাহারহাট ফেরিঘাট", x: 101000 },
];

export class Premium3D {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private sun: THREE.DirectionalLight;
  private hemi: THREE.HemisphereLight;
  private skyMat: THREE.ShaderMaterial;
  private roadMat: Mat;
  private windowMat: THREE.MeshStandardMaterial;
  private playerRig: PersonRig;
  private escortRig: PersonRig;
  private rickshaw: ReturnType<typeof makeRickshaw>;
  private van: ReturnType<typeof makeVan>;
  private boat = new THREE.Group();
  private decoBoats: { group: THREE.Group; off: number; side: number; dir: number; speed: number }[] = [];
  private riverTex: THREE.CanvasTexture | null = null;
  private riverGlow: THREE.Mesh | null = null;
  private majhi: PersonRig;
  private trafficPool: { group: THREE.Group; kind: string; crow?: ReturnType<typeof makeCrow>; wheels?: THREE.Group[] }[] = [];
  private obstaclePool: { group: THREE.Group; kind: string; goat?: ReturnType<typeof makeGoat>; cow?: ReturnType<typeof makeCow> }[] = [];
  private breakDebris: THREE.Group;
  private breakShards: THREE.Mesh[] = [];
  private campusStudents: { group: THREE.Group; baseGx: number; baseX: number; phase: number; mode: "walk" | "sit" | "play" | "stand" }[] = [];
  private campusCycles: { group: THREE.Group; baseGx: number; range: number; phase: number }[] = [];
  private collectPool: { group: THREE.Group; kind: string }[] = [];
  private waitingVan: THREE.Group;
  private waitingRickshaw: THREE.Group;
  private andolon = new THREE.Group();
  private andolonCrowd: PersonRig[] = [];
  private campusKids: { rig: PersonRig; baseX: number; phase: number }[] = [];
  private teacherRig: PersonRig;
  private dangerStrip: THREE.Mesh;
  private nameSprite: THREE.Sprite;
  private shoutSprite: THREE.Sprite;
  private rainPoints: THREE.Points;
  private particlePoints: THREE.Points;
  private clouds = new THREE.Group();
  private sunSprite: THREE.Sprite;
  private camPos = new THREE.Vector3(0, 8, 14);
  private camTarget = new THREE.Vector3(0, 1.5, -12);
  private lastNow = 0;
  private lastMode = "";
  private lastName = "";
  private lastShout = "";
  private ledLight = new THREE.PointLight(0x38bdf8, 0, 9, 1.6);
  private ledRing: THREE.Mesh | null = null;
  private stampBadges: THREE.Mesh[] = [];
  private stampState = "";
  private disposed = false;

  constructor(canvas: HTMLCanvasElement, emblemUrl: string) {
    // Quality high (owner): full pixel ratio, soft shadow, filmic grade.
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.14;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.fog = new THREE.Fog(0xf7d9a8, 85, 280);
    this.camera = new THREE.PerspectiveCamera(55, 1.6, 0.1, 420);

    // gradient sky dome (dusk by day, deep blue by night)
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        top: { value: new THREE.Color("#3d9fd6") },
        mid: { value: new THREE.Color("#8fd8ec") },
        bot: { value: new THREE.Color("#ffb877") },
      },
      vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: `varying vec3 vP; uniform vec3 top; uniform vec3 mid; uniform vec3 bot;
        void main(){ float h = normalize(vP).y;
          vec3 c = h > 0.18 ? mix(mid, top, smoothstep(0.18, 0.75, h)) : mix(bot, mid, smoothstep(-0.08, 0.18, h));
          gl_FragColor = vec4(c, 1.0); }`,
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(360, 24, 16), this.skyMat);
    sky.name = "skyDome";
    this.scene.add(sky);

    this.hemi = new THREE.HemisphereLight(0xbfe6f5, 0x5d8a4a, 0.85);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xffe3b3, 2.4);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.left = -44; this.sun.shadow.camera.right = 44;
    this.sun.shadow.camera.top = 44; this.sun.shadow.camera.bottom = -44;
    this.sun.shadow.camera.near = 1; this.sun.shadow.camera.far = 170;
    this.sun.shadow.bias = -0.0006;
    this.scene.add(this.sun);
    this.scene.add(this.sun.target);
    const rim = new THREE.DirectionalLight(0xffb877, 0.55);
    rim.position.set(-30, 18, -60);
    this.scene.add(rim);
    this.sunSprite = glowSprite("rgba(255,205,90,0.95)", 46, 0.9);
    this.scene.add(this.sunSprite);

    // ---- ground + road (static, whole route) ----
    const grassTex = canvasTexture(256, 256, (c) => {
      c.fillStyle = "#69b84e"; c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 2600; i++) {
        c.fillStyle = ["#5aa843", "#7cc95e", "#4f9c3c", "#8fd46e"][i % 4] ?? "#5aa843";
        c.fillRect(hash01(i * 3) * 256, hash01(i * 7) * 256, 2.4, 4.5);
      }
    });
    grassTex.wrapS = grassTex.wrapT = THREE.RepeatWrapping;
    grassTex.repeat.set(60, 540);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(260, (FINISH_X + 5000) * SCALE), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.03, gz(FINISH_X / 2));
    ground.receiveShadow = true;
    this.scene.add(ground);

    const roadTex = canvasTexture(512, 256, (c) => {
      c.fillStyle = "#4c555f"; c.fillRect(0, 0, 512, 256);
      for (let i = 0; i < 3200; i++) {
        c.fillStyle = i % 3 ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.16)";
        c.fillRect(hash01(i * 11) * 512, hash01(i * 13) * 256, 2.2, 2.2);
      }
      // cracks + repair patches (PBR-ish asphalt)
      c.strokeStyle = "rgba(20,24,28,0.5)"; c.lineWidth = 2;
      for (let i = 0; i < 14; i++) {
        c.beginPath();
        let cx = hash01(i * 23) * 512; let cy = hash01(i * 29) * 256;
        c.moveTo(cx, cy);
        for (let j = 0; j < 4; j++) { cx += (hash01(i * 7 + j) - 0.5) * 70; cy += 22; c.lineTo(cx, cy); }
        c.stroke();
      }
      c.fillStyle = "rgba(30,36,42,0.35)";
      c.fillRect(70, 150, 120, 62); c.fillRect(350, 30, 105, 54);
      c.fillStyle = "#ffd93b";
      c.fillRect(14, 0, 9, 256); c.fillRect(489, 0, 9, 256);
      c.fillStyle = "rgba(255,255,255,0.96)";
      for (const ux of [182, 330]) c.fillRect(ux - 5, 18, 10, 104); // lane dashes
      c.fillStyle = "rgba(255,255,255,0.55)";
      c.fillRect(30, 0, 4, 256); c.fillRect(478, 0, 4, 256);
    });
    roadTex.wrapS = roadTex.wrapT = THREE.RepeatWrapping;
    roadTex.repeat.set(1, 430);
    this.roadMat = new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.82, metalness: 0.05 });
    const mkRoad = (fromX: number, toX: number) => {
      const len = (toX - fromX) * SCALE;
      const road = new THREE.Mesh(new THREE.PlaneGeometry(11, len), this.roadMat);
      road.rotation.x = -Math.PI / 2;
      road.position.set(0, 0.01, gz((fromX + toX) / 2));
      road.receiveShadow = true;
      this.scene.add(road);
    };
    mkRoad(-400, LAUNCHGHAT_X + 140); // up to the river ghat
    mkRoad(CHARKAUA_X - 160, FINISH_X + 700); // char to finish (campus plaza covers its stretch)

    // river + ghats — premium sundor nodi: dheu-er texture sore sore jay,
    // godhuli surjer reflection, dui pare gachh, pashe decorative trawler
    this.riverTex = canvasTexture(512, 512, (c) => {
      const grad = c.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, "#35b6d9"); grad.addColorStop(0.5, "#1d9ec4"); grad.addColorStop(1, "#0e7c9e");
      c.fillStyle = grad; c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 240; i++) {
        const x = hash01(i * 13) * 512; const y = hash01(i * 29) * 512;
        c.strokeStyle = i % 4 === 0 ? "rgba(255,215,150,0.55)" : "rgba(255,255,255,0.5)";
        c.lineWidth = 2 + hash01(i * 7) * 2;
        c.beginPath(); c.arc(x, y, 12 + hash01(i * 3) * 22, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
      }
      for (let i = 0; i < 130; i++) {
        c.fillStyle = "rgba(255,240,190,0.75)";
        c.fillRect(hash01(i * 17) * 512, hash01(i * 23) * 512, 3.4, 2);
      }
    });
    this.riverTex.wrapS = this.riverTex.wrapT = THREE.RepeatWrapping;
    this.riverTex.repeat.set(7, 5);
    const river = new THREE.Mesh(
      new THREE.PlaneGeometry(260, (CHARKAUA_X - LAUNCHGHAT_X - 240) * SCALE),
      new THREE.MeshStandardMaterial({ map: this.riverTex, color: "#bfe9f5", roughness: 0.1, metalness: 0.42 }),
    );
    river.rotation.x = -Math.PI / 2;
    river.position.set(0, 0.02, gz((LAUNCHGHAT_X + CHARKAUA_X) / 2));
    river.receiveShadow = true;
    this.scene.add(river);
    // surjer reflection-er lomba ujjol poth panir upor
    this.riverGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(15, (CHARKAUA_X - LAUNCHGHAT_X - 700) * SCALE),
      new THREE.MeshBasicMaterial({ color: "#ffcf7d", transparent: true, opacity: 0.2, depthWrite: false }),
    );
    this.riverGlow.rotation.x = -Math.PI / 2;
    this.riverGlow.position.set(17, 0.06, gz((LAUNCHGHAT_X + CHARKAUA_X) / 2));
    this.scene.add(this.riverGlow);
    for (const gx of [LAUNCHGHAT_X - 40, CHARKAUA_X - 40]) {
      const ghat = box(13, 0.5, 2.2, mat("#8d5524", 0.85), 0, 0.22, gz(gx));
      this.scene.add(ghat);
      for (const px of [-5.5, -2.5, 0.5, 3.5, 5.8]) {
        this.scene.add(cyl(0.14, 0.14, 1.5, mat("#6d4c2f", 0.9), px, -0.2, gz(gx) + (gx < CHARKAUA_X - 100 ? -1.4 : 1.4), 8));
      }
      // hariken bati ghat-e
      const lamp = sph(0.24, new THREE.MeshStandardMaterial({ color: "#ffd93b", emissive: "#ffb300", emissiveIntensity: 2.2 }), 5.2, 1.9, gz(gx));
      this.scene.add(cyl(0.07, 0.07, 1.9, mat("#4e342e", 0.9), 5.2, 0.95, gz(gx), 8), lamp);
    }
    // dui pare gachh-jhop: nodi-r bank sundor hobe
    for (let i = 0; i < 44; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const bx = side * (11 + hash01(i * 11) * 26);
      const bz = gz(LAUNCHGHAT_X + 500 + hash01(i * 19) * (CHARKAUA_X - LAUNCHGHAT_X - 1000));
      const th = 2.6 + hash01(i * 7) * 2.2;
      const tree = new THREE.Group();
      tree.add(cyl(0.16, 0.22, th * 0.55, mat("#5d4037", 0.95), 0, th * 0.27, 0, 8));
      const leaf = mat(["#2e8b57", "#3d9970", "#57a773"][i % 3] ?? "#2e8b57", 0.9);
      tree.add(sph(th * 0.42, leaf, 0, th * 0.78, 0));
      tree.add(sph(th * 0.3, leaf, -th * 0.3, th * 0.6, 0.2));
      tree.add(sph(th * 0.3, leaf, th * 0.3, th * 0.62, -0.2));
      tree.position.set(bx, 0, bz);
      this.scene.add(tree);
    }

    this.windowMat = new THREE.MeshStandardMaterial({ color: "#dff4f8", roughness: 0.2, metalness: 0.4, emissive: "#ffd93b", emissiveIntensity: 0 });
    this.buildRoadside();
    this.buildStops();
    this.buildCampus(emblemUrl);
    this.buildClouds();

    // danger lane strip (red warning on the threatened lane)
    this.dangerStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(2.9, 17),
      new THREE.MeshBasicMaterial({ color: "#ff3b30", transparent: true, opacity: 0.28, depthWrite: false }),
    );
    this.dangerStrip.rotation.x = -Math.PI / 2;
    this.dangerStrip.position.y = 0.05;
    this.dangerStrip.visible = false;
    this.scene.add(this.dangerStrip);

    // player + vehicles — owner 30 Dec: "main character ta ke ektu boro koro".
    // Character/rickshaw/van 1.35x boro, kintu camera upor theke tai samner
    // bus/gari kon lane-e ase ekhono clear dekha jay, view block hoy na.
    this.playerRig = makePerson("#0e7c86", "#c68642");
    this.rickshaw = makeRickshaw(makePerson("#0e7c86", "#c68642"));
    this.van = makeVan(makePerson("#0e7c86", "#c68642"));
    // share the visible passenger rig with the walking rig look via cfg sync
    this.playerRig.group.scale.setScalar(1.35);
    this.rickshaw.group.scale.setScalar(1.35);
    this.van.group.scale.setScalar(1.35);
    this.scene.add(this.playerRig.group, this.rickshaw.group, this.van.group);
    // Shop LED: payer niche rongin alo + glow ring (kena thaklei jolbe)
    this.ledRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.55, 0.09, 10, 40),
      new THREE.MeshStandardMaterial({ color: "#38bdf8", emissive: "#38bdf8", emissiveIntensity: 2.4, roughness: 0.3 }),
    );
    this.ledRing.rotation.x = Math.PI / 2;
    this.ledRing.visible = false;
    this.scene.add(this.ledRing, this.ledLight);
    this.escortRig = makePerson("#2e7d32", "#c68642", "#37474f");
    this.scene.add(this.escortRig.group);
    this.teacherRig = makePerson("#283593", "#c68642", "#37474f");
    this.teacherRig.backpack.visible = false;
    this.teacherRig.group.scale.setScalar(1.18);
    this.teacherRig.group.position.set(6.4, 0, gz(TEACHER_X));
    this.teacherRig.group.rotation.y = -0.6;
    this.scene.add(this.teacherRig.group);

    // trawler boat
    const hull = box(3.4, 0.7, 5.2, mat("#8d5524", 0.8), 0, 0.35, 0);
    const bow = new THREE.Mesh(new THREE.ConeGeometry(1.7, 2.2, 4), mat("#7a4a20", 0.8));
    bow.rotation.x = -Math.PI / 2; bow.rotation.y = Math.PI / 4;
    bow.position.set(0, 0.35, -3.4); bow.castShadow = true;
    this.boat.add(hull, bow);
    this.boat.add(box(3.0, 0.16, 2.6, mat("#e4572e", 0.6), 0, 2.15, 0.4));
    for (const [px, pz] of [[-1.35, -0.7], [1.35, -0.7], [-1.35, 1.5], [1.35, 1.5]] as const) {
      this.boat.add(cyl(0.06, 0.06, 1.5, mat("#6d4c2f", 0.85), px, 1.4, pz, 8));
    }
    this.majhi = makePerson("#2e7d32", "#8d5524", "#5b4a8a");
    this.majhi.backpack.visible = false;
    this.majhi.group.position.set(-0.9, 0.7, -1.7);
    this.majhi.group.rotation.y = Math.PI;
    this.boat.add(this.majhi.group);
    this.scene.add(this.boat);
    // Pasher decorative trawler: nodite ghure beray, kono kaj nai (owner)
    const decoCfg = [
      { off: 0.14, side: -9.5, dir: 1, speed: 0.010, roof: "#1565c0", hull: "#7a4a20", scale: 0.78 },
      { off: 0.42, side: 10.5, dir: -1, speed: 0.008, roof: "#2e7d32", hull: "#6d4c2f", scale: 0.92 },
      { off: 0.66, side: -13, dir: 1, speed: 0.013, roof: "#e4572e", hull: "#8d5524", scale: 0.66 },
      { off: 0.85, side: 8.5, dir: -1, speed: 0.009, roof: "#7b2d8b", hull: "#5d4037", scale: 0.84 },
    ];
    for (const dc of decoCfg) {
      const grp = new THREE.Group();
      const hull = box(3.4, 0.7, 5.2, mat(dc.hull, 0.8), 0, 0.35, 0);
      const bow = new THREE.Mesh(new THREE.ConeGeometry(1.7, 2.2, 4), mat(dc.hull, 0.8));
      bow.rotation.x = -Math.PI / 2; bow.rotation.y = Math.PI / 4;
      bow.position.set(0, 0.35, -3.4); bow.castShadow = true;
      grp.add(hull, bow);
      grp.add(box(3.0, 0.16, 2.6, mat(dc.roof, 0.6), 0, 2.15, 0.4));
      for (const [px, pz] of [[-1.35, -0.7], [1.35, -0.7], [-1.35, 1.5], [1.35, 1.5]] as const) {
        grp.add(cyl(0.06, 0.06, 1.5, mat("#6d4c2f", 0.85), px, 1.4, pz, 8));
      }
      const dm = makePerson("#37474f", "#8d5524", "#263238");
      dm.backpack.visible = false;
      dm.group.position.set(-0.9, 0.7, -1.7);
      dm.group.rotation.y = Math.PI;
      grp.add(dm.group);
      const lamp = sph(0.17, new THREE.MeshStandardMaterial({ color: "#ffd93b", emissive: "#ffb300", emissiveIntensity: 2.4 }), 1.25, 1.55, -2.2);
      grp.add(lamp);
      // panite reflection-chhaya
      const refl = new THREE.Mesh(
        new THREE.PlaneGeometry(4.4, 7.6),
        new THREE.MeshBasicMaterial({ color: "#0f4a63", transparent: true, opacity: 0.32, depthWrite: false }),
      );
      refl.rotation.x = -Math.PI / 2;
      refl.position.y = -0.32;
      grp.add(refl);
      grp.scale.setScalar(dc.scale);
      grp.visible = false;
      this.scene.add(grp);
      this.decoBoats.push({ group: grp, off: dc.off, side: dc.side, dir: dc.dir, speed: dc.speed });
    }

    // waiting vehicles at the stand
    this.waitingVan = makeVan(makePerson("#0e7c86", "#c68642")).group;
    this.waitingRickshaw = makeRickshaw(makePerson("#0e7c86", "#c68642")).group;
    this.scene.add(this.waitingVan, this.waitingRickshaw);

    // dynamic pools: gari-rickshaw beshi, bus/truck kom (owner)
    const carColors = ["#d32f2f", "#1565c0", "#6a1b9a", "#00838f", "#ef6c00"];
    const poolPlan: { kind: Traffic3D["kind"]; count: number }[] = [
      { kind: "car", count: 5 }, { kind: "rickshaw", count: 5 },
      { kind: "auto", count: 3 }, { kind: "bus", count: 2 },
      { kind: "truck", count: 2 }, { kind: "crow", count: 3 },
    ];
    for (const plan of poolPlan) {
      for (let i = 0; i < plan.count; i++) {
        if (plan.kind === "crow") {
          const crow = makeCrow();
          crow.group.visible = false;
          this.scene.add(crow.group);
          this.trafficPool.push({ group: crow.group, kind: plan.kind, crow });
        } else if (plan.kind === "car") {
          const group = makeCar(carColors[i % carColors.length] ?? "#d32f2f");
          group.visible = false;
          this.scene.add(group);
          this.trafficPool.push({ group, kind: plan.kind });
        } else if (plan.kind === "rickshaw") {
          const rk = makeRickshaw(makePerson("#2e7d32", "#e0ac69"));
          rk.group.visible = false;
          this.scene.add(rk.group);
          this.trafficPool.push({ group: rk.group, kind: plan.kind, wheels: rk.wheels });
        } else {
          const group = makeBusLike(plan.kind);
          group.visible = false;
          this.scene.add(group);
          this.trafficPool.push({ group, kind: plan.kind });
        }
      }
    }
    for (let i = 0; i < 5; i++) {
      const goat = makeGoat();
      goat.group.visible = false;
      this.scene.add(goat.group);
      this.obstaclePool.push({ group: goat.group, kind: "goat", goat });
      const cow = makeCow();
      cow.group.visible = false;
      this.scene.add(cow.group);
      this.obstaclePool.push({ group: cow.group, kind: "cow", cow });
    }
    for (let i = 0; i < 7; i++) {
      for (const kind of ["pothole", "puddle"] as const) {
        const disc = new THREE.Mesh(
          new THREE.CircleGeometry(kind === "pothole" ? 0.85 : 1.05, 22),
          new THREE.MeshStandardMaterial({ color: kind === "pothole" ? "#242a30" : "#57c4e5", roughness: kind === "pothole" ? 1 : 0.12, metalness: kind === "pothole" ? 0 : 0.3 }),
        );
        disc.rotation.x = -Math.PI / 2;
        disc.scale.y = 0.55;
        const holder = new THREE.Group();
        holder.add(disc);
        holder.visible = false;
        this.scene.add(holder);
        this.obstaclePool.push({ group: holder, kind });
      }
    }
    for (let i = 0; i < 8; i++) {
      for (const kind of ["coin", "cha", "book", "honey"] as const) {
        const holder = new THREE.Group();
        if (kind === "coin") {
          const coin = cyl(0.42, 0.42, 0.1, new THREE.MeshStandardMaterial({ color: "#f2b705", roughness: 0.25, metalness: 0.85, emissive: "#8a6400", emissiveIntensity: 0.35 }), 0, 0, 0, 26);
          coin.rotation.x = Math.PI / 2;
          holder.add(coin);
        } else if (kind === "cha") {
          holder.add(cyl(0.34, 0.26, 0.44, mat("#ffffff", 0.35), 0, 0, 0, 18));
          holder.add(cyl(0.35, 0.35, 0.1, mat("#b5651d", 0.4), 0, 0.2, 0, 18));
        } else if (kind === "honey") {
          // Honey Nut jar: amber jar, lid, label, nuts on top
          const jar = cyl(0.42, 0.46, 0.78, new THREE.MeshStandardMaterial({ color: "#fb8500", roughness: 0.22, metalness: 0.1, emissive: "#7a3c00", emissiveIntensity: 0.35 }), 0, 0, 0, 22);
          holder.add(jar);
          holder.add(cyl(0.4, 0.4, 0.18, mat("#7a2d12", 0.55), 0, 0.48, 0, 22));
          const label = new THREE.Mesh(
            new THREE.PlaneGeometry(0.72, 0.44),
            new THREE.MeshBasicMaterial({ map: signTexture("HONEY NUT", "#fffdf4", "#7a2d12", "🍯 শক্তি!") }),
          );
          label.position.set(0, -0.02, 0.47);
          holder.add(label);
          const label2 = label.clone();
          label2.rotation.y = Math.PI;
          label2.position.z = -0.47;
          holder.add(label2);
          for (const nx of [-0.2, 0, 0.2]) {
            const nut = sph(0.13, mat("#8d5524", 0.75), nx, 0.64, 0);
            nut.scale.set(1, 0.8, 0.8);
            holder.add(nut);
          }
          const honeyGlow = glowSprite("rgba(255,183,3,0.95)", 2.6, 0.75);
          holder.add(honeyGlow);
        } else {
          holder.add(box(0.55, 0.72, 0.14, mat("#283593", 0.5)));
          holder.add(box(0.46, 0.62, 0.16, mat("#ffffff", 0.6), 0, 0, 0.01));
        }
        const glow = glowSprite("rgba(255,217,59,0.85)", 1.6, 0.5);
        holder.add(glow);
        holder.visible = false;
        this.scene.add(holder);
        this.collectPool.push({ group: holder, kind });
      }
    }

    // name plate + shout bubble sprites
    this.nameSprite = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false }));
    this.nameSprite.scale.set(2.4, 0.6, 1);
    this.scene.add(this.nameSprite);
    this.shoutSprite = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false }));
    this.shoutSprite.scale.set(6.4, 1.15, 1);
    this.shoutSprite.visible = false;
    this.scene.add(this.shoutSprite);

    // rain streaks
    const rainGeo = new THREE.BufferGeometry();
    const rainPos = new Float32Array(700 * 3);
    for (let i = 0; i < 700; i++) {
      rainPos[i * 3] = (hash01(i * 3) - 0.5) * 46;
      rainPos[i * 3 + 1] = hash01(i * 5) * 22;
      rainPos[i * 3 + 2] = (hash01(i * 7) - 0.5) * 60;
    }
    rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
    this.rainPoints = new THREE.Points(rainGeo, new THREE.PointsMaterial({
      color: "#bfe2fa", size: 0.16, transparent: true, opacity: 0.75, depthWrite: false,
    }));
    this.rainPoints.visible = false;
    this.scene.add(this.rainPoints);

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(140 * 3), 3));
    this.particlePoints = new THREE.Points(pGeo, new THREE.PointsMaterial({
      color: "#ffd93b", size: 0.22, transparent: true, opacity: 0.9, depthWrite: false,
    }));
    this.scene.add(this.particlePoints);

    // Venge jawa debris (owner): dhakka dile samne tukra chhitke jay,
    // dhowa othe, jinish-ta beke jay — bus/truck bade sob kichute.
    this.breakDebris = new THREE.Group();
    const shardColors = ["#d32f2f", "#f2b705", "#37474f", "#bfe6e9", "#e4572e", "#7b2d8b", "#ffffff", "#2e9e4f"];
    for (let i = 0; i < 30; i++) {
      const shard = new THREE.Mesh(
        i % 3 === 0 ? new THREE.TetrahedronGeometry(0.22) : new THREE.BoxGeometry(0.34, 0.1, 0.24),
        new THREE.MeshStandardMaterial({ color: shardColors[i % shardColors.length], roughness: 0.45, metalness: 0.3 }),
      );
      shard.castShadow = true;
      this.breakDebris.add(shard);
      this.breakShards.push(shard);
    }
    for (let i = 0; i < 6; i++) {
      const smoke = glowSprite("rgba(150,160,170,0.85)", 1.6, 0.4);
      smoke.name = `breakSmoke${i}`;
      this.breakDebris.add(smoke);
    }
    const burst = glowSprite("rgba(255,217,59,0.95)", 4.6, 0.85);
    burst.name = "breakBurst";
    this.breakDebris.add(burst);
    this.breakDebris.visible = false;
    this.scene.add(this.breakDebris);

    if (typeof document !== "undefined" && document.fonts) {
      void document.fonts.ready.then(() => { this.lastName = ""; this.lastShout = ""; });
    }
  }

  private buildRoadside() {
    // Instanced trees / houses / lamps along the whole route (skipping the
    // river and the campus, which have their own scenery).
    const spots: { x: number; z: number; side: number; h: number; kind: number }[] = [];
    for (let gx = -200; gx < FINISH_X + 500; gx += 300) {
      for (const side of [-1, 1]) {
        const jx = gx + hash01(gx * 0.13 + side * 7) * 90;
        if (inRiverZone(jx)) continue;
        if (inCampusZone(jx)) continue;
        spots.push({ x: side * (8.6 + hash01(jx * 0.7 + side) * 4.5), z: gz(jx), side, h: hash01(jx * 1.3 + side * 3), kind: Math.floor(hash01(jx * 0.31 + side * 11) * 4) });
      }
    }
    const dummy = new THREE.Object3D();
    const trees = spots.filter((s) => s.kind <= 1);
    const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.24, 1.7, 8), mat("#6d4c2f", 0.9), trees.length);
    const canopy = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.45, 1), mat("#ffffff", 0.9), trees.length);
    const canopy2 = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.95, 1), mat("#ffffff", 0.9), trees.length);
    const greens = ["#2e8b57", "#3d9970", "#57a773", "#25784a"];
    trees.forEach((s, i) => {
      const sc = 0.85 + s.h * 0.7;
      dummy.position.set(s.x, 0.85 * sc, s.z);
      dummy.scale.setScalar(sc);
      dummy.rotation.set(0, s.h * 6.28, 0);
      dummy.updateMatrix();
      trunk.setMatrixAt(i, dummy.matrix);
      dummy.position.y = (1.7 + 1.05) * sc;
      dummy.updateMatrix();
      canopy.setMatrixAt(i, dummy.matrix);
      canopy.setColorAt(i, new THREE.Color(greens[i % 4]));
      dummy.position.set(s.x + 0.7 * sc, (1.7 + 0.55) * sc, s.z + 0.3);
      dummy.updateMatrix();
      canopy2.setMatrixAt(i, dummy.matrix);
      canopy2.setColorAt(i, new THREE.Color(greens[(i + 2) % 4]));
    });
    trunk.castShadow = canopy.castShadow = canopy2.castShadow = true;
    this.scene.add(trunk, canopy, canopy2);

    const houses = spots.filter((s) => s.kind === 2);
    const houseBody = new THREE.InstancedMesh(new THREE.BoxGeometry(4.6, 3.4, 4.2), mat("#ffffff", 0.85), houses.length);
    const houseRoof = new THREE.InstancedMesh(new THREE.ConeGeometry(3.7, 1.7, 4), mat("#ffffff", 0.8), houses.length);
    const walls = ["#f6c177", "#a8dadc", "#f4a6b7", "#c3e6a0", "#f9e2ae", "#e8b48a"];
    const roofs = ["#b3543f", "#7a4a63", "#546e7a", "#8a4a2f"];
    houses.forEach((s, i) => {
      const sc = 0.85 + s.h * 0.75;
      dummy.position.set(s.x + s.side * 1.6, 1.7 * sc, s.z);
      dummy.scale.set(sc, sc, sc);
      dummy.rotation.set(0, s.side > 0 ? -0.06 : 0.06, 0);
      dummy.updateMatrix();
      houseBody.setMatrixAt(i, dummy.matrix);
      houseBody.setColorAt(i, new THREE.Color(walls[i % walls.length]));
      dummy.position.y = (3.4 + 0.8) * sc;
      dummy.rotation.y = Math.PI / 4;
      dummy.updateMatrix();
      houseRoof.setMatrixAt(i, dummy.matrix);
      houseRoof.setColorAt(i, new THREE.Color(roofs[i % roofs.length]));
    });
    houseBody.castShadow = houseRoof.castShadow = true;
    houseBody.receiveShadow = true;
    this.scene.add(houseBody, houseRoof);
    // glowing windows (emissive at night)
    const winGeo = new THREE.PlaneGeometry(0.62, 0.78);
    const wins = new THREE.InstancedMesh(winGeo, this.windowMat, houses.length * 4);
    let wi = 0;
    houses.forEach((s) => {
      const sc = 0.85 + s.h * 0.75;
      for (let k = 0; k < 4; k++) {
        dummy.position.set(
          s.x + s.side * 1.6 - s.side * (2.31 * sc),
          (1.1 + (k >> 1) * 1.5) * sc,
          s.z + ((k % 2) - 0.5) * 2.1 * sc,
        );
        dummy.scale.setScalar(sc);
        dummy.rotation.set(0, s.side > 0 ? -Math.PI / 2 : Math.PI / 2, 0);
        dummy.updateMatrix();
        wins.setMatrixAt(wi++, dummy.matrix);
      }
    });
    this.scene.add(wins);

    const lamps = spots.filter((s) => s.kind === 3);
    const pole = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.09, 4.6, 8), mat("#546e7a", 0.5, 0.5), lamps.length);
    const bulb = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.21, 12, 10),
      new THREE.MeshStandardMaterial({ color: "#fff3b0", emissive: "#ffd93b", emissiveIntensity: 0.25, roughness: 0.3 }),
      lamps.length,
    );
    lamps.forEach((s, i) => {
      dummy.position.set(s.side * 6.4, 2.3, s.z);
      dummy.scale.setScalar(1);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      pole.setMatrixAt(i, dummy.matrix);
      dummy.position.set(s.side * 6.0, 4.65, s.z);
      dummy.updateMatrix();
      bulb.setMatrixAt(i, dummy.matrix);
      const glow = glowSprite("rgba(255,217,59,0.9)", 3.4, 0);
      glow.position.copy(dummy.position);
      glow.name = "lampGlow";
      (glow.material as THREE.SpriteMaterial).opacity = 0;
      this.scene.add(glow);
    });
    pole.castShadow = true;
    this.scene.add(pole, bulb);
    this.scene.userData.bulbMat = bulb.material;
  }

  private buildStops() {
    for (const st of STOPS_3D) {
      if (st.name === "Engineering College") continue; // the gate arch says it
      const g = new THREE.Group();
      g.add(cyl(0.1, 0.12, 4.3, mat("#6d4c2f", 0.85), 0, 2.15, 0, 8));
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(4.8, 1.5, 0.14),
        [
          mat("#0a5d64", 0.6), mat("#0a5d64", 0.6), mat("#0a5d64", 0.6), mat("#0a5d64", 0.6),
          new THREE.MeshBasicMaterial({ map: signTexture(st.name, "#0e7c86", "#ffffff", "📍 stoppage") }),
          mat("#0a5d64", 0.6),
        ],
      );
      board.position.y = 4.55;
      board.castShadow = true;
      g.add(board);
      g.position.set(8.3, 0, gz(st.x));
      this.scene.add(g);
    }
    // finish arch
    const arch = new THREE.Group();
    for (const sx of [-7, 7]) arch.add(box(0.65, 7.6, 0.65, mat("#2e9e4f", 0.5, 0.2), sx, 3.8, 0));
    const banner = new THREE.Mesh(new THREE.BoxGeometry(15.6, 1.9, 0.3), [
      mat("#1d6b35", 0.6), mat("#1d6b35", 0.6), mat("#1d6b35", 0.6), mat("#1d6b35", 0.6),
      new THREE.MeshBasicMaterial({ map: signTexture("🏁 FINISH · লাহারহাট ফেরিঘাট", "#2e9e4f") }),
      mat("#1d6b35", 0.6),
    ]);
    banner.position.y = 7.9;
    banner.castShadow = true;
    arch.add(banner);
    arch.position.z = gz(FINISH_X + 40);
    this.scene.add(arch);
  }

  private building(x: number, z: number, w: number, h: number, d: number, wall: string, label: string, sub: string, accent: string, faceDir: 1 | -1) {
    const g = new THREE.Group();
    // Video-r moto brick facade: wall color diye it-er texture
    const brickMat = new THREE.MeshStandardMaterial({
      map: brickTexture(wall, wall, "#e8e0d0"), roughness: 0.82, metalness: 0.02,
    });
    const body = box(w, h, d, brickMat, 0, h / 2, 0);
    g.add(body);
    g.add(box(w + 0.7, 0.5, d + 0.7, mat(accent, 0.5, 0.15), 0, h + 0.25, 0)); // parapet
    // Video-r Revit building-er moto roof details: stair-head, water tank,
    // parapet railing — upor theke dekhleo building faka lage na.
    g.add(box(w * 0.34, 1.5, d * 0.24, brickMat, -w * 0.18, h + 1.15, -d * 0.2));
    g.add(box(w * 0.38, 0.24, d * 0.28, mat(accent, 0.5, 0.15), -w * 0.18, h + 2.0, -d * 0.2));
    const tank = cyl(1.05, 1.05, 1.5, mat("#263238", 0.55, 0.25), w * 0.28, h + 1.25, d * 0.24, 18);
    g.add(tank);
    g.add(cyl(1.12, 1.12, 0.18, mat("#546e7a", 0.5, 0.35), w * 0.28, h + 2.05, d * 0.24, 18));
    for (const rz of [-d / 2 + 0.25, d / 2 - 0.25]) {
      g.add(box(w + 0.5, 0.09, 0.09, mat("#ece5d8", 0.55, 0.3), 0, h + 0.95, rz));
    }
    // Facade-e lomba accent fin (blue/grey/orange panel-er vag video-te clear)
    for (let i = 0; i < 5; i++) {
      const fz = -d / 2 + (i + 0.5) * (d / 5);
      g.add(box(0.24, h - 0.7, 0.42, mat(accent, 0.48, 0.18), faceDir * (w / 2 + 0.1), h / 2, fz));
    }
    g.add(box(w + 0.4, 0.35, d + 0.4, mat("#ece5d8", 0.75), 0, 0.18, 0)); // plinth
    // floor bands
    for (let fy = 3.1; fy < h - 0.6; fy += 3.1) {
      g.add(box(w + 0.18, 0.22, d + 0.18, mat("#f2ead8", 0.7), 0, fy, 0));
    }
    // entrance canopy + steps + pillars (samner dike)
    const ex = faceDir * (w / 2 + 0.85);
    g.add(box(1.9, 0.22, 4.6, mat(accent, 0.5, 0.15), ex, 3.05, 0));
    for (const pz of [-1.9, 1.9]) g.add(cyl(0.14, 0.16, 3.0, mat("#ece5d8", 0.65), faceDir * (w / 2 + 1.6), 1.5, pz, 10));
    for (let step = 0; step < 3; step++) {
      g.add(box(0.55 + step * 0.3, 0.16, 3.6, mat("#cfc4ae", 0.85), faceDir * (w / 2 + 0.45 + step * 0.34), 0.08 + (2 - step) * 0.14, 0));
    }
    // AC units on facade
    for (let i = 0; i < 5; i++) {
      g.add(box(0.22, 0.62, 0.85, mat("#cfd8dc", 0.5, 0.4), faceDir * (w / 2 + 0.14), 2.4 + (i % 3) * 2.9, -d / 2 + 3 + i * (d - 6) / 4));
    }
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(Math.min(w * 0.94, 9.5), 1.7),
      new THREE.MeshBasicMaterial({ map: signTexture(label, accent, "#ffffff", sub) }),
    );
    sign.position.set(faceDir * (w / 2 + 0.06), h - 1.25, 0);
    sign.rotation.y = faceDir * Math.PI / 2;
    g.add(sign);
    // window grid on the road-facing side
    const cols = Math.max(2, Math.floor(d / 1.9));
    const rows = Math.max(1, Math.floor((h - 2.6) / 1.9));
    const wins = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.95, 1.15), this.windowMat, cols * rows);
    const dummy = new THREE.Object3D();
    let i = 0;
    for (let r = 0; r < rows; r++) {
      for (let cIdx = 0; cIdx < cols; cIdx++) {
        dummy.position.set(faceDir * (w / 2 + 0.05), 1.7 + r * 1.9, -d / 2 + (cIdx + 0.5) * (d / cols));
        dummy.rotation.set(0, faceDir * Math.PI / 2, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        wins.setMatrixAt(i++, dummy.matrix);
      }
    }
    g.add(wins);
    // Building-er dui mathay-o window grid (video-te side facade-o sajano)
    const sideCols = Math.max(2, Math.floor(w / 2.1));
    const sideWins = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.95, 1.15), this.windowMat, sideCols * rows * 2);
    let si = 0;
    for (const endDir of [-1, 1] as const) {
      for (let r = 0; r < rows; r++) {
        for (let cIdx = 0; cIdx < sideCols; cIdx++) {
          dummy.position.set(-w / 2 + (cIdx + 0.5) * (w / sideCols), 1.7 + r * 1.9, endDir * (d / 2 + 0.05));
          dummy.rotation.set(0, endDir > 0 ? 0 : Math.PI, 0);
          dummy.scale.setScalar(1);
          dummy.updateMatrix();
          sideWins.setMatrixAt(si++, dummy.matrix);
        }
      }
    }
    g.add(sideWins);
    g.add(box(0.16, 2.3, 1.5, mat("#6d4c2f", 0.8), faceDir * (w / 2 + 0.06), 1.15, 0));
    g.position.set(x, 0, z);
    this.scene.add(g);
    return g;
  }

  private buildCampus(emblemUrl: string) {
    // plaza the road turns into inside the campus
    const plazaTex = canvasTexture(256, 256, (c) => {
      c.fillStyle = "#d9c9a8"; c.fillRect(0, 0, 256, 256);
      c.strokeStyle = "rgba(120,95,60,0.5)"; c.lineWidth = 3;
      for (let i = 0; i <= 256; i += 64) {
        c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.stroke();
        c.beginPath(); c.moveTo(0, i); c.lineTo(256, i); c.stroke();
      }
      for (let i = 0; i < 900; i++) {
        c.fillStyle = "rgba(140,110,70,0.18)";
        c.fillRect(hash01(i * 3) * 256, hash01(i * 9) * 256, 3, 3);
      }
    });
    plazaTex.wrapS = plazaTex.wrapT = THREE.RepeatWrapping;
    plazaTex.repeat.set(13, 36);
    const plaza = new THREE.Mesh(
      new THREE.PlaneGeometry(66, (CAMPUS_END_X + 1100 - GATE_X) * SCALE),
      new THREE.MeshStandardMaterial({ map: plazaTex, roughness: 0.9 }),
    );
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(0, 0.035, gz((GATE_X + CAMPUS_END_X) / 2 + 350));
    plaza.receiveShadow = true;
    this.scene.add(plaza);
    const lawnM = mat("#57a773", 1);
    for (const sx of [-1, 1]) {
      const lawn = new THREE.Mesh(new THREE.PlaneGeometry(19, (CAMPUS_END_X + 1100 - GATE_X) * SCALE), lawnM);
      lawn.rotation.x = -Math.PI / 2;
      lawn.position.set(sx * 24, 0.045, gz((GATE_X + CAMPUS_END_X) / 2 + 350));
      lawn.receiveShadow = true;
      this.scene.add(lawn);
    }

    // main gate arch with BEC emblem both sides
    const gate = new THREE.Group();
    for (const sx of [-7.4, 7.4]) {
      gate.add(box(0.95, 8.6, 0.95, mat("#0e7c86", 0.45, 0.2), sx, 4.3, 0));
      gate.add(sph(0.68, mat("#f2b705", 0.35, 0.5), sx, 8.95, 0));
    }
    const gateBanner = new THREE.Mesh(new THREE.BoxGeometry(17.2, 2.5, 0.45), [
      mat("#0a5d64", 0.55), mat("#0a5d64", 0.55), mat("#0a5d64", 0.55), mat("#0a5d64", 0.55),
      new THREE.MeshBasicMaterial({ map: signTexture("BARISHAL ENGINEERING COLLEGE", "#0e7c86", "#ffffff", "স্বাগতম · Welcome") }),
      new THREE.MeshBasicMaterial({ map: signTexture("BARISHAL ENGINEERING COLLEGE", "#0e7c86", "#ffffff", "আবার আসবেন") }),
    ]);
    gateBanner.position.y = 9.4;
    gateBanner.castShadow = true;
    gate.add(gateBanner);
    const emblemTex = new THREE.TextureLoader().load(emblemUrl);
    emblemTex.colorSpace = THREE.SRGBColorSpace;
    for (const sx of [-7.4, 7.4]) {
      for (const fz of [0.55, -0.55]) {
        const disc = new THREE.Mesh(new THREE.CircleGeometry(1.15, 26), mat("#ffffff", 0.4));
        disc.position.set(sx, 6.9, fz);
        if (fz < 0) disc.rotation.y = Math.PI;
        gate.add(disc);
        const emblem = new THREE.Mesh(
          new THREE.CircleGeometry(1.05, 26),
          new THREE.MeshBasicMaterial({ map: emblemTex, transparent: true }),
        );
        emblem.position.set(sx, 6.9, fz + (fz > 0 ? 0.03 : -0.03));
        if (fz < 0) emblem.rotation.y = Math.PI;
        gate.add(emblem);
      }
    }
    // brick-clad gate pillars (video-r gate-er moto)
    for (const sx of [-8.6, 8.6]) {
      const pillar = box(1.7, 7.2, 1.7, new THREE.MeshStandardMaterial({ map: brickTexture("#b35a30", "#b35a30", "#e8e0d0"), roughness: 0.85 }), sx, 3.6, 0);
      gate.add(pillar);
      gate.add(box(2.1, 0.4, 2.1, mat("#ece5d8", 0.7), sx, 7.4, 0));
      const lampBall = sph(0.34, new THREE.MeshStandardMaterial({ color: "#fff3b0", emissive: "#ffd93b", emissiveIntensity: 0.9 }), sx, 7.95, 0);
      gate.add(lampBall);
    }
    // khola lohar gate (dui pashe sore ache)
    for (const sx of [-1, 1]) {
      const leaf = new THREE.Group();
      for (let i = 0; i < 7; i++) leaf.add(cyl(0.045, 0.045, 3.4, mat("#263238", 0.45, 0.6), i * 0.62, 1.9, 0, 7));
      leaf.add(box(4.1, 0.14, 0.1, mat("#263238", 0.45, 0.6), 1.86, 3.45, 0));
      leaf.add(box(4.1, 0.14, 0.1, mat("#263238", 0.45, 0.6), 1.86, 0.55, 0));
      leaf.position.set(sx * 7.6, 0, 0.4);
      leaf.rotation.y = sx * 1.15;
      if (sx < 0) leaf.scale.x = -1;
      gate.add(leaf);
    }
    gate.position.z = gz(GATE_X + 11);
    this.scene.add(gate);

    // guardhouse (video-te gate-er pashe chhoto guardhouse)
    const guard = new THREE.Group();
    guard.add(box(3.4, 2.9, 3.2, new THREE.MeshStandardMaterial({ map: brickTexture("#c96f3b", "#c96f3b", "#e8e0d0"), roughness: 0.85 }), 0, 1.45, 0));
    const guardRoof = new THREE.Mesh(new THREE.ConeGeometry(3.1, 1.5, 4), mat("#33555a", 0.6));
    guardRoof.position.y = 3.65;
    guardRoof.rotation.y = Math.PI / 4;
    guardRoof.castShadow = true;
    guard.add(guardRoof);
    guard.add(box(0.1, 1.15, 1.7, this.windowMat, -1.72, 1.75, 0));
    guard.add(box(1.5, 0.62, 0.1, new THREE.MeshBasicMaterial({ map: signTexture("গার্ড রুম", "#33555a") }), 0, 2.55, 1.64));
    const guardMan = makePerson("#33555a", "#8d5524", "#263238");
    guardMan.backpack.visible = false;
    guardMan.group.position.set(-2.4, 0, 0.6);
    guardMan.group.rotation.y = -0.7;
    guard.add(guardMan.group);
    guard.position.set(12.6, 0, gz(GATE_X + 260));
    this.scene.add(guard);

    // campus boundary fence (video-r aerial view-te charpashe fence)
    const fenceMat = mat("#546e7a", 0.5, 0.55);
    const fenceLen = (CAMPUS_END_X + 900 - GATE_X) * SCALE;
    for (const fx of [-31, 31]) {
      const rail1 = box(0.12, 0.12, fenceLen, fenceMat, fx, 1.55, gz((GATE_X + CAMPUS_END_X) / 2 + 350));
      const rail2 = box(0.12, 0.12, fenceLen, fenceMat, fx, 0.75, gz((GATE_X + CAMPUS_END_X) / 2 + 350));
      rail1.castShadow = rail2.castShadow = false;
      this.scene.add(rail1, rail2);
      const posts = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.07, 1.8, 7), fenceMat, 46);
      const dummyF = new THREE.Object3D();
      for (let i = 0; i < 46; i++) {
        dummyF.position.set(fx, 0.9, gz(GATE_X - 200 + i * ((CAMPUS_END_X + 1100 - GATE_X) / 45)));
        dummyF.rotation.set(0, 0, 0);
        dummyF.scale.setScalar(1);
        dummyF.updateMatrix();
        posts.setMatrixAt(i, dummyF.matrix);
      }
      this.scene.add(posts);
    }
    // paved pathway majhkhane + lawn stripe (video-r pathway)
    const pathTex = canvasTexture(256, 256, (c) => {
      c.fillStyle = "#b8a888"; c.fillRect(0, 0, 256, 256);
      c.strokeStyle = "rgba(90,75,50,0.55)"; c.lineWidth = 3;
      for (let i = 0; i <= 256; i += 42) {
        c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.stroke();
        c.beginPath(); c.moveTo(0, i); c.lineTo(256, i); c.stroke();
      }
      c.fillStyle = "#8a2d2d";
      c.fillRect(0, 0, 14, 256); c.fillRect(242, 0, 14, 256);
    });
    pathTex.wrapS = pathTex.wrapT = THREE.RepeatWrapping;
    pathTex.repeat.set(1, 42);
    const pathway = new THREE.Mesh(
      new THREE.PlaneGeometry(8.6, (CAMPUS_END_X + 1100 - GATE_X) * SCALE),
      new THREE.MeshStandardMaterial({ map: pathTex, roughness: 0.9 }),
    );
    pathway.rotation.x = -Math.PI / 2;
    pathway.position.set(0, 0.055, gz((GATE_X + CAMPUS_END_X) / 2 + 350));
    pathway.receiveShadow = true;
    this.scene.add(pathway);
    // soccer goals (video-r boro field)
    for (const gzOff of [-520, 520]) {
      const goal = new THREE.Group();
      const postM = mat("#ffffff", 0.45, 0.3);
      for (const sx of [-2.6, 2.6]) goal.add(cyl(0.09, 0.09, 2.3, postM, sx, 1.15, 0, 8));
      const cross = cyl(0.09, 0.09, 5.3, postM, 0, 2.3, 0, 8);
      cross.rotation.z = Math.PI / 2;
      goal.add(cross);
      // goal net (video-r field-e goalpost clear)
      const netM = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.28, side: THREE.DoubleSide });
      const netBack = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.3), netM);
      netBack.position.set(0, 1.15, gzOff < 0 ? -0.9 : 0.9);
      goal.add(netBack);
      for (const sx of [-2.6, 2.6]) {
        const netSide = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 2.3), netM);
        netSide.rotation.y = Math.PI / 2;
        netSide.position.set(sx, 1.15, gzOff < 0 ? -0.45 : 0.45);
        goal.add(netSide);
      }
      goal.position.set(-20, 0, gz(FIELD_X + gzOff));
      this.scene.add(goal);
    }

    // Shaheed Minar near the gate
    const minar = new THREE.Group();
    minar.add(box(2.6, 0.35, 1.6, mat("#e8eef5", 0.7), 0, 0.18, 0));
    for (const [mx, mh] of [[-0.75, 2.6], [0, 3.5], [0.75, 2.6]] as const) {
      minar.add(box(0.34, mh, 0.34, mat("#ffffff", 0.6), mx, mh / 2 + 0.3, 0));
    }
    minar.add(sph(0.34, mat("#b3261e", 0.5), 0, 3.95, 0));
    minar.scale.setScalar(1.5);
    minar.position.set(-13.5, 0, gz(GATE_X + 560));
    this.scene.add(minar);

    // department + academic buildings (both sides, so the wide campus
    // camera sees a real campus, not a road with houses)
    // Facebook video mapping (owner-er deoa link): gate -> paved pathway,
    // green lawn, blue/grey/orange brick building, Multipurpose Building,
    // Dept. of Naval Architecture & Marine Engineering, Girls Hall,
    // Boys Hall, Dept. of EEE & Engineering, boro field, guardhouse, fence.
    this.building(-19, gz(EEE_X), 12, 10.5, 27, "#c96f3b", "Dept. of EEE & Engineering", "⚡ Circuit · Motor · Robot", "#0e7c86", 1);
    this.building(19, gz(CE_X), 12, 10.5, 27, "#5b7fa6", "Multipurpose Building", "🏗 CE · Bridge · Building", "#e4572e", -1);
    this.building(-19, gz(58800), 12, 9, 25, "#8a94a6", "Library + Canteen", "📚 বই আর ☕ চা", "#7b2d8b", 1);
    this.building(20.5, gz(53200), 13, 12.5, 25, "#4a6fa5", "Naval Architecture & Marine Eng.", "🚢 Dept. of NAME", "#33555a", -1);
    this.building(19.5, gz(60600), 12, 8.5, 21, "#c96f3b", "BEC Girls Hall", "🏠 মেয়েদের হল", "#2e7d32", -1);
    this.building(-19.5, gz(61200), 12, 8.5, 21, "#7d8aa0", "Boys Hall", "🏠 ছেলেদের হল · Workshop", "#8a5a12", 1);
    this.building(-21, gz(55800), 11, 8, 20, "#a65a38", "Academic Building", "🏫 BEC · Class Room", "#33555a", 1);
    this.building(21, gz(57800), 11, 7.5, 19, "#93a5bb", "Workshop + Lab", "🔧 Lab · মসজিদ পাশে", "#546e7a", -1);
    // stamp badges over EEE / CE (light up when collected)
    for (const [bx, bz] of [[-12.4, gz(EEE_X)], [12.4, gz(CE_X)]] as const) {
      const badge = new THREE.Mesh(
        new THREE.CircleGeometry(1.15, 26),
        new THREE.MeshBasicMaterial({ map: signTexture("✓", "#9aa5ad"), transparent: true }),
      );
      badge.position.set(bx, 11.8, bz);
      this.scene.add(badge);
      this.stampBadges.push(badge);
    }

    // ---- Facebook video-r moto campus details (owner: "oi facebook link
    // a giye oitar moto details a banao"): gate theke paved pathway, dui
    // pashe lawn/hedge/fuler bed, prottek building-e cross pathway, bench,
    // lamp, flag pole, cycle parking, fence-er sesh matha, baire gram-er
    // sobuj field ar gachher line. ----
    const crossPathM = new THREE.MeshStandardMaterial({ map: pathTex, roughness: 0.9 });
    const buildingSpots: [number, number][] = [
      [-19, EEE_X], [19, CE_X], [-19, 58800], [20.5, 53200],
      [19.5, 60600], [-19.5, 61200], [-21, 55800], [21, 57800],
    ];
    for (const [bx, bgx] of buildingSpots) {
      const cross = new THREE.Mesh(new THREE.PlaneGeometry(Math.abs(bx) - 3.5, 3.4), crossPathM);
      cross.rotation.x = -Math.PI / 2;
      cross.position.set(bx / 2 + Math.sign(bx) * 1.4, 0.06, gz(bgx));
      cross.receiveShadow = true;
      this.scene.add(cross);
    }
    // pathway-r dui pashe hedge + fuler bed (instanced, phone-eo smooth)
    const hedgeSpots: [number, number][] = [];
    for (let gx = GATE_X + 650; gx < CAMPUS_END_X + 500; gx += 560) {
      hedgeSpots.push([-5.6, gz(gx)], [5.6, gz(gx + 280)]);
    }
    const hedges = new THREE.InstancedMesh(new THREE.BoxGeometry(1.15, 0.72, 3.6), mat("#2e7d4f", 1), hedgeSpots.length);
    const flowers = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 8, 6), mat("#ffffff", 0.8), hedgeSpots.length * 4);
    {
      const dummyH = new THREE.Object3D();
      let fi = 0;
      hedgeSpots.forEach(([hx, hz], i) => {
        dummyH.position.set(hx, 0.38, hz);
        dummyH.rotation.set(0, 0, 0);
        dummyH.scale.setScalar(1);
        dummyH.updateMatrix();
        hedges.setMatrixAt(i, dummyH.matrix);
        for (let j = 0; j < 4; j++) {
          dummyH.position.set(hx + (hash01(i * 7 + j) - 0.5) * 0.8, 0.82, hz - 1.35 + j * 0.9);
          dummyH.scale.setScalar(0.85 + hash01(i + j * 3) * 0.5);
          dummyH.updateMatrix();
          flowers.setMatrixAt(fi, dummyH.matrix);
          flowers.setColorAt(fi, new THREE.Color(["#e4572e", "#f2b705", "#e91e63", "#ffffff"][fi % 4]));
          fi++;
        }
      });
    }
    hedges.castShadow = true;
    this.scene.add(hedges, flowers);
    // bench + lamp post pathway-r pashe
    for (let i = 0; i < 12; i++) {
      const gx = GATE_X + 900 + i * 980;
      const sideX = i % 2 ? 7.6 : -7.6;
      const bench = new THREE.Group();
      bench.add(box(2.2, 0.14, 0.62, mat("#8d5524", 0.8), 0, 0.52, 0));
      bench.add(box(2.2, 0.55, 0.12, mat("#8d5524", 0.8), 0, 0.95, sideX < 0 ? -0.32 : 0.32));
      for (const lx of [-0.9, 0.9]) bench.add(box(0.14, 0.52, 0.55, mat("#37474f", 0.5, 0.5), lx, 0.26, 0));
      bench.position.set(sideX, 0, gz(gx));
      this.scene.add(bench);
      const lampPost = new THREE.Group();
      lampPost.add(cyl(0.07, 0.09, 4.4, mat("#33555a", 0.45, 0.55), 0, 2.2, 0, 8));
      lampPost.add(sph(0.3, new THREE.MeshStandardMaterial({ color: "#fff3b0", emissive: "#ffd93b", emissiveIntensity: 0.85 }), 0, 4.55, 0));
      const lampGlow = glowSprite("rgba(255,217,59,0.9)", 2.6, 0.4);
      lampGlow.position.y = 4.55;
      lampGlow.name = "lampGlow";
      lampPost.add(lampGlow);
      lampPost.position.set(-sideX, 0, gz(gx + 420));
      this.scene.add(lampPost);
    }
    // jatiyo potaka: gate-er vitore lomba flag pole-e Bangladesh flag
    const flagPole = new THREE.Group();
    flagPole.add(cyl(0.09, 0.12, 11.5, mat("#cfd8dc", 0.35, 0.75), 0, 5.75, 0, 10));
    flagPole.add(sph(0.22, mat("#f2b705", 0.35, 0.6), 0, 11.65, 0));
    flagPole.add(cyl(1.15, 1.35, 0.5, mat("#ece5d8", 0.75), 0, 0.25, 0, 18));
    const flagTex = canvasTexture(256, 154, (c) => {
      c.fillStyle = "#006a4e"; c.fillRect(0, 0, 256, 154);
      c.fillStyle = "#f42a41";
      c.beginPath(); c.arc(118, 77, 46, 0, Math.PI * 2); c.fill();
    });
    const flag = new THREE.Mesh(
      new THREE.PlaneGeometry(3.1, 1.86, 12, 1),
      new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: 0.85 }),
    );
    flag.position.set(1.62, 10.45, 0);
    flag.name = "bdFlag";
    flagPole.add(flag);
    flagPole.position.set(-10.8, 0, gz(GATE_X + 980));
    this.scene.add(flagPole);
    this.scene.userData.bdFlag = flag;
    // cycle parking rack library-r samne
    const rack = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 8, 18, Math.PI), mat("#546e7a", 0.4, 0.65));
      hoop.position.set(i * 0.95 - 2.4, 0.05, 0);
      hoop.castShadow = true;
      rack.add(hoop);
    }
    rack.position.set(-11.8, 0, gz(59600));
    rack.rotation.y = Math.PI / 2;
    this.scene.add(rack);
    // fence-er sesh matha (aerial view-te charpashe fence) — gate-er dikhe
    // majhkhane khola, dui pashe bondho; pichoner matha puropuri bondho.
    for (const endGx of [GATE_X - 260, CAMPUS_END_X + 820]) {
      for (const segX of [-19.5, 19.5]) {
        const rail = box(23, 0.12, 0.12, fenceMat, segX, 1.55, gz(endGx));
        const railLow = box(23, 0.12, 0.12, fenceMat, segX, 0.75, gz(endGx));
        rail.castShadow = railLow.castShadow = false;
        this.scene.add(rail, railLow);
      }
      if (endGx > GATE_X) {
        const midRail = box(16, 0.12, 0.12, fenceMat, 0, 1.55, gz(endGx));
        const midRailLow = box(16, 0.12, 0.12, fenceMat, 0, 0.75, gz(endGx));
        midRail.castShadow = midRailLow.castShadow = false;
        this.scene.add(midRail, midRailLow);
      }
    }
    // fence-er baire gram-er sobuj: dhan-kheter strip + durer gachher line
    for (const sx of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const strip = new THREE.Mesh(
          new THREE.PlaneGeometry(15, (CAMPUS_END_X + 1100 - GATE_X) * SCALE),
          mat(["#7bc950", "#57a773", "#a8c256", "#3f9e4d", "#8fbf4d"][i] ?? "#57a773", 1),
        );
        strip.rotation.x = -Math.PI / 2;
        strip.position.set(sx * (40 + i * 15.5), 0.02, gz((GATE_X + CAMPUS_END_X) / 2 + 350));
        strip.receiveShadow = true;
        this.scene.add(strip);
      }
    }
    const farTrees = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.6, 1), mat("#ffffff", 1), 64);
    {
      const dummyT = new THREE.Object3D();
      for (let i = 0; i < 64; i++) {
        const sideX = i % 2 ? 1 : -1;
        dummyT.position.set(
          sideX * (44 + hash01(i * 11) * 46),
          2.6 + hash01(i * 7) * 1.6,
          gz(GATE_X - 600 + hash01(i * 13) * (CAMPUS_END_X + 1800 - GATE_X)),
        );
        dummyT.rotation.set(0, i * 1.3, 0);
        dummyT.scale.setScalar(0.9 + hash01(i * 5) * 1.1);
        dummyT.updateMatrix();
        farTrees.setMatrixAt(i, dummyT.matrix);
        farTrees.setColorAt(i, new THREE.Color(["#2e8b57", "#3d9970", "#57a773"][i % 3]));
      }
    }
    this.scene.add(farTrees);

    // pond + field
    const pond = new THREE.Mesh(new THREE.CircleGeometry(6.4, 30), new THREE.MeshStandardMaterial({ color: "#2aa7c9", roughness: 0.12, metalness: 0.35 }));
    pond.rotation.x = -Math.PI / 2;
    pond.scale.y = 0.62;
    pond.position.set(17.5, 0.06, gz(52500));
    pond.receiveShadow = true;
    this.scene.add(pond);
    const pondEdge = new THREE.Mesh(
      new THREE.RingGeometry(6.35, 6.95, 34),
      mat("#cfc4ae", 0.9),
    );
    pondEdge.rotation.x = -Math.PI / 2;
    pondEdge.scale.y = 0.62;
    pondEdge.position.set(17.5, 0.065, gz(52500));
    pondEdge.receiveShadow = true;
    this.scene.add(pondEdge);
    const field = new THREE.Mesh(new THREE.PlaneGeometry(19, 24), mat("#3f9e4d", 1));
    field.rotation.x = -Math.PI / 2;
    field.position.set(-20, 0.055, gz(FIELD_X));
    field.receiveShadow = true;
    this.scene.add(field);
    const lineM = new THREE.MeshBasicMaterial({ color: "#ffffff" });
    const centre = new THREE.Mesh(new THREE.RingGeometry(1.7, 1.9, 30), lineM);
    centre.rotation.x = -Math.PI / 2;
    centre.position.set(-20, 0.07, gz(FIELD_X));
    this.scene.add(centre);
    // field-er sada dag: boundary, majher line, penalty box (video-r field)
    for (const [lx, lz, lw, ld] of [
      [-20, FIELD_X - 560, 17.6, 0.28], [-20, FIELD_X + 560, 17.6, 0.28],
      [-28.8, FIELD_X, 0.28, 22.4], [-11.2, FIELD_X, 0.28, 22.4],
      [-20, FIELD_X, 17.6, 0.24],
      [-20, FIELD_X - 430, 8.5, 0.24], [-20, FIELD_X + 430, 8.5, 0.24],
    ] as const) {
      const line = new THREE.Mesh(new THREE.PlaneGeometry(lw, ld), lineM);
      line.rotation.x = -Math.PI / 2;
      line.position.set(lx, 0.07, gz(lz));
      this.scene.add(line);
    }
    const ball = sph(0.42, mat("#ffffff", 0.45), -11, 0.42, gz(FIELD_X));
    ball.name = "football";
    this.scene.add(ball);
    this.scene.userData.football = ball;

    // canteen umbrellas
    for (const [ux, uc] of [[-13, "#e4572e"], [-13, "#f2b705"]] as const) {
      const um = new THREE.Group();
      um.add(cyl(0.05, 0.05, 2.2, mat("#6d4c2f", 0.85), 0, 1.1, 0, 8));
      const top = new THREE.Mesh(new THREE.ConeGeometry(1.7, 0.65, 18), mat(uc, 0.65));
      top.position.y = 2.35; top.castShadow = true;
      um.add(top);
      um.add(cyl(0.75, 0.75, 0.1, mat("#ffffff", 0.5), 0, 0.85, 0, 16));
      um.scale.setScalar(1.35);
      um.position.set(ux, 0, gz(uc === "#e4572e" ? 58400 : 59200));
      this.scene.add(um);
    }

    // campus trees + lamps inside
    const dummy = new THREE.Object3D();
    const treeSpots: [number, number][] = [];
    for (let gx = GATE_X + 500; gx < CAMPUS_END_X + 600; gx += 620) {
      treeSpots.push([-11.5 - hash01(gx) * 2.5, gz(gx)], [11.5 + hash01(gx * 3) * 2.5, gz(gx + 300)]);
    }
    const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.15, 0.22, 1.8, 8), mat("#6d4c2f", 0.9), treeSpots.length);
    const canopy = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.6, 1), mat("#ffffff", 0.9), treeSpots.length);
    treeSpots.forEach(([tx, tz], i) => {
      const sc = 0.9 + hash01(i * 7) * 0.6;
      dummy.position.set(tx, 0.9 * sc, tz);
      dummy.scale.setScalar(sc);
      dummy.rotation.set(0, i, 0);
      dummy.updateMatrix();
      trunk.setMatrixAt(i, dummy.matrix);
      dummy.position.y = 3.0 * sc;
      dummy.updateMatrix();
      canopy.setMatrixAt(i, dummy.matrix);
      canopy.setColorAt(i, new THREE.Color(["#2e8b57", "#3d9970", "#57a773"][i % 3]));
    });
    trunk.castShadow = canopy.castShadow = true;
    this.scene.add(trunk, canopy);

    // andolon crowd + banner across the campus road
    const banner = new THREE.Mesh(new THREE.BoxGeometry(13.5, 1.9, 0.16), [
      mat("#e8e0cf", 0.8), mat("#e8e0cf", 0.8), mat("#e8e0cf", 0.8), mat("#e8e0cf", 0.8),
      new THREE.MeshBasicMaterial({ map: signTexture("✊ আমাদের দাবি মানতে হবে!", "#fffdf4", "#b3261e") }),
      mat("#fffdf4", 0.8),
    ]);
    banner.position.y = 4.1;
    banner.castShadow = true;
    this.andolon.add(banner);
    for (const sx of [-5.8, 5.8]) this.andolon.add(cyl(0.07, 0.07, 4.6, mat("#6d4c2f", 0.85), sx, 2.3, 0, 8));
    const shirts = ["#e4572e", "#7b2d8b", "#2e7d32", "#f2b705", "#283593", "#0e7c86", "#b3261e"];
    const placards = ["CT CANCEL", "ভাড়া কমাও", "চা ফ্রি চাই", "QUIZ বন্ধ", "CT CANCEL", "দাবি মানো", "চা ফ্রি চাই"];
    shirts.forEach((shirt, i) => {
      const rig = makePerson(shirt, i % 2 ? "#e0ac69" : "#8d5524", "#37474f");
      rig.group.position.set((i - 3) * 1.85, 0, 0.7 + (i % 2) * 0.5);
      rig.group.rotation.y = 0.15 * Math.sin(i * 2);
      this.andolon.add(rig.group);
      this.andolonCrowd.push(rig);
      const placard = new THREE.Mesh(
        new THREE.PlaneGeometry(1.7, 0.85),
        new THREE.MeshBasicMaterial({ map: signTexture(placards[i] ?? "দাবি মানো", "#fffdf4", "#7a2d12"), side: THREE.DoubleSide }),
      );
      placard.position.set((i - 3) * 1.85 + 0.55, 3.05, 0.55 + (i % 2) * 0.5);
      placard.name = `placard${i}`;
      this.andolon.add(placard);
      const stick = cyl(0.035, 0.035, 1.7, mat("#6d4c2f", 0.85), (i - 3) * 1.85 + 0.55, 2.0, 0.55 + (i % 2) * 0.5, 6);
      this.andolon.add(stick);
    });
    this.andolon.position.z = gz(ANDOLON_X);
    this.scene.add(this.andolon);

    // strolling campus polapan
    const kids: { x: number; gx: number; shirt: string; skin: string }[] = [
      { x: -8.6, gx: 50300, shirt: "#e4572e", skin: "#8d5524" },
      { x: -7.9, gx: 50900, shirt: "#7b2d8b", skin: "#e0ac69" },
      { x: 8.5, gx: 54300, shirt: "#2e7d32", skin: "#c68642" },
      { x: -8.4, gx: 56300, shirt: "#f2b705", skin: "#8d5524" },
      { x: 8.3, gx: 58300, shirt: "#283593", skin: "#e0ac69" },
      { x: -8.7, gx: 60000, shirt: "#0e7c86", skin: "#c68642" },
    ];
    kids.forEach((k, i) => {
      const rig = makePerson(k.shirt, k.skin, "#37474f");
      rig.group.scale.setScalar(0.92);
      rig.group.position.set(k.x, 0, gz(k.gx));
      this.scene.add(rig.group);
      this.campusKids.push({ rig, baseX: k.gx, phase: i * 1.7 });
    });

    // Campus-er moddhe student ano, sob kisu (owner): gate, pathway,
    // canteen adda, library steps, field-e khela, hall-er samne —
    // sob jaygay polapan. Halka figure, tai onek bosano jay.
    const studentShirts = ["#e4572e", "#7b2d8b", "#2e7d32", "#f2b705", "#283593", "#0e7c86", "#b3261e", "#00838f"];
    const studentSkins = ["#8d5524", "#e0ac69", "#c68642"];
    const studentSpots: { gx: number; x: number; mode: "walk" | "sit" | "play" | "stand" }[] = [];
    // pathway diye hata polapan (dui pashe)
    for (let gx = GATE_X + 700; gx < CAMPUS_END_X + 300; gx += 950) {
      studentSpots.push({ gx, x: -6.4 - hash01(gx) * 1.6, mode: "walk" });
      studentSpots.push({ gx: gx + 430, x: 6.4 + hash01(gx * 3) * 1.6, mode: "walk" });
    }
    // canteen adda (boshe cha)
    for (let i = 0; i < 6; i++) studentSpots.push({ gx: 58300 + i * 260, x: -11.5 - (i % 2) * 1.8, mode: "sit" });
    // library steps-e adda
    for (let i = 0; i < 5; i++) studentSpots.push({ gx: 58000 + i * 330, x: -12.2, mode: i % 2 ? "stand" : "sit" });
    // field-e football khela
    for (let i = 0; i < 8; i++) studentSpots.push({ gx: FIELD_X - 700 + i * 210, x: -20 + (hash01(i * 13) - 0.5) * 11, mode: "play" });
    // hall + gate-er samne joro
    for (let i = 0; i < 5; i++) studentSpots.push({ gx: 60400 + i * 300, x: 11.8 + (i % 2) * 1.7, mode: "stand" });
    for (let i = 0; i < 4; i++) studentSpots.push({ gx: GATE_X + 650 + i * 280, x: -10.5 - (i % 2) * 1.6, mode: "stand" });
    // pond-er pare bosha
    for (let i = 0; i < 4; i++) studentSpots.push({ gx: 52000 + i * 320, x: 12.4, mode: "sit" });
    studentSpots.forEach((spot, i) => {
      const group = makeBackgroundStudent(
        studentShirts[i % studentShirts.length] ?? "#e4572e",
        studentSkins[i % studentSkins.length] ?? "#c68642",
        i % 3 === 1,
      );
      group.scale.setScalar(0.94);
      group.position.set(spot.x, spot.mode === "sit" ? -0.42 : 0, gz(spot.gx));
      group.rotation.y = spot.x < 0 ? Math.PI / 2.4 : -Math.PI / 2.4;
      this.scene.add(group);
      this.campusStudents.push({ group, baseGx: spot.gx, baseX: spot.x, phase: i * 1.37, mode: spot.mode });
    });

    // campus cycle: polapan cycle chaliye ghore (bus/gari nai vitore)
    for (let i = 0; i < 4; i++) {
      const cyc = new THREE.Group();
      const frameM = mat(["#e4572e", "#0e7c86", "#7b2d8b", "#2e7d32"][i] ?? "#e4572e", 0.45, 0.4);
      for (const wz of [-0.62, 0.62]) {
        const wheel = makeWheel(0.42);
        wheel.position.set(0, 0.42, wz);
        wheel.rotation.y = Math.PI / 2;
        wheel.name = "cycleWheel";
        cyc.add(wheel);
      }
      const bar1 = cyl(0.045, 0.045, 1.15, frameM, 0, 0.78, 0, 7);
      bar1.rotation.x = Math.PI / 2.25;
      cyc.add(bar1);
      const bar2 = cyl(0.045, 0.045, 0.95, frameM, 0, 0.72, -0.28, 7);
      bar2.rotation.x = -Math.PI / 3.4;
      cyc.add(bar2);
      const handle = cyl(0.04, 0.04, 0.62, mat("#263238", 0.4, 0.6), 0, 1.18, -0.62, 7);
      handle.rotation.z = Math.PI / 2;
      cyc.add(handle);
      cyc.add(box(0.34, 0.09, 0.4, mat("#5b4a2f", 0.8), 0, 1.02, 0.3));
      const rider = makePerson(studentShirts[(i * 2 + 1) % studentShirts.length] ?? "#0e7c86", studentSkins[i % 3] ?? "#c68642", "#37474f");
      rider.group.scale.setScalar(0.9);
      rider.group.position.set(0, 0.62, 0.28);
      rider.group.rotation.y = Math.PI;
      cyc.add(rider.group);
      cyc.userData.rider = rider;
      this.scene.add(cyc);
      this.campusCycles.push({ group: cyc, baseGx: 51800 + i * 2600, range: 1500 + i * 260, phase: i * 2.1 });
    }
  }

  private buildClouds() {
    const cloudM = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, transparent: true, opacity: 0.92 });
    for (let i = 0; i < 16; i++) {
      const cloud = new THREE.Group();
      for (let j = 0; j < 4; j++) {
        const puff = sph(2.2 + hash01(i * 7 + j) * 2.4, cloudM, j * 2.6 - 4, hash01(j + i) * 1.1, hash01(j * 3 + i) * 1.6);
        puff.castShadow = false;
        puff.scale.y = 0.55;
        cloud.add(puff);
      }
      cloud.position.set((hash01(i * 13) - 0.5) * 150, 30 + hash01(i * 17) * 16, -hash01(i * 19) * 320 + 20);
      this.clouds.add(cloud);
    }
    this.scene.add(this.clouds);
  }

  private applyMode(cfg: Cfg3D) {
    const key = `${cfg.mode}|${cfg.rain}`;
    if (key === this.lastMode) return;
    this.lastMode = key;
    const night = cfg.mode === "night";
    const top = this.skyMat.uniforms.top as { value: THREE.Color };
    const mid = this.skyMat.uniforms.mid as { value: THREE.Color };
    const bot = this.skyMat.uniforms.bot as { value: THREE.Color };
    if (night) {
      top.value.set("#0d1430"); mid.value.set("#24365e"); bot.value.set("#5a4470");
      this.scene.fog?.color.set("#2b3a63");
      this.hemi.intensity = 0.42;
      this.sun.intensity = 0.85;
      this.sun.color.set("#bcd3ff");
      this.windowMat.emissiveIntensity = 1.5;
      this.windowMat.color.set("#ffd93b");
      this.renderer.toneMappingExposure = 1.02;
    } else {
      top.value.set(cfg.rain ? "#5b84a8" : "#3d9fd6");
      mid.value.set(cfg.rain ? "#9db8cc" : "#8fd8ec");
      bot.value.set(cfg.rain ? "#c8d4dc" : "#ffb877");
      this.scene.fog?.color.set(cfg.rain ? "#b9cbd8" : "#f7d9a8");
      this.hemi.intensity = cfg.rain ? 0.7 : 0.9;
      this.sun.intensity = cfg.rain ? 1.5 : 2.5;
      this.sun.color.set("#ffe3b3");
      this.windowMat.emissiveIntensity = 0;
      this.windowMat.color.set("#dff4f8");
      this.renderer.toneMappingExposure = 1.12;
    }
    if (this.scene.fog instanceof THREE.Fog) {
      this.scene.fog.near = cfg.rain ? 55 : 85;
      this.scene.fog.far = cfg.rain ? 175 : 280;
    }
    // wet road shine in rain / at night
    this.roadMat.roughness = cfg.rain ? 0.22 : night ? 0.5 : 0.82;
    this.roadMat.metalness = cfg.rain ? 0.45 : night ? 0.25 : 0.05;
    const bulbMat = this.scene.userData.bulbMat as THREE.MeshStandardMaterial | undefined;
    if (bulbMat) bulbMat.emissiveIntensity = night || cfg.rain ? 2.2 : 0.25;
    this.scene.traverse((o) => {
      if (o.name === "lampGlow" && o instanceof THREE.Sprite) {
        (o.material as THREE.SpriteMaterial).opacity = night || cfg.rain ? 0.75 : 0;
      }
      if (o.name === "headGlow" && o instanceof THREE.Sprite) {
        (o.material as THREE.SpriteMaterial).opacity = night || cfg.rain ? 0.85 : 0.3;
      }
    });
    this.rainPoints.visible = cfg.rain;
  }

  private syncRigLook(rig: PersonRig, cfg: Cfg3D) {
    rig.torsoMat.color.set(cfg.shirt);
    rig.skinMat.color.set(cfg.skin);
    rig.backpack.visible = cfg.charId === "student" || cfg.charId === "studentGirl";
    rig.gamcha.visible = cfg.charId === "rickshawHero";
    (rig.hair.material as Mat).color.set(cfg.charId === "studentGirl" ? "#7b2d8b" : "#1d1d1d");
  }

  render(g: Game3DState, cfg: Cfg3D, now: number) {
    if (this.disposed) return;
    const canvas = this.renderer.domElement;
    const w = canvas.clientWidth || 800;
    const h = canvas.clientHeight || 500;
    const size = this.renderer.getSize(new THREE.Vector2());
    if (Math.abs(size.x - w) > 2 || Math.abs(size.y - h) > 2) {
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    }
    this.applyMode(cfg);
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastNow) / 1000 || 0.016));
    this.lastNow = now;
    const inCampus = g.entered && !g.exitedCampus;
    const jumpH = Math.max(0, (GROUND_Y - g.y)) * SCALE * 1.15;
    const px = laneX(g.lanePos);
    const pz = gz(g.x);
    const bob = g.moving ? Math.abs(Math.sin(now / 95)) * 0.07 : 0;

    // ---- shop jinish: rickshaw colour + LED glow ----
    for (const m of this.rickshaw.paintMats) {
      m.color.set(cfg.rickshawColor ?? (m.userData.defaultColor as string) ?? "#f2b705");
    }
    if (this.ledRing) {
      const ledOn = Boolean(cfg.ledColor) && !g.onBoat;
      this.ledRing.visible = ledOn;
      this.ledLight.intensity = ledOn ? 14 : 0;
      if (ledOn && cfg.ledColor) {
        const c = new THREE.Color();
        if (cfg.ledColor === "rainbow") c.setHSL((now / 1400) % 1, 0.95, 0.6);
        else c.set(cfg.ledColor);
        const ringMat = this.ledRing.material as THREE.MeshStandardMaterial;
        ringMat.color.copy(c);
        ringMat.emissive.copy(c);
        this.ledLight.color.copy(c);
        const pulse = 1 + Math.sin(now / 160) * 0.07;
        this.ledRing.scale.set(pulse, pulse, 1);
        this.ledRing.position.set(px, 0.14, pz);
        this.ledLight.position.set(px, 0.7, pz);
      }
    }

    // ---- player / vehicle placement (boro main character, upor theke camera) ----
    this.syncRigLook(this.playerRig, cfg);
    this.syncRigLook(this.rickshaw.passenger, cfg);
    this.syncRigLook(this.van.passenger, cfg);
    this.playerRig.group.visible = g.vehicle === "none" && !g.onBoat;
    this.rickshaw.group.visible = g.vehicle === "rickshaw" && !g.onBoat;
    this.van.group.visible = g.vehicle === "van" && !g.onBoat;
    this.boat.visible = g.onBoat || (g.x > LAUNCHGHAT_X - 600 && g.x < CHARKAUA_X + 600);
    const facingY = g.dir === 1 ? Math.PI : 0;
    if (this.playerRig.group.visible) {
      this.playerRig.group.position.set(px, jumpH + (g.moving ? Math.abs(Math.sin(g.runPhase)) * 0.08 : 0), pz);
      this.playerRig.group.rotation.y = facingY + (g.lane - g.lanePos) * -0.35;
      animateWalk(this.playerRig, g.runPhase, g.moving && jumpH < 0.05);
      if (jumpH >= 0.05) {
        this.playerRig.legL.rotation.x = -0.7;
        this.playerRig.legR.rotation.x = 0.45;
        this.playerRig.armL.rotation.x = -2.6;
        this.playerRig.armR.rotation.x = -2.6;
      }
    }
    for (const [veh, rigs] of [
      [this.rickshaw, [this.rickshaw.driver]],
      [this.van, [this.van.driver, ...this.van.polapan]],
    ] as const) {
      if (!veh.group.visible) continue;
      veh.group.position.set(px, jumpH + bob, pz);
      veh.group.rotation.y = (g.lane - g.lanePos) * -0.22;
      veh.group.rotation.z = (g.lane - g.lanePos) * 0.1;
      for (const wheel of veh.wheels) wheel.rotation.x = g.x * SCALE / 0.42;
      posePedal(veh.driver, now, g.moving);
      void rigs;
    }
    if (this.rickshaw.group.visible) poseSeated(this.rickshaw.passenger, now, g.moving);
    if (this.van.group.visible) {
      poseSeated(this.van.passenger, now, g.moving);
      for (const p of this.van.polapan) poseSeated(p, now + p.group.position.x * 300, g.moving);
    }
    // nodi-r dheu sore, reflection jholkay
    if (this.riverTex) {
      this.riverTex.offset.set((now / 90000) % 1, (now / 52000) % 1);
    }
    if (this.riverGlow) {
      const gm = this.riverGlow.material as THREE.MeshBasicMaterial;
      gm.opacity = 0.15 + Math.sin(now / 420) * 0.06;
      this.riverGlow.position.x = 17 + Math.sin(now / 900) * 1.6;
    }
    // decorative trawler gula pashe ghure beray
    const nearRiver = g.x > LAUNCHGHAT_X - 2600 && g.x < CHARKAUA_X + 2600;
    for (const db of this.decoBoats) {
      db.group.visible = nearRiver;
      if (!nearRiver) continue;
      const span = CHARKAUA_X - LAUNCHGHAT_X - 1600;
      const prog = ((db.off + (now * db.speed * db.dir) / 100000) % 1 + 1) % 1;
      const bx = LAUNCHGHAT_X + 800 + prog * span;
      db.group.position.set(db.side, Math.sin(now / 460 + db.off * 24) * 0.09, gz(bx));
      db.group.rotation.y = db.dir === 1 ? 0 : Math.PI;
      db.group.rotation.z = Math.sin(now / 560 + db.off * 18) * 0.03;
    }
    if (g.onBoat) {
      // trawler player-i chalay: lane bodlale trawler pashe sore, helano o hoy
      this.boat.position.set(px, Math.sin(now / 380) * 0.09, pz);
      this.boat.rotation.z = (g.lane - g.lanePos) * 0.14 + Math.sin(now / 520) * 0.02;
      this.boat.rotation.y = (g.lane - g.lanePos) * -0.3;
      this.playerRig.group.visible = true;
      this.playerRig.group.position.set(px + 0.7, 0.72 + jumpH, pz + 0.5);
      this.playerRig.group.rotation.y = Math.PI;
      poseSeated(this.playerRig, now, true);
      animateWalk(this.majhi, now / 240, false, 0.2);
      this.majhi.armR.rotation.x = -1.2 + Math.sin(now / 300) * 0.5; // rowing
    } else if (this.boat.visible) {
      this.boat.position.set(0, Math.sin(now / 380) * 0.09, gz(g.trawlerPaid ? CHARKAUA_X - 320 : LAUNCHGHAT_X + 320));
      this.boat.rotation.z = Math.sin(now / 520) * 0.02;
      this.boat.rotation.y = 0;
    }
    // escort friend inside campus
    this.escortRig.group.visible = g.escort && inCampus;
    if (this.escortRig.group.visible) {
      this.escortRig.group.position.set(px - 1.15 * g.dir, 0, pz + 0.9 * g.dir);
      this.escortRig.group.rotation.y = facingY;
      animateWalk(this.escortRig, g.runPhase + 0.6, g.moving, 0.65);
    }
    // waiting vehicles
    this.waitingVan.visible = g.vehicle === "none" && !g.onBoat && ((!g.trawlerPaid && g.x < 1000) || (g.trawlerPaid && !g.fare2Paid && g.x > CHARKAUA_X - 700 && g.x < CHARKAUA_X + 900) || (g.exitedCampus && g.x < EXIT_X + 1400));
    this.waitingRickshaw.visible = g.vehicle === "none" && !g.onBoat && ((!g.trawlerPaid && g.x < 1000) || (g.trawlerPaid && !g.fare2Paid && g.x > CHARKAUA_X - 700 && g.x < CHARKAUA_X + 900) || (g.exitedCampus && g.x < EXIT_X + 1400));
    if (this.waitingVan.visible) this.waitingVan.position.set(laneX(0), 0, gz(g.x + 190));
    if (this.waitingRickshaw.visible) this.waitingRickshaw.position.set(laneX(2), 0, gz(g.x + 430));

    // ---- traffic / obstacles / collectibles pools ----
    const usedTraffic = new Set<number>();
    for (const t of g.traffic) {
      const dx = t.x - g.x;
      const idx = this.trafficPool.findIndex((p, i) => p.kind === t.kind && !usedTraffic.has(i));
      if (idx < 0) continue;
      usedTraffic.add(idx);
      const item = this.trafficPool[idx];
      if (!item) continue;
      item.group.visible = dx > -500 && dx < 2600 && !inCampusZone(t.x) && !g.onBoat;
      if (!item.group.visible) continue;
      if (t.kind === "crow" && item.crow) {
        item.group.position.set(laneX(t.lane), 3.1 + Math.sin(now / 180 + t.x) * 0.35, gz(t.x));
        item.group.rotation.y = 0; // flying toward the player
        const flap = Math.sin(now / 65) * 0.85;
        item.crow.wingR.rotation.z = flap;
        item.crow.wingL.rotation.z = -flap;
      } else {
        const broken = now < t.brokenUntil;
        item.group.position.set(
          laneX(t.lane) + (broken ? Math.sin(now / 34) * 0.14 : 0),
          Math.abs(Math.sin(now / 85 + t.x)) * 0.035 + (broken ? Math.abs(Math.sin(now / 52)) * 0.16 : 0),
          gz(t.x),
        );
        // oncoming rickshaw mukh player-er dike (player rickshaw -z mukhi)
        item.group.rotation.y = t.kind === "rickshaw" ? Math.PI : 0;
        item.group.rotation.z = broken ? Math.sin(now / 42) * 0.13 : 0;
        item.group.scale.set(1, broken ? 0.8 : 1, 1);
        if (item.wheels) for (const wheel of item.wheels) wheel.rotation.x = t.x * SCALE / 0.42;
      }
    }
    this.trafficPool.forEach((p, i) => { if (!usedTraffic.has(i)) p.group.visible = false; });

    const nearObstacles = g.obstacles
      .map((o) => ({ o, ox: o.kind === "goat" ? o.x + Math.sin(now / 900 + o.x) * 85 : o.kind === "cow" ? o.x + Math.sin(now / 1500 + o.x) * 55 : o.x }))
      .filter(({ ox }) => ox - g.x > -350 && ox - g.x < 2400);
    const usedObs = new Set<number>();
    for (const { o, ox } of nearObstacles) {
      const idx = this.obstaclePool.findIndex((p, i) => p.kind === o.kind && !usedObs.has(i));
      if (idx < 0) continue;
      usedObs.add(idx);
      const item = this.obstaclePool[idx];
      if (!item) continue;
      item.group.visible = true;
      item.group.position.set(laneX(o.lane), o.kind === "goat" || o.kind === "cow" ? 0 : 0.045, gz(ox));
      if (o.kind === "cow" && item.cow) {
        const dir = Math.cos(now / 1500 + o.x) >= 0 ? 1 : -1;
        item.group.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
        item.cow.legs.forEach((leg, li) => { leg.rotation.x = Math.sin(now / 210 + o.x + li * Math.PI) * 0.4; });
        item.cow.head.rotation.x = Math.sin(now / 420 + o.x) * 0.18;
        item.cow.head.rotation.y = Math.sin(now / 700 + o.x) * 0.25;
      } else if (o.kind === "goat" && item.goat) {
        const dir = Math.cos(now / 900 + o.x) >= 0 ? 1 : -1;
        item.group.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
        item.goat.legs.forEach((leg, li) => { leg.rotation.x = Math.sin(now / 130 + o.x + li * Math.PI) * 0.55; });
        item.goat.head.rotation.x = Math.sin(now / 260 + o.x) * 0.22;
        item.group.position.y = Math.abs(Math.sin(now / 150 + o.x)) * 0.05;
      }
    }
    this.obstaclePool.forEach((p, i) => { if (!usedObs.has(i)) p.group.visible = false; });

    const nearCollect = g.collectibles.filter((c) => !c.taken && c.x - g.x > -250 && c.x - g.x < 2200);
    const usedCol = new Set<number>();
    for (const c of nearCollect) {
      const idx = this.collectPool.findIndex((p, i) => p.kind === c.kind && !usedCol.has(i));
      if (idx < 0) continue;
      usedCol.add(idx);
      const item = this.collectPool[idx];
      if (!item) continue;
      item.group.visible = true;
      item.group.position.set(laneX(c.lane), (c.kind === "honey" ? 1.45 : 1.25) + Math.sin(now / 320 + c.x) * 0.18, gz(c.x));
      item.group.rotation.y = now / 420 + c.x;
      const pulse = c.kind === "honey" ? 1.18 + Math.sin(now / 190 + c.x) * 0.14 : 1;
      item.group.scale.setScalar(pulse);
    }
    this.collectPool.forEach((p, i) => { if (!usedCol.has(i)) p.group.visible = false; });

    // danger warning strip on your lane
    const danger = g.traffic.find((t) => t.kind !== "crow" && t.lane === g.lane && t.x - g.x > 60 && t.x - g.x < 1600 && !inCampus);
    this.dangerStrip.visible = Boolean(danger) && Math.sin(now / 130) > -0.3;
    if (danger) {
      const len = Math.max(4, (danger.x - g.x) * SCALE);
      this.dangerStrip.scale.y = len / 17;
      this.dangerStrip.position.set(laneX(g.lane), 0.05, pz - len / 2);
    }

    // campus life animation
    this.andolon.position.x += ((g.andolonDone ? 4.6 : 0) - this.andolon.position.x) * Math.min(1, dt * 2.5);
    this.andolonCrowd.forEach((rig, i) => {
      rig.group.position.y = Math.abs(Math.sin(now / 210 + i * 1.3)) * 0.16;
      rig.armL.rotation.x = -2.7 + Math.sin(now / 200 + i) * 0.4;
      rig.armR.rotation.x = -2.7 + Math.cos(now / 200 + i) * 0.4;
      rig.legL.rotation.x = 0; rig.legR.rotation.x = 0;
    });
    for (const kid of this.campusKids) {
      const walkX = kid.baseX + Math.sin(now / 1400 + kid.phase) * 26;
      kid.rig.group.position.z = gz(walkX);
      kid.rig.group.rotation.y = Math.cos(now / 1400 + kid.phase) >= 0 ? Math.PI : 0;
      animateWalk(kid.rig, now / 160 + kid.phase * 2, true, 0.6);
    }
    // campus student-der jibon: hata, adda, khela, dariye golpo
    for (const st of this.campusStudents) {
      if (st.mode === "walk") {
        const walkGx = st.baseGx + Math.sin(now / 2600 + st.phase) * 210;
        st.group.position.z = gz(walkGx);
        st.group.position.y = Math.abs(Math.sin(now / 170 + st.phase * 3)) * 0.07;
        st.group.rotation.y = Math.cos(now / 2600 + st.phase) >= 0 ? Math.PI : 0;
        st.group.rotation.z = Math.sin(now / 170 + st.phase * 3) * 0.045;
      } else if (st.mode === "play") {
        const runGx = st.baseGx + Math.sin(now / 900 + st.phase) * 130;
        st.group.position.z = gz(runGx);
        st.group.position.x = st.baseX + Math.sin(now / 650 + st.phase * 2) * 1.6;
        st.group.position.y = Math.abs(Math.sin(now / 130 + st.phase * 4)) * 0.13;
        st.group.rotation.y = Math.cos(now / 900 + st.phase) >= 0 ? Math.PI : 0;
      } else if (st.mode === "sit") {
        st.group.position.y = -0.42 + Math.sin(now / 520 + st.phase * 2) * 0.035;
        st.group.rotation.y = (st.baseX < 0 ? Math.PI / 2.4 : -Math.PI / 2.4) + Math.sin(now / 800 + st.phase) * 0.22;
      } else {
        st.group.position.y = Math.abs(Math.sin(now / 430 + st.phase * 2)) * 0.05;
        st.group.rotation.y = (st.baseX < 0 ? Math.PI / 2.4 : -Math.PI / 2.4) + Math.sin(now / 620 + st.phase) * 0.3;
      }
    }
    for (const cyc of this.campusCycles) {
      const ph = now / 5200 + cyc.phase;
      const gx = cyc.baseGx + Math.sin(ph) * cyc.range;
      const dir = Math.cos(ph) >= 0 ? 1 : -1;
      cyc.group.position.set(dir > 0 ? -5.4 : 5.4, 0, gz(gx));
      cyc.group.rotation.y = dir > 0 ? Math.PI : 0;
      cyc.group.traverse((o) => {
        if (o.name === "cycleWheel") o.rotation.x = gx * SCALE / 0.42;
      });
      const rider = cyc.group.userData.rider as PersonRig | undefined;
      if (rider) posePedal(rider, now + cyc.phase * 300, true);
    }
    animateWalk(this.teacherRig, 0, false);
    this.teacherRig.armR.rotation.x = Math.abs(g.x - TEACHER_X) < 800 ? -2.5 + Math.sin(now / 180) * 0.45 : -0.2;
    const ball = this.scene.userData.football as THREE.Mesh | undefined;
    if (ball) ball.position.y = g.fieldDone ? 0.34 : 0.34 + Math.abs(Math.sin(now / 420)) * 0.22;
    const bdFlag = this.scene.userData.bdFlag as THREE.Mesh | undefined;
    if (bdFlag) {
      bdFlag.rotation.y = Math.sin(now / 620) * 0.22;
      bdFlag.rotation.z = Math.sin(now / 430) * 0.045;
    }
    const stampKey = g.stamps.join(",");
    if (stampKey !== this.stampState) {
      this.stampState = stampKey;
      this.stampBadges.forEach((badge, i) => {
        const dept = i === 0 ? "EEE" : "CE";
        const got = g.stamps.includes(dept);
        (badge.material as THREE.MeshBasicMaterial).map = signTexture(got ? "✓" : dept, got ? "#2e9e4f" : "#9aa5ad");
        (badge.material as THREE.MeshBasicMaterial).needsUpdate = true;
      });
    }
    for (const badge of this.stampBadges) badge.lookAt(this.camera.position);

    // name plate + shout bubble
    const firstName = cfg.name.trim().split(/\s+/)[0] ?? "";
    if (firstName !== this.lastName) {
      this.lastName = firstName;
      (this.nameSprite.material as THREE.SpriteMaterial).map = canvasTexture(384, 96, (c) => {
        c.fillStyle = "rgba(10,93,100,0.94)";
        c.beginPath(); c.roundRect(6, 10, 372, 76, 38); c.fill();
        c.strokeStyle = "#f2b705"; c.lineWidth = 5;
        c.beginPath(); c.roundRect(6, 10, 372, 76, 38); c.stroke();
        c.fillStyle = "#ffffff"; c.textAlign = "center"; c.textBaseline = "middle";
        c.font = '800 46px "Baloo Da 2","Hind Siliguri",sans-serif';
        c.fillText(firstName, 192, 52, 340);
      });
      (this.nameSprite.material as THREE.SpriteMaterial).needsUpdate = true;
    }
    this.nameSprite.visible = Boolean(firstName);
    this.nameSprite.position.set(px, (g.vehicle === "van" ? 4.25 : g.vehicle === "rickshaw" ? 4.0 : 3.05) + jumpH, pz);
    const shout = now < g.shoutUntil ? g.shoutText : "";
    if (shout !== this.lastShout) {
      this.lastShout = shout;
      if (shout) {
        const label = shout.length > 54 ? `${shout.slice(0, 54)}…` : shout;
        (this.shoutSprite.material as THREE.SpriteMaterial).map = canvasTexture(1024, 184, (c) => {
          c.fillStyle = "rgba(255,253,244,0.97)";
          c.beginPath(); c.roundRect(8, 8, 1008, 150, 42); c.fill();
          c.beginPath(); c.moveTo(470, 156); c.lineTo(540, 156); c.lineTo(495, 182); c.closePath(); c.fill();
          c.fillStyle = "#7a2d12"; c.textAlign = "center"; c.textBaseline = "middle";
          c.font = '800 52px "Hind Siliguri",sans-serif';
          c.fillText(label, 512, 86, 950);
        });
        (this.shoutSprite.material as THREE.SpriteMaterial).needsUpdate = true;
      }
    }
    this.shoutSprite.visible = Boolean(shout);
    this.shoutSprite.position.set(px + 1.2, 5.35 + jumpH, pz - 1.5);

    // venge jawa animation samne (3D): tukra chhitke jay, dhowa othe
    if (g.breakFx && now < g.breakFx.until) {
      const age = (now - g.breakFx.startedAt) / 1000;
      this.breakDebris.visible = true;
      this.breakDebris.position.set(laneX(g.breakFx.lane), 0, gz(g.breakFx.x));
      this.breakShards.forEach((shard, i) => {
        const ang = hash01(i * 17) * Math.PI * 2;
        const speed = 1.6 + hash01(i * 23) * 3.4;
        shard.position.set(
          Math.cos(ang) * speed * age,
          Math.max(0.12, 1.15 + (2.6 + hash01(i * 29) * 2.4) * age - 5.2 * age * age),
          Math.sin(ang) * speed * age * 0.8,
        );
        shard.rotation.set(now / 90 + i, now / 70 + i * 2, now / 110);
        const sc = Math.max(0.25, 1 - age * 0.55);
        shard.scale.setScalar(sc);
      });
      this.breakDebris.children.forEach((child) => {
        if (child.name.startsWith("breakSmoke")) {
          const i = Number(child.name.replace("breakSmoke", "")) || 0;
          child.position.set((hash01(i * 31) - 0.5) * 1.6, 1.1 + age * 1.7 + i * 0.22, (hash01(i * 37) - 0.5) * 1.6);
          const sm = child as THREE.Sprite;
          sm.scale.setScalar(1.4 + age * 2.6);
          (sm.material as THREE.SpriteMaterial).opacity = Math.max(0, 0.42 - age * 0.3);
        }
        if (child.name === "breakBurst") {
          child.position.set(0, 1.25, 0);
          const burst = child as THREE.Sprite;
          burst.scale.setScalar(3.2 + age * 5.5);
          (burst.material as THREE.SpriteMaterial).opacity = Math.max(0, 0.9 - age * 0.85);
        }
      });
    } else {
      this.breakDebris.visible = false;
    }

    // particles
    const pAttr = this.particlePoints.geometry.getAttribute("position") as THREE.BufferAttribute;
    const arr = pAttr.array as Float32Array;
    for (let i = 0; i < 140; i++) {
      const p = g.particles[i];
      if (p) {
        arr[i * 3] = px + (p.x - g.x) * SCALE;
        arr[i * 3 + 1] = Math.max(0.15, (GROUND_Y - p.y) * SCALE);
        arr[i * 3 + 2] = gz(p.x);
      } else {
        arr[i * 3 + 1] = -50;
      }
    }
    pAttr.needsUpdate = true;

    // rain follows the camera
    if (cfg.rain) {
      this.rainPoints.position.set(px, 0, pz - 8);
      const rAttr = this.rainPoints.geometry.getAttribute("position") as THREE.BufferAttribute;
      const rArr = rAttr.array as Float32Array;
      for (let i = 0; i < 700; i++) {
        const y = (rArr[i * 3 + 1] ?? 0) - dt * 17;
        rArr[i * 3 + 1] = y < 0 ? 22 : y;
      }
      rAttr.needsUpdate = true;
    }

    // ---- camera (owner 30 Dec: "vision thake aro upor theke dekho,
    // sobar complain bus ba gari kon dik theke ase dekha jay na"):
    // camera ekhon onek upor theke — pura rasta, 3 lane ar samne theke
    // asa bus/gari kon lane-e astese sob clear dekha jay. ----
    const forward = g.dir; // 1 = toward -z, -1 = walking back to the gate
    // Jore tan dile camera ektu pichone sore ar FOV bare — speed feel!
    const boostKick = Math.max(0, Math.min(1.3, g.boostFactor - 1));
    const dist = (inCampus ? 34 : 19.5) + boostKick * 2.2;
    const height = (inCampus ? 21 : 11.5) + boostKick * 0.7;
    const side = inCampus ? 12.5 : px * 0.32;
    const lookAhead = inCampus ? 20 : 30;
    const desiredPos = new THREE.Vector3(
      inCampus ? side + px * 0.35 : px * 0.55,
      height,
      pz + forward * dist,
    );
    const desiredTarget = new THREE.Vector3(px * 0.8, inCampus ? 1.4 : 1.75, pz - forward * lookAhead);
    const k = 1 - Math.exp(-dt * (inCampus ? 2.2 : 4.2));
    if (this.camPos.lengthSq() === 0 || Math.abs(this.camPos.z - desiredPos.z) > 60) {
      this.camPos.copy(desiredPos);
      this.camTarget.copy(desiredTarget);
    } else {
      this.camPos.lerp(desiredPos, k);
      this.camTarget.lerp(desiredTarget, k);
    }
    const shake = 0; // calm premium camera, no shake
    this.camera.position.copy(this.camPos);
    this.camera.position.y += shake;
    this.camera.lookAt(this.camTarget);
    const targetFov = (inCampus ? 68 : 66) + boostKick * 7;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov += (targetFov - this.camera.fov) * k;
      this.camera.updateProjectionMatrix();
    }

    // sun + sky + clouds follow the player so shadows stay crisp
    this.sun.position.set(px + 26, 38, pz + 18);
    this.sun.target.position.set(px, 0, pz - 10);
    const sky = this.scene.getObjectByName("skyDome");
    if (sky) sky.position.set(px, 0, pz - 30);
    this.sunSprite.position.set(px + 55, 42, pz - 150);
    (this.sunSprite.material as THREE.SpriteMaterial).opacity = cfg.mode === "night" ? 0.35 : 0.9;
    this.clouds.position.z = pz - ((pz % 24 + 24) % 24);
    this.clouds.position.x = Math.sin(now / 9000) * 4;

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    this.renderer.dispose();
  }
}
