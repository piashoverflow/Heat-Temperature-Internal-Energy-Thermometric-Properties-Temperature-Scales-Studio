import React from 'react';

interface GreenSliderProps {
  id?: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  decimals?: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  minLabel?: string;
  maxLabel?: string;
}

export const GreenSlider: React.FC<GreenSliderProps> = ({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  decimals = 1,
  onChange,
  disabled = false,
  minLabel,
  maxLabel,
}) => {
  const clamped = Math.min(max, Math.max(min, value));
  const pct = max > min ? ((clamped - min) / (max - min)) * 100 : 0;

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={id}
          className="text-sm font-bold text-slate-950 leading-snug"
        >
          {label}
        </label>
        <span className="font-mono-sci text-[15px] font-bold text-emerald-800 whitespace-nowrap shrink-0">
          {value.toFixed(decimals)}
          {unit ? <span className="text-xs font-bold text-slate-700 ml-0.5">{unit}</span> : null}
        </span>
      </div>

      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={clamped}
        disabled={disabled}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="studio-green-slider disabled:opacity-50"
        style={{
          background: `linear-gradient(to right, #059669 0%, #059669 ${pct}%, #d1fae5 ${pct}%, #d1fae5 100%)`,
        }}
      />

      {(minLabel || maxLabel) && (
        <div className="flex justify-between text-xs font-mono-sci font-bold text-slate-600">
          <span>{minLabel}</span>
          <span>{maxLabel}</span>
        </div>
      )}
    </div>
  );
};
