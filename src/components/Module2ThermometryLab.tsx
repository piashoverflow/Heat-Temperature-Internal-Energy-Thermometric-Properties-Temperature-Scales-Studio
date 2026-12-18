import React, { useEffect, useRef, useState } from 'react';
import { Thermometer, AlertTriangle, CheckCircle2, Gauge } from 'lucide-react';
import { Lang, TRANSLATIONS } from '../i18n';
import { GreenSlider } from './GreenSlider';

interface Module2Props {
  lang: Lang;
  resetSignal: number;
}

type SensorId = 'mercury' | 'alcohol' | 'platinum' | 'gas';

interface SensorSpec {
  id: SensorId;
  x0: number;
  x100: number;
  minValid: number;
  maxValid: number;
  yAxisMin: number;
  yAxisMax: number;
  unit: string;
  symbol: string;
  decimals: number;
}

const SENSOR_SPECS: Record<SensorId, SensorSpec> = {
  mercury: {
    id: 'mercury',
    x0: 6.0,
    x100: 26.0, // 0.20 cm/°C
    minValid: -39,
    maxValid: 357,
    yAxisMin: -6,
    yAxisMax: 40,
    unit: 'cm',
    symbol: 'l',
    decimals: 2,
  },
  alcohol: {
    id: 'alcohol',
    x0: 8.0,
    x100: 30.0, // 0.22 cm/°C (extrapolated above 78°C)
    minValid: -115,
    maxValid: 78,
    yAxisMin: -5,
    yAxisMax: 44,
    unit: 'cm',
    symbol: 'l',
    decimals: 2,
  },
  platinum: {
    id: 'platinum',
    x0: 100.0,
    x100: 138.5, // Pt100: alpha = 0.00385 /°C
    minValid: -200,
    maxValid: 850,
    yAxisMin: 75,
    yAxisMax: 165,
    unit: 'Ω',
    symbol: 'R',
    decimals: 2,
  },
  gas: {
    id: 'gas',
    x0: 100.0,
    x100: 136.61, // beta = 1/273.15 /°C
    minValid: -270,
    maxValid: 1500,
    yAxisMin: 75,
    yAxisMax: 165,
    unit: 'kPa',
    symbol: 'P',
    decimals: 2,
  },
};

function computeProperty(spec: SensorSpec, theta: number): number {
  return spec.x0 + ((spec.x100 - spec.x0) / 100) * theta;
}

function createGasDots(count: number) {
  return Array.from({ length: count }, () => {
    const a = Math.random() * Math.PI * 2;
    const r = Math.random() * 0.78;
    const va = Math.random() * Math.PI * 2;
    return {
      x: Math.cos(a) * r,
      y: Math.sin(a) * r,
      vx: Math.cos(va) * (0.7 + Math.random() * 0.5),
      vy: Math.sin(va) * (0.7 + Math.random() * 0.5),
    };
  });
}

export const Module2ThermometryLab: React.FC<Module2Props> = ({ lang, resetSignal }) => {
  const t = TRANSLATIONS[lang].m2;

  const [sensor, setSensor] = useState<SensorId>('mercury');
  const [bathTemp, setBathTemp] = useState<number>(35);

  useEffect(() => {
    if (resetSignal === 0) return;
    setSensor('mercury');
    setBathTemp(35);
  }, [resetSignal]);

  const spec = SENSOR_SPECS[sensor];
  const sensorText = t.sensors[sensor];
  const isFrozen = bathTemp < spec.minValid;
  const isBoiling = bathTemp > spec.maxValid;
  const effectiveTheta = Math.max(spec.minValid, Math.min(spec.maxValid, bathTemp));
  const xTheta = computeProperty(spec, effectiveTheta);
  const xTheoretical = computeProperty(spec, bathTemp);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const graphBoundsRef = useRef({ left: 0, right: 0, top: 0, bottom: 0 });
  const isDraggingGraphRef = useRef(false);

  const stateRef = useRef({
    sensor: 'mercury' as SensorId,
    bathTemp: 35,
    lang: lang as Lang,
    phase: 0,
    gasDots: createGasDots(28),
  });

  useEffect(() => {
    stateRef.current.sensor = sensor;
    stateRef.current.bathTemp = bathTemp;
    stateRef.current.lang = lang;
  }, [sensor, bathTemp, lang]);

  // Pointer interaction on right-half graph to scrub bath temperature smoothly
  const updateTempFromClientX = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const gb = graphBoundsRef.current;
    if (gb.right <= gb.left) return;
    const frac = Math.max(0, Math.min(1, (x - gb.left) / (gb.right - gb.left)));
    const newTemp = -50 + frac * 200; // -50°C to +150°C
    setBathTemp(Math.round(newTemp * 2) / 2);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const gb = graphBoundsRef.current;
    if (x >= gb.left - 12 && x <= gb.right + 12 && y >= gb.top - 12 && y <= gb.bottom + 12) {
      isDraggingGraphRef.current = true;
      canvas.setPointerCapture(e.pointerId);
      updateTempFromClientX(e.clientX);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDraggingGraphRef.current) return;
    updateTempFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isDraggingGraphRef.current) {
      isDraggingGraphRef.current = false;
      canvasRef.current?.releasePointerCapture(e.pointerId);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let lastTime = performance.now();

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
      const st = stateRef.current;
      st.phase += dt;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = canvas.width / dpr;
      const H = canvas.height / dpr;
      const activeSpec = SENSOR_SPECS[st.sensor];
      const tr = TRANSLATIONS[st.lang].m2;
      const theta = st.bathTemp;
      const frozen = theta < activeSpec.minValid;
      const boiling = theta > activeSpec.maxValid;
      const effTheta = Math.max(activeSpec.minValid, Math.min(activeSpec.maxValid, theta));
      const propVal = computeProperty(activeSpec, effTheta);

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#f8fcff';
      ctx.fillRect(0, 0, W, H);

      // Subtle vertical split divider
      const splitX = Math.floor(W * 0.5);
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(splitX, 14);
      ctx.lineTo(splitX, H - 14);
      ctx.stroke();

      // ============================================================
      // LEFT HALF: THERMAL BATH & ACTIVE THERMOMETRIC SENSOR
      // ============================================================
      const leftPad = 18;
      const leftW = splitX - leftPad * 2;
      const bathH = Math.min(165, H * 0.34);
      const bathW = Math.min(250, leftW * 0.84);
      const bathX = leftPad + (leftW - bathW) / 2;
      const bathY = H - bathH - 28;

      // Bath color based on temperature (-50°C to +150°C)
      const normT = Math.max(0, Math.min(1, (theta + 50) / 200));
      let bathTop = 'rgba(56, 189, 248, 0.25)';
      let bathBot = 'rgba(2, 132, 199, 0.35)';
      if (theta < 0) {
        bathTop = 'rgba(186, 230, 253, 0.55)';
        bathBot = 'rgba(56, 189, 248, 0.45)';
      } else if (theta > 75) {
        bathTop = 'rgba(251, 146, 60, 0.26)';
        bathBot = 'rgba(239, 68, 68, 0.34)';
      }

      // Draw Thermal Bath Container
      const bGrad = ctx.createLinearGradient(bathX, bathY + 18, bathX, bathY + bathH);
      bGrad.addColorStop(0, bathTop);
      bGrad.addColorStop(1, bathBot);
      ctx.save();
      drawRoundedRect(bathX + 4, bathY + 18, bathW - 8, bathH - 22, 10);
      ctx.fillStyle = bGrad;
      ctx.fill();
      ctx.clip();

      // Ice crystals if below 0°C
      if (theta <= 2) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 1.5;
        for (let c = 0; c < 6; c++) {
          const cx = bathX + 22 + ((c * 41) % (bathW - 44));
          const cy = bathY + 34 + Math.sin(st.phase * 0.8 + c) * 5 + (c % 2) * 18;
          ctx.beginPath();
          ctx.moveTo(cx - 7, cy);
          ctx.lineTo(cx + 7, cy);
          ctx.moveTo(cx, cy - 7);
          ctx.lineTo(cx, cy + 7);
          ctx.moveTo(cx - 5, cy - 5);
          ctx.lineTo(cx + 5, cy + 5);
          ctx.moveTo(cx - 5, cy + 5);
          ctx.lineTo(cx + 5, cy - 5);
          ctx.stroke();
        }
      }

      // Rising heat bubbles if > 80°C
      if (theta > 80) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
        for (let b = 0; b < 10; b++) {
          const prog = (st.phase * 0.9 + b * 0.17) % 1;
          const bx = bathX + 18 + ((b * 29) % (bathW - 36)) + Math.sin(st.phase * 4 + b) * 4;
          const by = bathY + bathH - 12 - prog * (bathH - 36);
          ctx.beginPath();
          ctx.arc(bx, by, 2.5 + (b % 3), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // Bath Glass Wall
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(bathX, bathY);
      ctx.lineTo(bathX, bathY + bathH - 12);
      ctx.quadraticCurveTo(bathX, bathY + bathH, bathX + 12, bathY + bathH);
      ctx.lineTo(bathX + bathW - 12, bathY + bathH);
      ctx.quadraticCurveTo(bathX + bathW, bathY + bathH, bathX + bathW, bathY + bathH - 12);
      ctx.lineTo(bathX + bathW, bathY);
      ctx.stroke();

      // Bath Temperature label at bottom
      ctx.fillStyle = '#020617';
      ctx.font = '800 13.5px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`Bath θ = ${theta.toFixed(1)}°C (${(theta + 273.15).toFixed(1)} K)`, bathX + bathW / 2, bathY + bathH + 20);

      // Heating/Cooling Base Strip
      const baseCol = theta < 0 ? '#0284c7' : theta > 65 ? '#dc2626' : '#059669';
      ctx.fillStyle = baseCol;
      drawRoundedRect(bathX + 14, bathY + bathH + 1, bathW - 28, 4, 2);
      ctx.fill();

      // Draw Specific Selected Sensor Apparatus
      const centerX = bathX + bathW / 2;

      if (st.sensor === 'mercury' || st.sensor === 'alcohol') {
        const isHg = st.sensor === 'mercury';
        const bulbY = bathY + bathH * 0.62;
        const tubeTopY = 34;
        const tubeBotY = bulbY - 14;
        const tubeW = 22;

        // Outer glass stem
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        drawRoundedRect(centerX - tubeW / 2, tubeTopY, tubeW, tubeBotY - tubeTopY + 12, 11);
        ctx.fill();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Inner capillary bore
        const boreX = centerX - 3.5;
        const boreW = 7;
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(boreX, tubeTopY + 14, boreW, tubeBotY - tubeTopY - 4);

        // Scale graduation ticks along tube (-50°C to +150°C)
        const scaleBot = tubeBotY - 14;
        const scaleTop = tubeTopY + 24;
        const mapTempY = (tVal: number) => {
          const f = (tVal + 50) / 200;
          return scaleBot - f * (scaleBot - scaleTop);
        };

        ctx.strokeStyle = '#334155';
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 11.5px "IBM Plex Mono", monospace';
        ctx.textAlign = 'right';
        for (let tickT = -40; tickT <= 140; tickT += 20) {
          const ty = mapTempY(tickT);
          const major = tickT === 0 || tickT === 100;
          ctx.lineWidth = major ? 2 : 1.2;
          ctx.strokeStyle = tickT === 0 ? '#0284c7' : tickT === 100 ? '#dc2626' : '#475569';
          ctx.beginPath();
          ctx.moveTo(centerX - tubeW / 2 - (major ? 10 : 5), ty);
          ctx.lineTo(centerX - tubeW / 2, ty);
          ctx.stroke();
          if (tickT % 40 === 0 || tickT === 100) {
            ctx.fillStyle = tickT === 0 ? '#0369a1' : tickT === 100 ? '#b91c1c' : '#0f172a';
            ctx.fillText(`${tickT}°`, centerX - tubeW / 2 - 13, ty + 4);
          }
        }

        // Liquid column fill
        const colY = mapTempY(effTheta);
        const liqColor = isHg
          ? frozen
            ? '#94a3b8'
            : '#475569'
          : boiling
          ? '#fb7185'
          : '#e11d48';

        // Bulb
        ctx.fillStyle = liqColor;
        ctx.beginPath();
        ctx.arc(centerX, bulbY, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Specular bulb highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.beginPath();
        ctx.arc(centerX - 5, bulbY - 5, 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Column inside bore
        ctx.fillStyle = liqColor;
        ctx.fillRect(boreX, colY, boreW, bulbY - 12 - colY);

        // Boiling vapor bubbles in alcohol bore
        if (!isHg && boiling) {
          ctx.fillStyle = '#fff1f2';
          for (let vb = 0; vb < 4; vb++) {
            const by = colY - 6 - ((st.phase * 38 + vb * 16) % 45);
            if (by > tubeTopY + 18) {
              ctx.beginPath();
              ctx.arc(centerX + Math.sin(st.phase * 8 + vb) * 1.5, by, 2.2, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // Magnified Meniscus Loupe to the right of the capillary
        const loupeX = Math.min(splitX - 52, centerX + 76);
        const loupeY = Math.max(70, Math.min(bathY - 40, colY));
        ctx.save();
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(centerX + tubeW / 2 + 2, colY);
        ctx.lineTo(loupeX - 32, loupeY);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.beginPath();
        ctx.arc(loupeX, loupeY, 32, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.clip();

        // Zoomed capillary meniscus inside loupe
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(loupeX - 10, loupeY - 34, 20, 68);
        ctx.fillStyle = liqColor;
        ctx.fillRect(loupeX - 10, loupeY, 20, 36);
        // Convex meniscus for mercury, concave for alcohol
        ctx.beginPath();
        if (isHg) {
          ctx.ellipse(loupeX, loupeY, 10, 5, 0, Math.PI, Math.PI * 2);
          ctx.fillStyle = liqColor;
          ctx.fill();
        } else {
          ctx.ellipse(loupeX, loupeY, 10, 4.5, 0, 0, Math.PI);
          ctx.fillStyle = '#e2e8f0';
          ctx.fill();
        }
        ctx.restore();

        // Value tag under loupe
        ctx.fillStyle = '#020617';
        ctx.font = '800 13px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#ffffff';
        ctx.strokeText(`${activeSpec.symbol} = ${propVal.toFixed(2)} cm`, loupeX, loupeY + 48);
        ctx.fillText(`${activeSpec.symbol} = ${propVal.toFixed(2)} cm`, loupeX, loupeY + 48);
      } else if (st.sensor === 'platinum') {
        // Platinum Resistance Thermometer + Analog Ohmmeter Dial
        const meterCx = centerX;
        const meterCy = 104;
        const meterR = Math.min(64, leftW * 0.24);

        // Probe rod descending into bath
        const probeTopY = meterCy + meterR + 14;
        const probeBotY = bathY + bathH * 0.72;
        ctx.fillStyle = '#f1f5f9';
        drawRoundedRect(centerX - 15, probeTopY, 30, probeBotY - probeTopY, 12);
        ctx.fill();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Glowing Platinum Helical Coil inside probe tip
        const coilTop = bathY + 28;
        const coilBot = probeBotY - 12;
        const heatGlow = Math.max(0, Math.min(1, (theta + 50) / 200));
        const coilR = Math.round(100 + heatGlow * 145);
        const coilG = Math.round(116 + heatGlow * (80 - 116));
        const coilB = Math.round(139 - heatGlow * 100);
        ctx.strokeStyle = `rgb(${coilR}, ${coilG}, ${coilB})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        const coils = 8;
        for (let i = 0; i <= coils * 8; i++) {
          const f = i / (coils * 8);
          const cy = coilTop + f * (coilBot - coilTop);
          const cx = centerX + Math.sin(f * coils * Math.PI * 2) * 8.5;
          if (i === 0) ctx.moveTo(cx, cy);
          else ctx.lineTo(cx, cy);
        }
        ctx.stroke();

        // Connecting lead wires from coil up to ohmmeter
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(centerX - 5, coilTop);
        ctx.lineTo(centerX - 5, meterCy + meterR - 2);
        ctx.moveTo(centerX + 5, coilTop);
        ctx.lineTo(centerX + 5, meterCy + meterR - 2);
        ctx.stroke();

        // Precision Ohmmeter Housing
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(meterCx, meterCy, meterR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.8;
        ctx.stroke();

        // Dial Arc (80 Ω to 160 Ω)
        const startA = Math.PI * 0.78;
        const endA = Math.PI * 2.22;
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(meterCx, meterCy, meterR - 12, startA, endA);
        ctx.stroke();

        // Active resistance arc in emerald
        const rFrac = Math.max(0, Math.min(1, (propVal - 80) / 80));
        const needleAngle = startA + rFrac * (endA - startA);
        ctx.strokeStyle = '#059669';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(meterCx, meterCy, meterR - 12, startA, needleAngle);
        ctx.stroke();

        // Dial tick marks
        for (let rVal = 80; rVal <= 160; rVal += 10) {
          const rf = (rVal - 80) / 80;
          const a = startA + rf * (endA - startA);
          const major = rVal % 20 === 0;
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = major ? 1.8 : 1;
          ctx.beginPath();
          ctx.moveTo(meterCx + Math.cos(a) * (meterR - 18), meterCy + Math.sin(a) * (meterR - 18));
          ctx.lineTo(meterCx + Math.cos(a) * (meterR - 9), meterCy + Math.sin(a) * (meterR - 9));
          ctx.stroke();
        }

        // Needle
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(meterCx, meterCy);
        ctx.lineTo(
          meterCx + Math.cos(needleAngle) * (meterR - 16),
          meterCy + Math.sin(needleAngle) * (meterR - 16)
        );
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(meterCx, meterCy, 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Digital Ohm readout inside dial
        ctx.fillStyle = '#020617';
        ctx.font = '800 15px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${propVal.toFixed(2)} Ω`, meterCx, meterCy + 30);
        ctx.fillStyle = '#334155';
        ctx.font = '800 11.5px "IBM Plex Mono", monospace';
        ctx.fillText('Pt100', meterCx, meterCy - 18);
      } else {
        // Constant-Volume Gas Thermometer + U-Tube Mercury Manometer
        const bulbCx = bathX + bathW * 0.34;
        const bulbCy = bathY + bathH * 0.56;
        const bulbR = 34;

        // Rigid Glass Gas Bulb
        ctx.save();
        ctx.beginPath();
        ctx.arc(bulbCx, bulbCy, bulbR, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
        ctx.fill();
        ctx.clip();

        // Ideal gas molecules moving at speed proportional to sqrt(T_K)
        const speedMul = Math.sqrt((theta + 273.15) / 273.15) * 1.4;
        for (const d of st.gasDots) {
          d.x += d.vx * speedMul * dt;
          d.y += d.vy * speedMul * dt;
          const dist = Math.hypot(d.x, d.y);
          if (dist > 0.82) {
            const nx = d.x / dist;
            const ny = d.y / dist;
            const dot = d.vx * nx + d.vy * ny;
            d.vx -= 2 * dot * nx;
            d.vy -= 2 * dot * ny;
            d.x = nx * 0.81;
            d.y = ny * 0.81;
          }
          ctx.fillStyle = theta > 60 ? '#ea580c' : '#0284c7';
          ctx.beginPath();
          ctx.arc(bulbCx + d.x * bulbR, bulbCy + d.y * bulbR, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(bulbCx, bulbCy, bulbR, 0, Math.PI * 2);
        ctx.stroke();

        // U-Tube Manometer positioned upper-right of bath
        const uLeftX = Math.min(splitX - 92, bathX + bathW * 0.68);
        const uRightX = uLeftX + 46;
        const uTopY = 50;
        const uBotY = bathY - 18;
        const fiducialY = uTopY + (uBotY - uTopY) * 0.55; // V = const mark

        // Capillary tube connecting rigid bulb to left arm of manometer
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 6;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(bulbCx, bulbCy - bulbR);
        ctx.lineTo(bulbCx, uTopY + 12);
        ctx.lineTo(uLeftX, uTopY + 12);
        ctx.lineTo(uLeftX, fiducialY);
        ctx.stroke();

        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 3;
        ctx.stroke();

        // U-Tube Glass Outer
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 12;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(uLeftX, uTopY + 12);
        ctx.lineTo(uLeftX, uBotY - 18);
        ctx.arc((uLeftX + uRightX) / 2, uBotY - 18, (uRightX - uLeftX) / 2, Math.PI, 0, true);
        ctx.lineTo(uRightX, uTopY);
        ctx.stroke();

        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 8;
        ctx.stroke();

        // Mercury column inside U-tube: left level fixed at fiducialY, right level shifts with P_theta
        const pDiff = propVal - 100; // kPa relative to P_0
        const rightMeniscusY = Math.max(uTopY + 12, Math.min(uBotY - 26, fiducialY - pDiff * 1.15));

        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 7.5;
        ctx.lineCap = 'butt';
        ctx.beginPath();
        ctx.moveTo(uLeftX, fiducialY);
        ctx.lineTo(uLeftX, uBotY - 18);
        ctx.arc((uLeftX + uRightX) / 2, uBotY - 18, (uRightX - uLeftX) / 2, Math.PI, 0, true);
        ctx.lineTo(uRightX, rightMeniscusY);
        ctx.stroke();

        // Constant volume fiducial mark (V = const)
        ctx.strokeStyle = '#059669';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(uLeftX - 13, fiducialY);
        ctx.lineTo(uLeftX + 10, fiducialY);
        ctx.stroke();
        ctx.fillStyle = '#065f46';
        ctx.font = '800 12px "IBM Plex Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText('V=const', uLeftX - 15, fiducialY + 4);

        // Pressure difference annotation
        ctx.fillStyle = '#020617';
        ctx.font = '800 13.5px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`P = ${propVal.toFixed(1)} kPa`, (uLeftX + uRightX) / 2, uTopY - 14);
      }

      // Limit Alert Overlay on Left Half if Mercury Frozen or Alcohol Boiling
      if (frozen || boiling) {
        const msg = st.sensor === 'mercury' ? tr.mercuryFreezeWarn : tr.alcoholBoilWarn;
        const boxW = Math.min(leftW - 4, 310);
        const bx = leftPad + (leftW - boxW) / 2;
        const by = 12;
        drawRoundedRect(bx, by, boxW, 34, 9);
        ctx.fillStyle = frozen ? '#eff6ff' : '#fff1f2';
        ctx.fill();
        ctx.strokeStyle = frozen ? '#2563eb' : '#e11d48';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = frozen ? '#1e40af' : '#9f1239';
        ctx.font = '800 12.5px "Hind Siliguri", "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(msg, bx + boxW / 2, by + 21);
      }

      // ============================================================
      // RIGHT HALF: LIVE LINEAR GRAPH X(θ) vs TEMPERATURE θ
      // ============================================================
      const gLeft = splitX + 58;
      const gRight = W - 22;
      const gTop = 52;
      const gBottom = H - 58;
      graphBoundsRef.current = { left: gLeft, right: gRight, top: gTop, bottom: gBottom };

      const mapX = (tVal: number) => gLeft + ((tVal + 50) / 200) * (gRight - gLeft);
      const mapY = (yVal: number) =>
        gBottom - ((yVal - activeSpec.yAxisMin) / (activeSpec.yAxisMax - activeSpec.yAxisMin)) * (gBottom - gTop);

      // Graph title
      ctx.fillStyle = '#020617';
      ctx.font = '800 14.5px "Hind Siliguri", "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(tr.graphTitle, gLeft, 29);

      // Coordinate Grid
      ctx.strokeStyle = 'rgba(14, 165, 233, 0.16)';
      ctx.lineWidth = 1;
      for (let tTick = -50; tTick <= 150; tTick += 25) {
        const gx = mapX(tTick);
        ctx.beginPath();
        ctx.moveTo(gx, gTop);
        ctx.lineTo(gx, gBottom);
        ctx.stroke();
      }
      const ySteps = 5;
      for (let i = 0; i <= ySteps; i++) {
        const yv = activeSpec.yAxisMin + (i / ySteps) * (activeSpec.yAxisMax - activeSpec.yAxisMin);
        const gy = mapY(yv);
        ctx.beginPath();
        ctx.moveTo(gLeft, gy);
        ctx.lineTo(gRight, gy);
        ctx.stroke();

        // Y-axis tick label
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 12px "IBM Plex Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText(yv.toFixed(0), gLeft - 8, gy + 4);
      }

      // X-axis tick labels
      for (let tTick = -50; tTick <= 150; tTick += 50) {
        const gx = mapX(tTick);
        ctx.fillStyle = tTick === 0 ? '#0369a1' : tTick === 100 ? '#b91c1c' : '#0f172a';
        ctx.font = tTick === 0 || tTick === 100 ? '800 12.5px "IBM Plex Mono", monospace' : '700 12px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${tTick}°`, gx, gBottom + 18);
      }

      // Axes border lines
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(gLeft, gTop);
      ctx.lineTo(gLeft, gBottom);
      ctx.lineTo(gRight, gBottom);
      ctx.stroke();

      // Axis titles
      ctx.fillStyle = '#020617';
      ctx.font = '800 12.5px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('θ (°C)', (gLeft + gRight) / 2, H - 16);

      ctx.save();
      ctx.translate(splitX + 17, (gTop + gBottom) / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText(`${activeSpec.symbol}(θ) [${activeSpec.unit}]`, 0, 0);
      ctx.restore();

      // Full Theoretical Line (dashed red for invalid range, solid emerald for valid range)
      const validStart = Math.max(-50, activeSpec.minValid);
      const validEnd = Math.min(150, activeSpec.maxValid);

      // Out-of-range segments (dashed crimson)
      ctx.save();
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      if (validStart > -50) {
        ctx.beginPath();
        ctx.moveTo(mapX(-50), mapY(computeProperty(activeSpec, -50)));
        ctx.lineTo(mapX(validStart), mapY(computeProperty(activeSpec, validStart)));
        ctx.stroke();
      }
      if (validEnd < 150) {
        ctx.beginPath();
        ctx.moveTo(mapX(validEnd), mapY(computeProperty(activeSpec, validEnd)));
        ctx.lineTo(mapX(150), mapY(computeProperty(activeSpec, 150)));
        ctx.stroke();
      }
      ctx.restore();

      // Valid Linear Calibration Segment (bold emerald)
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(mapX(validStart), mapY(computeProperty(activeSpec, validStart)));
      ctx.lineTo(mapX(validEnd), mapY(computeProperty(activeSpec, validEnd)));
      ctx.stroke();

      // Fixed Anchor Helper: Ice Point (0°C, X0) & Steam Point (100°C, X100)
      const drawAnchor = (tAnchor: number, yAnchor: number, color: string, label: string) => {
        const ax = mapX(tAnchor);
        const ay = mapY(yAnchor);
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(ax, gBottom);
        ctx.lineTo(ax, ay);
        ctx.lineTo(gLeft, ay);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ax, ay, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.fillStyle = color;
        ctx.font = '800 12px "IBM Plex Mono", monospace';
        ctx.textAlign = tAnchor === 0 ? 'left' : 'right';
        const dx = tAnchor === 0 ? 8 : -8;
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = '#ffffff';
        ctx.strokeText(label, ax + dx, ay + (tAnchor === 0 ? 17 : -11));
        ctx.fillText(label, ax + dx, ay + (tAnchor === 0 ? 17 : -11));
        ctx.restore();
      };

      drawAnchor(0, activeSpec.x0, '#0284c7', `X₀=${activeSpec.x0.toFixed(1)}`);
      drawAnchor(100, activeSpec.x100, '#dc2626', `X₁₀₀=${activeSpec.x100.toFixed(1)}`);

      // Current Live Cursor Point on Graph
      const cx = mapX(theta);
      const cy = mapY(propVal);
      const dotColor = frozen ? '#2563eb' : boiling ? '#e11d48' : '#059669';

      ctx.save();
      ctx.strokeStyle = dotColor;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(cx, gBottom);
      ctx.lineTo(cx, cy);
      ctx.lineTo(gLeft, cy);
      ctx.stroke();
      ctx.setLineDash([]);

      // Soft halo
      ctx.fillStyle = frozen ? 'rgba(37,99,235,0.22)' : boiling ? 'rgba(225,29,72,0.22)' : 'rgba(5,150,105,0.22)';
      ctx.beginPath();
      ctx.arc(cx, cy, 12, 0, Math.PI * 2);
      ctx.fill();

      // Solid core
      ctx.fillStyle = dotColor;
      ctx.beginPath();
      ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Floating coordinate pill near point
      const coordText = `(${theta.toFixed(1)}°C, ${propVal.toFixed(1)} ${activeSpec.unit})`;
      ctx.font = '800 12.5px "IBM Plex Mono", monospace';
      const tw = ctx.measureText(coordText).width + 18;
      const pillX = Math.max(gLeft + 4, Math.min(gRight - tw - 4, cx - tw / 2));
      const pillY = Math.max(gTop + 4, cy - 38);
      drawRoundedRect(pillX, pillY, tw, 26, 7);
      ctx.fillStyle = '#020617';
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(coordText, pillX + tw / 2, pillY + 17);
      ctx.restore();

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
    };
  }, []);

  const computedTheta = ((xTheta - spec.x0) / (spec.x100 - spec.x0)) * 100;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[340px_1fr_330px] gap-4 items-stretch min-h-[calc(100vh-92px)]">
      {/* LEFT VERTICAL SIDEBAR (340px) */}
      <aside className="bg-white/95 backdrop-blur-sm border border-sky-200 shadow-sm rounded-2xl p-4 flex flex-col gap-4 overflow-y-auto studio-scroll">
        <div className="pb-2 border-b border-sky-200">
          <h2 className="text-base font-extrabold text-slate-950">{t.controlsTitle}</h2>
        </div>

        {/* Sensor Selector */}
        <section className="space-y-2 pb-3 border-b border-sky-100">
          <div className="text-sm font-extrabold text-slate-950">{t.sensorSelector}</div>
          <div className="grid grid-cols-1 gap-2">
            {(['mercury', 'alcohol', 'platinum', 'gas'] as SensorId[]).map((id) => {
              const info = t.sensors[id];
              const active = sensor === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSensor(id)}
                  className={`text-left px-3 py-2.5 rounded-xl border transition-all cursor-pointer ${
                    active
                      ? 'bg-emerald-600 border-emerald-700 text-white shadow-sm'
                      : 'bg-sky-50/70 border-sky-200 text-slate-950 hover:bg-sky-100'
                  }`}
                >
                  <div className="text-sm font-extrabold leading-tight">{info.name}</div>
                  <div
                    className={`text-xs mt-0.5 font-mono-sci font-bold ${
                      active ? 'text-emerald-50' : 'text-slate-700'
                    }`}
                  >
                    {info.range}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Bath Temperature Slider */}
        <section className="space-y-3 pb-3 border-b border-sky-100">
          <GreenSlider
            id="bath-temp"
            label={t.bathTemp}
            value={bathTemp}
            min={-50}
            max={150}
            step={0.5}
            unit="°C"
            decimals={1}
            minLabel="-50°C"
            maxLabel="+150°C"
            onChange={setBathTemp}
          />
        </section>

        {/* Calibration & Limit Presets */}
        <section className="space-y-2">
          <div className="text-sm font-extrabold text-slate-950">{t.bathPresets}</div>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { label: t.presetCryo, val: -45 },
              { label: t.presetIce, val: 0 },
              { label: t.presetRoom, val: 25 },
              { label: t.presetEthanolBoil, val: 85 },
              { label: t.presetSteam, val: 100 },
              { label: t.presetSuperheat, val: 140 },
            ].map((p) => (
              <button
                key={p.val}
                type="button"
                onClick={() => setBathTemp(p.val)}
                className={`px-2.5 py-2 rounded-xl border text-[13px] font-bold text-left transition-colors cursor-pointer ${
                  Math.abs(bathTemp - p.val) < 0.25
                    ? 'bg-sky-100 border-sky-500 text-slate-950'
                    : 'bg-sky-50/60 border-sky-200 text-slate-900 hover:bg-sky-100'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </section>
      </aside>

      {/* CENTER CANVAS STAGE (Split View) */}
      <main className="bg-white/95 backdrop-blur-sm border border-sky-200 shadow-sm rounded-2xl p-3 flex flex-col min-h-[480px]">
        <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-2 mb-2 border-b border-sky-200">
          <div className="flex items-center gap-2 text-[15px] font-extrabold text-slate-950">
            <Thermometer className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{sensorText.name}</span>
          </div>
          <div className="text-[13px] font-bold text-slate-700">{t.graphHint}</div>
        </div>

        <div className="relative flex-1 w-full min-h-[420px] rounded-xl overflow-hidden border border-sky-200">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="block w-full h-full cursor-crosshair touch-none"
          />
        </div>
      </main>

      {/* RIGHT TELEMETRY PANEL (330px) */}
      <aside className="bg-white/95 backdrop-blur-sm border border-sky-200 shadow-sm rounded-2xl p-4 flex flex-col gap-4 overflow-y-auto studio-scroll">
        <div className="pb-2 border-b border-sky-200">
          <h2 className="text-base font-extrabold text-slate-950">{t.telemetryTitle}</h2>
        </div>

        {/* Operating State Card */}
        <div
          className={`p-3 rounded-xl border space-y-1 ${
            isFrozen
              ? 'bg-blue-50 border-blue-400 text-blue-950'
              : isBoiling
              ? 'bg-rose-50 border-rose-400 text-rose-950'
              : 'bg-emerald-50 border-emerald-300 text-emerald-950'
          }`}
        >
          <div className="text-xs font-bold opacity-85">{t.operatingState}</div>
          <div className="flex items-center gap-2 text-[15px] font-extrabold">
            {isFrozen || isBoiling ? (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" />
            )}
            <span>{isFrozen ? t.stateFrozen : isBoiling ? t.stateBoiling : t.stateNormal}</span>
          </div>
          {isFrozen && sensor === 'mercury' && <p className="text-[13px] font-bold pt-0.5">{t.mercuryFreezeWarn}</p>}
          {isBoiling && sensor === 'alcohol' && <p className="text-[13px] font-bold pt-0.5">{t.alcoholBoilWarn}</p>}
        </div>

        {/* Sensor Metadata */}
        <section className="space-y-2 pb-3 border-b border-sky-100 text-[13px]">
          <div className="flex justify-between gap-2">
            <span className="text-slate-700 font-bold">{t.substanceLabel}</span>
            <span className="font-extrabold text-slate-950 text-right">{sensorText.substance}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-700 font-bold">{t.propertyLabel}</span>
            <span className="font-bold text-slate-950 text-right">{sensorText.property}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-700 font-bold">{t.rangeLabel}</span>
            <span className="font-mono-sci font-extrabold text-sky-800 text-right">{sensorText.range}</span>
          </div>
        </section>

        {/* Key Numeric Readouts */}
        <section className="grid grid-cols-1 gap-2 pb-3 border-b border-sky-100">
          <div className="p-3 rounded-xl bg-sky-50 border border-sky-300 flex items-center justify-between">
            <span className="text-[13px] font-bold text-slate-800">{t.currentValue}</span>
            <span className="font-mono-sci text-xl font-extrabold text-emerald-800">
              {xTheta.toFixed(spec.decimals)} {spec.unit}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="p-2.5 rounded-xl bg-slate-50 border border-sky-200">
              <div className="text-xs font-bold text-slate-700">{t.icePointVal}</div>
              <div className="font-mono-sci text-[15px] font-extrabold text-sky-800 mt-0.5">
                {spec.x0.toFixed(spec.decimals)} {spec.unit}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 border border-sky-200">
              <div className="text-xs font-bold text-slate-700">{t.steamPointVal}</div>
              <div className="font-mono-sci text-[15px] font-extrabold text-rose-700 mt-0.5">
                {spec.x100.toFixed(spec.decimals)} {spec.unit}
              </div>
            </div>
          </div>
        </section>

        {/* Live Calibration Formula Substitution */}
        <section className="space-y-2">
          <div className="flex items-center gap-1.5 text-sm font-extrabold text-slate-950">
            <Gauge className="w-4 h-4 text-sky-700" />
            <span>{t.calibrationFormula}</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-sky-300 font-mono-sci text-[13px] space-y-2 text-slate-950">
            <div className="text-slate-700 font-bold">
              θ = [(X_θ − X₀) / (X₁₀₀ − X₀)] × 100°C
            </div>

            <div className="pt-1.5 border-t border-sky-200 space-y-1">
              <div className="text-xs text-slate-700 font-sans font-bold">{t.liveSubstitution}:</div>
              <div className="font-bold">
                = [({xTheta.toFixed(2)} − {spec.x0.toFixed(2)}) / ({spec.x100.toFixed(2)} − {spec.x0.toFixed(2)})] × 100
              </div>
              <div className="font-bold">
                = [{(xTheta - spec.x0).toFixed(2)} / {(spec.x100 - spec.x0).toFixed(2)}] × 100
              </div>
              <div className="text-lg font-extrabold text-emerald-800 pt-1">
                θ = {computedTheta.toFixed(1)} °C
              </div>
              {(isFrozen || isBoiling) && (
                <div className="text-xs text-rose-700 font-sans font-bold">
                  (Theoretical linear X: {xTheoretical.toFixed(2)} {spec.unit})
                </div>
              )}
            </div>
          </div>
        </section>
      </aside>
    </div>
  );
};
