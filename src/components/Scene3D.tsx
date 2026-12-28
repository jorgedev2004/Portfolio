import { useEffect, useRef } from 'react';

export type PortfolioSection =
  | 'inicio'
  | 'sobre'
  | 'experiencia'
  | 'projetos'
  | 'tecnologias'
  | 'contato';

export type ProjectFilter = 'all' | 'frontend' | 'backend' | 'bi';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface ProjectedVertex {
  x: number;
  y: number;
  x3: number;
  y3: number;
  z3: number;
}

interface Face {
  pts: ProjectedVertex[];
  fill: string;
  stroke: string;
  z: number;
}

interface Stroke {
  points: Array<{ x: number; y: number }>;
  color: string;
  width: number;
}

interface Scene3DProps {
  isDark: boolean;
  activeSection: PortfolioSection;
  activeFilter: ProjectFilter;
  drawMode: boolean;
  clearSignal: number;
}

const SECTION_MARKERS: Array<{ id: PortfolioSection; code: string }> = [
  { id: 'sobre', code: '01' },
  { id: 'experiencia', code: '02' },
  { id: 'projetos', code: '03' },
  { id: 'tecnologias', code: '04' },
  { id: 'contato', code: '05' },
];

function clamp(v: number, min: number, max: number): number {
  return Math.min(Math.max(v, min), max);
}

function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

function dot(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

function shadeRGB(
  base: [number, number, number],
  lightFactor: number,
  spec: number
): string {
  const r = clamp(Math.round(base[0] * lightFactor + 255 * spec), 0, 255);
  const g = clamp(Math.round(base[1] * lightFactor + 255 * spec), 0, 255);
  const b = clamp(Math.round(base[2] * lightFactor + 255 * spec), 0, 255);
  return `rgb(${r}, ${g}, ${b})`;
}

const LIGHT_DIR = normalize({ x: -0.45, y: -0.58, z: 0.68 });
const VIEW_DIR = { x: 0, y: 0, z: 1 };
const HALF_DIR = normalize({
  x: LIGHT_DIR.x + VIEW_DIR.x,
  y: LIGHT_DIR.y + VIEW_DIR.y,
  z: LIGHT_DIR.z + VIEW_DIR.z,
});

function transformPencilPoint(
  u: number,
  v: number,
  w: number,
  scaleSize: number,
  spin: number,
  pitch: number,
  yaw: number,
  liftZ: number,
  tipX: number,
  tipY: number
): ProjectedVertex {
  const su = u * scaleSize;
  const sv = v * scaleSize;
  const sw = w * scaleSize;

  // 1. Gira em torno do próprio eixo da lapiseira (mostrando as 6 faces)
  const cs = Math.cos(spin);
  const ss = Math.sin(spin);
  const x1 = su;
  const y1 = sv * cs - sw * ss;
  const z1 = sv * ss + sw * cs;

  // 2. Inclina o corpo em direção ao observador (+Z), ponta fica em z = 0
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const x2 = x1 * cp - z1 * sp;
  const y2 = y1;
  const z2 = x1 * sp + z1 * cp;

  // 3. Rotaciona no plano da tela (yaw)
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const x3 = x2 * cy - y2 * sy;
  const y3 = x2 * sy + y2 * cy;
  const z3 = z2 + liftZ;

  const fov = 920;
  const persp = fov / Math.max(fov - z3, 240);
  return {
    x: tipX + x3 * persp,
    y: tipY + y3 * persp,
    x3,
    y3,
    z3,
  };
}

function drawDraftSchematic(
  ctx: CanvasRenderingContext2D,
  filter: ProjectFilter,
  x: number,
  y: number,
  strokeColor: string,
  accentColor: string,
  fillSoft: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = strokeColor;
  ctx.fillStyle = fillSoft;
  ctx.lineWidth = 1.15;

  if (filter === 'frontend') {
    // Mini wireframe de interface web
    ctx.strokeRect(-26, -15, 52, 30);
    ctx.fillRect(-26, -15, 52, 8);
    ctx.beginPath();
    ctx.moveTo(-26, -7);
    ctx.lineTo(26, -7);
    ctx.stroke();
    ctx.strokeRect(-21, -2, 13, 12);
    ctx.fillStyle = accentColor;
    ctx.fillRect(-4, -2, 24, 5);
    ctx.fillStyle = fillSoft;
    ctx.fillRect(-4, 6, 17, 4);
    ctx.strokeRect(-4, 6, 17, 4);
  } else if (filter === 'backend') {
    // Mini diagrama de nós / API REST
    const nodes: Array<[number, number]> = [
      [-18, 0],
      [2, -10],
      [2, 10],
      [20, 0],
    ];
    ctx.beginPath();
    ctx.moveTo(nodes[0][0], nodes[0][1]);
    ctx.lineTo(nodes[1][0], nodes[1][1]);
    ctx.lineTo(nodes[3][0], nodes[3][1]);
    ctx.lineTo(nodes[2][0], nodes[2][1]);
    ctx.closePath();
    ctx.stroke();
    nodes.forEach(([nx, ny], i) => {
      ctx.beginPath();
      ctx.arc(nx, ny, i === 3 ? 3.8 : 3.1, 0, Math.PI * 2);
      ctx.fillStyle = i === 3 ? accentColor : fillSoft;
      ctx.fill();
      ctx.stroke();
    });
  } else if (filter === 'bi') {
    // Mini gráfico de barras + tendência
    ctx.beginPath();
    ctx.moveTo(-22, 14);
    ctx.lineTo(24, 14);
    ctx.stroke();
    const bars = [8, 16, 12, 24];
    bars.forEach((h, i) => {
      ctx.fillStyle = i === 3 ? accentColor : fillSoft;
      ctx.fillRect(-18 + i * 11, 14 - h, 7, h);
      ctx.strokeRect(-18 + i * 11, 14 - h, 7, h);
    });
    ctx.beginPath();
    ctx.strokeStyle = accentColor;
    ctx.moveTo(-14, 3);
    ctx.lineTo(-3, -6);
    ctx.lineTo(8, -1);
    ctx.lineTo(19, -13);
    ctx.stroke();
  } else {
    // Três pilares equilibrados (Todos)
    [-16, -2, 12].forEach((bx, idx) => {
      ctx.fillStyle = idx === 1 ? accentColor : fillSoft;
      ctx.fillRect(bx, -10, 9, 22);
      ctx.strokeRect(bx, -10, 9, 22);
    });
  }

  ctx.restore();
}

export function Scene3D({
  isDark,
  activeSection,
  activeFilter,
  drawMode,
  clearSignal,
}: Scene3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({ isDark, activeSection, activeFilter, drawMode });
  const prevFilterRef = useRef<ProjectFilter>(activeFilter);
  const strokesRef = useRef<Stroke[]>([]);
  const pulseClickRef = useRef(0);

  stateRef.current = { isDark, activeSection, activeFilter, drawMode };

  // Aciona clique rápido na tampa da lapiseira ao trocar o filtro de projeto
  useEffect(() => {
    if (prevFilterRef.current !== activeFilter) {
      prevFilterRef.current = activeFilter;
      pulseClickRef.current = 1;
    }
  }, [activeFilter]);

  // Limpa os rascunhos livres quando o usuário clica em "Limpar"
  useEffect(() => {
    if (clearSignal > 0) {
      strokesRef.current = [];
    }
  }, [clearSignal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;
    let lastTime = performance.now();

    let targetScrollY = window.scrollY;
    let smoothScrollY = window.scrollY;
    let pointerX = width - 80;
    let pointerY = height * 0.4;
    let isDrawing = false;
    let activeStroke: Stroke | null = null;

    let tipX = width - 80;
    let tipY = 220;
    let currentLift = 12;
    let currentSpin = 0.25;
    let currentYaw = -1.04;
    let currentPitch = 0.78;
    let markerTops: Array<{ id: PortfolioSection; code: string; y: number }> = [];

    const recomputeMarkers = () => {
      markerTops = SECTION_MARKERS.map(({ id, code }) => {
        const el = document.getElementById(id);
        if (!el) return null;
        const rect = el.getBoundingClientRect();
        return { id, code, y: rect.top + window.scrollY + 104 };
      }).filter((m): m is { id: PortfolioSection; code: string; y: number } => m !== null);
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      recomputeMarkers();
    };

    const onScroll = () => {
      targetScrollY = window.scrollY;
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      if (stateRef.current.drawMode && isDrawing && activeStroke) {
        const pagePt = { x: e.clientX, y: e.clientY + window.scrollY };
        const prev = activeStroke.points[activeStroke.points.length - 1];
        if (!prev || Math.hypot(pagePt.x - prev.x, pagePt.y - prev.y) > 2.2) {
          activeStroke.points.push(pagePt);
        }
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!stateRef.current.drawMode) return;
      isDrawing = true;
      pointerX = e.clientX;
      pointerY = e.clientY;
      const color = stateRef.current.isDark
        ? 'rgba(104, 214, 158, 0.85)'
        : 'rgba(20, 83, 60, 0.82)';
      const stroke: Stroke = {
        points: [{ x: e.clientX, y: e.clientY + window.scrollY }],
        color,
        width: 2.1,
      };
      activeStroke = stroke;
      strokesRef.current.push(stroke);
    };

    const onPointerUp = () => {
      isDrawing = false;
      activeStroke = null;
    };

    const renderPencil = (
      x: number,
      y: number,
      scaleSize: number,
      spin: number,
      pitch: number,
      yaw: number,
      liftZ: number,
      pressAmount: number,
      dark: boolean
    ) => {
      const faces: Face[] = [];

      const pushSegment = (
        u0: number,
        u1: number,
        r0: number,
        r1: number,
        sides: number,
        rgb: [number, number, number],
        shininess: number,
        specStrength: number,
        angleOffset = 0,
        strokeAlpha = 0.25
      ) => {
        const uMid = (u0 + u1) * 0.5;
        const axisMid = transformPencilPoint(
          uMid,
          0,
          0,
          scaleSize,
          spin,
          pitch,
          yaw,
          liftZ,
          x,
          y
        );

        for (let i = 0; i < sides; i++) {
          const a0 = angleOffset + (i / sides) * Math.PI * 2;
          const a1 = angleOffset + ((i + 1) / sides) * Math.PI * 2;

          const p0 = transformPencilPoint(
            u0,
            Math.cos(a0) * r0,
            Math.sin(a0) * r0,
            scaleSize,
            spin,
            pitch,
            yaw,
            liftZ,
            x,
            y
          );
          const p1 = transformPencilPoint(
            u0,
            Math.cos(a1) * r0,
            Math.sin(a1) * r0,
            scaleSize,
            spin,
            pitch,
            yaw,
            liftZ,
            x,
            y
          );
          const p2 = transformPencilPoint(
            u1,
            Math.cos(a1) * r1,
            Math.sin(a1) * r1,
            scaleSize,
            spin,
            pitch,
            yaw,
            liftZ,
            x,
            y
          );
          const p3 = transformPencilPoint(
            u1,
            Math.cos(a0) * r1,
            Math.sin(a0) * r1,
            scaleSize,
            spin,
            pitch,
            yaw,
            liftZ,
            x,
            y
          );

          const e1 = { x: p1.x3 - p0.x3, y: p1.y3 - p0.y3, z: p1.z3 - p0.z3 };
          const e2 = { x: p3.x3 - p0.x3, y: p3.y3 - p0.y3, z: p3.z3 - p0.z3 };
          let n = normalize(cross(e1, e2));

          const center = {
            x: (p0.x3 + p1.x3 + p2.x3 + p3.x3) * 0.25,
            y: (p0.y3 + p1.y3 + p2.y3 + p3.y3) * 0.25,
            z: (p0.z3 + p1.z3 + p2.z3 + p3.z3) * 0.25,
          };
          const radial = {
            x: center.x - axisMid.x3,
            y: center.y - axisMid.y3,
            z: center.z - axisMid.z3,
          };
          if (dot(n, radial) < 0) {
            n = { x: -n.x, y: -n.y, z: -n.z };
          }

          if (n.z < -0.18) continue;

          const diff = Math.max(0, dot(n, LIGHT_DIR));
          const spec =
            Math.pow(Math.max(0, dot(n, HALF_DIR)), shininess) * specStrength;
          const ambient = dark ? 0.42 : 0.36;
          const shade = ambient + diff * 0.72;
          const fill = shadeRGB(rgb, shade, spec);

          faces.push({
            pts: [p0, p1, p2, p3],
            fill,
            stroke:
              strokeAlpha > 0
                ? dark
                  ? `rgba(10, 20, 16, ${strokeAlpha})`
                  : `rgba(17, 34, 26, ${strokeAlpha})`
                : fill,
            z: center.z,
          });
        }
      };

      const bodyColor: [number, number, number] = dark
        ? [42, 134, 96]
        : [20, 88, 62];
      const metalColor: [number, number, number] = dark
        ? [174, 186, 180]
        : [206, 212, 209];
      const gripColor: [number, number, number] = dark
        ? [144, 158, 152]
        : [184, 192, 188];
      const collarAccent: [number, number, number] = dark
        ? [82, 196, 138]
        : [17, 68, 49];
      const leadColor: [number, number, number] = [38, 43, 40];
      const capColor: [number, number, number] = dark
        ? [214, 224, 218]
        : [236, 232, 221];

      // 1. Sombra suave projetada sobre a folha (encaixa na ponta quando liftZ = 0)
      const tailTip = transformPencilPoint(
        186,
        0,
        0,
        scaleSize,
        spin,
        pitch,
        yaw,
        liftZ,
        x,
        y
      );
      const sx0 = x + liftZ * 0.42;
      const sy0 = y + liftZ * 0.50;
      const sx1 = x + tailTip.x3 + tailTip.z3 * 0.44;
      const sy1 = y + tailTip.y3 + tailTip.z3 * 0.52;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx0, sy0);
      ctx.lineTo(sx1, sy1);
      ctx.strokeStyle = dark
        ? `rgba(0, 0, 0, ${clamp(0.45 - liftZ * 0.008, 0.2, 0.45)})`
        : `rgba(17, 34, 26, ${clamp(0.18 - liftZ * 0.004, 0.06, 0.18)})`;
      ctx.lineWidth = (15 + liftZ * 0.22) * scaleSize;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(sx0, sy0);
      ctx.lineTo(sx1, sy1);
      ctx.strokeStyle = dark ? 'rgba(0, 0, 0, 0.25)' : 'rgba(17, 34, 26, 0.09)';
      ctx.lineWidth = (6 + liftZ * 0.1) * scaleSize;
      ctx.stroke();
      ctx.restore();

      // 2. Partes da lapiseira técnica hexagonal
      const press = pressAmount * 6.5;
      pushSegment(0, 12, 0.5, 2.2, 8, leadColor, 8, 0.15, 0, 0);
      pushSegment(12, 39, 2.2, 10.6, 12, metalColor, 26, 0.62, 0, 0.08);
      pushSegment(39, 77, 10.6, 10.6, 12, gripColor, 22, 0.42, 0, 0.06);

      // Anéis ranhurados da pegada metálica (estética Rotring / Pentel)
      for (const ringU of [44, 51, 58, 65, 72]) {
        pushSegment(ringU, ringU + 1.8, 10.95, 10.95, 12, collarAccent, 18, 0.35, 0, 0);
      }

      // Colar metálico antes do corpo hexagonal
      pushSegment(77, 83, 11.4, 11.4, 12, metalColor, 28, 0.58, 0, 0.1);

      // Corpo principal HEXAGONAL (6 faces bem definidas que pegam a luz)
      pushSegment(83, 174, 12.1, 12.1, 6, bodyColor, 18, 0.28, 0.3, 0.22);

      // Virola traseira + tampa/borracha que afunda no clique
      pushSegment(174, 183, 10.5, 10.5, 12, metalColor, 26, 0.55, 0, 0.12);
      pushSegment(183 - press, 196 - press, 8.2, 8.2, 12, capColor, 8, 0.12, 0, 0.12);

      // Tampa superior plana da borracha/botão
      const capTopPts: ProjectedVertex[] = [];
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        capTopPts.push(
          transformPencilPoint(
            196 - press,
            Math.cos(a) * 8.2,
            Math.sin(a) * 8.2,
            scaleSize,
            spin,
            pitch,
            yaw,
            liftZ,
            x,
            y
          )
        );
      }
      const capAvgZ =
        capTopPts.reduce((acc, p) => acc + p.z3, 0) / capTopPts.length;
      faces.push({
        pts: capTopPts,
        fill: dark ? '#e5ede8' : '#f4f0e4',
        stroke: dark ? 'rgba(10, 20, 16, 0.28)' : 'rgba(17, 34, 26, 0.18)',
        z: capAvgZ,
      });

      // Clipe metálico preso à lateral do corpo hexagonal
      const clipAngle = 0.85;
      const clipInnerR = 12.6;
      const clipOuterR = 15.2;
      const cv = Math.cos(clipAngle);
      const cw = Math.sin(clipAngle);
      const pv = -cw;
      const pw = cv;
      const clipHalfW = 2.0;

      const cPts = [
        transformPencilPoint(116, cv * clipOuterR - pv * clipHalfW, cw * clipOuterR - pw * clipHalfW, scaleSize, spin, pitch, yaw, liftZ, x, y),
        transformPencilPoint(116, cv * clipOuterR + pv * clipHalfW, cw * clipOuterR + pw * clipHalfW, scaleSize, spin, pitch, yaw, liftZ, x, y),
        transformPencilPoint(176, cv * clipOuterR + pv * clipHalfW, cw * clipOuterR + pw * clipHalfW, scaleSize, spin, pitch, yaw, liftZ, x, y),
        transformPencilPoint(176, cv * clipOuterR - pv * clipHalfW, cw * clipOuterR - pw * clipHalfW, scaleSize, spin, pitch, yaw, liftZ, x, y),
      ];
      faces.push({
        pts: cPts,
        fill: dark ? '#c4d0ca' : '#dce2df',
        stroke: dark ? 'rgba(10,20,16,0.35)' : 'rgba(17,34,26,0.22)',
        z: (cPts[0].z3 + cPts[2].z3) * 0.5 + 2,
      });

      const clipEndPts = [
        transformPencilPoint(116, cv * clipInnerR - pv * clipHalfW, cw * clipInnerR - pw * clipHalfW, scaleSize, spin, pitch, yaw, liftZ, x, y),
        transformPencilPoint(116, cv * clipInnerR + pv * clipHalfW, cw * clipInnerR + pw * clipHalfW, scaleSize, spin, pitch, yaw, liftZ, x, y),
        cPts[1],
        cPts[0],
      ];
      faces.push({
        pts: clipEndPts,
        fill: dark ? '#96a59e' : '#b2bbb7',
        stroke: dark ? 'rgba(10,20,16,0.3)' : 'rgba(17,34,26,0.22)',
        z: (clipEndPts[0].z3 + clipEndPts[2].z3) * 0.5 + 1.5,
      });

      // Ordena do fundo para a frente (Painter's Algorithm)
      faces.sort((a, b) => a.z - b.z);

      for (const face of faces) {
        ctx.beginPath();
        face.pts.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.closePath();
        ctx.fillStyle = face.fill;
        ctx.fill();
        ctx.strokeStyle = face.stroke;
        ctx.lineWidth = 0.55;
        ctx.stroke();
      }

      // Pontinho nítido de grafite no contato com o papel
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1.2, 1.8 * scaleSize), 0, Math.PI * 2);
      ctx.fillStyle = dark ? '#7ee0ae' : '#14533c';
      ctx.fill();
    };

    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;
      const t = now * 0.001;

      const damp = reducedMotion ? 1 : 1 - Math.exp(-9.0 * dt);
      smoothScrollY += (targetScrollY - smoothScrollY) * damp;

      // Decaimento do clique da tampa ao trocar filtro
      if (pulseClickRef.current > 0) {
        pulseClickRef.current = Math.max(0, pulseClickRef.current - dt * 3.8);
      }

      const {
        isDark: dark,
        activeFilter: filt,
        drawMode: freeDraw,
      } = stateRef.current;

      ctx.clearRect(0, 0, width, height);

      const isMobile = width < 768;
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - height,
        1
      );
      const scrollRatio = clamp(smoothScrollY / maxScroll, 0, 1);

      const railX = isMobile ? width - 22 : width - 86;
      const inkColor = dark
        ? 'rgba(82, 196, 138, 0.72)'
        : 'rgba(20, 83, 60, 0.62)';
      const guideColor = dark
        ? 'rgba(82, 196, 138, 0.16)'
        : 'rgba(20, 83, 60, 0.14)';
      const accentColor = dark ? '#52c48a' : '#14533c';
      const fillSoft = dark
        ? 'rgba(82, 196, 138, 0.12)'
        : 'rgba(20, 83, 60, 0.08)';
      const textMuted = dark
        ? 'rgba(154, 185, 168, 0.62)'
        : 'rgba(66, 85, 75, 0.65)';

      // Linha guia técnica no papel + traço real desenhado pela lapiseira no scroll
      const startDocY = 175;
      const endDocY = Math.max(
        document.documentElement.scrollHeight - 150,
        startDocY + 200
      );
      const railSpan = Math.max(endDocY - startDocY, 1);

      const railWave = (docY: number) =>
        railX + Math.sin(docY * 0.0045) * (isMobile ? 4 : 9);

      const pencilDocY = startDocY + scrollRatio * railSpan;
      const drawnEndY = Math.min(pencilDocY, endDocY);

      // Linha tracejada futura (ainda não riscada)
      ctx.save();
      ctx.beginPath();
      ctx.setLineDash([4, 6]);
      for (let docY = startDocY; docY <= endDocY; docY += 32) {
        const vy = docY - smoothScrollY;
        if (vy < -60 || vy > height + 60) continue;
        const vx = railWave(docY);
        if (docY === startDocY) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.strokeStyle = guideColor;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.setLineDash([]);

      // Traço de grafite/tinta verde desenhado até a ponta atual da lapiseira
      ctx.beginPath();
      let started = false;
      for (let docY = startDocY; docY <= drawnEndY; docY += 20) {
        const vy = docY - smoothScrollY;
        if (vy < -60 || vy > height + 60) continue;
        const vx = railWave(docY);
        if (!started) {
          ctx.moveTo(vx, vy);
          started = true;
        } else {
          ctx.lineTo(vx, vy);
        }
      }
      const endTipVy = drawnEndY - smoothScrollY;
      if (started && endTipVy >= -40 && endTipVy <= height + 40) {
        ctx.lineTo(railWave(drawnEndY), endTipVy);
      }
      ctx.strokeStyle = inkColor;
      ctx.lineWidth = 1.65;
      ctx.stroke();
      ctx.restore();

      // Marcações técnicas das seções (01..05) na linha do papel
      for (const m of markerTops) {
        const vy = m.y - smoothScrollY;
        if (vy < -70 || vy > height + 70) continue;
        const vx = railWave(m.y);
        const reached = pencilDocY >= m.y - 24;

        ctx.save();
        ctx.beginPath();
        ctx.arc(vx, vy, reached ? 4.2 : 3.2, 0, Math.PI * 2);
        ctx.fillStyle = reached
          ? accentColor
          : dark
          ? '#0c1310'
          : '#f6f7f4';
        ctx.fill();
        ctx.strokeStyle = reached ? accentColor : guideColor;
        ctx.lineWidth = 1.3;
        ctx.stroke();

        if (!isMobile) {
          ctx.font = '500 10px "JetBrains Mono", ui-monospace, monospace';
          ctx.fillStyle = reached ? accentColor : textMuted;
          ctx.textAlign = 'right';
          ctx.textBaseline = 'middle';
          ctx.fillText(m.code, vx - 12, vy);

          // Mini-diagrama desenhado ao lado da seção de Projetos (03)
          if (m.id === 'projetos' && width >= 1180) {
            drawDraftSchematic(
              ctx,
              filt,
              vx - 54,
              vy + 34,
              reached ? accentColor : guideColor,
              accentColor,
              fillSoft
            );
          }
        }
        ctx.restore();
      }

      // Renderiza todos os rascunhos livres feitos pelo visitante
      for (const stroke of strokesRef.current) {
        if (stroke.points.length < 2) continue;
        ctx.save();
        ctx.beginPath();
        ctx.strokeStyle = stroke.color;
        ctx.lineWidth = stroke.width;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        stroke.points.forEach((pt, idx) => {
          const sy = pt.y - smoothScrollY;
          if (idx === 0) ctx.moveTo(pt.x, sy);
          else ctx.lineTo(pt.x, sy);
        });
        ctx.stroke();
        ctx.restore();
      }

      // Posição e inclinação alvo da lapiseira 3D
      const scrollTipX = railWave(drawnEndY);
      const scrollTipY = clamp(endTipVy, 148, height - 88);

      const targetX = freeDraw ? pointerX : scrollTipX;
      const targetY = freeDraw ? pointerY : scrollTipY;
      const targetLift = freeDraw ? (isDrawing ? 0 : 18) : 4.5;
      const targetSpin = freeDraw
        ? t * 0.45 + pointerX * 0.008
        : 0.25 + scrollRatio * Math.PI * 2.8 + t * 0.14;
      const targetYaw = freeDraw
        ? -0.92 + (isDrawing ? -0.1 : 0.06)
        : -1.04 + Math.sin(t * 0.85) * 0.035;
      const targetPitch = freeDraw
        ? isDrawing
          ? 0.66
          : 0.84
        : 0.78 + scrollRatio * 0.08;

      const pencilLerp = reducedMotion
        ? 1
        : 1 - Math.exp(-(freeDraw ? 22 : 9) * dt);
      tipX += (targetX - tipX) * pencilLerp;
      tipY += (targetY - tipY) * pencilLerp;
      currentLift += (targetLift - currentLift) * pencilLerp;
      currentSpin += (targetSpin - currentSpin) * pencilLerp;
      currentYaw += (targetYaw - currentYaw) * pencilLerp;
      currentPitch += (targetPitch - currentPitch) * pencilLerp;

      const pressAmount = Math.max(
        pulseClickRef.current,
        freeDraw && isDrawing ? 0.55 : 0
      );
      const pencilScale = isMobile ? 0.52 : freeDraw ? 0.86 : 0.8;

      renderPencil(
        tipX,
        tipY,
        pencilScale,
        currentSpin,
        currentPitch,
        currentYaw,
        currentLift,
        pressAmount,
        dark
      );

      if (!reducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    resize();
    onScroll();

    window.addEventListener('resize', resize);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    // Atualiza posições dos marcadores caso a altura da página mude ao filtrar projetos
    const observer = new ResizeObserver(() => recomputeMarkers());
    observer.observe(document.body);

    if (reducedMotion) {
      drawFrame(performance.now());
      const redraw = () => drawFrame(performance.now());
      window.addEventListener('scroll', redraw, { passive: true });
      return () => {
        observer.disconnect();
        window.removeEventListener('resize', resize);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);
        window.removeEventListener('scroll', redraw);
      };
    }

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`fixed inset-0 transition-opacity duration-300 ${
        drawMode
          ? 'z-30 pointer-events-auto cursor-none touch-none'
          : 'z-0 pointer-events-none'
      }`}
    />
  );
}