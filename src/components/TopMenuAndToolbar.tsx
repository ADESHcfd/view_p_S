import React from 'react';
import {
  Camera,
  Moon,
  RotateCcw,
  Sun,
  Terminal,
} from 'lucide-react';
import { MODEL_SPECS } from '../cae/physicsData';
import { ModelId, ThemeMode, TopModuleTabId } from '../cae/types';

interface TopMenuAndToolbarProps {
  modelId: ModelId;
  activeTopTab: TopModuleTabId;
  currentTime: number;
  theme: ThemeMode;
  logOpen: boolean;
  onSelectTopTab: (tab: TopModuleTabId) => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onToggleLog: () => void;
  onExportPng: () => void;
  onResetAll: () => void;
}

const TOP_TABS: {
  id: TopModuleTabId;
  label: string;
}[] = [
  { id: 'htc', label: 'HTC Predictor' },
  { id: 'prepomax', label: 'PrePoMax' },
  { id: 'jmak', label: 'JMAK Solver' },
  { id: 'structural', label: 'Salty Solver' },
  { id: 'post', label: 'Post Processor' },
  { id: 'addons', label: 'Addons' },
];

export const TopMenuAndToolbar: React.FC<TopMenuAndToolbarProps> = ({
  modelId,
  activeTopTab,
  currentTime,
  theme,
  logOpen,
  onSelectTopTab,
  onChangeTheme,
  onToggleLog,
  onExportPng,
  onResetAll,
}) => {
  const spec = MODEL_SPECS[modelId];

  return (
    <header className="h-11 bg-[var(--cae-bar-bg)] border-b border-[var(--cae-border-outer)] flex items-center justify-between px-3 gap-6 shrink-0 select-none text-[var(--cae-text-bar)]">
      {/* Zone 1: Brand Wordmark + Quiet Part Context */}
      <div className="flex items-center gap-2.5 min-w-0 shrink-0">
        <div className="w-5 h-5 bg-[var(--cae-accent-bg)] flex items-center justify-center shrink-0">
          <div className="w-2.5 h-2.5 border border-white/90 rotate-45" />
        </div>
        <span className="font-bold tracking-tight text-[13px] text-[var(--cae-text-bright)] whitespace-nowrap">
          Salty Solver
        </span>
        <span className="text-[var(--cae-border-ctrl)]">/</span>
        <span className="text-[11px] text-[var(--cae-text-muted)] tabular-nums whitespace-nowrap hidden sm:inline">
          {spec.partName} · t = {currentTime.toFixed(2)} s
        </span>
      </div>

      {/* Zone 2: Clean Architectural Module Navigation */}
      <nav
        aria-label="Pipeline Modules"
        className="flex items-stretch h-full gap-1 overflow-x-auto cae-scroll"
      >
        {TOP_TABS.map(({ id, label }) => {
          const active = activeTopTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTopTab(id)}
              className={`px-3 h-full flex items-center text-[11.5px] whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                active
                  ? 'border-[var(--cae-accent-bg)] text-[var(--cae-text-bright)] font-semibold'
                  : 'border-transparent text-[var(--cae-text-muted)] hover:text-[var(--cae-text-bright)] hover:bg-[var(--cae-row-hover)]/50'
              }`}
            >
              {label}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Studio Utilities */}
      <div className="flex items-center gap-1.5 shrink-0">
        <div
          className="flex items-center border border-[var(--cae-border-ctrl)] bg-[var(--cae-panel-bg)]"
          role="group"
          aria-label="Application Theme"
        >
          <button
            type="button"
            onClick={() => onChangeTheme('light')}
            title="Light Swiss Studio Theme"
            className={`px-2 h-6 flex items-center gap-1 text-[10px] font-medium whitespace-nowrap ${
              theme === 'light'
                ? 'bg-[var(--cae-accent-bg)] text-white'
                : 'text-[var(--cae-text-sub)] hover:text-[var(--cae-text-bright)]'
            }`}
          >
            <Sun size={11} strokeWidth={1.8} />
            <span>Light</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeTheme('dark')}
            title="Dark Architectural Slate Theme"
            className={`px-2 h-6 flex items-center gap-1 text-[10px] font-medium border-l border-[var(--cae-border-ctrl)] whitespace-nowrap ${
              theme === 'dark'
                ? 'bg-[var(--cae-accent-bg)] text-white'
                : 'text-[var(--cae-text-sub)] hover:text-[var(--cae-text-bright)]'
            }`}
          >
            <Moon size={11} strokeWidth={1.8} />
            <span>Dark</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleLog}
          title="Toggle Bottom Console & Deck Drawer"
          className={`px-2 h-6 border flex items-center gap-1 text-[10px] whitespace-nowrap ${
            logOpen
              ? 'bg-[var(--cae-frame-active)] border-[var(--cae-accent-focus)] text-[var(--cae-accent-text)] font-semibold'
              : 'bg-[var(--cae-btn-bg)] border-[var(--cae-border-ctrl)] text-[var(--cae-text-body)] hover:text-[var(--cae-text-bright)]'
          }`}
        >
          <Terminal size={11} strokeWidth={1.7} />
          <span className="hidden md:inline">Console</span>
        </button>

        <button
          type="button"
          onClick={onExportPng}
          title="Capture Viewport PNG (F12)"
          className="px-2 h-6 bg-[var(--cae-btn-bg)] border border-[var(--cae-border-ctrl)] hover:bg-[var(--cae-btn-hover)] text-[var(--cae-text-body)] hover:text-[var(--cae-text-bright)] flex items-center gap-1 text-[10px] whitespace-nowrap"
        >
          <Camera size={11} strokeWidth={1.7} />
          <span className="hidden md:inline">PNG</span>
        </button>

        <button
          type="button"
          onClick={onResetAll}
          title="Reset Session"
          className="w-6 h-6 bg-[var(--cae-btn-bg)] border border-[var(--cae-border-ctrl)] hover:border-rose-500/60 hover:text-rose-500 text-[var(--cae-text-muted)] flex items-center justify-center"
        >
          <RotateCcw size={11} strokeWidth={1.8} />
        </button>
      </div>
    </header>
  );
};
