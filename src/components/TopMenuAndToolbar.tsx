import React, { useState } from 'react';
import {
  Box,
  ExternalLink,
  Grid2x2,
  Layers,
  Minus,
  Moon,
  Printer,
  SlidersHorizontal,
  Square,
  Sun,
  Thermometer,
  TrendingUp,
} from 'lucide-react';
import { MODEL_SPECS } from '../cae/physicsData';
import { ModelId, ThemeMode, TopModuleTabId } from '../cae/types';

interface TopMenuAndToolbarProps {
  modelId: ModelId;
  activeTopTab: TopModuleTabId;
  currentTime: number;
  theme: ThemeMode;
  onSelectTopTab: (tab: TopModuleTabId) => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onToggleLog: () => void;
  onExportPng: () => void;
  onResetAll: () => void;
}

const TOP_TABS: {
  id: TopModuleTabId;
  label: string;
  Icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
}[] = [
  { id: 'htc', label: 'Convective HTC Predictor', Icon: Thermometer },
  { id: 'prepomax', label: 'PrePoMax Launcher', Icon: ExternalLink },
  { id: 'jmak', label: 'JMAK Kinetics Solver', Icon: TrendingUp },
  { id: 'structural', label: 'Salty Solver', Icon: Layers },
  { id: 'post', label: 'Post Processor', Icon: Box },
  { id: 'addons', label: 'Addons', Icon: SlidersHorizontal },
];

export const TopMenuAndToolbar: React.FC<TopMenuAndToolbarProps> = ({
  modelId,
  activeTopTab,
  currentTime,
  theme,
  onSelectTopTab,
  onChangeTheme,
  onToggleLog,
  onExportPng,
  onResetAll,
}) => {
  const spec = MODEL_SPECS[modelId];
  const [isMaximized, setIsMaximized] = useState(false);

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsMaximized(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsMaximized(false);
    }
  };

  return (
    <>
      {/* 1. COMPACT WORKSTATION TITLE BAR */}
      <div className="h-6 bg-[var(--cae-bar-bg)] border-b border-[var(--cae-border-outer)] flex items-center justify-between px-2 shrink-0 select-none text-[var(--cae-text-bar)]">
        <div className="flex items-center gap-1.5 truncate">
          <Grid2x2 size={13} strokeWidth={1.6} className="text-[var(--cae-text-muted)] shrink-0" />
          <span className="font-semibold text-[var(--cae-text-bright)] text-[11px] whitespace-nowrap">
            Salty Viewport
          </span>
          <span className="text-[var(--cae-text-dim)]">-</span>
          <span className="text-[var(--cae-text-sub)] tabular-nums text-[10.5px] truncate">
            {spec.fileName} | t = {currentTime.toFixed(2)} s
          </span>
        </div>
        <div className="flex items-center space-x-1 shrink-0 ml-4">
          {/* Dark / Light Theme Switcher */}
          <div
            className="flex items-center border border-[var(--cae-border-ctrl)] bg-[var(--cae-panel-bg)] mr-1"
            role="group"
            aria-label="Application Theme"
          >
            <button
              type="button"
              onClick={() => onChangeTheme('dark')}
              title="Dark Graphite Theme"
              className={`px-1.5 h-4 flex items-center gap-1 text-[9.5px] ${
                theme === 'dark'
                  ? 'bg-[var(--cae-accent-bg)] text-white font-semibold'
                  : 'text-[var(--cae-text-sub)] hover:bg-[var(--cae-btn-hover)] hover:text-[var(--cae-text-bright)]'
              }`}
            >
              <Moon size={10} strokeWidth={1.7} />
              <span>Dark</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeTheme('light')}
              title="Light Workstation Theme"
              className={`px-1.5 h-4 flex items-center gap-1 text-[9.5px] border-l border-[var(--cae-border-ctrl)] ${
                theme === 'light'
                  ? 'bg-[var(--cae-accent-bg)] text-white font-semibold'
                  : 'text-[var(--cae-text-sub)] hover:bg-[var(--cae-btn-hover)] hover:text-[var(--cae-text-bright)]'
              }`}
            >
              <Sun size={10} strokeWidth={1.7} />
              <span>Light</span>
            </button>
          </div>

          <button
            className="px-1.5 h-5 flex items-center gap-1 hover:bg-[var(--cae-btn-hover)] text-[var(--cae-text-body)] text-[10px]"
            type="button"
            title="Export Viewport PNG (F12)"
            onClick={onExportPng}
          >
            <Printer size={11} strokeWidth={1.6} />
            <span>PNG</span>
          </button>
          <button
            className="w-6 h-5 flex items-center justify-center hover:bg-[var(--cae-btn-hover)] text-[var(--cae-text-body)]"
            type="button"
            title="Toggle Message Log"
            onClick={onToggleLog}
          >
            <Minus size={11} strokeWidth={2} />
          </button>
          <button
            className="w-6 h-5 flex items-center justify-center hover:bg-[var(--cae-btn-hover)] text-[var(--cae-text-body)]"
            type="button"
            title={isMaximized ? 'Exit Fullscreen' : 'Maximize Viewport'}
            onClick={handleToggleFullscreen}
          >
            <Square size={10} strokeWidth={1.8} />
          </button>
          <button
            className="w-6 h-5 flex items-center justify-center hover:bg-[#8f3d3d] hover:text-white text-[var(--cae-text-body)] tabular-nums text-[11px]"
            type="button"
            title="Reset Session"
            onClick={onResetAll}
          >
            x
          </button>
        </div>
      </div>

      {/* 2. MAIN APPLICATION MODULE TAB BAR */}
      <div className="h-8 bg-[var(--cae-panel-bg)] border-b border-[var(--cae-border-seam)] flex items-end px-2 gap-1 shrink-0 select-none overflow-x-auto cae-scroll">
        {TOP_TABS.map(({ id, label, Icon }) => {
          const active = activeTopTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTopTab(id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-[11px] border-t border-l border-r whitespace-nowrap transition-none ${
                active
                  ? 'bg-[var(--cae-tab-active-bg)] border-[var(--cae-border-hud)] text-[var(--cae-text-bright)] font-semibold border-t-2 border-t-[var(--cae-accent-focus)] -mb-[1px]'
                  : 'bg-[var(--cae-tab-idle-bg)] border-[var(--cae-border-subtle)] text-[var(--cae-text-muted)] hover:bg-[var(--cae-tab-idle-hover)] hover:text-[var(--cae-text-bright)]'
              }`}
            >
              <Icon size={12.5} strokeWidth={1.7} className="shrink-0" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </>
  );
};
