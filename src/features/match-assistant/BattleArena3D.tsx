import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Box,
  Eye,
  EyeOff,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { Champion } from '../../core/types/index.ts';
import type {
  CombatActionFrame,
  CombatDamagePopup,
  CombatSimulationResult,
  CombatUnitFrame,
} from '../../core/types/combat-sim.ts';

export type ArenaCameraPreset = 'tilted' | 'topdown';

export interface BattleArena3DProps {
  simulation: CombatSimulationResult;
  championMap: Map<string, Champion>;
  cameraPreset: ArenaCameraPreset;
  onWebGLFallback?: (reasonVi: string) => void;
}

const SPEED_OPTIONS = [0.5, 1, 2] as const;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function toWorldX(x: number): number {
  return (x - 500) / 36;
}

function toWorldZ(y: number): number {
  return (y - 210) / 36;
}

function toWorldY(z: number | undefined): number {
  return Math.max(0, (z ?? 0) / 28);
}

function hexForDamage(
  kind: CombatActionFrame['kind'],
  dmgType?: CombatActionFrame['damageType'],
  vfxKind?: CombatActionFrame['vfxKind'],
): number {
  if (vfxKind === 'undying_flame') return 0xf97316;
  if (vfxKind === 'windwall') return 0x2dd4bf;
  if (vfxKind === 'stasis_gold' || vfxKind === 'revive_wings') return 0xfacc15;
  if (vfxKind === 'execute_mark') return 0xf43f5e;
  if (vfxKind === 'hook') return 0xf59e0b;
  if (vfxKind === 'lightning_chain') return 0x818cf8;
  if (vfxKind === 'heal_pillar' || kind === 'heal') return 0x34d399;
  if (vfxKind === 'shield_dome' || kind === 'shield') return 0xfbbf24;
  if (dmgType === 'magic') return 0x38bdf8;
  if (dmgType === 'true') return 0xffffff;
  return 0xfb923c;
}

function popupColorCss(kind: CombatDamagePopup['kind']): string {
  if (kind === 'magic') return '#38bdf8';
  if (kind === 'true') return '#ffffff';
  if (kind === 'heal') return '#34d399';
  if (kind === 'shield') return '#fbbf24';
  return '#fb923c';
}

function createFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 1024, 512);
    grad.addColorStop(0, '#091a2a');
    grad.addColorStop(0.5, '#0c1528');
    grad.addColorStop(1, '#22101d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 512);

    // Lưới chiến thuật tinh tế trên mặt sàn 3D
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.11)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= 1024; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }
    for (let y = 0; y <= 512; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1024, y);
      ctx.stroke();
    }

    // Dòng sông trung tâm
    const river = ctx.createLinearGradient(470, 0, 554, 0);
    river.addColorStop(0, 'rgba(56, 189, 248, 0)');
    river.addColorStop(0.5, 'rgba(56, 189, 248, 0.18)');
    river.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = river;
    ctx.fillRect(470, 0, 84, 512);

    // Vòng chiến tuyến trung tâm
    ctx.strokeStyle = 'rgba(129, 140, 248, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(512, 256, 128, 0, Math.PI * 2);
    ctx.stroke();

    // Vùng sân Đội Ta (trái) & Đội Địch (phải)
    ctx.strokeStyle = 'rgba(20, 184, 166, 0.32)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(210, 256, 130, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(244, 63, 94, 0.32)';
    ctx.beginPath();
    ctx.arc(814, 256, 130, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPortraitTexture(
  nameVi: string,
  team: 'ally' | 'enemy',
  iconUrl?: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const drawFrame = (img?: HTMLImageElement) => {
    if (!ctx) return;
    ctx.clearRect(0, 0, 160, 160);
    ctx.save();
    ctx.beginPath();
    ctx.arc(80, 80, 70, 0, Math.PI * 2);
    ctx.clip();

    if (img) {
      ctx.drawImage(img, 10, 10, 140, 140);
    } else {
      ctx.fillStyle = team === 'ally' ? '#0f293a' : '#321322';
      ctx.fillRect(0, 0, 160, 160);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 48px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(nameVi.slice(0, 2).toUpperCase(), 80, 84);
    }
    ctx.restore();

    ctx.beginPath();
    ctx.arc(80, 80, 71, 0, Math.PI * 2);
    ctx.lineWidth = 8;
    ctx.strokeStyle = team === 'ally' ? '#2dd4bf' : '#fb7185';
    ctx.stroke();
    tex.needsUpdate = true;
  };

  drawFrame();

  if (iconUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => drawFrame(img);
    img.src = iconUrl;
  }

  return tex;
}

interface UnitRig {
  root: THREE.Group;
  body: THREE.Group;
  pedestalMat: THREE.MeshStandardMaterial;
  portraitSprite: THREE.Sprite;
  portraitMat: THREE.SpriteMaterial;
  portraitTex: THREE.CanvasTexture;
  shadowDisc: THREE.Mesh;
  shieldDome: THREE.Mesh;
  undyingRing: THREE.Mesh;
  stasisShell: THREE.Mesh;
  ccHalo: THREE.Mesh;
  windwallMesh: THREE.Mesh;
  shredRing: THREE.Mesh;
  empowerRing: THREE.Mesh;
}

interface ProjectedHudUnit {
  key: string;
  screenX: number;
  screenY: number;
  visible: boolean;
  unit: CombatUnitFrame;
}

interface ProjectedOverlayItem {
  key: string;
  screenX: number;
  screenY: number;
  text: string;
  color: string;
  isLabel?: boolean;
  isUlt?: boolean;
}

function disposeObject3D(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        const sm = m as THREE.MeshStandardMaterial;
        if (sm.map) sm.map.dispose();
        m.dispose();
      }
    }
  });
}

function buildActionVfxMesh(
  action: CombatActionFrame,
  progress: number,
): THREE.Object3D {
  const group = new THREE.Group();
  const colorHex = hexForDamage(action.kind, action.damageType, action.vfxKind);
  const vfx = action.vfxKind ?? (action.kind === 'auto' ? 'auto_projectile' : 'slash');

  const from = new THREE.Vector3(toWorldX(action.fromX), 1.15, toWorldZ(action.fromY));
  const to = new THREE.Vector3(toWorldX(action.toX), 1.15, toWorldZ(action.toY));
  const dir = new THREE.Vector3().subVectors(to, from);
  const dist = Math.max(0.2, dir.length());

  if (vfx === 'laser' || vfx === 'hook') {
    const mid = new THREE.Vector3().addVectors(from, to).multiplyScalar(0.5);
    const radius = vfx === 'laser' ? (action.kind === 'ult' ? 0.22 : 0.14) : 0.08;
    const beamLen = vfx === 'hook' ? dist * Math.sin(Math.min(1, progress) * Math.PI) : dist;
    const geo = new THREE.CylinderGeometry(radius, radius, Math.max(0.15, beamLen), 10);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: vfx === 'laser' ? 0.85 * (1 - progress * 0.45) : 0.92,
    });
    const beam = new THREE.Mesh(geo, mat);
    beam.position.copy(vfx === 'hook' ? from.clone().lerp(to, Math.sin(progress * Math.PI) * 0.5) : mid);
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    group.add(beam);

    if (vfx === 'hook') {
      const tipPos = from.clone().lerp(to, Math.sin(progress * Math.PI));
      const claw = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.28, 0),
        new THREE.MeshBasicMaterial({ color: 0xfef08a }),
      );
      claw.position.copy(tipPos);
      group.add(claw);
    }
    return group;
  }

  if (vfx === 'lightning_chain') {
    const pts: THREE.Vector3[] = [];
    const segs = 6;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const p = from.clone().lerp(to, t);
      if (i > 0 && i < segs) {
        const zig = i % 2 === 0 ? 0.42 : -0.42;
        p.y += Math.abs(zig) * 0.65;
        p.z += zig;
      }
      pts.push(p);
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 14, 0.08, 6, false),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.95 - progress * 0.45,
      }),
    );
    group.add(tube);
    return group;
  }

  if (vfx === 'aoe_ring' || vfx === 'slam_knockup') {
    const scale = 0.6 + progress * (vfx === 'slam_knockup' ? 2.4 : 2.0);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(scale, 0.09, 8, 28),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: Math.max(0.15, 0.92 - progress * 0.72),
      }),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(to.x, 0.14, to.z);
    group.add(ring);

    if (vfx === 'slam_knockup') {
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.85, 2.2 * (1 - progress * 0.3), 12, 1, true),
        new THREE.MeshBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: Math.max(0.1, 0.55 - progress * 0.45),
          side: THREE.DoubleSide,
        }),
      );
      pillar.position.set(to.x, 1.1, to.z);
      group.add(pillar);
    }
    return group;
  }

  if (vfx === 'heal_pillar' || vfx === 'undying_flame' || vfx === 'stasis_gold') {
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.78, 2.8, 14, 1, true),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.45 * (1 - progress * 0.3),
        side: THREE.DoubleSide,
      }),
    );
    col.position.set(to.x, 1.4, to.z);
    group.add(col);
    return group;
  }

  if (vfx === 'shield_dome') {
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(1.15 + progress * 0.2, 16, 12),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.28 * (1 - progress * 0.4),
        wireframe: true,
      }),
    );
    dome.position.set(to.x, 1.1, to.z);
    group.add(dome);
    return group;
  }

  if (vfx === 'windwall') {
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 2.1, 3.2),
      new THREE.MeshBasicMaterial({
        color: 0x2dd4bf,
        transparent: true,
        opacity: 0.5,
      }),
    );
    const mid = from.clone().lerp(to, 0.32);
    wall.position.set(mid.x, 1.1, mid.z);
    group.add(wall);
    return group;
  }

  if (vfx === 'revive_wings') {
    for (const side of [-1, 1]) {
      const wing = new THREE.Mesh(
        new THREE.ConeGeometry(0.45, 1.8, 4),
        new THREE.MeshBasicMaterial({
          color: 0xfef08a,
          transparent: true,
          opacity: 0.75,
        }),
      );
      wing.position.set(to.x + side * 0.75, 1.5, to.z - 0.2);
      wing.rotation.z = side * -0.55;
      group.add(wing);
    }
    return group;
  }

  if (vfx === 'execute_mark') {
    for (const angle of [Math.PI / 4, -Math.PI / 4]) {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.14, 0.14),
        new THREE.MeshBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: 0.92,
        }),
      );
      bar.position.set(to.x, 2.4 - progress * 0.7, to.z);
      bar.rotation.z = angle;
      group.add(bar);
    }
    return group;
  }

  if (vfx === 'slash') {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(1.1, 0.11, 8, 18, Math.PI * 1.05),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.9 - progress * 0.5,
      }),
    );
    arc.rotation.x = Math.PI / 2;
    arc.rotation.z = progress * Math.PI * 1.1;
    arc.position.set(to.x, 1.05, to.z);
    group.add(arc);
    return group;
  }

  // auto_projectile, orb, boomerang
  const travelT =
    vfx === 'boomerang'
      ? progress < 0.5
        ? progress * 2
        : (1 - progress) * 2
      : progress;
  const pos = from.clone().lerp(to, travelT);
  pos.y += Math.sin(travelT * Math.PI) * 0.65;

  const orbRadius = vfx === 'orb' || vfx === 'boomerang' ? 0.3 : 0.17;
  const projectile = new THREE.Mesh(
    new THREE.SphereGeometry(orbRadius, 12, 10),
    new THREE.MeshBasicMaterial({
      color: vfx === 'boomerang' && progress >= 0.5 ? 0xffffff : colorHex,
    }),
  );
  projectile.position.copy(pos);
  group.add(projectile);
  return group;
}

export const BattleArena3D: React.FC<BattleArena3DProps> = ({
  simulation,
  championMap,
  cameraPreset,
  onWebGLFallback,
}) => {
  const frames = simulation.frames ?? [];
  const maxTime = frames.length > 0 ? frames[frames.length - 1].timeSec : simulation.durationSec;

  const [playTimeSec, setPlayTimeSec] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<(typeof SPEED_OPTIONS)[number]>(1);
  const [showLabels, setShowLabels] = useState(true);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);

  // Trạng thái camera quỹ đạo 3D (kéo xoay & zoom mượt trên iPad/PC)
  const orbitRef = useRef({
    azimuth: 0,
    polar: cameraPreset === 'topdown' ? 0.28 : 0.82,
    distance: cameraPreset === 'topdown' ? 21 : 18.8,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  // Tham chiếu đối tượng Three.js sống xuyên suốt mount
  const threeRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    rigs: Map<string, UnitRig>;
    vfxRoot: THREE.Group;
    floorTex: THREE.CanvasTexture;
  } | null>(null);

  const [projectedHud, setProjectedHud] = useState<ProjectedHudUnit[]>([]);
  const [projectedPopups, setProjectedPopups] = useState<ProjectedOverlayItem[]>([]);

  // Cập nhật góc camera mượt khi đổi preset 3D Nghiêng / 3D Trên Cao
  useEffect(() => {
    orbitRef.current.polar = cameraPreset === 'topdown' ? 0.28 : 0.82;
    orbitRef.current.distance = cameraPreset === 'topdown' ? 21 : 18.8;
    orbitRef.current.azimuth = 0;
  }, [cameraPreset]);

  // Reset thời gian phát khi đổi kịch bản
  useEffect(() => {
    setPlayTimeSec(0);
    setIsPlaying(true);
    lastTsRef.current = null;
  }, [simulation]);

  // Vòng lặp thời gian 60fps
  useEffect(() => {
    if (!isPlaying || maxTime <= 0) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastTsRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (lastTsRef.current === null) lastTsRef.current = now;
      const dtSec = Math.min(0.1, (now - lastTsRef.current) / 1000) * speed;
      lastTsRef.current = now;

      setPlayTimeSec((prev) => {
        const next = prev + dtSec;
        if (next >= maxTime) {
          setIsPlaying(false);
          return maxTime;
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastTsRef.current = null;
    };
  }, [isPlaying, speed, maxTime]);

  // Nội suy 3D (x, y, z, hp, shield) giữa 2 frame 0.25s liền kề
  const view = useMemo(() => {
    if (frames.length === 0) return null;
    let idx = 0;
    while (idx + 1 < frames.length && frames[idx + 1].timeSec <= playTimeSec) {
      idx++;
    }
    const f0 = frames[idx];
    const f1 = frames[Math.min(frames.length - 1, idx + 1)];
    const span = Math.max(0.0001, f1.timeSec - f0.timeSec);
    const alpha = f1 === f0 ? 0 : Math.max(0, Math.min(1, (playTimeSec - f0.timeSec) / span));

    const f1Map = new Map(f1.units.map((u) => [`${u.team}-${u.slotIndex}`, u]));
    const units: CombatUnitFrame[] = f0.units.map((u0) => {
      const u1 = f1Map.get(`${u0.team}-${u0.slotIndex}`) ?? u0;
      return {
        ...u1,
        x: lerp(u0.x, u1.x, alpha),
        y: lerp(u0.y, u1.y, alpha),
        z: lerp(u0.z ?? 0, u1.z ?? 0, alpha),
        hp: Math.round(lerp(u0.hp, u1.hp, alpha)),
        shield: Math.round(lerp(u0.shield, u1.shield, alpha)),
        alive: alpha < 0.85 ? u0.alive : u1.alive,
      };
    });

    const activeFrame = alpha > 0.15 ? f1 : f0;
    return {
      units,
      actions: activeFrame.actions,
      popups: activeFrame.popups,
      progress: alpha,
    };
  }, [frames, playTimeSec]);

  // Khởi tạo WebGLRenderer & Scene 3D (có fallback an toàn + dispose triệt để chống rò VRAM iPad Safari — S7)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      onWebGLFallback?.('Trình duyệt không hỗ trợ WebGL 3D — tự chuyển sang Sân Đấu 2D.');
      return;
    }

    const width = Math.max(320, container.clientWidth);
    const height = Math.max(260, container.clientHeight || 390);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x060b16, 1);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.touchAction = 'none';
    container.innerHTML = '';
    container.appendChild(canvas);

    const handleContextLost = (ev: Event) => {
      ev.preventDefault();
      onWebGLFallback?.('Ngữ cảnh đồ họa WebGL bị gián đoạn — tự chuyển sang Sân Đấu 2D.');
    };
    canvas.addEventListener('webglcontextlost', handleContextLost, false);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x060b16, 0.014);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.5, 120);

    // Ánh sáng 3D MOBA (key warm + cyan ally rim + crimson enemy rim)
    scene.add(new THREE.AmbientLight(0xcbd5e1, 0.85));
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
    dirLight.position.set(4, 18, 10);
    scene.add(dirLight);
    const allyLight = new THREE.PointLight(0x14b8a6, 1.4, 28);
    allyLight.position.set(-10, 5, 0);
    scene.add(allyLight);
    const enemyLight = new THREE.PointLight(0xf43f5e, 1.4, 28);
    enemyLight.position.set(10, 5, 0);
    scene.add(enemyLight);

    // Mặt sàn Sân Đấu 3D có viền phát sáng
    const floorTex = createFloorTexture();
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(27.5, 0.4, 12.6),
      new THREE.MeshStandardMaterial({
        map: floorTex,
        roughness: 0.72,
        metalness: 0.18,
      }),
    );
    floor.position.set(0, -0.22, 0);
    scene.add(floor);

    const borderMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.35,
    });
    const borderGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(27.55, 0.44, 12.65));
    scene.add(new THREE.LineSegments(borderGeo, borderMat));

    // Dựng giàn 3D cho từng tướng trong trận
    const rigs = new Map<string, UnitRig>();
    const initialUnits = frames[0]?.units ?? [];
    const scaleFactor = simulation.mode === '1v1' ? 1.18 : 0.96;

    for (const u of initialUnits) {
      const key = `${u.team}-${u.slotIndex}`;
      const champ = championMap.get(u.championId);
      const root = new THREE.Group();
      const body = new THREE.Group();
      root.add(body);

      // Bóng đổ trên mặt sàn (giữ ở y=0.02 để thấy rõ chiều cao hất tung trục Z!)
      const shadowDisc = new THREE.Mesh(
        new THREE.CircleGeometry(0.85 * scaleFactor, 20),
        new THREE.MeshBasicMaterial({
          color: 0x000000,
          transparent: true,
          opacity: 0.48,
        }),
      );
      shadowDisc.rotation.x = -Math.PI / 2;
      shadowDisc.position.y = 0.02;
      root.add(shadowDisc);

      // Bệ tướng 3D phát sáng theo đội
      const pedestalMat = new THREE.MeshStandardMaterial({
        color: u.team === 'ally' ? 0x0d9488 : 0xe11d48,
        emissive: u.team === 'ally' ? 0x0f766e : 0x9f1239,
        emissiveIntensity: 0.55,
        roughness: 0.35,
        metalness: 0.4,
      });
      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(0.68 * scaleFactor, 0.82 * scaleFactor, 0.24, 24),
        pedestalMat,
      );
      pedestal.position.y = 0.14;
      body.add(pedestal);

      // Chân dung tướng 3D luôn hướng mặt về camera
      const portraitTex = createPortraitTexture(u.nameVi, u.team, champ?.avatarUrl);
      const portraitMat = new THREE.SpriteMaterial({
        map: portraitTex,
        transparent: true,
      });
      const portraitSprite = new THREE.Sprite(portraitMat);
      portraitSprite.scale.set(1.55 * scaleFactor, 1.55 * scaleFactor, 1);
      portraitSprite.position.y = 1.25 * scaleFactor;
      body.add(portraitSprite);

      // Quả cầu Lá chắn năng lượng 3D
      const shieldDome = new THREE.Mesh(
        new THREE.SphereGeometry(1.12 * scaleFactor, 16, 12),
        new THREE.MeshBasicMaterial({
          color: 0xfbbf24,
          transparent: true,
          opacity: 0.22,
          wireframe: true,
        }),
      );
      shieldDome.position.y = 1.1 * scaleFactor;
      shieldDome.visible = false;
      body.add(shieldDome);

      // Vòng lửa Bất tử 3D (Tryndamere / Kayle / Kindred R)
      const undyingRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.05 * scaleFactor, 0.11, 8, 24),
        new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.9 }),
      );
      undyingRing.rotation.x = Math.PI / 2;
      undyingRing.position.y = 0.42;
      undyingRing.visible = false;
      body.add(undyingRing);

      // Tượng vàng Đồng Hồ Cát 3D
      const stasisShell = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.1 * scaleFactor, 1),
        new THREE.MeshStandardMaterial({
          color: 0xfacc15,
          emissive: 0xca8a04,
          emissiveIntensity: 0.5,
          transparent: true,
          opacity: 0.55,
          metalness: 0.8,
          roughness: 0.2,
        }),
      );
      stasisShell.position.y = 1.1 * scaleFactor;
      stasisShell.visible = false;
      body.add(stasisShell);

      // Vòng Choáng tím quay trên đầu
      const ccHalo = new THREE.Mesh(
        new THREE.TorusGeometry(0.62 * scaleFactor, 0.08, 8, 20),
        new THREE.MeshBasicMaterial({ color: 0xc084fc }),
      );
      ccHalo.rotation.x = Math.PI / 2;
      ccHalo.position.y = 2.15 * scaleFactor;
      ccHalo.visible = false;
      body.add(ccHalo);

      // Tường Gió 3D Yasuo
      const windwallMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 2.1, 3.0),
        new THREE.MeshBasicMaterial({
          color: 0x2dd4bf,
          transparent: true,
          opacity: 0.45,
        }),
      );
      windwallMesh.position.set(u.team === 'ally' ? 1.45 : -1.45, 1.05, 0);
      windwallMesh.visible = false;
      body.add(windwallMesh);

      // Vòng vỡ giáp Rìu Đen & Sẵn Sàng Tấn Công
      const shredRing = new THREE.Mesh(
        new THREE.RingGeometry(0.88 * scaleFactor, 1.04 * scaleFactor, 20),
        new THREE.MeshBasicMaterial({
          color: 0xf97316,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.75,
        }),
      );
      shredRing.rotation.x = -Math.PI / 2;
      shredRing.position.y = 0.05;
      shredRing.visible = false;
      root.add(shredRing);

      const empowerRing = new THREE.Mesh(
        new THREE.RingGeometry(1.06 * scaleFactor, 1.2 * scaleFactor, 20),
        new THREE.MeshBasicMaterial({
          color: 0xfef08a,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.75,
        }),
      );
      empowerRing.rotation.x = -Math.PI / 2;
      empowerRing.position.y = 0.06;
      empowerRing.visible = false;
      root.add(empowerRing);

      scene.add(root);
      rigs.set(key, {
        root,
        body,
        pedestalMat,
        portraitSprite,
        portraitMat,
        portraitTex,
        shadowDisc,
        shieldDome,
        undyingRing,
        stasisShell,
        ccHalo,
        windwallMesh,
        shredRing,
        empowerRing,
      });
    }

    const vfxRoot = new THREE.Group();
    scene.add(vfxRoot);

    threeRef.current = {
      renderer,
      scene,
      camera,
      rigs,
      vfxRoot,
      floorTex,
    };

    const handleResize = () => {
      if (!mountRef.current) return;
      const w = Math.max(320, mountRef.current.clientWidth);
      const h = Math.max(260, mountRef.current.clientHeight || 390);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      disposeObject3D(vfxRoot);
      disposeObject3D(scene);
      floorTex.dispose();
      for (const rig of rigs.values()) {
        rig.portraitTex.dispose();
      }
      renderer.dispose();
      threeRef.current = null;
    };
  }, [simulation, championMap, frames, onWebGLFallback]);

  // Cập nhật tọa độ 3D, hiệu ứng VFX & chiếu HUD 2D mỗi khi playTimeSec / camera thay đổi
  useEffect(() => {
    const ctx = threeRef.current;
    const container = mountRef.current;
    if (!ctx || !view || !container) return;

    const { renderer, scene, camera, rigs, vfxRoot } = ctx;
    const orb = orbitRef.current;

    // Đặt camera quỹ đạo 3D
    const camX = orb.distance * Math.sin(orb.polar) * Math.sin(orb.azimuth);
    const camY = Math.max(2.5, orb.distance * Math.cos(orb.polar));
    const camZ = orb.distance * Math.sin(orb.polar) * Math.cos(orb.azimuth);
    camera.position.set(camX, camY, camZ);
    camera.lookAt(0, 0.7, 0);
    camera.updateMatrixWorld();

    // Cập nhật toàn bộ giàn tướng 3D
    const width = container.clientWidth || 720;
    const height = container.clientHeight || 390;
    const nextHud: ProjectedHudUnit[] = [];

    for (const u of view.units) {
      const key = `${u.team}-${u.slotIndex}`;
      const rig = rigs.get(key);
      if (!rig) continue;

      const wx = toWorldX(u.x);
      const wz = toWorldZ(u.y);
      const wy = toWorldY(u.z);

      rig.root.position.set(wx, 0, wz);
      rig.body.position.y = u.alive ? wy : -0.3;
      rig.portraitMat.opacity = !u.alive ? 0.25 : u.untargetable ? 0.48 : 1.0;
      rig.shadowDisc.scale.setScalar(Math.max(0.45, 1 - wy * 0.14));

      rig.shieldDome.visible = u.alive && (u.shield > 0 || Boolean(u.crownShield));
      rig.undyingRing.visible = u.alive && Boolean(u.undying);
      rig.stasisShell.visible = u.alive && (u.stasis || u.reviving);
      rig.ccHalo.visible = u.alive && u.cc;
      rig.ccHalo.rotation.z = playTimeSec * 4.5;
      rig.windwallMesh.visible = u.alive && Boolean(u.windwall);
      rig.windwallMesh.position.x = u.facingRight ? 1.45 : -1.45;
      rig.shredRing.visible = u.alive && (u.armorShredPct ?? 0) > 0;
      rig.empowerRing.visible = u.alive && Boolean(u.empowerVulnerable);

      // Chiếu tọa độ đầu tướng sang tọa độ pixel cho thanh máu sắc nét
      const headPos = new THREE.Vector3(wx, wy + 2.55, wz);
      headPos.project(camera);
      const sx = (headPos.x * 0.5 + 0.5) * width;
      const sy = (-headPos.y * 0.5 + 0.5) * height;
      nextHud.push({
        key,
        screenX: sx,
        screenY: sy,
        visible: headPos.z < 1 && sx > -40 && sx < width + 40 && sy > -30 && sy < height + 30,
        unit: u,
      });
    }

    // Dựng lại VFX 3D của nhịp hiện tại và giải phóng mesh cũ
    while (vfxRoot.children.length > 0) {
      const child = vfxRoot.children[0];
      vfxRoot.remove(child);
      disposeObject3D(child);
    }

    const overlays: ProjectedOverlayItem[] = [];
    const seenLabels = new Set<string>();

    view.actions.forEach((act, idx) => {
      const mesh = buildActionVfxMesh(act, view.progress);
      vfxRoot.add(mesh);

      if (showLabels && act.labelVi && !seenLabels.has(act.labelVi)) {
        seenLabels.add(act.labelVi);
        const labelWorld = new THREE.Vector3(
          toWorldX((act.fromX + act.toX) * 0.5),
          2.25 + (idx % 3) * 0.35 + view.progress * 0.45,
          toWorldZ((act.fromY + act.toY) * 0.5),
        );
        labelWorld.project(camera);
        if (labelWorld.z < 1) {
          overlays.push({
            key: `lbl-${idx}-${act.labelVi}`,
            screenX: (labelWorld.x * 0.5 + 0.5) * width,
            screenY: (-labelWorld.y * 0.5 + 0.5) * height,
            text: act.labelVi,
            color: `#${hexForDamage(act.kind, act.damageType, act.vfxKind)
              .toString(16)
              .padStart(6, '0')}`,
            isLabel: true,
            isUlt: act.kind === 'ult',
          });
        }
      }
    });

    view.popups.forEach((p, idx) => {
      const popWorld = new THREE.Vector3(
        toWorldX(p.x) + ((idx % 3) - 1) * 0.35,
        2.1 + view.progress * 1.15,
        toWorldZ(p.y),
      );
      popWorld.project(camera);
      if (popWorld.z < 1) {
        overlays.push({
          key: `pop-${idx}`,
          screenX: (popWorld.x * 0.5 + 0.5) * width,
          screenY: (-popWorld.y * 0.5 + 0.5) * height,
          text: `${p.kind === 'heal' || p.kind === 'shield' ? '+' : '-'}${p.amount}`,
          color: popupColorCss(p.kind),
          isUlt: p.isUlt,
        });
      }
    });

    renderer.render(scene, camera);
    setProjectedHud(nextHud);
    setProjectedPopups(overlays);
  }, [view, playTimeSec, showLabels, cameraPreset]);

  // Tương tác kéo xoay camera 3D & zoom mượt
  const rerenderNow = () => {
    setPlayTimeSec((t) => t);
    const ctx = threeRef.current;
    if (!ctx) return;
    const orb = orbitRef.current;
    const camX = orb.distance * Math.sin(orb.polar) * Math.sin(orb.azimuth);
    const camY = Math.max(2.5, orb.distance * Math.cos(orb.polar));
    const camZ = orb.distance * Math.sin(orb.polar) * Math.cos(orb.azimuth);
    ctx.camera.position.set(camX, camY, camZ);
    ctx.camera.lookAt(0, 0.7, 0);
    ctx.renderer.render(ctx.scene, ctx.camera);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    orbitRef.current.dragging = true;
    orbitRef.current.lastX = e.clientX;
    orbitRef.current.lastY = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!orbitRef.current.dragging) return;
    const dx = e.clientX - orbitRef.current.lastX;
    const dy = e.clientY - orbitRef.current.lastY;
    orbitRef.current.lastX = e.clientX;
    orbitRef.current.lastY = e.clientY;
    orbitRef.current.azimuth -= dx * 0.008;
    orbitRef.current.polar = Math.max(0.22, Math.min(1.22, orbitRef.current.polar - dy * 0.006));
    rerenderNow();
  };

  const handlePointerUp = () => {
    orbitRef.current.dragging = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    orbitRef.current.distance = Math.max(
      11,
      Math.min(30, orbitRef.current.distance + e.deltaY * 0.015),
    );
    rerenderNow();
  };

  const adjustZoom = (delta: number) => {
    orbitRef.current.distance = Math.max(11, Math.min(30, orbitRef.current.distance + delta));
    rerenderNow();
  };

  if (!view || frames.length === 0) return null;

  const allyAliveNow = view.units.filter((u) => u.team === 'ally' && u.alive).length;
  const enemyAliveNow = view.units.filter((u) => u.team === 'enemy' && u.alive).length;
  const isFinished = playTimeSec >= maxTime - 0.01;

  return (
    <div className="space-y-2.5 rounded-xl border border-indigo-400/40 bg-[#060b16] p-3">
      {/* Thanh tiêu đề Sân Đấu 3D */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 font-extrabold text-indigo-200">
          <Box className="h-4 w-4 text-sky-400" />
          <span>
            Sân Đấu Giả Lập 3D WebGL ({simulation.mode.toUpperCase()}) ·{' '}
            {cameraPreset === 'topdown' ? 'Góc Trên Cao' : 'Góc Nghiêng MOBA'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
          <button
            type="button"
            onClick={() => setShowLabels((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 transition ${
              showLabels
                ? 'border-sky-400/50 bg-sky-500/20 text-sky-100'
                : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            {showLabels ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
            <span>{showLabels ? 'Đang hiện nhãn chiêu' : 'Đã ẩn nhãn chiêu'}</span>
          </button>

          <button
            type="button"
            onClick={() => adjustZoom(-2.2)}
            title="Phóng to 3D"
            className="rounded-md border border-slate-700 bg-slate-900 p-1 text-slate-300 hover:text-white"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => adjustZoom(2.2)}
            title="Thu nhỏ 3D"
            className="rounded-md border border-slate-700 bg-slate-900 p-1 text-slate-300 hover:text-white"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>

          <span className="rounded-md border border-teal-400/40 bg-teal-500/15 px-2 py-0.5 text-teal-200">
            Đội Ta sống: {allyAliveNow}
          </span>
          <span className="font-mono text-slate-300">
            {playTimeSec.toFixed(2)}s / {maxTime.toFixed(2)}s
          </span>
          <span className="rounded-md border border-rose-400/40 bg-rose-500/15 px-2 py-0.5 text-rose-200">
            Đội Địch sống: {enemyAliveNow}
          </span>
        </div>
      </div>

      {/* Khung WebGL 3D + lớp HUD 3D->2D siêu nét */}
      <div
        className="relative h-[360px] w-full cursor-grab overflow-hidden rounded-xl border border-slate-800 bg-[#060b16] active:cursor-grabbing sm:h-[400px]"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
      >
        <div ref={mountRef} className="h-full w-full" />

        {/* Lớp HUD chiếu 3D->2D: Thanh Máu/Lá Chắn, Nhãn trạng thái & Số sát thương 3 màu */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {projectedHud.map(({ key, screenX, screenY, visible, unit }) => {
            if (!visible) return null;
            const hpPct = Math.max(0, Math.min(100, (unit.hp / Math.max(1, unit.maxHp)) * 100));
            const shieldPct = Math.min(
              100,
              (unit.shield / Math.max(1, unit.maxHp)) * 100,
            );
            const badges: string[] = [];
            if (unit.undying) badges.push('BẤT TỬ');
            if (unit.stasis) badges.push('ĐỒNG HỒ CÁT');
            if (unit.reviving) badges.push('HỒI SINH');
            if (unit.windwall) badges.push('TƯỜNG GIÓ');
            if (unit.untargetable) badges.push('MIỄN CHỈ ĐỊNH');
            if (unit.cc) badges.push((unit.z ?? 0) > 10 ? 'HẤT TUNG' : 'CHOÁNG');
            if ((unit.armorShredPct ?? 0) > 0) badges.push(`-${unit.armorShredPct}% GIÁP`);
            if (unit.empowerVulnerable) badges.push('+8% ST');

            return (
              <div
                key={key}
                style={{
                  transform: `translate(${Math.round(screenX)}px, ${Math.round(screenY)}px) translate(-50%, -100%)`,
                }}
                className={`absolute left-0 top-0 flex flex-col items-center ${
                  unit.alive ? 'opacity-100' : 'opacity-45'
                }`}
              >
                {badges.length > 0 && (
                  <div className="mb-0.5 flex flex-wrap justify-center gap-0.5">
                    {badges.slice(0, 2).map((b) => (
                      <span
                        key={b}
                        className="rounded bg-slate-950/90 px-1 py-[1px] text-[8px] font-black tracking-tight text-amber-200 ring-1 ring-amber-400/50"
                      >
                        {b}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-1 rounded bg-slate-950/85 px-1.5 py-[1px] text-[9px] font-extrabold text-white">
                  <span
                    className={
                      unit.team === 'ally' ? 'text-teal-300' : 'text-rose-300'
                    }
                  >
                    {unit.nameVi}
                  </span>
                  <span className="text-[8px] text-slate-400">Lv{unit.level}</span>
                </div>

                <div className="mt-0.5 h-2 w-16 overflow-hidden rounded-full border border-slate-700 bg-slate-950 shadow">
                  <div className="relative h-full w-full">
                    <div
                      className={`h-full transition-all duration-75 ${
                        unit.team === 'ally' ? 'bg-teal-400' : 'bg-rose-500'
                      }`}
                      style={{ width: `${hpPct}%` }}
                    />
                    {shieldPct > 0 && (
                      <div
                        className="absolute right-0 top-0 h-full bg-amber-300/90"
                        style={{ width: `${Math.min(100, shieldPct)}%` }}
                      />
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {projectedPopups.map((item) => (
            <div
              key={item.key}
              style={{
                transform: `translate(${Math.round(item.screenX)}px, ${Math.round(item.screenY)}px) translate(-50%, -50%)`,
                color: item.color,
              }}
              className={`absolute left-0 top-0 whitespace-nowrap font-extrabold drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)] ${
                item.isLabel
                  ? 'rounded-full border border-white/20 bg-slate-950/85 px-2 py-0.5 text-[9px]'
                  : item.isUlt
                    ? 'text-sm'
                    : 'text-[11px]'
              }`}
            >
              {item.text}
            </div>
          ))}
        </div>

        <div className="pointer-events-none absolute bottom-2 left-2 rounded-md bg-slate-950/75 px-2 py-0.5 text-[10px] text-slate-300">
          Kéo xoay góc nhìn 3D · Cuộn chuột / bấm +/- để phóng to thu nhỏ
        </div>
      </div>

      {/* Thanh điều khiển phát lại 60fps */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            if (isFinished) {
              setPlayTimeSec(0);
              setIsPlaying(true);
            } else {
              setIsPlaying((p) => !p);
            }
          }}
          className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-2.5 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-sky-400"
        >
          {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          <span>{isPlaying ? 'Tạm dừng' : isFinished ? 'Xem lại' : 'Phát'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setPlayTimeSec(0);
            setIsPlaying(true);
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-slate-200 hover:border-slate-500"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Từ đầu</span>
        </button>

        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 p-0.5 text-[11px] font-bold">
          {SPEED_OPTIONS.map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setSpeed(sp)}
              className={`rounded-md px-2 py-1 transition ${
                speed === sp
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {sp}x
            </button>
          ))}
        </div>

        <input
          type="range"
          min={0}
          max={Math.max(0.25, maxTime)}
          step={0.05}
          value={Math.min(playTimeSec, maxTime)}
          onChange={(e) => {
            setIsPlaying(false);
            setPlayTimeSec(Number(e.target.value));
          }}
          aria-label="Tua thời gian giả lập giao tranh 3D"
          className="h-2 min-w-[140px] flex-1 cursor-pointer accent-sky-400"
        />
      </div>

      {/* Chú thích màu sát thương & hiệu ứng 3D */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-400">
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-orange-400" /> Vật lý / Đòn đánh
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-sky-400" /> Phép thuật / Luden
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-white" /> Sát thương chuẩn
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-emerald-400" /> Hồi máu
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-amber-300" /> Lá chắn / Bất tử
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-teal-300" /> Tường Gió / Kéo xích / Hất tung trục Z
        </span>
      </div>
    </div>
  );
};

export default BattleArena3D;
