import { useState } from 'react';
import { Languages, RotateCcw } from 'lucide-react';
import { Lang, ModuleId, TRANSLATIONS } from './i18n';
import { Module1HeatLab } from './components/Module1HeatLab';
import { Module2ThermometryLab } from './components/Module2ThermometryLab';
import { Module3ScalesLab } from './components/Module3ScalesLab';

export default function App() {
  const [lang, setLang] = useState<Lang>('bn');
  const [activeModule, setActiveModule] = useState<ModuleId>('mod1');
  const [resetSignals, setResetSignals] = useState<Record<ModuleId, number>>({
    mod1: 0,
    mod2: 0,
    mod3: 0,
  });

  const t = TRANSLATIONS[lang];

  const handleResetActive = () => {
    setResetSignals((prev) => ({
      ...prev,
      [activeModule]: prev[activeModule] + 1,
    }));
  };

  const toggleLanguage = () => {
    setLang((prev) => (prev === 'bn' ? 'en' : 'bn'));
  };

  return (
    <div className="min-h-screen bg-sky-50 text-slate-950 flex flex-col">
      {/* TOP NAVIGATION & BRANDING BAR */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-sky-200 shadow-xs">
        <div className="max-w-[1680px] mx-auto px-4 py-2.5 flex flex-wrap lg:flex-nowrap items-center justify-between gap-3">
          {/* Left: Dynamic Studio Title */}
          <div className="min-w-0 shrink">
            <h1 className="text-base sm:text-[18px] font-extrabold tracking-tight text-slate-950 truncate">
              {t.appTitle}
            </h1>
          </div>

          {/* Center: 3 Interactive Lab Mode Tabs (Pill Navigation) */}
          <nav
            aria-label="Simulation modules"
            className="flex items-center gap-1 p-1 rounded-full bg-sky-100 border border-sky-300 overflow-x-auto max-w-full"
          >
            {(
              [
                { id: 'mod1', label: t.tabs.mod1Short, title: t.tabs.mod1Full },
                { id: 'mod2', label: t.tabs.mod2Short, title: t.tabs.mod2Full },
                { id: 'mod3', label: t.tabs.mod3Short, title: t.tabs.mod3Full },
              ] as const
            ).map((tab) => {
              const active = activeModule === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  title={tab.title}
                  onClick={() => setActiveModule(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full text-[13px] sm:text-sm font-extrabold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-900 hover:text-slate-950 hover:bg-white/85'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Right: Language Switcher, Reset Button & Bold Red Institution Badge */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-sky-300 bg-sky-50 hover:bg-sky-100 text-[13px] font-extrabold text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Switch language"
            >
              <Languages className="w-4 h-4 text-emerald-700" />
              <span>{t.langToggleLabel}</span>
            </button>

            <button
              type="button"
              onClick={handleResetActive}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-sky-300 bg-white hover:bg-sky-50 text-[13px] font-extrabold text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label={t.reset}
            >
              <RotateCcw className="w-4 h-4 text-slate-800" />
              <span>{t.reset}</span>
            </button>

            <span className="bg-rose-50 border border-rose-300 text-rose-600 font-extrabold px-3 py-1 rounded-full text-sm whitespace-nowrap shrink-0">
              {t.institutionBadge}
            </span>
          </div>
        </div>
      </header>

      {/* GLOBAL 3-COLUMN WORKBENCH */}
      <div className="flex-1 w-full max-w-[1680px] mx-auto p-4">
        {activeModule === 'mod1' && (
          <Module1HeatLab lang={lang} resetSignal={resetSignals.mod1} />
        )}
        {activeModule === 'mod2' && (
          <Module2ThermometryLab lang={lang} resetSignal={resetSignals.mod2} />
        )}
        {activeModule === 'mod3' && (
          <Module3ScalesLab lang={lang} resetSignal={resetSignals.mod3} />
        )}
      </div>
    </div>
  );
}
