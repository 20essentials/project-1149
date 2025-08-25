import { create } from "zustand";

interface Point {
  x: number;
  y: number;
}

type PathSegment =
  | { type: "q"; cpx: number; cpy: number; x: number; y: number }
  | { type: "l"; x: number; y: number };

function animateSquiggle(
  ctx: CanvasRenderingContext2D,
  pts: Point[],
  duration: number = 2000,
  lineSize: number = 3,
  strokeStyle: string | CanvasGradient | CanvasPattern = "#3a3a3a"
): void {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.lineWidth = lineSize;
  ctx.strokeStyle = strokeStyle;
  ctx.lineCap = "round";
  let start: number | null = null;
  const path: PathSegment[] = [];

  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) {
    const xc = (pts[i].x + pts[i + 1].x) / 2;
    const yc = (pts[i].y + pts[i + 1].y) / 2;
    path.push({ type: "q", cpx: pts[i].x, cpy: pts[i].y, x: xc, y: yc });
  }
  path.push({ type: "l", x: pts[pts.length - 1].x, y: pts[pts.length - 1].y });

  function getPathLength(): number {
    let len = 0;
    let prev: Point = { x: pts[0].x, y: pts[0].y };
    for (const seg of path) {
      if (seg.type === "q") {
        const steps = 10;
        let last = prev;
        for (let t = 1; t <= steps; t++) {
          const tt = t / steps;
          const x =
            (1 - tt) * (1 - tt) * prev.x +
            2 * (1 - tt) * tt * seg.cpx +
            tt * tt * seg.x;
          const y =
            (1 - tt) * (1 - tt) * prev.y +
            2 * (1 - tt) * tt * seg.cpy +
            tt * tt * seg.y;
          len += Math.hypot(x - last.x, y - last.y);
          last = { x, y };
        }
        prev = { x: seg.x, y: seg.y };
      } else if (seg.type === "l") {
        len += Math.hypot(seg.x - prev.x, seg.y - prev.y);
        prev = { x: seg.x, y: seg.y };
      }
    }
    return len;
  }
  const totalLength = getPathLength();

  function drawFrame(ts: number): void {
    if (!start) start = ts;
    const elapsed = ts - start;
    const t = Math.min(1, elapsed / duration);
    const drawLength = totalLength * t;
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.beginPath();
    ctx.lineWidth = lineSize;
    ctx.strokeStyle = strokeStyle;
    ctx.moveTo(pts[0].x, pts[0].y);
    let prev: Point = { x: pts[0].x, y: pts[0].y };
    let drawn = 0;

    for (const seg of path) {
      if (seg.type === "q") {
        const steps = 20;
        let last = prev;
        let segLen = 0;
        const segPoints: Array<Point & { d: number }> = [];
        for (let s = 1; s <= steps; s++) {
          const tt = s / steps;
          const x =
            (1 - tt) * (1 - tt) * prev.x +
            2 * (1 - tt) * tt * seg.cpx +
            tt * tt * seg.x;
          const y =
            (1 - tt) * (1 - tt) * prev.y +
            2 * (1 - tt) * tt * seg.cpy +
            tt * tt * seg.y;
          const d = Math.hypot(x - last.x, y - last.y);
          segLen += d;
          segPoints.push({ x, y, d });
          last = { x, y };
        }
        if (drawn + segLen < drawLength) {
          for (const p of segPoints) ctx.lineTo(p.x, p.y);
          drawn += segLen;
          prev = { x: seg.x, y: seg.y };
        } else {
          const remain = drawLength - drawn;
          let acc = 0;
          for (const p of segPoints) {
            acc += p.d;
            ctx.lineTo(p.x, p.y);
            if (acc > remain) break;
          }
          break;
        }
      } else if (seg.type === "l") {
        const segLen = Math.hypot(seg.x - prev.x, seg.y - prev.y);
        if (drawn + segLen < drawLength) {
          ctx.lineTo(seg.x, seg.y);
          drawn += segLen;
          prev = { x: seg.x, y: seg.y };
        } else {
          const remain = drawLength - drawn;
          const dx = seg.x - prev.x;
          const dy = seg.y - prev.y;
          const frac = remain / segLen;
          ctx.lineTo(prev.x + dx * frac, prev.y + dy * frac);
          break;
        }
      }
    }
    ctx.stroke();
    if (t < 1) requestAnimationFrame(drawFrame);
  }

  requestAnimationFrame(drawFrame);
}

function randomGradient(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  points: number
): CanvasGradient {
  const stops = points > 40 ? 5 : points > 20 ? 4 : 3;
  const grad = ctx.createLinearGradient(0, height / 2, width, height / 2);
  for (let i = 0; i < stops; i++) {
    const stop = i / (stops - 1);
    const color = `hsl(${Math.floor(Math.random() * 360)},90%,60%)`;
    grad.addColorStop(stop, color);
  }
  return grad;
}

function randomSquiggle(
  ctx: CanvasRenderingContext2D,
  points: number,
  xOffset: number,
  yOffset: number,
  animate: boolean = true,
  lineSize: number = 3,
  useGradient: boolean = false
): void {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  ctx.clearRect(0, 0, width, height);
  ctx.lineWidth = lineSize;
  const strokeStyle: string | CanvasGradient = useGradient
    ? randomGradient(ctx, width, height, points)
    : `hsl(${Math.floor(Math.random() * 360)},90%,60%)`;

  const step = width / (points - 1);
  const pts: Point[] = [];
  for (let i = 0; i < points; i++) {
    let x = i * step + (Math.random() - 0.5) * xOffset * 2;
    x = Math.max(0, Math.min(width, x));
    const y = height / 2 + (Math.random() - 0.5) * yOffset * 4;
    pts.push({ x, y });
  }

  if (animate) animateSquiggle(ctx, pts, 2000, lineSize, strokeStyle);
  else {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length - 1; i++) {
      const xc = (pts[i].x + pts[i + 1].x) / 2;
      const yc = (pts[i].y + pts[i + 1].y) / 2;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
    }
    ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
    ctx.stroke();
  }
}

interface SquiggleState {
  points: number;
  xOffset: number;
  yOffset: number;
  lineSize: number;
  useGradient: boolean;
  setPoints: (val: number) => void;
  setXOffset: (val: number) => void;
  setYOffset: (val: number) => void;
  setLineSize: (val: number) => void;
  setUseGradient: (val: boolean) => void;
  redraw: (ctx: CanvasRenderingContext2D | null) => void;
}

export const useSquiggleStore = create<SquiggleState>((set, get) => ({
  points: 80,
  xOffset: 100,
  yOffset: 50,
  lineSize: 6,
  useGradient: true,
  setPoints: (val) => set({ points: val }),
  setXOffset: (val) => set({ xOffset: val }),
  setYOffset: (val) => set({ yOffset: val }),
  setLineSize: (val) => set({ lineSize: val }),
  setUseGradient: (val) => set({ useGradient: val }),
  redraw: (ctx) => {
    const { points, xOffset, yOffset, lineSize, useGradient } = get();
    if (ctx)
      randomSquiggle(ctx, points, xOffset, yOffset, true, lineSize, useGradient);
  },
}));
