import React, { useState } from 'react';
import {
  Activity,
  ChevronRight,
  LineChart,
  Maximize2,
  Minimize2,
  PanelRightClose,
  PanelRightOpen,
} from 'lucide-react';
import { MODEL_SPECS } from '../cae/physicsData';
import {
  AnalysisSettingsState,
  BoundaryConditionState,
  ConstitutiveMode,
  GarofaloCreepState,
  ModelId,
  RunMonitorState,
  ScalarMaterialState,
  TreeSelectionId,
  VerifySettingRow,
} from '../cae/types';
import { InspectorTabId } from './ModuleCardsDock';
import {
  DualStaCvgMonitor,
  OutputRequestsMonitor,
} from './RunMonitorViewportPane';

interface RightInspectorDrawerProps {
  open: boolean;
  wide: boolean;
  activeTab: InspectorTabId;
  modelId: ModelId;
  constitutiveMode: ConstitutiveMode;
  scalarMaterial: ScalarMaterialState;
  creepState: GarofaloCreepState;
  bcState: BoundaryConditionState;
  analysisState: AnalysisSettingsState;
  verifyRows: VerifySettingRow[] | null;
  runState: RunMonitorState;
  onToggleOpen: () => void;
  onToggleWide: () => void;
  onJumpToTab: (tab: InspectorTabId, treeTarget?: TreeSelectionId) => void;
  onTerminateRun: () => void;
}

const KV: React.FC<{ label: string; value: string; accent?: boolean }> = ({
  label,
  value,
  accent,
}) => (
  <div className="flex items-center justify-between py-0.5 border-b border-[var(--cae-border-row)] last:border-b-0 text-[10px] tabular-nums">
    <span className="text-[var(--cae-text-dim)]">{label}</span>
    <span
      className={
        accent
          ? 'text-[var(--cae-accent-text)] font-semibold text-right'
          : 'text-[var(--cae-text-bright)] text-right'
      }
    >
      {value}
    </span>
  </div>
);

export const RightInspectorDrawer: React.FC<RightInspectorDrawerProps> = ({
  open,
  wide,
  activeTab,
  modelId,
  constitutiveMode,
  scalarMaterial,
  creepState,
  bcState,
  analysisState,
  verifyRows,
  runState,
  onToggleOpen,
  onToggleWide,
  onJumpToTab,
  onTerminateRun,
}) => {
  const [monitorSubTab, setMonitorSubTab] = useState<'dual' | 'outputs'>('dual');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [outHoverIdx, setOutHoverIdx] = useState<number | null>(null);

  const spec = MODEL_SPECS[modelId];
  const isRunMode = activeTab === 'run';

  if (!open) {
    return (
      <aside
        aria-label="Right Studio Inspector Collapsed"
        className="w-7 bg-[var(--cae-panel-bg)] border-l border-[var(--cae-border-outer)] flex flex-col items-center py-2 shrink-0 select-none z-10"
      >
        <button
          type="button"
          onClick={onToggleOpen}
          title={isRunMode ? 'Expand Run Monitor Graphs' : 'Expand Studio Inspector'}
          className="text-[var(--cae-text-muted)] hover:text-[var(--cae-text-bright)] p-1"
        >
          <PanelRightOpen size={14} strokeWidth={1.7} />
        </button>
      </aside>
    );
  }

  const widthClass = isRunMode
    ? wide
      ? 'w-[600px] xl:w-[680px]'
      : 'w-[400px] xl:w-[460px]'
    : wide
    ? 'w-[400px]'
    : 'w-[280px] xl:w-[300px]';

  const matchedCount = verifyRows
    ? verifyRows.filter((r) => r.status === 'MATCH').length
    : null;

  return (
    <aside
      aria-label={isRunMode ? 'Run Monitor Graphs' : 'Studio Inspector'}
      className={`${widthClass} max-w-[56vw] bg-[var(--cae-panel-bg)] border-l border-[var(--cae-border-outer)] flex flex-col shrink-0 select-none z-10`}
    >
      {/* Header */}
      <div className="h-8 bg-[var(--cae-card-hdr)] border-b border-[var(--cae-border-seam)] flex items-center justify-between px-2.5 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-1.5 h-3.5 bg-[var(--cae-accent-bg)] shrink-0" />
          <span className="font-semibold text-[11px] text-[var(--cae-text-bright)] truncate">
            {isRunMode ? 'Run Monitor' : 'Studio Inspector'}
          </span>
          {runState.status === 'RUNNING' && (
            <span className="px-1.5 py-0.5 text-[8.5px] font-semibold bg-[var(--cae-accent-bg)] text-white tabular-nums">
              {runState.progressPct}%
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onToggleWide}
            title={wide ? 'Compact Drawer Width' : 'Expand Drawer Width'}
            className="p-1 text-[var(--cae-text-muted)] hover:text-[var(--cae-text-bright)] hover:bg-[var(--cae-row-hover)]"
          >
            {wide ? (
              <Minimize2 size={12} strokeWidth={1.7} />
            ) : (
              <Maximize2 size={12} strokeWidth={1.7} />
            )}
          </button>
          <button
            type="button"
            onClick={onToggleOpen}
            title="Collapse Right Drawer"
            className="p-1 text-[var(--cae-text-muted)] hover:text-[var(--cae-text-bright)] hover:bg-[var(--cae-row-hover)]"
          >
            <PanelRightClose size={13} strokeWidth={1.7} />
          </button>
        </div>
      </div>

      {/* Run Mode: Live Dual STA/CVG & Output Requests Graph Tabs beside 3D Stage */}
      {isRunMode ? (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="h-7 bg-[var(--cae-bar-bg)] border-b border-[var(--cae-border-seam)] flex items-end px-2 gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setMonitorSubTab('dual')}
              className={`px-2.5 h-6 text-[10px] border-t border-l border-r flex items-center gap-1.5 whitespace-nowrap ${
                monitorSubTab === 'dual'
                  ? 'bg-[var(--cae-panel-bg)] border-[var(--cae-border-hud)] text-[var(--cae-text-bright)] font-semibold border-t-2 border-t-[var(--cae-accent-focus)] -mb-[1px]'
                  : 'bg-[var(--cae-tab-idle-bg)] border-[var(--cae-border-subtle)] text-[var(--cae-text-muted)] hover:text-[var(--cae-text-bright)]'
              }`}
            >
              <Activity size={11} strokeWidth={1.7} />
              <span>STA / CVG Monitor</span>
            </button>
            <button
              type="button"
              onClick={() => setMonitorSubTab('outputs')}
              className={`px-2.5 h-6 text-[10px] border-t border-l border-r flex items-center gap-1.5 whitespace-nowrap ${
                monitorSubTab === 'outputs'
                  ? 'bg-[var(--cae-panel-bg)] border-[var(--cae-border-hud)] text-[var(--cae-text-bright)] font-semibold border-t-2 border-t-[var(--cae-accent-focus)] -mb-[1px]'
                  : 'bg-[var(--cae-tab-idle-bg)] border-[var(--cae-border-subtle)] text-[var(--cae-text-muted)] hover:text-[var(--cae-text-bright)]'
              }`}
            >
              <LineChart size={11} strokeWidth={1.7} />
              <span>Output Requests</span>
            </button>
          </div>

          {monitorSubTab === 'dual' ? (
            <DualStaCvgMonitor
              runState={runState}
              totalTime={analysisState.totalTime}
              hoverIdx={hoverIdx}
              setHoverIdx={setHoverIdx}
              onTerminateRun={onTerminateRun}
            />
          ) : (
            <OutputRequestsMonitor
              runState={runState}
              totalTime={analysisState.totalTime}
              hoverIdx={outHoverIdx}
              setHoverIdx={setOutHoverIdx}
            />
          )}
        </div>
      ) : (
        /* Setup Mode: Swiss Active Pipeline Telemetry Cards */
        <div className="flex-1 overflow-y-auto cae-scroll p-2.5 space-y-2.5">
          {/* Card 1: Part & Mesh */}
          <div className="bg-[var(--cae-card-bg)] border border-[var(--cae-border-card)] p-2.5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10.5px] font-semibold text-[var(--cae-text-bright)]">
                Part &amp; Mesh
              </span>
              <button
                type="button"
                onClick={() => onJumpToTab('inputs', 'inputs-files')}
                className="text-[9.5px] text-[var(--cae-accent-text)] hover:underline inline-flex items-center gap-0.5"
              >
                <span>Files</span>
                <ChevronRight size={10} />
              </button>
            </div>
            <KV label="Geometry" value={spec.partName} />
            <KV label="Elements" value={`${spec.elementsCount.toLocaleString()} C3D8R`} />
            <KV label="Nodes" value={spec.nodesCount.toLocaleString()} />
            <KV label="Min Jacobian" value={spec.minJacobian.toFixed(3)} />
          </div>

          {/* Card 2: Material & Constitutive */}
          <div className="bg-[var(--cae-card-bg)] border border-[var(--cae-border-card)] p-2.5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10.5px] font-semibold text-[var(--cae-text-bright)]">
                Material &amp; Deck
              </span>
              <button
                type="button"
                onClick={() => onJumpToTab('inputs', 'inputs-alloy')}
                className="text-[9.5px] text-[var(--cae-accent-text)] hover:underline inline-flex items-center gap-0.5"
              >
                <span>Edit</span>
                <ChevronRight size={10} />
              </button>
            </div>
            <KV label="Alloy" value={scalarMaterial.preset} accent />
            <KV label="Constitutive" value={constitutiveMode.toUpperCase()} />
            <KV
              label="Creep (*VISCO)"
              value={
                constitutiveMode !== 'linear' && creepState.enabled
                  ? 'Garofalo ON'
                  : 'Disabled'
              }
            />
            <KV label="T_ref (Stress-Free)" value={`${scalarMaterial.tref.toFixed(1)} °C`} />
          </div>

          {/* Card 3: Boundary Conditions & Physics */}
          <div className="bg-[var(--cae-card-bg)] border border-[var(--cae-border-card)] p-2.5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10.5px] font-semibold text-[var(--cae-text-bright)]">
                Boundary Conditions
              </span>
              <button
                type="button"
                onClick={() => onJumpToTab('bc', 'bc-controls')}
                className="text-[9.5px] text-[var(--cae-accent-text)] hover:underline inline-flex items-center gap-0.5"
              >
                <span>Edit</span>
                <ChevronRight size={10} />
              </button>
            </div>
            <KV
              label="Selection"
              value={
                bcState.selectionMode === 'auto'
                  ? `Auto (${bcState.fixtureAxis}-Axis)`
                  : '3-2-1 NSETs'
              }
            />
            <KV label="Custom BCs / Loads" value={`${bcState.customItems.length} items`} />
            <KV
              label="Gravity (*DLOAD)"
              value={
                bcState.gravityEnabled
                  ? `${bcState.gravityMagnitudeMmS2.toFixed(0)} mm/s² (${bcState.gravityDirection})`
                  : 'Disabled'
              }
            />
            <KV
              label="Method 3 Quench"
              value={bcState.method3Enabled ? `${bcState.solutionTempC}°C → ${bcState.quenchMediaTempC}°C` : 'Off'}
            />
          </div>

          {/* Card 4: Solver & Readiness */}
          <div className="bg-[var(--cae-card-bg)] border border-[var(--cae-border-card)] p-2.5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10.5px] font-semibold text-[var(--cae-text-bright)]">
                Solver Readiness
              </span>
              <button
                type="button"
                onClick={() => onJumpToTab('run', 'run-monitor')}
                className="text-[9.5px] text-[var(--cae-accent-text)] hover:underline inline-flex items-center gap-0.5"
              >
                <span>Run</span>
                <ChevronRight size={10} />
              </button>
            </div>
            <KV label="Step / Coupling" value={`*${analysisState.stepType} (${analysisState.couplingMode})`} />
            <KV
              label="Matrix Solver"
              value={`${analysisState.matrixSolver} · ${analysisState.threads}T`}
            />
            <KV
              label="Verify Check"
              value={
                matchedCount !== null && verifyRows
                  ? `${matchedCount}/${verifyRows.length} MATCH`
                  : 'Not Verified'
              }
            />
            <KV label="Run Status" value={runState.status} accent />

            <button
              type="button"
              onClick={() => onJumpToTab('run', 'run-monitor')}
              className="mt-2.5 w-full py-1.5 bg-[var(--cae-accent-bg)] border border-[var(--cae-accent-border)] text-white text-[10px] font-semibold hover:bg-[var(--cae-accent-hover)] transition-colors"
            >
              Open Run Monitor &amp; Graphs
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};
