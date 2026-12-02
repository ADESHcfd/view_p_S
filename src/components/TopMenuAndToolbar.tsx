import React, { useState } from 'react';
import {
  Box,
  ExternalLink,
  Grid2x2,
  Layers,
  Minus,
  Printer,
  SlidersHorizontal,
  Square,
  Thermometer,
  TrendingUp,
} from 'lucide-react';
import { MODEL_SPECS } from '../cae/physicsData';
import { ModelId, TopModuleTabId } from '../cae/types';

interface TopMenuAndToolbarProps {
  modelId: ModelId;
  activeTopTab: TopModuleTabId;
  currentTime: number;
  onSelectTopTab: (tab: TopModuleTabId) => void;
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
  onSelectTopTab,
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
      <div className="h-6 bg-[#202225] border-b border-[#141517] flex items-center justify-between px-2 shrink-0 select-none text-[#b4b8c0]">
        <div className="flex items-center gap-1.5 truncate">
          <Grid2x2 size={13} strokeWidth={1.6} className="text-[#8d939e] shrink-0" />
          <span className="font-semibold text-[#e6e8ec] text-[11px] whitespace-nowrap">
            Salty Viewport
          </span>
          <span className="text-[#787c85]">-</span>
          <span className="text-[#a4a8b0] tabular-nums text-[10.5px] truncate">
            {spec.fileName} | t = {currentTime.toFixed(2)} s
          </span>
        </div>
        <div className="flex items-center space-x-1 shrink-0 ml-4">
          <button
            className="px-1.5 h-5 flex items-center gap-1 hover:bg-[#35383e] text-[#c4c8d0] text-[10px]"
            type="button"
            title="Export Viewport PNG (F12)"
            onClick={onExportPng}
          >
            <Printer size={11} strokeWidth={1.6} />
            <span>PNG</span>
          </button>
          <button
            className="w-6 h-5 flex items-center justify-center hover:bg-[#35383e] text-[#c4c8d0]"
            type="button"
            title="Toggle Message Log"
            onClick={onToggleLog}
          >
            <Minus size={11} strokeWidth={2} />
          </button>
          <button
            className="w-6 h-5 flex items-center justify-center hover:bg-[#35383e] text-[#c4c8d0]"
            type="button"
            title={isMaximized ? 'Exit Fullscreen' : 'Maximize Viewport'}
            onClick={handleToggleFullscreen}
          >
            <Square size={10} strokeWidth={1.8} />
          </button>
          <button
            className="w-6 h-5 flex items-center justify-center hover:bg-[#8f3d3d] hover:text-white text-[#c4c8d0] tabular-nums text-[11px]"
            type="button"
            title="Reset Session"
            onClick={onResetAll}
          >
            x
          </button>
        </div>
      </div>

      {/* 2. MAIN APPLICATION MODULE TAB BAR */}
      <div className="h-8 bg-[#25272a] border-b border-[#18191b] flex items-end px-2 gap-1 shrink-0 select-none overflow-x-auto cae-scroll">
        {TOP_TABS.map(({ id, label, Icon }) => {
          const active = activeTopTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTopTab(id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-[11px] border-t border-l border-r whitespace-nowrap transition-none ${
                active
                  ? 'bg-[#2b2d30] border-[#484b52] text-white font-semibold border-t-2 border-t-[#5c7ea8] -mb-[1px]'
                  : 'bg-[#202225] border-[#32353b] text-[#9ea3ad] hover:bg-[#2a2d32] hover:text-[#e6e8ec]'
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
