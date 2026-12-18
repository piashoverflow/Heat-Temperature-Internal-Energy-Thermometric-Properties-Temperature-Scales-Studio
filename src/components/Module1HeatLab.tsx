import React, { useEffect, useRef, useState } from 'react';
import { Flame, Pause, Play, ArrowRight, ArrowLeft, CheckCircle2, Link2, Unlink2 } from 'lucide-react';
import { Lang, TRANSLATIONS } from '../i18n';
import { GreenSlider } from './GreenSlider';

interface Module1Props {
  lang: Lang;
  resetSignal: number;
}

interface Particle {
  x: number; // normalized 0..1 inside liquid region
  y: number; // normalized 0..1 inside liquid region
  vx: number;
  vy: number;
  r: number;
}

const SPECIFIC_HEAT_WATER = 4.186; // kJ/(kg·K)
const BOLTZMANN_SCALED = 1.380649e-2; // 10^-21 J/K -> (3/2)k_B T in 10^-21 J

function tempToColor(tempC: number): { fill: string; liquidTop: string; liquidBottom: string; particle: string; glow: string } {
  const t = Math.max(0, Math.min(100, tempC)) / 100;
  // Interpolate hue: 200 (icy cyan) -> 170 (cool teal) -> 38 (amber) -> 4 (crimson)
  let r: number, g: number, b: number;
  if (t < 0.35) {
    const k = t / 0.35;
    r = Math.round(14 + k * (13 - 14));
    g = Math.round(165 + k * (148 - 165));
    b = Math.round(233 + k * (136 - 233));
  } else if (t < 0.7) {
    const k = (t - 0.35) / 0.35;
    r = Math.round(13 + k * (245 - 13));
    g = Math.round(148 + k * (158 - 148));
    b = Math.round(136 + k * (11 - 136));
  } else {
    const k = (t - 0.7) / 0.3;
    r = Math.round(245 + k * (220 - 245));
    g = Math.round(158 + k * (38 - 158));
    b = Math.round(11 + k * (38 - 11));
  }

  return {
    fill: `rgb(${r}, ${g}, ${b})`,
    liquidTop: `rgba(${r}, ${g}, ${b}, 0.16)`,
    liquidBottom: `rgba(${r}, ${g}, ${b}, 0.32)`,
    particle: `rgb(${Math.max(0, r - 12)}, ${Math.max(0, g - 12)}, ${Math.max(0, b - 12)})`,
    glow: `rgba(${r}, ${g}, ${b}, 0.42)`,
  };
}

function createParticles(count: number): Particle[] {
  const arr: Particle[] = [];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.7 + Math.random() * 0.6;
    arr.push({
      x: 0.08 + Math.random() * 0.84,
      y: 0.1 + Math.random() * 0.82,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: 3.1 + Math.random() * 1.1,
    });
  }
  return arr;
}

export const Module1HeatLab: React.FC<Module1Props> = ({ lang, resetSignal }) => {
  const t = TRANSLATIONS[lang].m1;

  const [m1, setM1] = useState<number>(0.2);
  const [t1, setT1] = useState<number>(95);
  const [m2, setM2] = useState<number>(10.0);
  const [t2, setT2] = useState<number>(35);
  const [bridgeConnected, setBridgeConnected] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  // Live simulation refs for 60 FPS canvas without React render bottlenecks
  const simRef = useRef({
    m1: 0.2,
    t1: 95,
    m2: 10.0,
    t2: 35,
    bridgeConnected: false,
    bridgeAnim: 0, // 0..1 smooth descent
    isPaused: false,
    fluxPhase: 0,
    steamPhase: 0,
    particlesA: createParticles(18),
    particlesB: createParticles(140),
  });

  // Sync React state into simulation ref
  useEffect(() => {
    simRef.current.m1 = m1;
    const targetA = Math.max(12, Math.min(48, Math.round(14 + m1 * 17)));
    if (Math.abs(simRef.current.particlesA.length - targetA) > 2) {
      simRef.current.particlesA = createParticles(targetA);
    }
  }, [m1]);

  useEffect(() => {
    simRef.current.m2 = m2;
    const targetB = Math.max(45, Math.min(240, Math.round(40 + m2 * 10)));
    if (Math.abs(simRef.current.particlesB.length - targetB) > 4) {
      simRef.current.particlesB = createParticles(targetB);
    }
  }, [m2]);

  useEffect(() => {
    simRef.current.bridgeConnected = bridgeConnected;
  }, [bridgeConnected]);

  useEffect(() => {
    simRef.current.isPaused = isPaused;
  }, [isPaused]);

  const handleSetT1 = (val: number) => {
    simRef.current.t1 = val;
    setT1(val);
  };

  const handleSetT2 = (val: number) => {
    simRef.current.t2 = val;
    setT2(val);
  };

  // Global reset handler
  useEffect(() => {
    if (resetSignal === 0) return;
    setM1(0.2);
    setT1(95);
    setM2(10.0);
    setT2(35);
    setBridgeConnected(false);
    setIsPaused(false);
    simRef.current.m1 = 0.2;
    simRef.current.t1 = 95;
    simRef.current.m2 = 10.0;
    simRef.current.t2 = 35;
    simRef.current.bridgeConnected = false;
    simRef.current.isPaused = false;
  }, [resetSignal]);

  const applyPreset = (pm1: number, pt1: number, pm2: number, pt2: number) => {
    setBridgeConnected(false);
    setIsPaused(false);
    setM1(pm1);
    setT1(pt1);
    setM2(pm2);
    setT2(pt2);
    simRef.current.m1 = pm1;
    simRef.current.t1 = pt1;
    simRef.current.m2 = pm2;
    simRef.current.t2 = pt2;
    simRef.current.bridgeConnected = false;
  };

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const langRef = useRef<Lang>(lang);
  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let lastTime = performance.now();
    let lastUiSync = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = parent.getBoundingClientRect();
      canvas.width = Math.max(320, Math.floor(rect.width * dpr));
      canvas.height = Math.max(420, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const drawRoundedRect = (x: number, y: number, w: number, h: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const s = simRef.current;
      const tr = TRANSLATIONS[langRef.current].m1;

      // Smooth copper bridge engagement animation
      const targetBridge = s.bridgeConnected ? 1 : 0;
      s.bridgeAnim += (targetBridge - s.bridgeAnim) * Math.min(1, dt * 8);

      // Physics ODE: Thermal conduction when bridge is engaged & not paused
      if (!s.isPaused) {
        s.steamPhase += dt * 1.6;
        if (s.bridgeConnected && s.bridgeAnim > 0.75) {
          const diff = s.t1 - s.t2;
          if (Math.abs(diff) > 0.02) {
            // Effective thermal conductance tuned for clear pedagogical observation
            const effectiveConductance = 0.65 * Math.min(s.m1, s.m2) * SPECIFIC_HEAT_WATER + 0.15;
            const qDot = effectiveConductance * diff; // kJ/s
            const dT1 = -(qDot * dt) / (s.m1 * SPECIFIC_HEAT_WATER);
            const dT2 = (qDot * dt) / (s.m2 * SPECIFIC_HEAT_WATER);

            // Prevent overshoot past equilibrium
            if ((s.t1 + dT1 - (s.t2 + dT2)) * diff < 0) {
              const tEq = (s.m1 * s.t1 + s.m2 * s.t2) / (s.m1 + s.m2);
              s.t1 = tEq;
              s.t2 = tEq;
            } else {
              s.t1 += dT1;
              s.t2 += dT2;
            }
            s.fluxPhase += dt * (1.2 + Math.min(3.5, Math.abs(diff) * 0.045));
          } else {
            const tEq = (s.m1 * s.t1 + s.m2 * s.t2) / (s.m1 + s.m2);
            s.t1 = tEq;
            s.t2 = tEq;
          }

          if (now - lastUiSync > 60) {
            lastUiSync = now;
            setT1(Number(s.t1.toFixed(2)));
            setT2(Number(s.t2.toFixed(2)));
          }
        }
      }

      // Draw stage
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = canvas.width / dpr;
      const H = canvas.height / dpr;
      ctx.clearRect(0, 0, W, H);

      // Background subtle lab grid
      ctx.fillStyle = '#f8fcff';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(14, 165, 233, 0.09)';
      ctx.lineWidth = 1;
      const grid = 28;
      ctx.beginPath();
      for (let gx = grid; gx < W; gx += grid) {
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
      }
      for (let gy = grid; gy < H; gy += grid) {
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
      }
      ctx.stroke();

      // Lab table surface
      const benchY = H - 56;
      const benchGrad = ctx.createLinearGradient(0, benchY, 0, H);
      benchGrad.addColorStop(0, '#e0f2fe');
      benchGrad.addColorStop(1, '#bae6fd');
      ctx.fillStyle = benchGrad;
      ctx.fillRect(0, benchY, W, H - benchY);
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, benchY);
      ctx.lineTo(W, benchY);
      ctx.stroke();

      // Vessel geometry scaled visually by mass
      const marginX = Math.max(24, W * 0.05);
      const cupW = Math.min(180, Math.max(105, W * 0.21 + s.m1 * 18));
      const cupH = Math.min(205, Math.max(135, 130 + s.m1 * 32));
      const cupX = marginX + (W * 0.32 - cupW) * 0.5;
      const cupY = benchY - cupH;

      const tubW = Math.min(340, Math.max(195, W * 0.42 + s.m2 * 2.2));
      const tubH = Math.min(285, Math.max(200, 195 + s.m2 * 3.8));
      const tubX = W - marginX - tubW;
      const tubY = benchY - tubH;

      // Update & draw helper for a vessel
      const drawVessel = (
        vx: number,
        vy: number,
        vw: number,
        vh: number,
        tempC: number,
        massKg: number,
        particles: Particle[],
        title: string,
        isSmall: boolean
      ) => {
        const col = tempToColor(tempC);
        const liquidMarginTop = vh * 0.16;
        const liqX = vx + 6;
        const liqY = vy + liquidMarginTop;
        const liqW = vw - 12;
        const liqH = vh - liquidMarginTop - 6;

        // Soft shadow on bench
        ctx.fillStyle = 'rgba(2, 6, 23, 0.08)';
        ctx.beginPath();
        ctx.ellipse(vx + vw / 2, benchY + 4, vw * 0.48, 7, 0, 0, Math.PI * 2);
        ctx.fill();

        // Liquid fill
        const liqGrad = ctx.createLinearGradient(liqX, liqY, liqX, liqY + liqH);
        liqGrad.addColorStop(0, col.liquidTop);
        liqGrad.addColorStop(1, col.liquidBottom);
        ctx.save();
        drawRoundedRect(liqX, liqY, liqW, liqH, 10);
        ctx.fillStyle = liqGrad;
        ctx.fill();
        ctx.clip();

        // Meniscus highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.fillRect(liqX, liqY, liqW, 4);

        // Agitation speed multiplier (visibly dramatic difference between 35°C and 95°C)
        const speedFactor = 0.25 + Math.pow((tempC + 20) / 120, 1.85) * 2.4;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (!s.isPaused) {
            p.x += p.vx * speedFactor * dt * (isSmall ? 1.5 : 0.9);
            p.y += p.vy * speedFactor * dt * (isSmall ? 1.5 : 0.9);
            if (p.x < 0.04) {
              p.x = 0.04;
              p.vx = Math.abs(p.vx);
            } else if (p.x > 0.96) {
              p.x = 0.96;
              p.vx = -Math.abs(p.vx);
            }
            if (p.y < 0.06) {
              p.y = 0.06;
              p.vy = Math.abs(p.vy);
            } else if (p.y > 0.95) {
              p.y = 0.95;
              p.vy = -Math.abs(p.vy);
            }
          }

          const px = liqX + p.x * liqW;
          const py = liqY + p.y * liqH;

          // Kinetic motion trail for fast hot molecules
          if (tempC > 45) {
            const trailScale = ((tempC - 45) / 55) * 9;
            ctx.strokeStyle = col.glow;
            ctx.lineWidth = p.r * 1.1;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(px - p.vx * trailScale, py - p.vy * trailScale);
            ctx.stroke();
          }

          // Molecule sphere
          ctx.fillStyle = col.particle;
          ctx.beginPath();
          ctx.arc(px, py, p.r, 0, Math.PI * 2);
          ctx.fill();

          // Specular highlight
          ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
          ctx.beginPath();
          ctx.arc(px - p.r * 0.3, py - p.r * 0.3, p.r * 0.32, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Steam wisps above hot water (> 62°C)
        if (tempC > 62) {
          const steamAlpha = Math.min(0.55, ((tempC - 62) / 38) * 0.55);
          const count = isSmall ? 3 : 5;
          ctx.save();
          ctx.strokeStyle = `rgba(148, 163, 184, ${steamAlpha})`;
          ctx.lineWidth = 2.5;
          ctx.lineCap = 'round';
          for (let k = 0; k < count; k++) {
            const sx = vx + (vw / (count + 1)) * (k + 1);
            const phase = s.steamPhase + k * 1.4;
            ctx.beginPath();
            for (let step = 0; step <= 26; step += 2) {
              const offset = Math.sin(phase - step * 0.22) * 5;
              const py = vy - 4 - step * 1.6;
              if (step === 0) ctx.moveTo(sx + offset, py);
              else ctx.lineTo(sx + offset, py);
            }
            ctx.stroke();
          }
          ctx.restore();
        }

        // Borosilicate glass vessel outline (open top rim + rounded bottom)
        ctx.save();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(vx, vy);
        ctx.lineTo(vx, vy + vh - 14);
        ctx.quadraticCurveTo(vx, vy + vh, vx + 14, vy + vh);
        ctx.lineTo(vx + vw - 14, vy + vh);
        ctx.quadraticCurveTo(vx + vw, vy + vh, vx + vw, vy + vh - 14);
        ctx.lineTo(vx + vw, vy);
        ctx.stroke();

        // Flared glass lips
        ctx.beginPath();
        ctx.moveTo(vx - 5, vy);
        ctx.lineTo(vx + 4, vy);
        ctx.moveTo(vx + vw - 4, vy);
        ctx.lineTo(vx + vw + 5, vy);
        ctx.stroke();

        // Glass specular glare streak
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.fillRect(vx + 10, vy + 10, 6, vh - 26);

        // Graduated volume ticks on right glass wall
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.28)';
        ctx.lineWidth = 1.2;
        for (let tickIdx = 1; tickIdx <= 4; tickIdx++) {
          const ty = vy + vh - (vh * 0.78 * tickIdx) / 4;
          ctx.beginPath();
          ctx.moveTo(vx + vw - 12, ty);
          ctx.lineTo(vx + vw - 3, ty);
          ctx.stroke();
        }
        ctx.restore();

        // Label plaque beneath bench
        ctx.fillStyle = '#020617';
        ctx.font = '800 15px "Hind Siliguri", "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(title, vx + vw / 2, benchY + 24);
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 13px "IBM Plex Mono", monospace';
        ctx.fillText(`m = ${massKg.toFixed(1)} kg  ·  ${particles.length} sim mol.`, vx + vw / 2, benchY + 44);

        // Digital temperature readout card hovering cleanly inside top-center above rim
        const badgeW = 136;
        const badgeH = 50;
        const bx = vx + vw / 2 - badgeW / 2;
        const by = Math.max(12, vy - 62);

        ctx.save();
        drawRoundedRect(bx, by, badgeW, badgeH, 10);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = col.fill;
        ctx.lineWidth = 2.4;
        ctx.stroke();

        ctx.fillStyle = col.fill;
        ctx.font = '800 18px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${tempC.toFixed(1)}°C`, bx + badgeW / 2, by + 24);

        ctx.fillStyle = '#0f172a';
        ctx.font = '700 12.5px "IBM Plex Mono", monospace';
        ctx.fillText(`${(tempC + 273.15).toFixed(1)} K`, bx + badgeW / 2, by + 42);
        ctx.restore();
      };

      drawVessel(cupX, cupY, cupW, cupH, s.t1, s.m1, s.particlesA, tr.canvasVesselA, true);
      drawVessel(tubX, tubY, tubW, tubH, s.t2, s.m2, s.particlesB, tr.canvasVesselB, false);

      // Draw Conducting Copper Thermal Bridge
      const leftLegX = cupX + cupW * 0.72;
      const rightLegX = tubX + tubW * 0.24;
      const archTopY = Math.min(cupY, tubY) - 24 - (1 - s.bridgeAnim) * 75;
      const leftDipY = cupY + cupH * 0.56 - (1 - s.bridgeAnim) * 75;
      const rightDipY = tubY + tubH * 0.44 - (1 - s.bridgeAnim) * 75;

      ctx.save();
      ctx.globalAlpha = 0.25 + s.bridgeAnim * 0.75;

      // Metallic copper gradient reflecting temperatures at both ends
      const colA = tempToColor(s.t1).fill;
      const colB = tempToColor(s.t2).fill;
      const bridgeGrad = ctx.createLinearGradient(leftLegX, archTopY, rightLegX, archTopY);
      if (s.bridgeConnected) {
        bridgeGrad.addColorStop(0, colA);
        bridgeGrad.addColorStop(0.5, '#d97706');
        bridgeGrad.addColorStop(1, colB);
      } else {
        bridgeGrad.addColorStop(0, '#b45309');
        bridgeGrad.addColorStop(0.5, '#d97706');
        bridgeGrad.addColorStop(1, '#b45309');
      }

      // Outer dark casing stroke
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(leftLegX, leftDipY);
      ctx.lineTo(leftLegX, archTopY);
      ctx.lineTo(rightLegX, archTopY);
      ctx.lineTo(rightLegX, rightDipY);
      ctx.stroke();

      // Inner copper core
      ctx.strokeStyle = bridgeGrad;
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(leftLegX, leftDipY);
      ctx.lineTo(leftLegX, archTopY);
      ctx.lineTo(rightLegX, archTopY);
      ctx.lineTo(rightLegX, rightDipY);
      ctx.stroke();

      // Specular metallic sheen along top span
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(leftLegX + 6, archTopY - 3);
      ctx.lineTo(rightLegX - 6, archTopY - 3);
      ctx.stroke();

      // Animated heat flux chevrons along the horizontal bridge span
      const diff = s.t1 - s.t2;
      if (s.bridgeConnected && s.bridgeAnim > 0.7) {
        const spanLen = rightLegX - leftLegX;
        const midX = (leftLegX + rightLegX) / 2;

        if (Math.abs(diff) > 0.15) {
          const dir = diff > 0 ? 1 : -1;
          const numPulses = 5;
          for (let i = 0; i < numPulses; i++) {
            const rawProgress = (s.fluxPhase * 0.45 + i / numPulses) % 1;
            const prog = dir > 0 ? rawProgress : 1 - rawProgress;
            const px = leftLegX + 18 + prog * (spanLen - 36);

            ctx.save();
            ctx.translate(px, archTopY);
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = '#f59e0b';
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.moveTo(dir * 7, 0);
            ctx.lineTo(-dir * 5, -6);
            ctx.lineTo(-dir * 2, 0);
            ctx.lineTo(-dir * 5, 6);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }

          // Floating Heat Flux callout above bridge
          ctx.font = '800 13.5px "Hind Siliguri", "IBM Plex Mono", sans-serif';
          const arrowStr = dir > 0 ? 'A ━━▶ B' : 'B ◀━━ A';
          const fluxText = `${tr.canvasHeatFlux}: ${arrowStr}`;
          const pillW = Math.max(182, ctx.measureText(fluxText).width + 24);
          const pillH = 32;
          drawRoundedRect(midX - pillW / 2, archTopY - 44, pillW, pillH, 9);
          ctx.fillStyle = '#fff7ed';
          ctx.fill();
          ctx.strokeStyle = '#ea580c';
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.fillStyle = '#9a3412';
          ctx.textAlign = 'center';
          ctx.fillText(fluxText, midX, archTopY - 23);
        } else {
          // Equilibrium callout
          ctx.font = '800 13.5px "Hind Siliguri", "IBM Plex Mono", sans-serif';
          const eqText = `${tr.canvasEqReached} = ${s.t1.toFixed(1)}°C`;
          const pillW = Math.max(198, ctx.measureText(eqText).width + 24);
          const pillH = 32;
          drawRoundedRect(midX - pillW / 2, archTopY - 44, pillW, pillH, 9);
          ctx.fillStyle = '#ecfdf5';
          ctx.fill();
          ctx.strokeStyle = '#059669';
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.fillStyle = '#065f46';
          ctx.textAlign = 'center';
          ctx.fillText(eqText, midX, archTopY - 23);
        }
      } else {
        // Crisp bridge disconnected prompt with clean white pill backdrop
        const midX = (leftLegX + rightLegX) / 2;
        ctx.globalAlpha = 1;
        ctx.font = '800 13.5px "Hind Siliguri", "Plus Jakarta Sans", sans-serif';
        const promptW = ctx.measureText(tr.canvasNoBridge).width + 24;
        const py = Math.max(18, archTopY - 34);
        drawRoundedRect(midX - promptW / 2, py, promptW, 28, 8);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
        ctx.fill();
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.textAlign = 'center';
        ctx.fillText(tr.canvasNoBridge, midX, py + 19);
      }

      ctx.restore();

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
    };
  }, []);

  // Derived Telemetry Physics Calculations
  const t1K = t1 + 273.15;
  const t2K = t2 + 273.15;
  const ek1 = 1.5 * BOLTZMANN_SCALED * t1K; // 10^-21 J
  const ek2 = 1.5 * BOLTZMANN_SCALED * t2K; // 10^-21 J
  const u1 = m1 * SPECIFIC_HEAT_WATER * t1K; // kJ
  const u2 = m2 * SPECIFIC_HEAT_WATER * t2K; // kJ
  const tEq = (m1 * t1 + m2 * t2) / (m1 + m2);
  const maxU = Math.max(u1, u2, 1);
  const maxEk = Math.max(ek1, ek2, 1);
  const molRatio = m2 / m1;
  const diffT = t1 - t2;
  const isEquilibrium = Math.abs(diffT) < 0.15;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[340px_1fr_330px] gap-4 items-stretch min-h-[calc(100vh-92px)]">
      {/* LEFT VERTICAL SIDEBAR (340px) */}
      <aside className="bg-white/95 backdrop-blur-sm border border-sky-200 shadow-sm rounded-2xl p-4 flex flex-col gap-4 overflow-y-auto studio-scroll">
        <div className="pb-2 border-b border-sky-200">
          <h2 className="text-base font-extrabold text-slate-950">{t.controlsTitle}</h2>
        </div>

        {/* Vessel A Controls */}
        <section className="space-y-3 pb-3 border-b border-sky-100">
          <div>
            <h3 className="text-[15px] font-extrabold text-rose-700">{t.vesselA}</h3>
            <p className="text-[13px] font-semibold text-slate-700">{t.vesselASub}</p>
          </div>
          <GreenSlider
            id="m1-mass"
            label={`${t.mass} (m₁)`}
            value={m1}
            min={0.1}
            max={2.0}
            step={0.1}
            unit="kg"
            decimals={1}
            minLabel="0.1 kg"
            maxLabel="2.0 kg"
            onChange={setM1}
          />
          <GreenSlider
            id="m1-temp"
            label={`${t.temp} (T₁)`}
            value={t1}
            min={0}
            max={100}
            step={1}
            unit="°C"
            decimals={1}
            minLabel="0°C"
            maxLabel="100°C"
            onChange={handleSetT1}
          />
        </section>

        {/* Vessel B Controls */}
        <section className="space-y-3 pb-3 border-b border-sky-100">
          <div>
            <h3 className="text-[15px] font-extrabold text-sky-800">{t.vesselB}</h3>
            <p className="text-[13px] font-semibold text-slate-700">{t.vesselBSub}</p>
          </div>
          <GreenSlider
            id="m2-mass"
            label={`${t.mass} (m₂)`}
            value={m2}
            min={1.0}
            max={20.0}
            step={0.5}
            unit="kg"
            decimals={1}
            minLabel="1.0 kg"
            maxLabel="20.0 kg"
            onChange={setM2}
          />
          <GreenSlider
            id="m2-temp"
            label={`${t.temp} (T₂)`}
            value={t2}
            min={0}
            max={100}
            step={1}
            unit="°C"
            decimals={1}
            minLabel="0°C"
            maxLabel="100°C"
            onChange={handleSetT2}
          />
        </section>

        {/* Thermal Bridge Action Controls */}
        <section className="space-y-2.5 pb-3 border-b border-sky-100">
          <div className="text-sm font-extrabold text-slate-950">{t.bridgeSection}</div>
          <button
            type="button"
            onClick={() => setBridgeConnected((prev) => !prev)}
            className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-extrabold text-[15px] transition-all cursor-pointer whitespace-nowrap ${
              bridgeConnected
                ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-sm'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
            }`}
          >
            {bridgeConnected ? <Unlink2 className="w-4 h-4 shrink-0" /> : <Link2 className="w-4 h-4 shrink-0" />}
            <span>{bridgeConnected ? t.disconnectBridge : t.connectBridge}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl font-bold text-[13px] border border-sky-300 bg-sky-50 hover:bg-sky-100 text-slate-950 transition-colors cursor-pointer"
          >
            {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            <span>{isPaused ? t.resumeSim : t.pauseSim}</span>
          </button>
        </section>

        {/* Presets */}
        <section className="space-y-2">
          <div className="text-sm font-extrabold text-slate-950">{t.presetsTitle}</div>
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => applyPreset(0.2, 95, 10.0, 35)}
              className="text-left px-3 py-2 rounded-xl border border-sky-200 bg-sky-50/70 hover:bg-sky-100 text-[13px] font-bold text-slate-950 transition-colors cursor-pointer"
            >
              {t.presetParadox}
            </button>
            <button
              type="button"
              onClick={() => applyPreset(2.0, 90, 2.0, 20)}
              className="text-left px-3 py-2 rounded-xl border border-sky-200 bg-sky-50/70 hover:bg-sky-100 text-[13px] font-bold text-slate-950 transition-colors cursor-pointer"
            >
              {t.presetEqual}
            </button>
            <button
              type="button"
              onClick={() => applyPreset(0.2, 10, 10.0, 75)}
              className="text-left px-3 py-2 rounded-xl border border-sky-200 bg-sky-50/70 hover:bg-sky-100 text-[13px] font-bold text-slate-950 transition-colors cursor-pointer"
            >
              {t.presetColdCup}
            </button>
          </div>
        </section>
      </aside>

      {/* CENTER CANVAS STAGE (Flexible) */}
      <main className="bg-white/95 backdrop-blur-sm border border-sky-200 shadow-sm rounded-2xl p-3 flex flex-col min-h-[480px]">
        <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-2 mb-2 border-b border-sky-200">
          <div className="flex items-center gap-2 text-[15px] font-extrabold text-slate-950">
            <Flame className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{TRANSLATIONS[lang].tabs.mod1Full}</span>
          </div>
          <div className="text-[13px] font-mono-sci font-bold text-slate-800">
            ΔT = {Math.abs(diffT).toFixed(1)}°C · T_eq = {tEq.toFixed(2)}°C
          </div>
        </div>

        <div className="relative flex-1 w-full min-h-[420px] rounded-xl overflow-hidden border border-sky-200">
          <canvas ref={canvasRef} className="block w-full h-full" />
        </div>
      </main>

      {/* RIGHT TELEMETRY PANEL (330px) */}
      <aside className="bg-white/95 backdrop-blur-sm border border-sky-200 shadow-sm rounded-2xl p-4 flex flex-col gap-4 overflow-y-auto studio-scroll">
        <div className="pb-2 border-b border-sky-200">
          <h2 className="text-base font-extrabold text-slate-950">{t.telemetryTitle}</h2>
        </div>

        {/* Heat Flow Direction Status */}
        <div className="p-3 rounded-xl bg-sky-50 border border-sky-300 space-y-1.5">
          <div className="text-xs font-bold text-slate-700">{t.heatFlowDirection}</div>
          <div className="flex items-center gap-2 text-[15px] font-extrabold text-slate-950">
            {isEquilibrium ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span className="text-emerald-800">{t.equilibriumReached}</span>
              </>
            ) : diffT > 0 ? (
              <>
                <ArrowRight className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{t.flowAToB}</span>
              </>
            ) : (
              <>
                <ArrowLeft className="w-4 h-4 text-sky-700 shrink-0" />
                <span>{t.flowBToA}</span>
              </>
            )}
          </div>
          {!bridgeConnected && !isEquilibrium && (
            <div className="text-[13px] text-amber-800 font-bold">{t.bridgeDisconnected}</div>
          )}
        </div>

        {/* Average Molecular Kinetic Energy Comparison */}
        <section className="space-y-2.5 pb-3 border-b border-sky-100">
          <div>
            <div className="text-sm font-extrabold text-slate-950">{t.avgKeLabel}</div>
            <div className="text-xs font-semibold text-slate-700">{t.avgKeDesc}</div>
          </div>

          <div className="space-y-2.5">
            <div>
              <div className="flex justify-between text-[13px] mb-1">
                <span className="font-bold text-rose-700">A ({t1.toFixed(1)}°C / {t1K.toFixed(1)} K)</span>
                <span className="font-mono-sci font-bold text-slate-950">{ek1.toFixed(2)} ×10⁻²¹ J</span>
              </div>
              <div className="h-3 w-full rounded-full bg-slate-200/80 overflow-hidden">
                <div
                  className="h-full rounded-full bg-rose-600 transition-all duration-150"
                  style={{ width: `${Math.min(100, (ek1 / (maxEk * 1.05)) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[13px] mb-1">
                <span className="font-bold text-sky-800">B ({t2.toFixed(1)}°C / {t2K.toFixed(1)} K)</span>
                <span className="font-mono-sci font-bold text-slate-950">{ek2.toFixed(2)} ×10⁻²¹ J</span>
              </div>
              <div className="h-3 w-full rounded-full bg-slate-200/80 overflow-hidden">
                <div
                  className="h-full rounded-full bg-sky-600 transition-all duration-150"
                  style={{ width: `${Math.min(100, (ek2 / (maxEk * 1.05)) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Total Internal Energy Comparison */}
        <section className="space-y-2.5 pb-3 border-b border-sky-100">
          <div>
            <div className="text-sm font-extrabold text-slate-950">{t.internalEnergyLabel}</div>
            <div className="text-xs font-semibold text-slate-700">{t.internalEnergyDesc}</div>
          </div>

          <div className="space-y-2.5">
            <div>
              <div className="flex justify-between text-[13px] mb-1">
                <span className="font-bold text-rose-700">U₁ (m₁ = {m1.toFixed(1)} kg)</span>
                <span className="font-mono-sci font-bold text-slate-950">{u1.toFixed(0)} kJ</span>
              </div>
              <div className="h-3 w-full rounded-full bg-slate-200/80 overflow-hidden">
                <div
                  className="h-full rounded-full bg-amber-500 transition-all duration-150"
                  style={{ width: `${Math.max(2, (u1 / maxU) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[13px] mb-1">
                <span className="font-bold text-sky-800">U₂ (m₂ = {m2.toFixed(1)} kg)</span>
                <span className="font-mono-sci font-bold text-slate-950">{u2.toFixed(0)} kJ</span>
              </div>
              <div className="h-3 w-full rounded-full bg-slate-200/80 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-150"
                  style={{ width: `${Math.max(2, (u2 / maxU) * 100)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 text-[13px]">
            <span className="text-slate-800 font-bold">{t.moleculeRatio}</span>
            <span className="font-mono-sci font-extrabold text-emerald-800">{molRatio.toFixed(1)} : 1</span>
          </div>
        </section>

        {/* Equilibrium Temperature Formula Substitution */}
        <section className="space-y-2 pb-3 border-b border-sky-100">
          <div className="text-sm font-extrabold text-slate-950">{t.equilibriumTemp}</div>
          <div className="p-3 rounded-xl bg-slate-50 border border-sky-300 font-mono-sci text-[13px] space-y-1.5 text-slate-950">
            <div className="text-slate-700 font-bold">T_eq = (m₁T₁ + m₂T₂) / (m₁ + m₂)</div>
            <div className="font-bold">
              = ({m1.toFixed(1)}×{t1.toFixed(1)} + {m2.toFixed(1)}×{t2.toFixed(1)}) / ({(m1 + m2).toFixed(1)})
            </div>
            <div className="text-[15px] font-extrabold text-emerald-800 pt-0.5">
              = {tEq.toFixed(2)} °C  ({(tEq + 273.15).toFixed(2)} K)
            </div>
          </div>
        </section>

        {/* Pedagogical Insight */}
        <section className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 space-y-1">
          <div className="text-[13px] font-extrabold text-emerald-950">{t.keyInsightTitle}</div>
          <p className="text-[13px] font-semibold leading-relaxed text-emerald-950">{t.keyInsightBody}</p>
        </section>
      </aside>
    </div>
  );
};
