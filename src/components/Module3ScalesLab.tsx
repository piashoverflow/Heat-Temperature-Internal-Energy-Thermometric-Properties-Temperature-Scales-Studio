import React, { useEffect, useRef, useState } from 'react';
import { SlidersHorizontal, Sparkles, ZoomIn, ZoomOut } from 'lucide-react';
import { Lang, TRANSLATIONS } from '../i18n';
import { GreenSlider } from './GreenSlider';

interface Module3Props {
  lang: Lang;
  resetSignal: number;
}

type ViewSpan = 'full' | 'fixed';

export const Module3ScalesLab: React.FC<Module3Props> = ({ lang, resetSignal }) => {
  const t = TRANSLATIONS[lang].m3;

  const [tempC, setTempC] = useState<number>(37);
  const [xIce, setXIce] = useState<number>(10);
  const [xSteam, setXSteam] = useState<number>(90);
  const [deltaC, setDeltaC] = useState<number>(20);
  const [viewSpan, setViewSpan] = useState<ViewSpan>('fixed');

  useEffect(() => {
    if (resetSignal === 0) return;
    setTempC(37);
    setXIce(10);
    setXSteam(90);
    setDeltaC(20);
    setViewSpan('fixed');
  }, [resetSignal]);

  // Derived scales
  const tempF = (9 / 5) * tempC + 32;
  const tempK = tempC + 273.15;
  const xSpan = Math.max(5, xSteam - xIce);
  const tempX = xIce + (tempC / 100) * xSpan;
  const ratio = tempC / 100;

  // Temperature intervals (ΔT)
  const deltaK = deltaC;
  const deltaF = (9 / 5) * deltaC;
  const deltaX = (xSpan / 100) * deltaC;

  // Detect landmark coincidences
  let coincidenceBanner: string | null = null;
  if (Math.abs(tempC - -40) < 0.25) {
    coincidenceBanner = t.coincidenceCF;
  } else if (Math.abs(tempC - 301.25) < 0.45) {
    coincidenceBanner = t.coincidenceFK;
  } else if (Math.abs(tempC - 160) < 0.35) {
    coincidenceBanner = t.coincidenceDouble;
  }

  const selectPreset = (cVal: number) => {
    setTempC(cVal);
    if (cVal < -48 || cVal > 145) {
      setViewSpan('full');
    } else {
      setViewSpan('fixed');
    }
  };

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tubeBoundsRef = useRef({ topY: 60, botY: 360, minC: -50, maxC: 150 });
  const isDraggingRef = useRef(false);

  const stateRef = useRef({
    tempC: 37,
    xIce: 10,
    xSteam: 90,
    viewSpan: 'fixed' as ViewSpan,
    lang: lang as Lang,
    coincidenceBanner: null as string | null,
  });

  useEffect(() => {
    stateRef.current = {
      tempC,
      xIce,
      xSteam,
      viewSpan,
      lang,
      coincidenceBanner,
    };
  }, [tempC, xIce, xSteam, viewSpan, lang, coincidenceBanner]);

  const updateTempFromPointerY = (clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const py = clientY - rect.top;
    const tb = tubeBoundsRef.current;
    const frac = Math.max(0, Math.min(1, (tb.botY - py) / (tb.botY - tb.topY)));
    const rawC = tb.minC + frac * (tb.maxC - tb.minC);
    const clampedC = Math.max(-273.15, Math.min(600, rawC));
    setTempC(Math.round(clampedC * 20) / 20);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    isDraggingRef.current = true;
    canvas.setPointerCapture(e.pointerId);
    updateTempFromPointerY(e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDraggingRef.current) return;
    updateTempFromPointerY(e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isDraggingRef.current) {
      isDraggingRef.current = false;
      canvasRef.current?.releasePointerCapture(e.pointerId);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = parent.getBoundingClientRect();
      canvas.width = Math.max(320, Math.floor(rect.width * dpr));
      canvas.height = Math.max(440, Math.floor(rect.height * dpr));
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

    const draw = () => {
      const st = stateRef.current;
      const tr = TRANSLATIONS[st.lang].m3;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = canvas.width / dpr;
      const H = canvas.height / dpr;

      const minC = st.viewSpan === 'full' ? -273.15 : -50;
      const maxC = st.viewSpan === 'full' ? 600 : 150;
      const topY = st.coincidenceBanner ? 66 : 44;
      const botY = H - 72;
      tubeBoundsRef.current = { topY, botY, minC, maxC };

      const mapY = (cVal: number) => {
        const clamped = Math.max(minC, Math.min(maxC, cVal));
        const frac = (clamped - minC) / (maxC - minC);
        return botY - frac * (botY - topY);
      };

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#f8fcff';
      ctx.fillRect(0, 0, W, H);

      // Subtle laboratory horizontal guide stripes
      ctx.strokeStyle = 'rgba(14, 165, 233, 0.08)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= 10; i++) {
        const gy = topY + ((botY - topY) * i) / 10;
        ctx.beginPath();
        ctx.moveTo(16, gy);
        ctx.lineTo(W - 16, gy);
        ctx.stroke();
      }

      // Coincidence Callout Banner if active
      if (st.coincidenceBanner) {
        const bw = Math.min(W - 32, 460);
        const bx = (W - bw) / 2;
        drawRoundedRect(bx, 10, bw, 36, 10);
        ctx.fillStyle = '#fef3c7';
        ctx.fill();
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#78350f';
        ctx.font = '800 13.5px "Hind Siliguri", "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`★ ${st.coincidenceBanner}`, W / 2, 33);
      }

      // Draw Horizontal Fixed-Point Laser Reference Lines
      const drawRefLine = (cVal: number, color: string, label: string, bg: string) => {
        if (cVal < minC - 0.5 || cVal > maxC + 0.5) return;
        const ry = mapY(cVal);
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(16, ry);
        ctx.lineTo(W - 16, ry);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.font = '800 11.5px "Hind Siliguri", "IBM Plex Mono", sans-serif';
        const tw = ctx.measureText(label).width + 16;
        drawRoundedRect(14, ry - 22, tw, 20, 5);
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = color;
        ctx.textAlign = 'left';
        ctx.fillText(label, 22, ry - 8);
        ctx.restore();
      };

      drawRefLine(100, '#dc2626', tr.steamLine, 'rgba(254, 226, 226, 0.92)');
      drawRefLine(0, '#0284c7', tr.iceLine, 'rgba(224, 242, 254, 0.92)');
      if (st.viewSpan === 'full') {
        drawRefLine(-273.15, '#334155', tr.absZeroLine, 'rgba(226, 232, 240, 0.92)');
      }

      // 4 Synchronized Thermometers Layout
      const curF = (9 / 5) * st.tempC + 32;
      const curK = st.tempC + 273.15;
      const spanX = Math.max(5, st.xSteam - st.xIce);
      const curX = st.xIce + (st.tempC / 100) * spanX;

      const scales = [
        {
          title: '°C',
          sub: 'Celsius',
          color: '#e11d48',
          val: st.tempC,
          ice: 0,
          steam: 100,
          unit: '°C',
          fromC: (c: number) => c,
        },
        {
          title: '°F',
          sub: 'Fahrenheit',
          color: '#ea580c',
          val: curF,
          ice: 32,
          steam: 212,
          unit: '°F',
          fromC: (c: number) => (9 / 5) * c + 32,
        },
        {
          title: 'K',
          sub: 'Kelvin',
          color: '#2563eb',
          val: curK,
          ice: 273.15,
          steam: 373.15,
          unit: 'K',
          fromC: (c: number) => c + 273.15,
        },
        {
          title: '°X',
          sub: 'Custom',
          color: '#059669',
          val: curX,
          ice: st.xIce,
          steam: st.xSteam,
          unit: '°X',
          fromC: (c: number) => st.xIce + (c / 100) * spanX,
        },
      ];

      const colStep = (W - 76) / 4;
      const activeY = mapY(st.tempC);

      scales.forEach((sc, idx) => {
        const cx = 38 + colStep * (idx + 0.5);
        const tubeW = 24;
        const boreW = 8;
        const bulbR = 19;
        const bulbY = botY + 24;

        // Outer glass tube body
        ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
        drawRoundedRect(cx - tubeW / 2, topY - 12, tubeW, bulbY - topY + 12, 12);
        ctx.fill();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Inner glass capillary track
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(cx - boreW / 2, topY, boreW, bulbY - topY);

        // Liquid column
        ctx.fillStyle = sc.color;
        ctx.fillRect(cx - boreW / 2, activeY, boreW, bulbY - activeY);

        // Glass specular glare on column
        ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
        ctx.fillRect(cx - boreW / 2 + 1.5, activeY, 2, bulbY - activeY);

        // Bulb
        ctx.fillStyle = sc.color;
        ctx.beginPath();
        ctx.arc(cx, bulbY, bulbR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Bulb highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.beginPath();
        ctx.arc(cx - 6, bulbY - 6, 5, 0, Math.PI * 2);
        ctx.fill();

        // Graduation ticks along right side of each tube
        const tickCount = st.viewSpan === 'full' ? 8 : 10;
        ctx.font = '700 11.5px "IBM Plex Mono", monospace';
        ctx.textAlign = 'left';
        for (let ti = 0; ti <= tickCount; ti++) {
          const cTick = minC + ((maxC - minC) * ti) / tickCount;
          const ty = mapY(cTick);
          const vTick = sc.fromC(cTick);
          ctx.strokeStyle = '#475569';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(cx + tubeW / 2, ty);
          ctx.lineTo(cx + tubeW / 2 + 6, ty);
          ctx.stroke();
          if (ti % 2 === 0) {
            ctx.fillStyle = '#0f172a';
            ctx.fillText(Math.round(vTick).toString(), cx + tubeW / 2 + 9, ty + 4);
          }
        }

        // Explicit Fixed-Point markers on left side of tube
        [
          { c: 0, v: sc.ice, col: '#0369a1' },
          { c: 100, v: sc.steam, col: '#b91c1c' },
        ].forEach((fp) => {
          if (fp.c < minC || fp.c > maxC) return;
          const fy = mapY(fp.c);
          ctx.strokeStyle = fp.col;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(cx - tubeW / 2 - 8, fy);
          ctx.lineTo(cx - tubeW / 2, fy);
          ctx.stroke();
          ctx.fillStyle = fp.col;
          ctx.font = '800 11.5px "IBM Plex Mono", monospace';
          ctx.textAlign = 'right';
          const txt = Number.isInteger(fp.v) ? fp.v.toString() : fp.v.toFixed(1);
          ctx.lineWidth = 3;
          ctx.strokeStyle = '#ffffff';
          ctx.strokeText(txt, cx - tubeW / 2 - 10, fy + 4);
          ctx.fillText(txt, cx - tubeW / 2 - 10, fy + 4);
        });

        // Bottom Scale Title
        ctx.fillStyle = '#020617';
        ctx.font = '800 14.5px "Plus Jakarta Sans", "IBM Plex Mono", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${sc.sub} (${sc.title})`, cx, H - 10);
      });

      // Interactive Draggable Active Temperature Laser Cursor
      ctx.save();
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(26, activeY);
      ctx.lineTo(W - 26, activeY);
      ctx.stroke();

      // Left & Right Drag Handles
      [18, W - 18].forEach((hx) => {
        ctx.fillStyle = '#059669';
        ctx.beginPath();
        ctx.arc(hx, activeY, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.2;
        ctx.stroke();

        // Vertical drag arrows inside handle
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('↕', hx, activeY + 4);
      });

      // Live Reading Badges seated cleanly above the active laser line at each thermometer
      scales.forEach((sc, idx) => {
        const cx = 38 + colStep * (idx + 0.5);
        const label = `${sc.val.toFixed(1)}${sc.unit}`;
        ctx.font = '800 13px "IBM Plex Mono", monospace';
        const bw = ctx.measureText(label).width + 16;
        const bh = 26;
        const by = activeY - 32 < topY - 8 ? activeY + 9 : activeY - 32;

        drawRoundedRect(cx - bw / 2, by, bw, bh, 7);
        ctx.fillStyle = '#020617';
        ctx.fill();
        ctx.strokeStyle = sc.color;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(label, cx, by + 17);
      });
      ctx.restore();

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
    };
  }, []);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[340px_1fr_330px] gap-4 items-stretch min-h-[calc(100vh-92px)]">
      {/* LEFT VERTICAL SIDEBAR (340px) */}
      <aside className="bg-white/95 backdrop-blur-sm border border-sky-200 shadow-sm rounded-2xl p-4 flex flex-col gap-4 overflow-y-auto studio-scroll">
        <div className="pb-2 border-b border-sky-200">
          <h2 className="text-base font-extrabold text-slate-950">{t.controlsTitle}</h2>
        </div>

        {/* Master Bath Temperature Slider */}
        <section className="space-y-3 pb-3 border-b border-sky-100">
          <GreenSlider
            id="m3-temp-c"
            label={t.bathTempLabel}
            value={tempC}
            min={-273.15}
            max={600}
            step={0.05}
            unit="°C"
            decimals={2}
            minLabel="-273.15°C"
            maxLabel="+600°C"
            onChange={setTempC}
          />
        </section>

        {/* Custom / Faulty Scale X Anchors */}
        <section className="space-y-3 pb-3 border-b border-sky-100">
          <div className="text-sm font-extrabold text-emerald-900">{t.customScaleTitle}</div>
          <GreenSlider
            id="m3-x-ice"
            label={t.xIceLabel}
            value={xIce}
            min={-50}
            max={50}
            step={1}
            unit="°X"
            decimals={0}
            minLabel="-50°X"
            maxLabel="+50°X"
            onChange={(val) => {
              setXIce(val);
              if (xSteam <= val + 10) setXSteam(val + 10);
            }}
          />
          <GreenSlider
            id="m3-x-steam"
            label={t.xSteamLabel}
            value={xSteam}
            min={60}
            max={250}
            step={1}
            unit="°X"
            decimals={0}
            minLabel="60°X"
            maxLabel="250°X"
            onChange={(val) => {
              setXSteam(Math.max(xIce + 10, val));
            }}
          />
        </section>

        {/* One-Click Landmark Presets */}
        <section className="space-y-2">
          <div className="flex items-center gap-1.5 text-sm font-extrabold text-slate-950">
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>{t.presetsTitle}</span>
          </div>
          <div className="flex flex-col gap-1.5">
            {[
              { label: t.presetIce, val: 0 },
              { label: t.presetBody, val: 37 },
              { label: t.presetCF, val: -40 },
              { label: t.presetFK, val: 301.25 },
              { label: t.presetDouble, val: 160 },
              { label: t.presetSteam, val: 100 },
              { label: t.presetAbsZero, val: -273.15 },
            ].map((p) => {
              const active = Math.abs(tempC - p.val) < 0.2;
              return (
                <button
                  key={p.val}
                  type="button"
                  onClick={() => selectPreset(p.val)}
                  className={`text-left px-3 py-2 rounded-xl border text-[13px] font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-emerald-600 border-emerald-700 text-white shadow-sm'
                      : 'bg-sky-50/70 border-sky-200 text-slate-950 hover:bg-sky-100'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </section>
      </aside>

      {/* CENTER CANVAS STAGE (4 Synchronized Draggable Thermometers) */}
      <main className="bg-white/95 backdrop-blur-sm border border-sky-200 shadow-sm rounded-2xl p-3 flex flex-col min-h-[500px]">
        <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-2 mb-2 border-b border-sky-200">
          <div className="flex items-center gap-2 text-[15px] font-extrabold text-slate-950">
            <SlidersHorizontal className="w-4 h-4 text-sky-700 shrink-0" />
            <span>{t.dragHint}</span>
          </div>

          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-sky-100 border border-sky-300">
            <button
              type="button"
              onClick={() => setViewSpan('fixed')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                viewSpan === 'fixed'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              <ZoomIn className="w-3.5 h-3.5" />
              <span>{t.zoomFixed}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewSpan('full')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                viewSpan === 'full'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              <ZoomOut className="w-3.5 h-3.5" />
              <span>{t.zoomFull}</span>
            </button>
          </div>
        </div>

        <div className="relative flex-1 w-full min-h-[440px] rounded-xl overflow-hidden border border-sky-200">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="block w-full h-full cursor-ns-resize touch-none"
          />
        </div>
      </main>

      {/* RIGHT TELEMETRY PANEL (330px) */}
      <aside className="bg-white/95 backdrop-blur-sm border border-sky-200 shadow-sm rounded-2xl p-4 flex flex-col gap-4 overflow-y-auto studio-scroll">
        <div className="pb-2 border-b border-sky-200">
          <h2 className="text-base font-extrabold text-slate-950">{t.telemetryTitle}</h2>
        </div>

        {/* Synchronized Multi-Scale Readout Table */}
        <section className="overflow-hidden rounded-xl border border-sky-300">
          <table className="w-full text-[13px]">
            <thead className="bg-sky-100/80 text-slate-900 border-b border-sky-300">
              <tr>
                <th className="py-2 px-2.5 text-left font-extrabold">{t.scaleCol}</th>
                <th className="py-2 px-2.5 text-right font-extrabold">{t.readingCol}</th>
                <th className="py-2 px-2.5 text-right font-extrabold">{t.intervalCol}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-100 font-mono-sci">
              <tr>
                <td className="py-2 px-2.5 font-sans font-extrabold text-rose-700">{t.celsiusName}</td>
                <td className="py-2 px-2.5 text-right font-extrabold text-slate-950">{tempC.toFixed(2)}°C</td>
                <td className="py-2 px-2.5 text-right font-bold text-slate-700">100</td>
              </tr>
              <tr>
                <td className="py-2 px-2.5 font-sans font-extrabold text-amber-800">{t.fahrenheitName}</td>
                <td className="py-2 px-2.5 text-right font-extrabold text-slate-950">{tempF.toFixed(2)}°F</td>
                <td className="py-2 px-2.5 text-right font-bold text-slate-700">180</td>
              </tr>
              <tr>
                <td className="py-2 px-2.5 font-sans font-extrabold text-blue-800">{t.kelvinName}</td>
                <td className="py-2 px-2.5 text-right font-extrabold text-slate-950">{tempK.toFixed(2)} K</td>
                <td className="py-2 px-2.5 text-right font-bold text-slate-700">100</td>
              </tr>
              <tr className="bg-emerald-50/70">
                <td className="py-2 px-2.5 font-sans font-extrabold text-emerald-800">{t.customName}</td>
                <td className="py-2 px-2.5 text-right font-extrabold text-emerald-900">{tempX.toFixed(2)}°X</td>
                <td className="py-2 px-2.5 text-right font-bold text-emerald-800">{xSpan}</td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* Live Universal Ratio Substitution Card */}
        <section className="space-y-2 pb-3 border-b border-sky-100">
          <div className="text-sm font-extrabold text-slate-950">{t.formulaTitle}</div>
          <div className="p-3 rounded-xl bg-slate-50 border border-sky-300 font-mono-sci text-xs space-y-2 text-slate-950">
            <div className="text-slate-700 font-bold leading-relaxed">
              (C − 0)/100 = (F − 32)/180 = (K − 273.15)/100 = (X − X_ice)/(X_steam − X_ice)
            </div>
            <div className="pt-1.5 border-t border-sky-200 space-y-1">
              <div className="flex justify-between font-bold">
                <span className="text-rose-700">({tempC.toFixed(1)} − 0) / 100</span>
                <span className="font-extrabold text-slate-950">= {ratio.toFixed(3)}</span>
              </div>
              <div className="flex justify-between font-bold">
                <span className="text-amber-800">({tempF.toFixed(1)} − 32) / 180</span>
                <span className="font-extrabold text-slate-950">= {ratio.toFixed(3)}</span>
              </div>
              <div className="flex justify-between font-bold">
                <span className="text-blue-800">({tempK.toFixed(1)} − 273.15) / 100</span>
                <span className="font-extrabold text-slate-950">= {ratio.toFixed(3)}</span>
              </div>
              <div className="flex justify-between font-bold">
                <span className="text-emerald-800">({tempX.toFixed(1)} − {xIce}) / {xSpan}</span>
                <span className="font-extrabold text-slate-950">= {ratio.toFixed(3)}</span>
              </div>
            </div>
            <div className="pt-1.5 border-t border-sky-200 flex items-center justify-between text-[13px]">
              <span className="font-sans font-bold text-slate-800">{t.commonRatioLabel}</span>
              <span className="font-extrabold text-emerald-800">{ratio.toFixed(4)}</span>
            </div>
          </div>
        </section>

        {/* Temperature Interval (ΔT) Calculator Card */}
        <section className="space-y-2.5">
          <div>
            <div className="text-sm font-extrabold text-slate-950">{t.deltaTitle}</div>
            <div className="text-xs font-semibold text-slate-700">{t.deltaSubtitle}</div>
          </div>

          <GreenSlider
            id="m3-delta-c"
            label={t.deltaInputLabel}
            value={deltaC}
            min={1}
            max={100}
            step={1}
            unit="°C"
            decimals={0}
            minLabel="1°C"
            maxLabel="100°C"
            onChange={setDeltaC}
          />

          <div className="grid grid-cols-2 gap-2 font-mono-sci text-xs">
            <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-300">
              <div className="text-[11px] font-bold text-slate-700">ΔC = ΔK</div>
              <div className="font-extrabold text-slate-950 text-[14px] mt-0.5">
                {deltaC.toFixed(1)}°C = {deltaK.toFixed(1)} K
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-300">
              <div className="text-[11px] font-bold text-amber-900">ΔF = (9/5)ΔC</div>
              <div className="font-extrabold text-amber-950 text-[14px] mt-0.5">{deltaF.toFixed(1)}°F</div>
            </div>
            <div className="col-span-2 p-2.5 rounded-xl bg-emerald-50 border border-emerald-300 flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-900">ΔX = ({xSpan}/100)ΔC</span>
              <span className="font-extrabold text-emerald-950 text-[15px]">{deltaX.toFixed(2)}°X</span>
            </div>
          </div>

          <p className="text-[13px] font-bold leading-relaxed text-slate-900 bg-sky-50 border border-sky-200 rounded-xl p-2.5">
            {t.deltaNote}
          </p>
        </section>
      </aside>
    </div>
  );
};
