import React from 'react';
import {
  Pause,
  Pin,
  PinOff,
  Play,
  SkipBack,
  SkipForward,
  X,
} from 'lucide-react';
import {
  MODEL_MATERIAL_PROPS,
  MODEL_SPECS,
  SIMULATION_FRAMES,
} from '../cae/physicsData';
import {
  AnalysisSettingsState,
  BilinearTempRow,
  BoundaryConditionState,
  ColorMapId,
  ConstitutiveMode,
  CouplingMode,
  CursorReadout,
  FieldId,
  GarofaloCreepState,
  HardeningLaw,
  JmakParamsState,
  MaterialPresetId,
  ModelId,
  MultilinearTempRow,
  PipelinePathsState,
  ProbeCallout,
  ProbeMode,
  RenderMode,
  RunMonitorState,
  ScalarMaterialState,
  StepTypeId,
  TreeSelectionId,
  VerifySettingRow,
  ViewportBgMode,
} from '../cae/types';
import {
  AnalysisSettingsPanel,
  ParallelisationSettingsPanel,
  RunExecutionControlPanel,
  VerifySettingsPanel,
} from './AnalysisParallelVerifyCards';
import { BoundaryConditionControlsCard } from './BoundaryConditionControlsCard';
import { InputsMaterialsCards } from './InputsMaterialsCards';

export type InspectorTabId =
  | 'inputs'
  | 'bc'
  | 'analysis'
  | 'parallel'
  | 'verify'
  | 'run'
  | 'mesh'
  | 'step'
  | 'fields'
  | 'probes';

interface ModuleCardsDockProps {
  open: boolean;
  pinned: boolean;
  activeTab: InspectorTabId;
  modelId: ModelId;
  activeField: FieldId;
  activeFrameIndex: number;
  currentTime: number;
  timeNorm: number;
  isPlaying: boolean;
  renderMode: RenderMode;
  colorMap: ColorMapId;
  viewportBg: ViewportBgMode;
  discreteBands: boolean;
  isPerspective: boolean;
  deformScale: number;
  cutaway: boolean;
  showBcs: boolean;
  showCsys: boolean;
  showContour: boolean;
  showNodeIds: boolean;
  probeMode: ProbeMode;
  probeArmed: boolean;
  probes: ProbeCallout[];
  cursor: CursorReadout;
  selectedTreeItem: TreeSelectionId;
  // Pipeline Inputs & Materials + Analysis state
  paths: PipelinePathsState;
  jmak: JmakParamsState;
  constitutiveMode: ConstitutiveMode;
  hardeningLaw: HardeningLaw;
  scalarMaterial: ScalarMaterialState;
  bilinearRows: BilinearTempRow[];
  multilinearRows: MultilinearTempRow[];
  creepState: GarofaloCreepState;
  analysisState: AnalysisSettingsState;
  bcState: BoundaryConditionState;
  onChangePaths: (next: PipelinePathsState) => void;
  onChangeJmak: (next: JmakParamsState) => void;
  onChangeConstitutiveMode: (mode: ConstitutiveMode) => void;
  onChangeHardeningLaw: (law: HardeningLaw) => void;
  onSelectPreset: (preset: MaterialPresetId) => void;
  onChangeScalarMaterial: (next: ScalarMaterialState) => void;
  onChangeBilinearRows: (rows: BilinearTempRow[]) => void;
  onChangeMultilinearRows: (rows: MultilinearTempRow[]) => void;
  onChangeCreepState: (next: GarofaloCreepState) => void;
  onChangeAnalysisState: (next: AnalysisSettingsState) => void;
  onChangeBcState: (next: BoundaryConditionState) => void;
  onInspectCurves: () => void;
  onSavePresetJson: () => void;
  onLoadPresetJson: (file: File) => void;
  onUpdateInp: () => void;
  verifyRows: VerifySettingRow[] | null;
  runState: RunMonitorState;
  onVerifySettings: () => void;
  onRunPipeline: () => void;
  onExportVtu: () => void;
  onResetRun: () => void;
  onTerminateRun: () => void;
  // Viewport & Post callbacks
  onToggleOpen: () => void;
  onTogglePinned: () => void;
  onSelectTab: (tab: InspectorTabId) => void;
  onSelectModel: (id: ModelId) => void;
  onSelectField: (field: FieldId) => void;
  onSelectFrame: (index: number) => void;
  onStepFrame: (delta: number) => void;
  onTogglePlay: () => void;
  onChangeRenderMode: (mode: RenderMode) => void;
  onChangeColorMap: (cm: ColorMapId) => void;
  onChangeViewportBg: (bg: ViewportBgMode) => void;
  onToggleDiscreteBands: () => void;
  onToggleContour: () => void;
  onTogglePerspective: (persp: boolean) => void;
  onChangeDeformScale: (scale: number) => void;
  onToggleCutaway: () => void;
  onToggleBcs: () => void;
  onToggleCsys: () => void;
  onSelectTreeItem: (id: TreeSelectionId) => void;
  onSelectProbeMode: (mode: ProbeMode) => void;
  onToggleProbeArmed: () => void;
  onToggleNodeIds: () => void;
  onClearUserProbes: () => void;
  onExportCsv: () => void;
  onExportPng: () => void;
  onExportLogs: () => void;
  onLog: (text: string, tone?: 'info' | 'accent' | 'success' | 'warn') => void;
}

const TABS: { id: InspectorTabId; label: string }[] = [
  { id: 'inputs', label: 'Inputs & Materials' },
  { id: 'bc', label: 'Boundary Condition Controls' },
  { id: 'analysis', label: 'Analysis Settings' },
  { id: 'parallel', label: 'Parallelisation' },
  { id: 'verify', label: 'Verify Settings' },
  { id: 'run', label: 'Run Monitor' },
  { id: 'mesh', label: 'Mesh & Geometry' },
  { id: 'step', label: 'Step Playback' },
  { id: 'fields', label: 'Viewport Display' },
  { id: 'probes', label: 'Probes & Export' },
];

const INPUTS_JUMP_LINKS: { id: TreeSelectionId; label: string }[] = [
  { id: 'inputs-files', label: 'Files' },
  { id: 'inputs-alloy', label: 'Alloy' },
  { id: 'inputs-tref', label: 'T_ref' },
  { id: 'inputs-elastic', label: 'Curves' },
  { id: 'inputs-thermal', label: 'Thermal' },
  { id: 'inputs-jmak', label: 'JMAK' },
];

const POST_SUBTABS: { id: InspectorTabId; label: string }[] = [
  { id: 'fields', label: 'View' },
  { id: 'mesh', label: 'Mesh' },
  { id: 'step', label: 'Playback' },
  { id: 'probes', label: 'Probes' },
];

const Card: React.FC<{
  title: string;
  rightLabel?: string;
  children: React.ReactNode;
}> = ({ title, rightLabel, children }) => (
  <div className="bg-[var(--cae-card-bg)] border border-[var(--cae-border-card)]">
    <div className="h-7 bg-[var(--cae-card-hdr)] border-b border-[var(--cae-border-subtle)] px-2.5 flex items-center justify-between text-[10.5px] font-semibold text-[var(--cae-text-main)]">
      <span>{title}</span>
      {rightLabel && (
        <span className="text-[9.5px] font-normal tabular-nums text-[var(--cae-text-dim)]">
          {rightLabel}
        </span>
      )}
    </div>
    <div className="p-2.5 text-[10.5px] text-[var(--cae-text-body)]">{children}</div>
  </div>
);

const KVRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex items-center justify-between py-0.5 border-b border-[var(--cae-border-row)] last:border-b-0 tabular-nums text-[10px]">
    <span className="text-[var(--cae-text-dim)]">{label}</span>
    <span className="text-[var(--cae-text-bright)] text-right">{value}</span>
  </div>
);

export const ModuleCardsDock: React.FC<ModuleCardsDockProps> = (props) => {
  const spec = MODEL_SPECS[props.modelId];
  const mat = MODEL_MATERIAL_PROPS[props.modelId];

  if (!props.open) {
    return null;
  }

  const btnCls = (active: boolean) =>
    `px-2 py-1 text-[10px] tabular-nums border text-center transition-colors ${
      active
        ? 'bg-[var(--cae-accent-bg)] border-[var(--cae-accent-border)] text-white font-semibold'
        : 'bg-[var(--cae-btn-bg)] border-[var(--cae-border-ctrl)] text-[var(--cae-text-body)] hover:bg-[var(--cae-btn-hover)] hover:text-[var(--cae-text-bright)]'
    }`;

  const inputCls =
    'w-full bg-[var(--cae-input-bg)] border border-[var(--cae-border-ctrl)] focus:border-[var(--cae-accent-focus)] text-[var(--cae-text-bright)] px-1.5 py-0.5 text-[10px] tabular-nums outline-none';

  const activeTabLabel =
    props.activeTab === 'inputs' && props.selectedTreeItem === 'inputs-files'
      ? 'File Settings'
      : TABS.find((t) => t.id === props.activeTab)?.label ?? 'Inputs & Materials';

  const isPostSubTab =
    props.activeTab === 'mesh' ||
    props.activeTab === 'step' ||
    props.activeTab === 'fields' ||
    props.activeTab === 'probes';

  const drawerPositionClass = props.pinned
    ? 'relative shrink-0 w-[395px] xl:w-[420px] border-r border-[var(--cae-border-outer)]'
    : 'absolute top-0 left-0 bottom-0 z-20 w-[410px] max-w-[92vw] border-r border-[var(--cae-border-outer)] shadow-[6px_0_24px_rgba(0,0,0,0.22)]';

  return (
    <aside
      aria-label={activeTabLabel}
      className={`${drawerPositionClass} bg-[var(--cae-panel-bg)] flex flex-col select-none`}
    >
      {/* Swiss Drawer Header */}
      <div className="h-8 bg-[var(--cae-card-hdr)] border-b border-[var(--cae-border-seam)] flex items-center justify-between px-3 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-1.5 h-3.5 bg-[var(--cae-accent-bg)] shrink-0" />
          <span className="font-semibold text-[11.5px] text-[var(--cae-text-bright)] truncate">
            {activeTabLabel}
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={props.onTogglePinned}
            title={props.pinned ? 'Switch to Slide-Over Drawer' : 'Pin Drawer Side-by-Side'}
            className={`p-1 border transition-colors ${
              props.pinned
                ? 'bg-[var(--cae-frame-active)] border-[var(--cae-accent-focus)] text-[var(--cae-accent-text)]'
                : 'border-transparent text-[var(--cae-text-muted)] hover:text-[var(--cae-text-bright)] hover:bg-[var(--cae-row-hover)]'
            }`}
          >
            {props.pinned ? <PinOff size={12} strokeWidth={1.7} /> : <Pin size={12} strokeWidth={1.7} />}
          </button>
          <button
            type="button"
            onClick={props.onToggleOpen}
            title="Close Setup Drawer"
            className="p-1 text-[var(--cae-text-muted)] hover:text-[var(--cae-text-bright)] hover:bg-[var(--cae-row-hover)]"
          >
            <X size={13} strokeWidth={1.8} />
          </button>
        </div>
      </div>

      {/* Quick Sub-Navigation Strip for Inputs & Materials */}
      {props.activeTab === 'inputs' && (
        <div className="h-7 bg-[var(--cae-bar-bg)] border-b border-[var(--cae-border-subtle)] px-2 flex items-center gap-1 overflow-x-auto cae-scroll shrink-0">
          {INPUTS_JUMP_LINKS.map((item) => {
            const active = props.selectedTreeItem === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => props.onSelectTreeItem(item.id)}
                className={`px-2 py-0.5 text-[9.5px] whitespace-nowrap border transition-colors ${
                  active
                    ? 'bg-[var(--cae-accent-bg)] border-[var(--cae-accent-border)] text-white font-semibold'
                    : 'bg-[var(--cae-btn-bg)] border-[var(--cae-border-subtle)] text-[var(--cae-text-sub)] hover:text-[var(--cae-text-bright)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Quick Sub-Navigation Strip for Post Processor Inspection */}
      {isPostSubTab && (
        <div className="h-7 bg-[var(--cae-bar-bg)] border-b border-[var(--cae-border-subtle)] px-2 flex items-center gap-1 shrink-0">
          {POST_SUBTABS.map((item) => {
            const active = props.activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => props.onSelectTab(item.id)}
                className={`px-2.5 py-0.5 text-[9.5px] whitespace-nowrap border transition-colors ${
                  active
                    ? 'bg-[var(--cae-accent-bg)] border-[var(--cae-accent-border)] text-white font-semibold'
                    : 'bg-[var(--cae-btn-bg)] border-[var(--cae-border-subtle)] text-[var(--cae-text-sub)] hover:text-[var(--cae-text-bright)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Tab Cards Body */}
      <div className="flex-1 overflow-y-auto cae-scroll p-2.5 space-y-2.5">
        {props.activeTab === 'inputs' && (
          <InputsMaterialsCards
            selectedTreeItem={props.selectedTreeItem}
            paths={props.paths}
            jmak={props.jmak}
            constitutiveMode={props.constitutiveMode}
            hardeningLaw={props.hardeningLaw}
            scalar={props.scalarMaterial}
            bilinearRows={props.bilinearRows}
            multilinearRows={props.multilinearRows}
            creep={props.creepState}
            analysis={props.analysisState}
            onChangePaths={props.onChangePaths}
            onChangeJmak={props.onChangeJmak}
            onChangeConstitutiveMode={props.onChangeConstitutiveMode}
            onChangeHardeningLaw={props.onChangeHardeningLaw}
            onSelectPreset={props.onSelectPreset}
            onChangeScalar={props.onChangeScalarMaterial}
            onChangeBilinearRows={props.onChangeBilinearRows}
            onChangeMultilinearRows={props.onChangeMultilinearRows}
            onChangeCreep={props.onChangeCreepState}
            onSavePresetJson={props.onSavePresetJson}
            onLoadPresetJson={props.onLoadPresetJson}
            onUpdateInp={props.onUpdateInp}
          />
        )}

        {props.activeTab === 'bc' && (
          <BoundaryConditionControlsCard
            bcState={props.bcState}
            nlgeom={props.analysisState.nlgeom}
            partFileName={spec.fileName}
            onChangeBcState={props.onChangeBcState}
            onChangeNlgeom={(nlgeom) =>
              props.onChangeAnalysisState({ ...props.analysisState, nlgeom })
            }
            onInspectCurves={props.onInspectCurves}
            onUpdateInp={props.onUpdateInp}
            onLog={props.onLog}
          />
        )}

        {props.activeTab === 'analysis' && (
          <AnalysisSettingsPanel
            analysis={props.analysisState}
            creepEnabled={props.constitutiveMode !== 'linear' && props.creepState.enabled}
            onChangeAnalysis={props.onChangeAnalysisState}
            onUpdateInp={props.onUpdateInp}
          />
        )}

        {props.activeTab === 'parallel' && (
          <ParallelisationSettingsPanel
            analysis={props.analysisState}
            estimatedSolveTimeSec={props.runState.estimatedSolveTimeSec}
            onChangeAnalysis={props.onChangeAnalysisState}
          />
        )}

        {props.activeTab === 'verify' && (
          <VerifySettingsPanel
            rows={props.verifyRows}
            deckName={props.paths.inpDeck || 'struct.inp'}
            onUpdateAndVerify={props.onVerifySettings}
            onGenerateOnly={props.onUpdateInp}
          />
        )}

        {props.activeTab === 'run' && (
          <RunExecutionControlPanel
            runState={props.runState}
            onRunPipeline={props.onRunPipeline}
            onUpdateInpOnly={props.onUpdateInp}
            onExportVtu={props.onExportVtu}
            onResetRun={props.onResetRun}
            onTerminateRun={props.onTerminateRun}
          />
        )}

        {props.activeTab === 'mesh' && (
          <>
            <Card title="Mesh Model & Topology" rightLabel="C3D8R">
              <div className="grid grid-cols-3 gap-1 mb-2">
                {(['billet', 'flange', 'nozzle'] as ModelId[]).map((mId) => (
                  <button
                    key={mId}
                    type="button"
                    onClick={() => props.onSelectModel(mId)}
                    className={btnCls(props.modelId === mId)}
                  >
                    {mId === 'billet' ? 'Billet' : mId === 'flange' ? 'Flange' : 'Nozzle'}
                  </button>
                ))}
              </div>
              <KVRow label="Part" value={spec.partName} />
              <KVRow label="Element Type" value="Hex8 (C3D8R)" />
              <KVRow label="Elements" value={spec.elementsCount.toLocaleString()} />
              <KVRow label="Nodes" value={spec.nodesCount.toLocaleString()} />
              <KVRow label="Min Jacobian" value={spec.minJacobian.toFixed(3)} />
              <button
                type="button"
                onClick={() =>
                  props.onLog(
                    `[MESH] Quality check (${spec.fileName}): Min Jacobian = ${spec.minJacobian.toFixed(
                      3
                    )} across ${spec.elementsCount.toLocaleString()} elements.`,
                    'success'
                  )
                }
                className="mt-2 w-full py-1 bg-[var(--cae-btn-bg)] border border-[var(--cae-border-ctrl)] text-[var(--cae-text-main)] hover:bg-[var(--cae-accent-bg)] hover:text-white tabular-nums text-[10px]"
              >
                Verify Mesh Quality (Jacobian)
              </button>
            </Card>

            <Card title="Viewport Display & Background" rightLabel={props.renderMode}>
              <div className="grid grid-cols-2 gap-1 mb-2">
                {(
                  [
                    { id: 'shaded-edges', label: 'Shaded + Edges' },
                    { id: 'shaded-smooth', label: 'Smooth Shaded' },
                    { id: 'wireframe', label: 'Wireframe' },
                    { id: 'hidden', label: 'Hidden Line' },
                  ] as { id: RenderMode; label: string }[]
                ).map((rm) => (
                  <button
                    key={rm.id}
                    type="button"
                    onClick={() => props.onChangeRenderMode(rm.id)}
                    className={btnCls(props.renderMode === rm.id)}
                  >
                    {rm.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-1 mb-1">
                <button
                  type="button"
                  onClick={props.onToggleBcs}
                  className={btnCls(props.showBcs)}
                >
                  {props.showBcs ? 'BC Symbols: ON' : 'BC Symbols: OFF'}
                </button>
                <button
                  type="button"
                  onClick={props.onToggleCsys}
                  className={btnCls(props.showCsys)}
                >
                  {props.showCsys ? 'CSYS Triad: ON' : 'CSYS Triad: OFF'}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1">
                <button
                  type="button"
                  onClick={() => props.onChangeViewportBg('gradient-steel')}
                  className={btnCls(props.viewportBg.startsWith('gradient'))}
                >
                  BG: Gradient
                </button>
                <button
                  type="button"
                  onClick={() => props.onChangeViewportBg('solid-dark')}
                  className={btnCls(props.viewportBg.startsWith('solid'))}
                >
                  BG: Solid
                </button>
              </div>
            </Card>

            <Card title="Surface Film (SURF_QUENCH_EXT)" rightLabel="*FILM">
              <KVRow label="HTC Coeff" value={`${mat.htcCoeffWm2K.toLocaleString()} W/m2.K`} />
              <KVRow label="Bath Sink" value="+25.0 degC" />
              <KVRow label="Wetted Area" value={`${mat.wettedAreaMm2.toLocaleString()} mm2`} />
              <KVRow label="Boundary Faces" value={`${mat.quadFaces.toLocaleString()} Quad4`} />
              <button
                type="button"
                onClick={() =>
                  props.onSelectTreeItem(
                    props.selectedTreeItem === 'surf-quench' ? 'inputs-root' : 'surf-quench'
                  )
                }
                className={`mt-2 w-full py-1 tabular-nums text-[10px] border ${
                  props.selectedTreeItem === 'surf-quench'
                    ? 'bg-[var(--cae-accent-bg)] border-[var(--cae-accent-border)] text-white'
                    : 'bg-[var(--cae-btn-bg)] border-[var(--cae-border-ctrl)] text-[var(--cae-text-main)] hover:bg-[var(--cae-btn-hover)]'
                }`}
              >
                {props.selectedTreeItem === 'surf-quench'
                  ? 'Clear Surface Highlight'
                  : 'Highlight Surface in 3D'}
              </button>
            </Card>

            <Card title="Mechanical Fixity (BC_BASE_FIXITY)" rightLabel="*BOUNDARY">
              <KVRow label="Node Set" value="NSET_BASE_Z0" />
              <KVRow label="Axial UY" value="0.000 mm (Fixed)" />
              <KVRow label="Radial UX/UZ" value="Free Expansion" />
              <KVRow label="Constrained" value={`${mat.constrainedNodes.toLocaleString()} Nodes`} />
              <button
                type="button"
                onClick={() =>
                  props.onSelectTreeItem(
                    props.selectedTreeItem === 'bc-fixity' ? 'inputs-root' : 'bc-fixity'
                  )
                }
                className={`mt-2 w-full py-1 tabular-nums text-[10px] border ${
                  props.selectedTreeItem === 'bc-fixity'
                    ? 'bg-[var(--cae-accent-bg)] border-[var(--cae-accent-border)] text-white'
                    : 'bg-[var(--cae-btn-bg)] border-[var(--cae-border-ctrl)] text-[var(--cae-text-main)] hover:bg-[var(--cae-btn-hover)]'
                }`}
              >
                {props.selectedTreeItem === 'bc-fixity'
                  ? 'Clear BC Highlight'
                  : 'Highlight Base BC in 3D'}
              </button>
            </Card>
          </>
        )}

        {props.activeTab === 'step' && (
          <>
            <Card title="Solver, Coupling & NLGEOM" rightLabel={props.analysisState.couplingMode}>
              <div className="grid grid-cols-2 gap-1 mb-2">
                {(['ONE_WAY', 'TWO_WAY'] as CouplingMode[]).map((cm) => (
                  <button
                    key={cm}
                    type="button"
                    onClick={() =>
                      props.onChangeAnalysisState({
                        ...props.analysisState,
                        couplingMode: cm,
                      })
                    }
                    className={btnCls(props.analysisState.couplingMode === cm)}
                  >
                    {cm === 'ONE_WAY' ? 'ONE_WAY' : 'TWO_WAY (k, Cp)'}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-1 mb-2">
                {(['STATIC', 'DYNAMIC', 'VISCO'] as StepTypeId[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() =>
                      props.onChangeAnalysisState({
                        ...props.analysisState,
                        stepType: st,
                      })
                    }
                    className={btnCls(props.analysisState.stepType === st)}
                  >
                    *{st}
                  </button>
                ))}
              </div>
              <div className="space-y-1">
                <label className="flex items-center gap-1.5 text-[10px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={props.analysisState.nlgeom}
                    onChange={(e) =>
                      props.onChangeAnalysisState({
                        ...props.analysisState,
                        nlgeom: e.target.checked,
                      })
                    }
                    className="accent-[#6380a6] h-3 w-3 rounded-none"
                  />
                  <span>Nonlinear Geometry (NLGEOM=YES)</span>
                </label>
                <label className="flex items-center gap-1.5 text-[10px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={props.analysisState.lineSearch}
                    onChange={(e) =>
                      props.onChangeAnalysisState({
                        ...props.analysisState,
                        lineSearch: e.target.checked,
                      })
                    }
                    className="accent-[#6380a6] h-3 w-3 rounded-none"
                  />
                  <span>Line Search Stabilization (LNSRCH,ON)</span>
                </label>
              </div>
            </Card>

            <Card title="Time Incrementation & Substeps" rightLabel="Step Controls">
              <div className="grid grid-cols-2 gap-1.5 mb-2">
                <div>
                  <div className="text-[9px] text-[var(--cae-text-dim)]">Initial Inc (s)</div>
                  <input
                    type="number"
                    step="0.01"
                    value={props.analysisState.initialInc}
                    onChange={(e) =>
                      props.onChangeAnalysisState({
                        ...props.analysisState,
                        initialInc: parseFloat(e.target.value) || 0.05,
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <div className="text-[9px] text-[var(--cae-text-dim)]">Total Time (s)</div>
                  <input
                    type="number"
                    step="0.5"
                    value={props.analysisState.totalTime}
                    onChange={(e) =>
                      props.onChangeAnalysisState({
                        ...props.analysisState,
                        totalTime: parseFloat(e.target.value) || 12.5,
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <div className="text-[9px] text-[var(--cae-text-dim)]">NSUBST Init</div>
                  <input
                    type="number"
                    value={props.analysisState.nsubstInit}
                    onChange={(e) =>
                      props.onChangeAnalysisState({
                        ...props.analysisState,
                        nsubstInit: parseInt(e.target.value, 10) || 200,
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <div className="text-[9px] text-[var(--cae-text-dim)]">NSUBST Max</div>
                  <input
                    type="number"
                    value={props.analysisState.nsubstMax}
                    onChange={(e) =>
                      props.onChangeAnalysisState({
                        ...props.analysisState,
                        nsubstMax: parseInt(e.target.value, 10) || 2000,
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <div className="text-[9px] text-[var(--cae-text-dim)]">NSUBST Min</div>
                  <input
                    type="number"
                    value={props.analysisState.nsubstMin}
                    onChange={(e) =>
                      props.onChangeAnalysisState({
                        ...props.analysisState,
                        nsubstMin: parseInt(e.target.value, 10) || 100,
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <div className="text-[9px] text-[var(--cae-text-dim)]">NEQIT Max Iter</div>
                  <input
                    type="number"
                    value={props.analysisState.neqit}
                    onChange={(e) =>
                      props.onChangeAnalysisState({
                        ...props.analysisState,
                        neqit: parseInt(e.target.value, 10) || 50,
                      })
                    }
                    className={inputCls}
                  />
                </div>
              </div>
            </Card>

            <Card title="Parallelisation & Matrix Solver" rightLabel={`${props.analysisState.threads} Threads`}>
              <div className="flex items-center justify-between text-[9.5px] text-[var(--cae-text-muted)] mb-1">
                <span>OMP_NUM_THREADS</span>
                <span className="text-[var(--cae-text-bright)] font-semibold">
                  {props.analysisState.threads} cores
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={32}
                value={props.analysisState.threads}
                onChange={(e) =>
                  props.onChangeAnalysisState({
                    ...props.analysisState,
                    threads: parseInt(e.target.value, 10),
                  })
                }
                className="w-full accent-[#5c7ea8] mb-2"
              />
              <div className="text-[9px] text-[var(--cae-text-dim)] mb-0.5">Matrix Solver</div>
              <select
                aria-label="Matrix Solver"
                value={props.analysisState.matrixSolver}
                onChange={(e) =>
                  props.onChangeAnalysisState({
                    ...props.analysisState,
                    matrixSolver: e.target.value as AnalysisSettingsState['matrixSolver'],
                  })
                }
                className="w-full bg-[var(--cae-input-bg)] border border-[var(--cae-border-ctrl)] text-[var(--cae-text-bright)] px-1.5 py-1 text-[10px] outline-none"
              >
                <option value="PARDISO">PARDISO (Direct Parallel)</option>
                <option value="SPOOLES">SPOOLES</option>
                <option value="PaStiX">PaStiX</option>
                <option value="Iterative Scaling">Iterative Scaling</option>
                <option value="Iterative Cholesky">Iterative Cholesky</option>
              </select>
            </Card>

            <Card title="Transient Quench Playback" rightLabel={`Frame ${props.activeFrameIndex}`}>
              <KVRow label="Elapsed Time" value={`${props.currentTime.toFixed(3)} / 12.500 s`} />
              <div className="w-full h-2 bg-[var(--cae-input-bg)] border border-[var(--cae-border-subtle)] my-2">
                <div
                  className="h-full bg-[var(--cae-accent-focus)]"
                  style={{ width: `${Math.min(100, Math.max(0, props.timeNorm * 100))}%` }}
                />
              </div>
              <div className="grid grid-cols-3 gap-1 mb-2">
                <button
                  type="button"
                  onClick={() => props.onStepFrame(-1)}
                  className="py-1 bg-[var(--cae-btn-bg)] border border-[var(--cae-border-ctrl)] hover:bg-[var(--cae-btn-hover)] flex items-center justify-center gap-1"
                >
                  <SkipBack size={11} />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  onClick={props.onTogglePlay}
                  className={btnCls(props.isPlaying)}
                >
                  <span className="inline-flex items-center gap-1">
                    {props.isPlaying ? <Pause size={11} /> : <Play size={11} />}
                    <span>{props.isPlaying ? 'Pause' : 'Play'}</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => props.onStepFrame(1)}
                  className="py-1 bg-[var(--cae-btn-bg)] border border-[var(--cae-border-ctrl)] hover:bg-[var(--cae-btn-hover)] flex items-center justify-center gap-1"
                >
                  <span>Next</span>
                  <SkipForward size={11} />
                </button>
              </div>
              <div className="space-y-1">
                {SIMULATION_FRAMES.map((frame) => {
                  const active = frame.index === props.activeFrameIndex;
                  return (
                    <button
                      key={frame.index}
                      type="button"
                      onClick={() => props.onSelectFrame(frame.index)}
                      className={`w-full flex items-center justify-between px-2 py-0.5 tabular-nums text-[9.5px] border ${
                        active
                          ? 'bg-[var(--cae-accent-bg)] border-[var(--cae-accent-border)] text-white font-semibold'
                          : 'bg-[var(--cae-row-alt)] border-[var(--cae-border-subtle)] text-[var(--cae-text-body)] hover:bg-[var(--cae-row-hover)]'
                      }`}
                    >
                      <span>Increment {frame.index}</span>
                      <span>{frame.time.toFixed(3)} s</span>
                    </button>
                  );
                })}
              </div>
            </Card>
          </>
        )}

        {props.activeTab === 'fields' && (
          <>
            <Card title="Geometry & Mesh Inspection" rightLabel={spec.partName}>
              <KVRow label="File" value={spec.fileName} />
              <KVRow label="Element Type" value="Hex8 (C3D8R)" />
              <KVRow label="Elements" value={spec.elementsCount.toLocaleString()} />
              <KVRow label="Nodes" value={spec.nodesCount.toLocaleString()} />
              <KVRow label="Min Jacobian" value={spec.minJacobian.toFixed(3)} />
            </Card>

            <Card
              title="Viewport Background"
              rightLabel={props.viewportBg.startsWith('gradient') ? 'Gradient' : 'Solid'}
            >
              <div className="grid grid-cols-3 gap-1 mb-1.5">
                <button
                  type="button"
                  onClick={() => props.onChangeViewportBg('gradient-steel')}
                  className={btnCls(props.viewportBg === 'gradient-steel')}
                >
                  Steel Grad
                </button>
                <button
                  type="button"
                  onClick={() => props.onChangeViewportBg('gradient-graphite')}
                  className={btnCls(props.viewportBg === 'gradient-graphite')}
                >
                  Graphite Grad
                </button>
                <button
                  type="button"
                  onClick={() => props.onChangeViewportBg('gradient-light')}
                  className={btnCls(props.viewportBg === 'gradient-light')}
                >
                  Light Grad
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1">
                <button
                  type="button"
                  onClick={() => props.onChangeViewportBg('solid-dark')}
                  className={btnCls(props.viewportBg === 'solid-dark')}
                >
                  Solid Dark
                </button>
                <button
                  type="button"
                  onClick={() => props.onChangeViewportBg('solid-slate')}
                  className={btnCls(props.viewportBg === 'solid-slate')}
                >
                  Solid Slate
                </button>
                <button
                  type="button"
                  onClick={() => props.onChangeViewportBg('solid-light')}
                  className={btnCls(props.viewportBg === 'solid-light')}
                >
                  Solid Light
                </button>
              </div>
            </Card>

            <Card title="Camera Projection & Section" rightLabel={props.isPerspective ? 'Perspective' : 'Orthographic'}>
              <div className="grid grid-cols-2 gap-1 mb-2">
                <button
                  type="button"
                  onClick={props.onToggleCutaway}
                  className={btnCls(props.cutaway)}
                >
                  {props.cutaway ? '90 Slice: ON' : '90 Slice: OFF'}
                </button>
                <button
                  type="button"
                  onClick={() => props.onTogglePerspective(!props.isPerspective)}
                  className={btnCls(true)}
                >
                  {props.isPerspective ? 'Perspective' : 'Orthographic'}
                </button>
              </div>
              <KVRow label="Core Set" value="SET_HEX8_CORE" />
              <KVRow label="Outer Surface" value="SURF_QUENCH_EXT" />
              <KVRow label="Base Fixity" value="BC_BASE_FIXITY (UY=0)" />
            </Card>
          </>
        )}

        {props.activeTab === 'probes' && (
          <>
            <Card title="Query Mode & Picking" rightLabel={props.probeArmed ? 'Armed' : 'Shift+Click'}>
              <div className="grid grid-cols-2 gap-1 mb-2">
                {(
                  [
                    { id: 'nodes', label: 'Nodes' },
                    { id: 'elements', label: 'Elements' },
                  ] as { id: ProbeMode; label: string }[]
                ).map((pm) => (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => props.onSelectProbeMode(pm.id)}
                    className={btnCls(props.probeMode === pm.id)}
                  >
                    {pm.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-1">
                <button
                  type="button"
                  onClick={props.onToggleProbeArmed}
                  className={btnCls(props.probeArmed)}
                >
                  {props.probeArmed ? 'Single Pick: ON' : 'Single Pick: OFF'}
                </button>
                <button
                  type="button"
                  onClick={props.onToggleNodeIds}
                  className={btnCls(props.showNodeIds)}
                >
                  {props.showNodeIds ? 'Callouts: ON' : 'Callouts: OFF'}
                </button>
              </div>
            </Card>

            <Card title="Live Cursor Telemetry" rightLabel={props.cursor.active ? 'Hovering' : 'Idle'}>
              <KVRow
                label="Coord X"
                value={`${props.cursor.active ? props.cursor.xMm.toFixed(2) : '0.00'} mm`}
              />
              <KVRow
                label="Coord Y"
                value={`${props.cursor.active ? props.cursor.yMm.toFixed(2) : '0.00'} mm`}
              />
              <KVRow
                label="Coord Z"
                value={`${props.cursor.active ? props.cursor.zMm.toFixed(2) : '120.00'} mm`}
              />
              <KVRow
                label="Node / Elem"
                value={
                  props.cursor.active
                    ? `#${props.cursor.nodeId} / #${props.cursor.elemId}`
                    : '-'
                }
              />
              <KVRow
                label="Region / Zone"
                value={props.cursor.active ? props.cursor.zoneName : '-'}
              />
            </Card>

            <Card title="Active Probe Callouts" rightLabel={`${props.probes.length} Items`}>
              <div className="space-y-1 max-h-36 overflow-y-auto cae-scroll">
                {props.probes.map((p) => (
                  <div
                    key={p.id}
                    className="p-1.5 bg-[var(--cae-row-alt)] border border-[var(--cae-border-subtle)] tabular-nums text-[9.5px]"
                  >
                    <div className="text-[var(--cae-text-bright)] font-semibold truncate">{p.label}</div>
                    <div className="flex justify-between text-[var(--cae-text-muted)] mt-0.5">
                      <span>
                        Node #{p.nodeId} | Elem #{p.elemId}
                      </span>
                      <span className="text-[var(--cae-text-main)]">
                        ({p.engPos[0].toFixed(1)}, {p.engPos[1].toFixed(1)}, {p.engPos[2].toFixed(1)}) mm
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={props.onClearUserProbes}
                className="mt-2 w-full py-1 bg-[var(--cae-btn-bg)] border border-[var(--cae-border-ctrl)] text-[var(--cae-text-body)] hover:bg-[var(--cae-btn-hover)] hover:text-[var(--cae-text-bright)] tabular-nums text-[10px]"
              >
                Clear User Probes
              </button>
            </Card>

            <Card title="Export & Reporting" rightLabel="CSV / PNG">
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={props.onExportCsv}
                  className="w-full py-1 bg-[var(--cae-btn-bg)] border border-[var(--cae-border-ctrl)] text-[var(--cae-text-main)] hover:bg-[var(--cae-accent-bg)] hover:text-white tabular-nums text-[10px]"
                >
                  Export Nodal Probes (.csv)
                </button>
                <button
                  type="button"
                  onClick={props.onExportPng}
                  className="w-full py-1 bg-[var(--cae-btn-bg)] border border-[var(--cae-border-ctrl)] text-[var(--cae-text-main)] hover:bg-[var(--cae-accent-bg)] hover:text-white tabular-nums text-[10px]"
                >
                  Capture Viewport Snapshot (.png)
                </button>
                <button
                  type="button"
                  onClick={props.onExportLogs}
                  className="w-full py-1 bg-[var(--cae-btn-bg)] border border-[var(--cae-border-ctrl)] text-[var(--cae-text-main)] hover:bg-[var(--cae-accent-bg)] hover:text-white tabular-nums text-[10px]"
                >
                  Save Solver Log (.log)
                </button>
              </div>
            </Card>
          </>
        )}
      </div>
    </aside>
  );
};
