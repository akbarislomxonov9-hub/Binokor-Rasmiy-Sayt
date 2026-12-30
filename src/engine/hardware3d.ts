import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { HARDWARE_COUNT } from '../data/hardwareData';
import { clamp } from './easing';

export interface ToolScreenState {
  x: number;
  y: number;
  h: number; // viewport px size
  rz: number;
  ry: number;
  rx: number;
  z: number;
  op: number;
  sx: number;
  sy: number;
  shadow: number;
}

interface BuiltTool {
  id: number;
  root: THREE.Group;
  shadow: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  mats: THREE.Material[];
  animate: (t: number) => void;
}

function makeBadgeTex(
  bg: string,
  text: string,
  fg: string,
  w = 256,
  h = 256,
  fontPx = 118,
  circle = false,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = bg;
  if (circle) {
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, Math.min(w, h) * 0.48, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillRect(0, 0, w, h);
  }
  ctx.fillStyle = fg;
  ctx.font = `900 ${fontPx}px "Archivo Black", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + fontPx * 0.04);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
  g.addColorStop(0, 'rgba(18,16,24,0.48)');
  g.addColorStop(0.55, 'rgba(18,16,24,0.18)');
  g.addColorStop(1, 'rgba(18,16,24,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function roundedBox(w: number, h: number, d: number, r = 0.08): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  const hw = w / 2 - r;
  const hh = h / 2 - r;
  s.moveTo(-hw, -hh - r);
  s.lineTo(hw, -hh - r);
  s.quadraticCurveTo(hw + r, -hh - r, hw + r, -hh);
  s.lineTo(hw + r, hh);
  s.quadraticCurveTo(hw + r, hh + r, hw, hh + r);
  s.lineTo(-hw, hh + r);
  s.quadraticCurveTo(-hw - r, hh + r, -hw - r, hh);
  s.lineTo(-hw - r, -hh);
  s.quadraticCurveTo(-hw - r, -hh - r, -hw, -hh - r);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: d,
    bevelEnabled: true,
    bevelThickness: Math.min(r * 0.45, 0.045),
    bevelSize: Math.min(r * 0.45, 0.045),
    bevelSegments: 2,
  });
  g.center();
  return g;
}

function collectMats(group: THREE.Object3D): THREE.Material[] {
  const set = new Set<THREE.Material>();
  group.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      const m = (o as THREE.Mesh).material;
      if (Array.isArray(m)) m.forEach((x) => set.add(x));
      else if (m) set.add(m);
    }
  });
  return Array.from(set);
}

/**
 * Builds each of the 15 distinct, colorful, animated 3D hardware models.
 * Normalized to roughly fit inside a [-0.9..0.9] cube (height ~1.6 units).
 */
function buildToolModel(id: number): { group: THREE.Group; animate: (t: number) => void } {
  const g = new THREE.Group();
  let animate: (t: number) => void = () => {};

  const std = (color: number, roughness = 0.45, metalness = 0.05) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, transparent: true });
  const phys = (color: number, roughness = 0.25, metalness = 0.1, clearcoat = 0.5) =>
    new THREE.MeshPhysicalMaterial({
      color,
      roughness,
      metalness,
      clearcoat,
      clearcoatRoughness: 0.25,
      transparent: true,
    });

  switch (id) {
    // 0: Rozetka
    case 0: {
      const plate = new THREE.Mesh(roundedBox(1.22, 1.32, 0.26, 0.16), phys(0xf2f5f7, 0.28, 0.0, 0.45));
      g.add(plate);

      const inner = new THREE.Mesh(roundedBox(0.92, 1.0, 0.06, 0.12), std(0xdbe3ea, 0.4));
      inner.position.z = 0.14;
      g.add(inner);

      const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.36, 0.12, 32), phys(0xffffff, 0.22, 0.0, 0.5));
      dish.rotation.x = Math.PI / 2;
      dish.position.z = 0.14;
      g.add(dish);

      const holeMat = std(0x262d34, 0.6, 0.1);
      const hL = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.06, 20), holeMat);
      hL.rotation.x = Math.PI / 2;
      hL.position.set(-0.18, 0, 0.19);
      const hR = hL.clone();
      hR.position.x = 0.18;
      g.add(hL, hR);

      const brassMat = std(0xd9a12b, 0.25, 0.85);
      const pinTop = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.08), brassMat);
      pinTop.position.set(0, 0.32, 0.2);
      const pinBot = pinTop.clone();
      pinBot.position.y = -0.32;
      g.add(pinTop, pinBot);

      animate = (t) => {
        const p = 0.5 + 0.5 * Math.sin(t * 2.6);
        plate.rotation.y = Math.sin(t * 1.1) * 0.09;
        brassMat.emissive.setHex(0x6b4b06);
        brassMat.emissiveIntensity = p * 0.45;
      };
      break;
    }

    // 1: LED lampa
    case 1: {
      const bulbMat = new THREE.MeshPhysicalMaterial({
        color: 0xfff8d6,
        emissive: 0xffe066,
        emissiveIntensity: 0.65,
        roughness: 0.18,
        clearcoat: 0.8,
        transparent: true,
      });
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.56, 32, 24), bulbMat);
      globe.position.y = 0.3;
      g.add(globe);

      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.25, 0.4, 24), std(0xf2efe4, 0.35));
      neck.position.y = -0.18;
      g.add(neck);

      const haloMat = new THREE.MeshBasicMaterial({
        color: 0xffe87a,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      });
      const halo = new THREE.Mesh(new THREE.SphereGeometry(0.76, 24, 18), haloMat);
      halo.position.y = 0.3;
      g.add(halo);

      const metal = std(0xb5bec7, 0.28, 0.85);
      for (let i = 0; i < 3; i++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24 - i * 0.015, 0.045, 12, 24), metal);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = -0.42 - i * 0.11;
        g.add(ring);
      }
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.12, 0.18, 20), std(0x3a434a, 0.4, 0.6));
      cap.position.y = -0.76;
      g.add(cap);

      animate = (t) => {
        const pulse = 0.5 + 0.5 * Math.sin(t * 3.1);
        bulbMat.emissiveIntensity = 0.45 + pulse * 0.7;
        halo.scale.setScalar(0.95 + pulse * 0.14);
        haloMat.opacity = 0.12 + pulse * 0.18;
      };
      break;
    }

    // 2: Avtomat 16A
    case 2: {
      const body = new THREE.Mesh(roundedBox(0.92, 1.56, 0.52, 0.08), std(0xe8eef2, 0.38));
      g.add(body);

      const topBand = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.26, 0.56), std(0xcbd5dd, 0.4));
      topBand.position.y = 0.62;
      const botBand = topBand.clone();
      botBand.position.y = -0.62;
      g.add(topBand, botBand);

      const screwMat = std(0x46525c, 0.3, 0.85);
      [-0.22, 0.22].forEach((sx) => {
        [0.62, -0.62].forEach((sy) => {
          const s = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 16), screwMat);
          s.rotation.x = Math.PI / 2;
          s.position.set(sx, sy, 0.29);
          g.add(s);
        });
      });

      const windowFrame = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.56, 0.12), std(0xc4cfd8, 0.45));
      windowFrame.position.z = 0.25;
      g.add(windowFrame);

      const labelBar = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.16, 0.05), std(0x3a4d60, 0.5));
      labelBar.position.set(0, 0.18, 0.31);
      g.add(labelBar);

      const leverPivot = new THREE.Group();
      leverPivot.position.set(0, -0.02, 0.28);
      const lever = new THREE.Mesh(roundedBox(0.46, 0.18, 0.26, 0.04), phys(0xe34234, 0.3, 0.05, 0.5));
      lever.position.z = 0.1;
      leverPivot.add(lever);
      g.add(leverPivot);

      animate = (t) => {
        // Snappy periodic toggle rock
        leverPivot.rotation.x = Math.sin(t * 2.1) * 0.42;
      };
      break;
    }

    // 3: VVG kabel
    case 3: {
      const coil = new THREE.Group();
      const orange = phys(0xf27622, 0.35, 0.0, 0.4);
      const orangeDark = std(0xd45b13, 0.42, 0.0);
      for (let i = 0; i < 3; i++) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.58 - i * 0.02, 0.13, 18, 42),
          i === 1 ? orange : orangeDark,
        );
        ring.position.z = (i - 1) * 0.16;
        coil.add(ring);
      }
      const tieMat = std(0x28323a, 0.6, 0.1);
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2;
        const tie = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.36, 0.52), tieMat);
        tie.position.set(Math.cos(a) * 0.58, Math.sin(a) * 0.58, 0);
        tie.rotation.z = a + Math.PI / 2;
        coil.add(tie);
      }
      g.add(coil);

      const tail = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.065, 0.55, 16),
        orange,
      );
      tail.position.set(0.64, -0.45, 0.15);
      tail.rotation.z = -0.65;
      g.add(tail);

      animate = (t) => {
        coil.rotation.z = t * 0.55;
        tail.rotation.z = -0.65 + Math.sin(t * 2.5) * 0.14;
      };
      break;
    }

    // 4: Izolenta
    case 4: {
      const blueMat = phys(0x247ae6, 0.32, 0.0, 0.5);
      const roll = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.24, 24, 48), blueMat);
      roll.scale.z = 0.85;
      g.add(roll);

      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.42, 32, 1, true), std(0xeef3f7, 0.65));
      core.rotation.x = Math.PI / 2;
      g.add(core);

      const tailPivot = new THREE.Group();
      tailPivot.position.set(0.28, -0.62, 0);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.1, 0.36), blueMat);
      tail.position.x = 0.32;
      tailPivot.add(tail);
      g.add(tailPivot);

      animate = (t) => {
        roll.rotation.z = -t * 0.42;
        tailPivot.rotation.z = -0.18 + Math.sin(t * 3.0) * 0.12;
      };
      break;
    }

    // 5: Smesitel (dripping animated water drop!)
    case 5: {
      const chrome = phys(0xd5e0e6, 0.14, 0.88, 0.9);
      const darkChrome = std(0x8899a3, 0.22, 0.82);

      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.16, 28), darkChrome);
      base.position.set(0.15, -0.7, 0);
      g.add(base);

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 1.05, 24), chrome);
      stem.position.set(0.15, -0.12, 0);
      g.add(stem);

      const spoutCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.15, 0.12, 0),
        new THREE.Vector3(-0.35, 0.18, 0),
        new THREE.Vector3(-0.56, -0.02, 0),
        new THREE.Vector3(-0.56, -0.22, 0),
      ]);
      const spout = new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 24, 0.11, 16, false), chrome);
      g.add(spout);

      const leverPivot = new THREE.Group();
      leverPivot.position.set(0.15, 0.44, 0);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.18, 24), chrome);
      const handle = new THREE.Mesh(roundedBox(0.68, 0.11, 0.18, 0.04), chrome);
      handle.position.set(0.26, 0.14, 0);
      leverPivot.add(cap, handle);
      g.add(leverPivot);

      const dropMat = new THREE.MeshPhysicalMaterial({
        color: 0x3eb6ff,
        emissive: 0x106aa8,
        emissiveIntensity: 0.35,
        roughness: 0.1,
        clearcoat: 1.0,
        transparent: true,
      });
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), dropMat);
      drop.scale.y = 1.45;
      drop.position.set(-0.56, -0.35, 0);
      g.add(drop);

      animate = (t) => {
        leverPivot.rotation.z = Math.sin(t * 1.4) * 0.16;
        const cycle = (t * 0.95) % 1;
        drop.position.y = -0.32 - cycle * cycle * 0.85;
        drop.scale.set(
          Math.min(1, cycle * 4),
          1.45 * Math.min(1, cycle * 4),
          Math.min(1, cycle * 4),
        );
        dropMat.opacity = cycle > 0.85 ? (1 - cycle) / 0.15 : 1;
      };
      break;
    }

    // 6: Sharli kran
    case 6: {
      const brass = phys(0xd6a442, 0.25, 0.85, 0.45);
      const brassDark = std(0xa87922, 0.34, 0.8);

      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.42, 28, 24), brass);
      ball.position.y = -0.15;
      g.add(ball);

      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 1.38, 24), brassDark);
      pipe.rotation.z = Math.PI / 2;
      pipe.position.y = -0.15;
      g.add(pipe);

      [-0.68, 0.68].forEach((x) => {
        const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.18, 6), brass);
        nut.rotation.z = Math.PI / 2;
        nut.position.set(x, -0.15, 0);
        g.add(nut);
      });

      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.4, 20), brassDark);
      neck.position.set(0, 0.25, 0);
      g.add(neck);

      const handlePivot = new THREE.Group();
      handlePivot.position.set(0, 0.46, 0);
      const handle = new THREE.Mesh(roundedBox(1.06, 0.16, 0.26, 0.06), phys(0xdc3728, 0.28, 0.08, 0.55));
      handle.position.x = 0.36;
      const nutTop = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.22, 16), brass);
      handlePivot.add(handle, nutTop);
      g.add(handlePivot);

      animate = (t) => {
        handlePivot.rotation.y = Math.sin(t * 1.6) * 0.6;
      };
      break;
    }

    // 7: PPR truba
    case 7: {
      const white = phys(0xeaf0f2, 0.32, 0.0, 0.45);
      const green = std(0x218f58, 0.38, 0.05);
      const bore = std(0x293832, 0.7);
      const pipes: THREE.Group[] = [];

      const offsets = [
        { x: -0.08, y: 0.42, z: -0.22 },
        { x: 0.04, y: 0.0, z: 0.04 },
        { x: 0.12, y: -0.42, z: 0.24 },
      ];
      offsets.forEach((o) => {
        const p = new THREE.Group();
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.56, 24), white);
        tube.rotation.z = Math.PI / 2;
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.055, 0.295), green);
        const holeL = new THREE.Mesh(new THREE.CircleGeometry(0.105, 18), bore);
        holeL.rotation.y = -Math.PI / 2;
        holeL.position.x = -0.785;
        const holeR = new THREE.Mesh(new THREE.CircleGeometry(0.105, 18), bore);
        holeR.rotation.y = Math.PI / 2;
        holeR.position.x = 0.785;
        p.add(tube, stripe, holeL, holeR);
        p.position.set(o.x, o.y, o.z);
        p.rotation.z = 0.36;
        g.add(p);
        pipes.push(p);
      });

      animate = (t) => {
        pipes.forEach((p, idx) => {
          p.position.x = offsets[idx].x + Math.sin(t * 1.8 + idx * 1.2) * 0.09;
        });
      };
      break;
    }

    // 8: Silikon
    case 8: {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 1.05, 28), phys(0xf2f6f8, 0.28, 0.0, 0.4));
      body.position.y = -0.2;
      g.add(body);

      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.388, 0.388, 0.64, 28), std(0x289474, 0.4));
      band.position.y = -0.18;
      g.add(band);

      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.38, 0.22, 24), std(0x1f785e, 0.4));
      collar.position.y = 0.38;
      g.add(collar);

      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.14, 0.48, 20), phys(0xffffff, 0.25));
      nozzle.position.y = 0.68;
      g.add(nozzle);

      const beadMat = phys(0xffffff, 0.15, 0.0, 0.8);
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 16), beadMat);
      bead.position.y = 0.94;
      g.add(bead);

      animate = (t) => {
        const s = 0.85 + 0.35 * Math.sin(t * 3.0);
        bead.scale.setScalar(s);
        body.rotation.y = t * 0.4;
        band.rotation.y = t * 0.4;
      };
      break;
    }

    // 9: Samorez
    case 9: {
      const box = new THREE.Mesh(roundedBox(1.12, 0.98, 0.72, 0.06), std(0x2c68b8, 0.42));
      box.position.y = -0.24;
      g.add(box);

      const label = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.38), std(0xedf4fa, 0.5));
      label.position.set(0, -0.22, 0.41);
      g.add(label);

      const screwMat = phys(0xbcc9d1, 0.2, 0.88, 0.3);
      const screws: THREE.Group[] = [];
      [-0.28, 0, 0.28].forEach((x, idx) => {
        const s = new THREE.Group();
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.03, 0.72, 16), screwMat);
        const head = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.08, 18), screwMat);
        head.position.y = 0.36;
        s.add(shaft, head);
        s.position.set(x, 0.38, idx === 1 ? 0.08 : -0.06);
        s.rotation.z = (idx - 1) * -0.2;
        g.add(s);
        screws.push(s);
      });

      animate = (t) => {
        screws.forEach((s, idx) => {
          s.position.y = 0.38 + Math.sin(t * 2.8 + idx * 1.1) * 0.1;
          s.rotation.y = t * 1.5 * (idx % 2 === 0 ? 1 : -1);
        });
      };
      break;
    }

    // 10: Sement M400
    case 10: {
      const bagGeo = roundedBox(1.16, 1.48, 0.52, 0.18);
      const bag = new THREE.Mesh(bagGeo, std(0xd8ccb0, 0.88, 0.0));
      g.add(bag);

      const badgeTex = makeBadgeTex('#175946', 'M4', '#f5f0e2', 256, 192, 128, false);
      const frontBadge = new THREE.Mesh(
        new THREE.PlaneGeometry(0.88, 0.66),
        new THREE.MeshStandardMaterial({ map: badgeTex, roughness: 0.75, transparent: true }),
      );
      frontBadge.position.z = 0.31;
      const backBadge = frontBadge.clone();
      backBadge.rotation.y = Math.PI;
      backBadge.position.z = -0.31;
      g.add(frontBadge, backBadge);

      const seam = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.12, 0.56), std(0xc0b190, 0.9));
      seam.position.y = 0.68;
      g.add(seam);

      animate = (t) => {
        const s = 1 + Math.sin(t * 1.9) * 0.025;
        bag.scale.set(s, 1 / Math.sqrt(s), s);
      };
      break;
    }

    // 11: Emal bo'yoq
    case 11: {
      const can = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 1.24, 32), phys(0xdce5ea, 0.24, 0.78, 0.55));
      can.position.y = -0.14;
      g.add(can);

      const redPaint = phys(0xe63729, 0.16, 0.0, 0.95);
      const pool = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 32), redPaint);
      pool.position.y = 0.49;
      g.add(pool);

      const drip1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.36, 8, 14), redPaint);
      drip1.position.set(0.14, 0.24, 0.52);
      const drip2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.22, 8, 14), redPaint);
      drip2.position.set(-0.18, 0.32, 0.5);
      g.add(drip1, drip2);

      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.04, 12, 32, Math.PI), std(0x88969e, 0.3, 0.85));
      handle.position.y = 0.42;
      g.add(handle);

      animate = (t) => {
        drip1.scale.y = 1 + Math.sin(t * 2.2) * 0.2;
        drip2.scale.y = 1 + Math.sin(t * 2.2 + 1.5) * 0.18;
        handle.rotation.x = Math.sin(t * 1.4) * 0.28;
      };
      break;
    }

    // 12: Bolg'a
    case 12: {
      const hammer = new THREE.Group();
      const handle = new THREE.Mesh(roundedBox(0.24, 1.38, 0.22, 0.06), std(0x3f5747, 0.65));
      handle.position.y = -0.2;
      const grip = new THREE.Mesh(roundedBox(0.27, 0.58, 0.25, 0.06), std(0x27322e, 0.82));
      grip.position.y = -0.6;

      const steel = phys(0x9caab0, 0.22, 0.9, 0.5);
      const head = new THREE.Mesh(roundedBox(0.95, 0.3, 0.32, 0.06), steel);
      head.position.set(0.06, 0.5, 0);
      const striker = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.22, 20), steel);
      striker.rotation.z = Math.PI / 2;
      striker.position.set(-0.46, 0.5, 0);
      const claw = new THREE.Mesh(roundedBox(0.42, 0.22, 0.24, 0.05), steel);
      claw.position.set(0.56, 0.42, 0);
      claw.rotation.z = -0.42;

      hammer.add(handle, grip, head, striker, claw);
      g.add(hammer);

      animate = (t) => {
        hammer.rotation.z = -0.18 + Math.sin(t * 2.6) * 0.26;
      };
      break;
    }

    // 13: Ruletka
    case 13: {
      const yellow = phys(0xf5c31b, 0.28, 0.05, 0.6);
      const body = new THREE.Mesh(roundedBox(1.18, 1.12, 0.48, 0.36), yellow);
      g.add(body);

      const badgeTex = makeBadgeTex('#f5c31b', '15', '#1d2226', 256, 256, 136, true);
      const faceMat = new THREE.MeshStandardMaterial({ map: badgeTex, roughness: 0.4, transparent: true });
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.54, 32), std(0x28323a, 0.55));
      ring.rotation.x = Math.PI / 2;
      g.add(ring);

      const faceF = new THREE.Mesh(new THREE.CircleGeometry(0.31, 32), faceMat);
      faceF.position.z = 0.28;
      const faceB = faceF.clone();
      faceB.rotation.y = Math.PI;
      faceB.position.z = -0.28;
      g.add(faceF, faceB);

      const tape = new THREE.Group();
      tape.position.set(0.48, -0.44, 0);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.26), std(0xd8e0e3, 0.25, 0.8));
      strip.position.x = 0.28;
      const hook = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.28), std(0x28323a, 0.4, 0.6));
      hook.position.x = 0.64;
      tape.add(strip, hook);
      g.add(tape);

      animate = (t) => {
        tape.scale.x = 0.72 + 0.38 * (0.5 + 0.5 * Math.sin(t * 2.2));
      };
      break;
    }

    // 14: Qo'lqop
    case 14: {
      const orange = std(0xf26b21, 0.78, 0.0);
      const slate = std(0x30404a, 0.88, 0.0);

      const buildGlove = (flip: number) => {
        const gl = new THREE.Group();
        const palm = new THREE.Mesh(roundedBox(0.56, 0.68, 0.22, 0.1), slate);
        const cuff = new THREE.Mesh(roundedBox(0.48, 0.24, 0.2, 0.05), std(0x435561, 0.85));
        cuff.position.y = -0.42;
        gl.add(palm, cuff);
        for (let i = 0; i < 4; i++) {
          const finger = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.068, 0.26 + (i === 1 || i === 2 ? 0.12 : 0), 8, 12),
            orange,
          );
          finger.position.set(-0.2 + i * 0.13, 0.42 + (i === 1 || i === 2 ? 0.05 : 0), 0);
          gl.add(finger);
        }
        const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.22, 8, 12), orange);
        thumb.position.set(0.32 * flip, 0.08, 0.02);
        thumb.rotation.z = -0.58 * flip;
        gl.add(thumb);
        return gl;
      };

      const gL = buildGlove(1);
      gL.position.set(-0.4, -0.05, 0.06);
      gL.rotation.z = 0.08;
      const gR = buildGlove(-1);
      gR.position.set(0.4, -0.05, -0.06);
      gR.rotation.z = -0.08;
      g.add(gL, gR);

      animate = (t) => {
        gL.rotation.z = 0.08 + Math.sin(t * 2.4) * 0.12;
        gR.rotation.z = -0.08 - Math.sin(t * 2.4) * 0.12;
      };
      break;
    }

    // 15: Sement M500
    case 15: {
      const bag = new THREE.Mesh(roundedBox(1.18, 1.5, 0.54, 0.18), std(0xcad2ca, 0.86, 0.0));
      g.add(bag);
      const badgeTex = makeBadgeTex('#0d4a3a', 'M5', '#c6df6b', 256, 192, 128, false);
      const frontBadge = new THREE.Mesh(
        new THREE.PlaneGeometry(0.9, 0.68),
        new THREE.MeshStandardMaterial({ map: badgeTex, roughness: 0.72, transparent: true }),
      );
      frontBadge.position.z = 0.32;
      const backBadge = frontBadge.clone();
      backBadge.rotation.y = Math.PI;
      backBadge.position.z = -0.32;
      g.add(frontBadge, backBadge);
      animate = (t) => {
        const s = 1 + Math.sin(t * 1.7) * 0.028;
        bag.scale.set(s, 1 / Math.sqrt(s), s);
      };
      break;
    }

    // 16: Perforator
    case 16: {
      const motor = new THREE.Mesh(roundedBox(1.08, 0.52, 0.44, 0.1), phys(0x1f8c7e, 0.32, 0.05, 0.45));
      motor.position.set(-0.08, 0.2, 0);
      const chuck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.28, 20), std(0x2c3740, 0.35, 0.85));
      chuck.rotation.z = Math.PI / 2;
      chuck.position.set(0.58, 0.2, 0);
      const bit = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.68, 12), phys(0xbccad1, 0.22, 0.9, 0.4));
      bit.rotation.z = Math.PI / 2;
      bit.position.set(0.98, 0.2, 0);
      const handle = new THREE.Mesh(roundedBox(0.28, 0.82, 0.3, 0.06), std(0x242e36, 0.72));
      handle.position.set(-0.46, -0.36, 0);
      handle.rotation.z = 0.16;
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.62, 16), std(0x2c3740, 0.7));
      grip.position.set(0.32, -0.3, 0);
      const trigger = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.18), std(0xe14132, 0.4));
      trigger.position.set(-0.28, -0.14, 0);
      g.add(motor, chuck, bit, handle, grip, trigger);
      animate = (t) => {
        bit.rotation.x = t * 14;
        motor.position.x = -0.08 + Math.sin(t * 24) * 0.014;
      };
      break;
    }

    // 17: Bolgarka 125
    case 17: {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.21, 1.12, 24), phys(0xeb7124, 0.3, 0.05, 0.55));
      body.rotation.z = Math.PI / 2;
      body.position.set(-0.24, 0, 0);
      const head = new THREE.Mesh(roundedBox(0.42, 0.42, 0.42, 0.08), std(0x8898a3, 0.28, 0.82));
      head.position.set(0.42, 0.04, 0);
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.07, 32), std(0x3a4650, 0.55, 0.45));
      disc.position.set(0.42, -0.2, 0);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.035, 10, 28), std(0xf27b2b, 0.4));
      rim.rotation.x = Math.PI / 2;
      rim.position.set(0.42, -0.2, 0);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.62, 16), std(0x28323b, 0.72));
      handle.rotation.x = Math.PI / 2;
      handle.position.set(0.42, 0.06, 0.45);
      g.add(body, head, disc, rim, handle);
      animate = (t) => {
        disc.rotation.y = t * 9;
        rim.rotation.z = t * 9;
      };
      break;
    }

    // 18: Shurupovyort
    case 18: {
      const top = new THREE.Mesh(roundedBox(0.94, 0.46, 0.42, 0.12), phys(0x257ad1, 0.28, 0.08, 0.55));
      top.position.set(-0.08, 0.28, 0);
      const chuck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.3, 20), std(0x242f38, 0.35, 0.85));
      chuck.rotation.z = Math.PI / 2;
      chuck.position.set(0.54, 0.28, 0);
      const bit = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 12), std(0xbfd0d9, 0.2, 0.9));
      bit.rotation.z = Math.PI / 2;
      bit.position.set(0.84, 0.28, 0);
      const handle = new THREE.Mesh(roundedBox(0.28, 0.86, 0.3, 0.06), std(0x26313a, 0.78));
      handle.position.set(-0.18, -0.26, 0);
      handle.rotation.z = -0.14;
      const battery = new THREE.Mesh(roundedBox(0.68, 0.3, 0.46, 0.06), std(0x18222a, 0.65));
      battery.position.set(-0.22, -0.68, 0);
      const ledMat = new THREE.MeshBasicMaterial({ color: 0xc6df6b, transparent: true });
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.48), ledMat);
      led.position.set(-0.22, -0.68, 0);
      g.add(top, chuck, bit, handle, battery, led);
      animate = (t) => {
        chuck.rotation.x = t * 6;
        ledMat.opacity = 0.55 + 0.45 * Math.sin(t * 3.2);
      };
      break;
    }

    // 19: Kafel 30×60
    case 19: {
      const tileTex = makeBadgeTex('#eef3f5', '◆', '#1b5946', 256, 256, 170, false);
      const tileMat = new THREE.MeshPhysicalMaterial({
        map: tileTex,
        roughness: 0.22,
        clearcoat: 0.65,
        transparent: true,
      });
      const backTiles: THREE.Mesh[] = [];
      for (let i = 0; i < 3; i++) {
        const t = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.24, 0.08), i === 2 ? tileMat : std(0xd1dbdf, 0.4));
        t.position.set((i - 1) * 0.14, (i - 1) * -0.08, (i - 1) * 0.16);
        g.add(t);
        backTiles.push(t);
      }
      animate = (t) => {
        backTiles.forEach((m, i) => {
          m.position.y = (i - 1) * -0.08 + Math.sin(t * 2 + i * 0.7) * 0.05;
        });
      };
      break;
    }

    // 20: Gipsokarton
    case 20: {
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.48, 0.07), std(0x7d9c87, 0.8));
      back.position.set(0.12, 0.06, -0.1);
      const front = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.48, 0.07), std(0xa8c2af, 0.75));
      front.position.set(-0.08, -0.04, 0.08);
      const label = makeBadgeTex('#a8c2af', 'GK', '#203527', 256, 256, 120, false);
      const face = new THREE.Mesh(
        new THREE.PlaneGeometry(0.65, 0.65),
        new THREE.MeshStandardMaterial({ map: label, roughness: 0.75, transparent: true }),
      );
      face.position.set(-0.08, -0.04, 0.125);
      g.add(back, front, face);
      animate = (t) => {
        front.position.z = 0.08 + Math.sin(t * 1.8) * 0.05;
        face.position.z = 0.125 + Math.sin(t * 1.8) * 0.05;
      };
      break;
    }

    // 21: Rotband 30 kg
    case 21: {
      const bag = new THREE.Mesh(roundedBox(1.16, 1.48, 0.52, 0.18), std(0xeee4db, 0.88));
      const badgeTex = makeBadgeTex('#d96338', '30KG', '#ffffff', 256, 160, 74, false);
      const front = new THREE.Mesh(
        new THREE.PlaneGeometry(0.88, 0.55),
        new THREE.MeshStandardMaterial({ map: badgeTex, roughness: 0.7, transparent: true }),
      );
      front.position.z = 0.31;
      const back = front.clone();
      back.rotation.y = Math.PI;
      back.position.z = -0.31;
      g.add(bag, front, back);
      animate = (t) => {
        const s = 1 + Math.sin(t * 2.1) * 0.025;
        bag.scale.set(s, 1 / Math.sqrt(s), s);
      };
      break;
    }

    // 22: Valik to'plam
    case 22: {
      const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.0, 28), std(0xf27a2e, 0.85));
      roller.rotation.z = Math.PI / 2;
      roller.position.set(-0.08, 0.42, 0);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.82, 12), std(0x95a4ad, 0.3, 0.85));
      bar.position.set(0.46, 0.08, 0);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.56, 12), std(0x95a4ad, 0.3, 0.85));
      arm.rotation.z = Math.PI / 2;
      arm.position.set(0.2, -0.3, 0);
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.62, 18), std(0x28353f, 0.75));
      grip.position.set(-0.08, -0.62, 0);
      g.add(roller, bar, arm, grip);
      animate = (t) => {
        roller.rotation.x = t * 2.8;
      };
      break;
    }

    // 23: Kaska
    case 23: {
      const yellow = phys(0xf5c922, 0.24, 0.05, 0.75);
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.66, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2),
        yellow,
      );
      dome.position.y = -0.14;
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.78, 0.1, 32), yellow);
      brim.position.y = -0.14;
      const ridge = new THREE.Mesh(roundedBox(0.24, 0.22, 1.18, 0.06), std(0xffdf5e, 0.28));
      ridge.position.y = 0.4;
      g.add(dome, brim, ridge);
      animate = (t) => {
        dome.rotation.y = Math.sin(t * 1.4) * 0.2;
        brim.rotation.y = Math.sin(t * 1.4) * 0.2;
        ridge.rotation.y = Math.sin(t * 1.4) * 0.2;
      };
      break;
    }

    // 24: Anker bolt
    case 24:
    default: {
      const steel = phys(0xb2c0ca, 0.22, 0.9, 0.35);
      const gold = phys(0xdba42d, 0.28, 0.85, 0.4);
      const makeBolt = (x: number, rz: number) => {
        const b = new THREE.Group();
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.25, 18), steel);
        const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.42, 18), gold);
        sleeve.position.y = -0.16;
        const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 6), steel);
        nut.position.y = 0.62;
        b.add(shaft, sleeve, nut);
        b.position.x = x;
        b.rotation.z = rz;
        return b;
      };
      const b1 = makeBolt(-0.28, 0.22);
      const b2 = makeBolt(0.28, -0.22);
      g.add(b1, b2);
      animate = (t) => {
        b1.position.y = Math.sin(t * 2.2) * 0.08;
        b2.position.y = Math.sin(t * 2.2 + 1.6) * 0.08;
      };
      break;
    }
  }

  return { group: g, animate };
}

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class Hardware3DEngine {
  public canvas: HTMLCanvasElement;
  public isSoftwareGl: boolean;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private envRT: THREE.WebGLRenderTarget;
  private shadowGeo: THREE.PlaneGeometry;
  private shadowTex: THREE.CanvasTexture;
  private tools: BuiltTool[] = [];
  private raycaster = new THREE.Raycaster();
  private pointerNDC = new THREE.Vector2();
  private vw = window.innerWidth;
  private vh = window.innerHeight;
  private toolOwnerMap = new Map<THREE.Object3D, number>();

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.isSoftwareGl = detectSoftwareGl();

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !this.isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight(0xf6f9ff, 0x3b332d, 0.72);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff7ea, 1.35);
    key.position.set(-1.4, 2.2, 2.6);
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0xb7dcff, 0.55);
    rim.position.set(1.8, -0.5, -1.6);
    this.scene.add(rim);

    this.camera = new THREE.PerspectiveCamera(45, 1, 10, 8000);

    this.shadowGeo = new THREE.PlaneGeometry(1.75, 1.75);
    this.shadowTex = makeShadowTexture();

    for (let i = 0; i < HARDWARE_COUNT; i++) {
      const { group, animate } = buildToolModel(i);
      group.rotation.order = 'ZYX';
      group.visible = false;

      const shadowMat = new THREE.MeshBasicMaterial({
        map: this.shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.42,
      });
      const shadow = new THREE.Mesh(this.shadowGeo, shadowMat);
      shadow.renderOrder = -1;
      shadow.visible = false;

      group.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          this.toolOwnerMap.set(obj, i);
        }
      });

      this.scene.add(group);
      this.scene.add(shadow);
      this.tools.push({
        id: i,
        root: group,
        shadow,
        mats: collectMats(group),
        animate,
      });
    }

    this.resize(window.innerWidth, window.innerHeight);

    canvas.addEventListener('webglcontextlost', this.handleContextLost, false);
    canvas.addEventListener('webglcontextrestored', this.handleContextRestored, false);
  }

  private handleContextLost = (e: Event) => e.preventDefault();
  private handleContextRestored = () => this.resize(this.vw, this.vh);

  public resize(vw: number, vh: number): void {
    this.vw = Math.max(1, vw);
    this.vh = Math.max(1, vh);
    const maxPR = this.vw < 820 ? 1.75 : 2;
    const pr = this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, maxPR);

    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(this.vw, this.vh, false);
    this.canvas.style.width = '100vw';
    this.canvas.style.height = `${this.vh}px`;

    const D = clamp(1500 * Math.min(this.vw / 1440, this.vh / 900), 1000, 2200);
    this.camera.fov = 2 * Math.atan((this.vh / 2) / D) * (180 / Math.PI);
    this.camera.aspect = this.vw / this.vh;
    this.camera.near = 10;
    this.camera.far = 4 * D;
    this.camera.position.set(0, 0, D);
    this.camera.updateProjectionMatrix();
  }

  public setToolState(id: number, st: ToolScreenState, timeSec: number, animateInternal: boolean): void {
    const tool = this.tools[id];
    if (!tool) return;
    if (st.op <= 0.01) {
      tool.root.visible = false;
      tool.shadow.visible = false;
      return;
    }

    if (animateInternal) {
      tool.animate(timeSec + id * 0.43);
    }

    const scaleBase = st.h / 1.85;
    const wx = st.x - this.vw / 2;
    const wy = this.vh / 2 - st.y;

    tool.root.position.set(wx, wy, st.z);
    tool.root.scale.set(scaleBase * st.sx, scaleBase * st.sy, scaleBase);
    tool.root.rotation.set(
      (st.rx * Math.PI) / 180,
      (st.ry * Math.PI) / 180,
      (-st.rz * Math.PI) / 180,
      'ZYX',
    );

    for (const m of tool.mats) {
      m.opacity = st.op;
    }
    tool.root.visible = true;

    const shOp = 0.42 * st.op * st.shadow;
    if (shOp > 0.01) {
      tool.shadow.position.set(wx, wy - 0.14 * st.h, st.z - 0.38 * st.h);
      tool.shadow.scale.setScalar(scaleBase * 0.92);
      tool.shadow.material.opacity = shOp;
      tool.shadow.visible = true;
    } else {
      tool.shadow.visible = false;
    }
  }

  public hideAll(): void {
    for (const t of this.tools) {
      t.root.visible = false;
      t.shadow.visible = false;
    }
  }

  public hitTest(clientX: number, clientY: number): number | null {
    this.pointerNDC.x = (clientX / this.vw) * 2 - 1;
    this.pointerNDC.y = -(clientY / this.vh) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);

    const targets: THREE.Object3D[] = [];
    for (const t of this.tools) {
      if (t.root.visible && t.mats[0]?.opacity > 0.2) {
        t.root.traverse((o) => {
          if ((o as THREE.Mesh).isMesh) targets.push(o);
        });
      }
    }
    const hits = this.raycaster.intersectObjects(targets, false);
    if (hits.length > 0) {
      return this.toolOwnerMap.get(hits[0].object) ?? null;
    }
    return null;
  }

  public render(): void {
    this.renderer.render(this.scene, this.camera);
  }

  public getContext(): WebGLRenderingContext | WebGL2RenderingContext {
    return this.renderer.getContext();
  }

  public dispose(): void {
    this.canvas.removeEventListener('webglcontextlost', this.handleContextLost);
    this.canvas.removeEventListener('webglcontextrestored', this.handleContextRestored);
    this.shadowGeo.dispose();
    this.shadowTex.dispose();
    this.envRT.dispose();
    this.tools.forEach((t) => {
      t.root.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          (o as THREE.Mesh).geometry.dispose();
        }
      });
      t.mats.forEach((m) => m.dispose());
      t.shadow.material.dispose();
    });
    this.renderer.dispose();
  }
}
