"use client";

import { useEffect, useRef } from "react";

// ===== 見た目の設定 =====
const CELL = 6; // ドット1マスの大きさ(px)。マスは画面に固定され、鳥がその中を動く
const SCALE = 44; // 鳥の大きさ(モデルの1単位 = 何px か)

// 部位ごとの色と濃さ(濃いほど大きな点になる)
type Material = { color: string; tone: number };
const M = {
  back: { color: "#4d3b2b", tone: 0.82 }, // 背中・頭(夏羽の茶色いまだら)
  belly: { color: "#8a867e", tone: 0.42 }, // お腹(白)
  wing: { color: "#86847e", tone: 0.5 }, // 翼(白)
  tail: { color: "#1f1d1b", tone: 1 }, // 尾(黒)
  beak: { color: "#1f1d1b", tone: 1 },
  eye: { color: "#0f0f0f", tone: 1 },
  comb: { color: "#d8343a", tone: 1 }, // 目の上の赤い肉冠
} satisfies Record<string, Material>;

type Vec = [number, number, number];

// 楕円体(中心・半径・素材)。wing を指定すると、肩を軸に羽ばたく
type Part = {
  c: Vec;
  r: Vec;
  m: Material;
  wing?: { side: 1 | -1; pivot: Vec };
};

// 鳥のモデル(x:前, y:上, z:右)
const BODY: Part = { c: [0, 0, 0], r: [1.55, 0.95, 0.95], m: M.back };
const PARTS: Part[] = [
  BODY, // 胴
  { c: [1.45, 0.62, 0], r: [0.62, 0.58, 0.55], m: M.back }, // 頭
  { c: [2.03, 0.5, 0], r: [0.24, 0.11, 0.12], m: M.beak }, // くちばし
  { c: [1.78, 0.76, 0.42], r: [0.11, 0.11, 0.08], m: M.eye }, // 目(右)
  { c: [1.78, 0.76, -0.42], r: [0.11, 0.11, 0.08], m: M.eye }, // 目(左)
  { c: [1.66, 0.98, 0.28], r: [0.26, 0.09, 0.1], m: M.comb }, // 肉冠(右)
  { c: [1.66, 0.98, -0.28], r: [0.26, 0.09, 0.1], m: M.comb }, // 肉冠(左)
  { c: [-1.75, 0.18, 0], r: [0.72, 0.14, 0.62], m: M.tail }, // 尾
  // 翼:肩(pivot)からの位置で指定
  {
    c: [-0.25, 0, 1.55],
    r: [0.7, 0.1, 1.6],
    m: M.wing,
    wing: { side: 1, pivot: [0.25, 0.42, 0.62] },
  },
  {
    c: [-0.25, 0, -1.55],
    r: [0.7, 0.1, 1.6],
    m: M.wing,
    wing: { side: -1, pivot: [0.25, 0.42, -0.62] },
  },
];

function normalize(v: Vec): Vec {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

// 光の向き(左上手前から)
const LIGHT: Vec = normalize([-0.45, 0.75, 0.5]);

// 3x3 回転行列(行優先)
type Mat = number[];
function mul(a: Mat, b: Mat): Mat {
  const o = new Array(9).fill(0);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 3; k++) o[i * 3 + j] += a[i * 3 + k] * b[k * 3 + j];
  return o;
}
function rotX(a: number): Mat {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [1, 0, 0, 0, c, -s, 0, s, c];
}
function rotY(a: number): Mat {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [c, 0, s, 0, 1, 0, -s, 0, c];
}
function rotZ(a: number): Mat {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [c, -s, 0, s, c, 0, 0, 0, 1];
}
function apply(m: Mat, v: Vec): Vec {
  return [
    m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
    m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
    m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
  ];
}
function transpose(m: Mat): Mat {
  return [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
}

type Pose = {
  x: number; // 画面上の中心
  y: number;
  yaw: number; // 0:右向き, π/2:こちら向き, π:左向き
  pitch: number; // 機首の上下
  roll: number; // 体の傾き
  flap: number; // 翼の角度(上が正)
};

// 1つのマスの中心から奥へ光線を飛ばし、いちばん手前で当たった部位を返す
function trace(o: Vec, d: Vec, flapR: Mat, flapL: Mat) {
  let best = Number.POSITIVE_INFINITY;
  let hitN: Vec | null = null;
  let hitM: Material | null = null;
  for (const p of PARTS) {
    let ro = o;
    let rd = d;
    let back: Mat | null = null;
    if (p.wing) {
      // 光線を「翼の座標」に移す(肩を原点にして、羽ばたきの回転を戻す)
      const m = p.wing.side === 1 ? flapR : flapL;
      const inv = transpose(m);
      ro = apply(inv, [
        o[0] - p.wing.pivot[0],
        o[1] - p.wing.pivot[1],
        o[2] - p.wing.pivot[2],
      ]);
      rd = apply(inv, d);
      back = m;
    }
    const q0: Vec = [
      (ro[0] - p.c[0]) / p.r[0],
      (ro[1] - p.c[1]) / p.r[1],
      (ro[2] - p.c[2]) / p.r[2],
    ];
    const qd: Vec = [rd[0] / p.r[0], rd[1] / p.r[1], rd[2] / p.r[2]];
    const a = qd[0] * qd[0] + qd[1] * qd[1] + qd[2] * qd[2];
    const b = 2 * (q0[0] * qd[0] + q0[1] * qd[1] + q0[2] * qd[2]);
    const c = q0[0] * q0[0] + q0[1] * q0[1] + q0[2] * q0[2] - 1;
    const disc = b * b - 4 * a * c;
    if (disc < 0) continue;
    const t = (-b - Math.sqrt(disc)) / (2 * a);
    if (t <= 0 || t >= best) continue;
    best = t;
    const q: Vec = [q0[0] + t * qd[0], q0[1] + t * qd[1], q0[2] + t * qd[2]];
    let n = normalize([q[0] / p.r[0], q[1] / p.r[1], q[2] / p.r[2]]);
    if (back) n = apply(back, n);
    hitN = n;
    // 胴のお腹側(下半分)は白い羽
    hitM = p === BODY && q[1] * p.r[1] < -0.25 ? M.belly : p.m;
  }
  return hitM && hitN ? { m: hitM, n: hitN } : null;
}

function render(ctx: CanvasRenderingContext2D, pose: Pose) {
  // モデル座標 → 画面座標 の回転(向き→機首→傾き)
  const R = mul(rotY(-pose.yaw), mul(rotZ(pose.pitch), rotX(pose.roll)));
  const Rt = transpose(R);
  const flapR = rotX(-pose.flap);
  const flapL = rotX(pose.flap);
  const lightLocal = apply(Rt, LIGHT);
  const dir = apply(Rt, [0, 0, -1]); // 画面の奥へ向かう光線

  const radius = 3.6 * SCALE;
  const x0 = Math.floor((pose.x - radius) / CELL) * CELL;
  const y0 = Math.floor((pose.y - radius) / CELL) * CELL;
  const x1 = pose.x + radius;
  const y1 = pose.y + radius;

  for (let sy = y0; sy < y1; sy += CELL) {
    for (let sx = x0; sx < x1; sx += CELL) {
      const cx = sx + CELL / 2;
      const cy = sy + CELL / 2;
      // 画面(y下向き)→ モデル空間(y上向き)
      const world: Vec = [(cx - pose.x) / SCALE, -(cy - pose.y) / SCALE, 10];
      const hit = trace(apply(Rt, world), dir, flapR, flapL);
      if (!hit) continue;
      const lambert = Math.max(
        0,
        hit.n[0] * lightLocal[0] +
          hit.n[1] * lightLocal[1] +
          hit.n[2] * lightLocal[2],
      );
      // 暗いところほど大きな点(網点)
      const darkness = hit.m.tone * (1.08 - 0.62 * lambert);
      const size = Math.round(
        Math.max(1.8, Math.min(CELL - 1, CELL * darkness)),
      );
      ctx.fillStyle = hit.m.color;
      ctx.fillRect(
        Math.round(cx - size / 2),
        Math.round(cy - size / 2),
        size,
        size,
      );
    }
  }
}

// 画面全体に重ねた canvas に、カーソル(スマホはタップした場所)を追って飛ぶ雷鳥を描く。
// 立体のモデルを点の大きさ(網点)で描き、進む向きに合わせて体ごと回り込む。
// 本文より後ろに置くので、文字の読みやすさは邪魔しない。
export function Raicho() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let width = 0;
    let height = 0;
    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();

    // 動きを減らす設定:右上で、こちらへ少し振り向いた姿を静止表示
    if (reduced) {
      const still = () => {
        resize();
        ctx.clearRect(0, 0, width, height);
        render(ctx, {
          x: width * 0.76,
          y: height * 0.3,
          yaw: Math.PI * 0.72,
          pitch: 0.05,
          roll: 0,
          flap: 0.55,
        });
      };
      still();
      window.addEventListener("resize", still);
      return () => window.removeEventListener("resize", still);
    }

    const pos = { x: width * 0.76, y: height * 0.3 };
    const vel = { x: 0, y: 0 };
    let target: { x: number; y: number } | null = null;
    let yaw = Math.PI * 0.6;
    let pitch = 0;
    let roll = 0;
    let phase = 0;
    let flapAmp = 0.3;

    const onPointer = (e: PointerEvent) => {
      target = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    window.addEventListener("resize", resize);

    let last = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      // 60fps を 1 とした経過量(rAF の時刻が前後することがあるので 0 未満にしない)
      const dt = Math.min(48, Math.max(0, now - last)) / 16.67;
      last = now;
      const t = now / 1000;

      // 目的地:カーソルの少し上。操作がないときは画面右上をゆっくり周回
      const goal = target
        ? { x: target.x, y: target.y - 70 }
        : {
            x: width * 0.72 + Math.sin(t * 0.35) * width * 0.14,
            y: height * 0.3 + Math.sin(t * 0.7) * height * 0.07,
          };

      // 近づくほど減速する「到着」の動き
      const dx = goal.x - pos.x;
      const dy = goal.y - pos.y;
      const dist = Math.hypot(dx, dy);
      const maxSpeed = 6.5;
      const speed = dist < 180 ? (maxSpeed * dist) / 180 : maxSpeed;
      const wantX = dist > 0.5 ? (dx / dist) * speed : 0;
      const wantY = dist > 0.5 ? (dy / dist) * speed : 0;
      vel.x += (wantX - vel.x) * 0.045 * dt;
      vel.y += (wantY - vel.y) * 0.045 * dt;
      pos.x += vel.x * dt;
      pos.y += vel.y * dt;
      const v = Math.hypot(vel.x, vel.y);

      // 向き:右へ進めば右、左なら左。ほぼ止まったらこちらを向く。
      // 0〜π の間を補間するので、向きを変えるときは正面を通って回り込む
      const yawGoal =
        v < 0.6 ? Math.PI / 2 : vel.x >= 0 ? Math.PI * 0.08 : Math.PI * 0.92;
      yaw += (yawGoal - yaw) * 0.05 * dt;
      // 上昇・下降で機首を上下、少し体を傾ける
      const pitchGoal = Math.max(-0.5, Math.min(0.5, -vel.y * 0.09));
      pitch += (pitchGoal - pitch) * 0.08 * dt;
      const rollGoal = Math.max(-0.35, Math.min(0.35, vel.y * 0.04));
      roll += (rollGoal - roll) * 0.08 * dt;

      // 羽ばたき:速く飛ぶほど大きく速く。ゆっくりのときは滑空まじり
      const effort = Math.min(1, v / maxSpeed + Math.abs(vel.y) * 0.08);
      flapAmp += (0.25 + effort * 0.75 - flapAmp) * 0.05 * dt;
      phase += (0.16 + effort * 0.2) * dt;
      const flap = 0.12 + Math.sin(phase) * flapAmp;
      // 羽ばたきに合わせて体がわずかに上下する
      const bob = -Math.cos(phase) * flapAmp * 3;

      ctx.clearRect(0, 0, width, height);
      render(ctx, { x: pos.x, y: pos.y + bob, yaw, pitch, roll, flap });
      frame = requestAnimationFrame(tick);
    };

    // タブが裏にある間は止める
    const onVisibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
      <canvas ref={ref} />
    </div>
  );
}
