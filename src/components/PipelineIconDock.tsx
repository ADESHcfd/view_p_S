import React from 'react';
import {
  Activity,
  Anchor,
  CheckCircle2,
  Cpu,
  FileCode2,
  PanelBottom,
  PanelRight,
  Shapes,
  SlidersHorizontal,
} from 'lucide-react';
import { RunStatus, TreeSelectionId } from '../cae/types';
import { InspectorTabId } from './ModuleCardsDock';

interface PipelineIconDockProps {
  activeTab: InspectorTabId;
  selectedTreeItem: TreeSelectionId;
  drawerOpen: boolean;
  rightDrawerOpen: boolean;
  bottomDrawerOpen: boolean;
  customBcCount: number;
  threads: number;
  runStatus: RunStatus;
  onSelectDockStep: (tab: InspectorTabId, treeTarget?: TreeSelectionId) => void;
  onToggleRightDrawer: () => void;
  onToggleBottomDrawer: () => void;
}

const DOCK_ITEMS: {
  id: InspectorTabId;
  treeTarget: TreeSelectionId;
  shortLabel: string;
  title: string;
  Icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
}[] = [
  { id: 'inputs', treeTarget: 'inputs-alloy', shortLabel: 'Material', title: 'Material Properties & Constitutive Curves', Icon: Shapes },
  { id: 'bc', treeTarget: 'bc-controls', shortLabel: 'BCs', title: 'Boundary Condition Controls', Icon: Anchor },
  { id: 'analysis', treeTarget: 'analysis-settings', shortLabel: 'Analysis', title: 'Analysis Settings', Icon: SlidersHorizontal },
  { id: 'parallel', treeTarget: 'parallel-settings', shortLabel: 'Parallel', title: 'Parallelisation & Solver Memory', Icon: Cpu },
  { id: 'verify', treeTarget: 'verify-settings', shortLabel: 'Verify', title: 'Verify Settings against .inp Deck', Icon: CheckCircle2 },
  { id: 'run', treeTarget: 'run-monitor', shortLabel: 'Run', title: 'Run Monitor & Execution', Icon: Activity },
];

export const PipelineIconDock: React.FC<PipelineIconDockProps> = ({
  activeTab,
  selectedTreeItem,
  drawerOpen,
  rightDrawerOpen,
  bottomDrawerOpen,
  customBcCount,
  threads,
  runStatus,
  onSelectDockStep,
  onToggleRightDrawer,
  onToggleBottomDrawer,
}) => {
  const filesActive = drawerOpen && activeTab === 'inputs' && selectedTreeItem === 'inputs-files';

  return (
    <aside
      aria-label="Pipeline Steps"
      className="w-[60px] bg-[var(--cae-panel-bg)] border-r border-[var(--cae-border-outer)] flex flex-col justify-between py-2 shrink-0 select-none z-30"
    >
      {/* Top Workflow Icons */}
      <div className="flex flex-col items-center gap-1 px-1.5">
        <button
          type="button"
          onClick={() => onSelectDockStep('inputs', 'inputs-files')}
          title="File Settings (.frd / .inp Paths)"
          className={`w-full py-1.5 px-0.5 flex flex-col items-center gap-0.5 border transition-colors ${
            filesActive
              ? 'bg-[var(--cae-accent-bg)] border-[var(--cae-accent-border)] text-white font-semibold'
              : 'border-transparent text-[var(--cae-text-muted)] hover:bg-[var(--cae-row-hover)] hover:text-[var(--cae-text-bright)]'
          }`}
        >
          <FileCode2 size={15} strokeWidth={1.7} />
          <span className="text-[9px] leading-none tracking-tight">Files</span>
        </button>

        {DOCK_ITEMS.map(({ id, treeTarget, shortLabel, title, Icon }) => {
          const isActive =
            drawerOpen &&
            activeTab === id &&
            !(id === 'inputs' && selectedTreeItem === 'inputs-files');
          const badge =
            id === 'bc' && customBcCount > 0
              ? String(customBcCount)
              : id === 'parallel'
              ? `${threads}T`
              : id === 'run' && runStatus === 'RUNNING'
              ? 'LIVE'
              : null;

          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectDockStep(id, treeTarget)}
              title={title}
              className={`relative w-full py-1.5 px-0.5 flex flex-col items-center gap-0.5 border transition-colors ${
                isActive
                  ? 'bg-[var(--cae-accent-bg)] border-[var(--cae-accent-border)] text-white font-semibold'
                  : 'border-transparent text-[var(--cae-text-muted)] hover:bg-[var(--cae-row-hover)] hover:text-[var(--cae-text-bright)]'
              }`}
            >
              <Icon size={15} strokeWidth={1.7} />
              <span className="text-[9px] leading-none tracking-tight truncate max-w-full">
                {shortLabel}
              </span>
              {badge && (
                <span
                  className={`text-[8px] tabular-nums leading-none mt-0.5 ${
                    isActive ? 'text-white/90' : 'text-[var(--cae-accent-text)]'
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Bottom Drawer Quick Toggles */}
      <div className="flex flex-col items-center gap-1 px-1 pt-2 border-t border-[var(--cae-border-subtle)]">
        <button
          type="button"
          onClick={onToggleRightDrawer}
          title={rightDrawerOpen ? 'Collapse Right Telemetry / Monitor Drawer' : 'Expand Right Telemetry / Monitor Drawer'}
          className={`w-full py-1.5 flex flex-col items-center gap-0.5 border transition-colors ${
            rightDrawerOpen
              ? 'bg-[var(--cae-frame-active)] border-[var(--cae-accent-focus)] text-[var(--cae-accent-text)]'
              : 'border-transparent text-[var(--cae-text-muted)] hover:bg-[var(--cae-row-hover)] hover:text-[var(--cae-text-bright)]'
          }`}
        >
          <PanelRight size={14} strokeWidth={1.7} />
          <span className="text-[8.5px] leading-none">Inspector</span>
        </button>
        <button
          type="button"
          onClick={onToggleBottomDrawer}
          title={bottomDrawerOpen ? 'Collapse Bottom Console Drawer' : 'Expand Bottom Console Drawer'}
          className={`w-full py-1.5 flex flex-col items-center gap-0.5 border transition-colors ${
            bottomDrawerOpen
              ? 'bg-[var(--cae-frame-active)] border-[var(--cae-accent-focus)] text-[var(--cae-accent-text)]'
              : 'border-transparent text-[var(--cae-text-muted)] hover:bg-[var(--cae-row-hover)] hover:text-[var(--cae-text-bright)]'
          }`}
        >
          <PanelBottom size={14} strokeWidth={1.7} />
          <span className="text-[8.5px] leading-none">Console</span>
        </button>
      </div>
    </aside>
  );
};
