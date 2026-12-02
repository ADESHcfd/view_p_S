import React from 'react';
import {
  PanelLeftClose,
  PanelLeftOpen,
  Pause,
  Play,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import {
  COLOR_PALETTES,
  evaluateFieldNormalized,
  FIELD_METADATA,
  formatSci,
  MODEL_MATERIAL_PROPS,
  MODEL_SPECS,
  scalarFromNormalized,
  SIMULATION_FRAMES,
} from '../cae/physicsData';
import {
  AnalysisSettingsState,
  BilinearTempRow,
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
  ScalarMaterialState,
  StepTypeId,
  TreeSelectionId,
  ViewportBgMode,
} from '../cae/types';
import { InputsMaterialsCards } from './InputsMaterialsCards';

export type InspectorTabId =
  | 'inputs'
  | 'mesh'
  | 'step'
  | 'fields'
  | 'probes';

interface ModuleCardsDockProps {
  open: boolean;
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
  onSavePresetJson: () => void;
  onLoadPresetJson: (file: File) => void;
  onUpdateInp: () => void;
  // Viewport & Post callbacks
  onToggleOpen: () => void;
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
  { id: 'inputs', label: 'Inputs' },
  { id: 'mesh', label: 'Mesh/BC' },
  { id: 'step', label: 'Analysis' },
  { id: 'fields', label: 'Fields' },
  { id: 'probes', label: 'Probes' },
];

const Card: React.FC<{
  title: string;
  rightLabel?: string;
  children: React.ReactNode;
}> = ({ title, rightLabel, children }) => (
  <div className="bg-[#202225] border border-[#3a3d44]">
    <div className="h-6 bg-[#2b2d30] border-b border-[#34373d] px-2 flex items-center justify-between text-[10.5px] font-semibold text-[#d8dbe0]">
      <span>{title}</span>
      {rightLabel && (
        <span className="text-[9.5px] font-normal tabular-nums text-[#8e939c]">
          {rightLabel}
        </span>
      )}
    </div>
    <div className="p-2 text-[10.5px] text-[#c8ccd2]">{children}</div>
  </div>
);

const KVRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex items-center justify-between py-0.5 border-b border-[#2a2d32] last:border-b-0 tabular-nums text-[10px]">
    <span className="text-[#8e939c]">{label}</span>
    <span className="text-[#e6e8ec] text-right">{value}</span>
  </div>
);

export const ModuleCardsDock: React.FC<ModuleCardsDockProps> = (props) => {
  const spec = MODEL_SPECS[props.modelId];
  const mat = MODEL_MATERIAL_PROPS[props.modelId];
  const fieldMeta = FIELD_METADATA[props.activeField];

  if (!props.open) {
    return (
      <div className="w-7 bg-[#25272a] border-r border-[#18191b] flex flex-col items-center py-2 shrink-0 select-none z-20">
        <button
          type="button"
          onClick={props.onToggleOpen}
          title="Expand Settings & Material Panel"
          className="text-[#a4a8b0] hover:text-white p-1"
        >
          <PanelLeftOpen size={14} strokeWidth={1.6} />
        </button>
      </div>
    );
  }

  const coreVal = scalarFromNormalized(
    evaluateFieldNormalized(0.05, 0.92, 0, props.timeNorm, props.activeField, props.modelId),
    props.activeField
  );
  const skinVal = scalarFromNormalized(
    evaluateFieldNormalized(0.62, -0.5, 0.4, props.timeNorm, props.activeField, props.modelId),
    props.activeField
  );
  const filletVal = scalarFromNormalized(
    evaluateFieldNormalized(0.54, -0.06, 0.4, props.timeNorm, props.activeField, props.modelId),
    props.activeField
  );
  const baseVal = scalarFromNormalized(
    evaluateFieldNormalized(0.3, -1.16, 0, props.timeNorm, props.activeField, props.modelId),
    props.activeField
  );

  const btnCls = (active: boolean) =>
    `px-2 py-1 text-[10px] tabular-nums border text-center transition-none ${
      active
        ? 'bg-[#38557a] border-[#52739e] text-white font-semibold'
        : 'bg-[#2b2d30] border-[#3e4147] text-[#c8ccd2] hover:bg-[#34373d] hover:text-white'
    }`;

  const inputCls =
    'w-full bg-[#181a1d] border border-[#3e4147] focus:border-[#5c7ea8] text-[#e6e8ec] px-1.5 py-0.5 text-[10px] tabular-nums outline-none';

  const activeTabLabel =
    TABS.find((t) => t.id === props.activeTab)?.label ?? 'Inputs & Materials';

  return (
    <div className="w-[365px] xl:w-[405px] bg-[#25272a] border-r border-[#18191b] flex flex-col shrink-0 select-none z-20">
      {/* Compact section header */}
      <div className="h-6 bg-[#2b2d30] border-b border-[#18191b] flex items-center justify-between px-2 font-semibold text-[11px] text-[#d8dbe0] shrink-0">
        <span>{activeTabLabel}</span>
        <button
          className="text-[#92969f] hover:text-white"
          type="button"
          title="Collapse Settings & Material Panel"
          onClick={props.onToggleOpen}
        >
          <PanelLeftClose size={13} strokeWidth={1.6} />
        </button>
      </div>

      {/* Tab Cards Body */}
      <div className="flex-1 overflow-y-auto cae-scroll p-2 space-y-2">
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
                className="mt-2 w-full py-1 bg-[#2b2d30] border border-[#3e4147] text-[#d8dbe0] hover:bg-[#38557a] hover:text-white tabular-nums text-[10px]"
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
                    ? 'bg-[#38557a] border-[#52739e] text-white'
                    : 'bg-[#2b2d30] border-[#3e4147] text-[#d8dbe0] hover:bg-[#34373d]'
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
                    ? 'bg-[#38557a] border-[#52739e] text-white'
                    : 'bg-[#2b2d30] border-[#3e4147] text-[#d8dbe0] hover:bg-[#34373d]'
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
                  <div className="text-[9px] text-[#8e939c]">Initial Inc (s)</div>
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
                  <div className="text-[9px] text-[#8e939c]">Total Time (s)</div>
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
                  <div className="text-[9px] text-[#8e939c]">NSUBST Init</div>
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
                  <div className="text-[9px] text-[#8e939c]">NSUBST Max</div>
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
                  <div className="text-[9px] text-[#8e939c]">NSUBST Min</div>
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
                  <div className="text-[9px] text-[#8e939c]">NEQIT Max Iter</div>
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
              <div className="flex items-center justify-between text-[9.5px] text-[#92969f] mb-1">
                <span>OMP_NUM_THREADS</span>
                <span className="text-[#e6e8ec] font-semibold">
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
              <div className="text-[9px] text-[#8e939c] mb-0.5">Matrix Solver</div>
              <select
                aria-label="Matrix Solver"
                value={props.analysisState.matrixSolver}
                onChange={(e) =>
                  props.onChangeAnalysisState({
                    ...props.analysisState,
                    matrixSolver: e.target.value as AnalysisSettingsState['matrixSolver'],
                  })
                }
                className="w-full bg-[#181a1d] border border-[#3e4147] text-[#e6e8ec] px-1.5 py-1 text-[10px] outline-none"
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
              <div className="w-full h-2 bg-[#181a1d] border border-[#34373d] my-2">
                <div
                  className="h-full bg-[#5c7ea8]"
                  style={{ width: `${Math.min(100, Math.max(0, props.timeNorm * 100))}%` }}
                />
              </div>
              <div className="grid grid-cols-3 gap-1 mb-2">
                <button
                  type="button"
                  onClick={() => props.onStepFrame(-1)}
                  className="py-1 bg-[#2b2d30] border border-[#3e4147] hover:bg-[#34373d] flex items-center justify-center gap-1"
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
                  className="py-1 bg-[#2b2d30] border border-[#3e4147] hover:bg-[#34373d] flex items-center justify-center gap-1"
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
                          ? 'bg-[#38557a] border-[#52739e] text-white font-semibold'
                          : 'bg-[#26282b] border-[#34373d] text-[#c8ccd2] hover:bg-[#313337]'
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
            <Card title="Active Field Variable" rightLabel={fieldMeta.shortName}>
              <div className="grid grid-cols-2 gap-1 mb-2">
                {(['NT11', 'MISES', 'UMAG', 'SDV1'] as FieldId[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => props.onSelectField(f)}
                    className={btnCls(props.activeField === f)}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <KVRow label="Description" value={fieldMeta.label} />
              <KVRow label="Units" value={fieldMeta.unitLabel} />
              <KVRow label="Min Bound" value={formatSci(fieldMeta.min)} />
              <KVRow label="Max Bound" value={formatSci(fieldMeta.max)} />
            </Card>

            <Card title="Color Scale & Banding" rightLabel={props.discreteBands ? 'Solid Bands' : 'Gradient'}>
              <div className="grid grid-cols-3 gap-1 mb-2">
                {(['rainbow', 'viridis', 'inferno'] as ColorMapId[]).map((cm) => (
                  <button
                    key={cm}
                    type="button"
                    onClick={() => props.onChangeColorMap(cm)}
                    className={btnCls(props.colorMap === cm)}
                  >
                    {cm === 'rainbow' ? 'Rainbow' : cm === 'viridis' ? 'Viridis' : 'Thermal'}
                  </button>
                ))}
              </div>
              <div className="h-2.5 w-full flex border border-[#141517] mb-2">
                {COLOR_PALETTES[props.colorMap].bandsTopToBottom
                  .slice()
                  .reverse()
                  .map((hex, i) => (
                    <div key={hex + i} className="flex-1 h-full" style={{ backgroundColor: hex }} />
                  ))}
              </div>
              <div className="grid grid-cols-2 gap-1">
                <button
                  type="button"
                  onClick={props.onToggleDiscreteBands}
                  className={btnCls(props.discreteBands)}
                >
                  {props.discreteBands ? 'Solid Bands' : 'Smooth Grad'}
                </button>
                <button
                  type="button"
                  onClick={props.onToggleContour}
                  className={btnCls(props.showContour)}
                >
                  {props.showContour ? 'Contour: ON' : 'Solid Steel'}
                </button>
              </div>
            </Card>

            <Card
              title="Viewport Background"
              rightLabel={props.viewportBg.startsWith('gradient') ? 'Gradient' : 'Solid'}
            >
              <div className="grid grid-cols-2 gap-1 mb-1.5">
                <button
                  type="button"
                  onClick={() => props.onChangeViewportBg('gradient-steel')}
                  className={btnCls(props.viewportBg === 'gradient-steel')}
                >
                  Steel Gradient
                </button>
                <button
                  type="button"
                  onClick={() => props.onChangeViewportBg('gradient-graphite')}
                  className={btnCls(props.viewportBg === 'gradient-graphite')}
                >
                  Graphite Grad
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

            <Card title="Deformation & Regional Readout" rightLabel={`${props.deformScale.toFixed(1)}x`}>
              <div className="grid grid-cols-4 gap-1 mb-2">
                {[1.0, 2.0, 5.0, 10.0].map((scale) => (
                  <button
                    key={scale}
                    type="button"
                    onClick={() => props.onChangeDeformScale(scale)}
                    className={btnCls(Math.abs(props.deformScale - scale) < 0.01)}
                  >
                    {scale}x
                  </button>
                ))}
              </div>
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
              <KVRow label="Core Axis" value={`${coreVal.toFixed(2)} ${fieldMeta.unit}`} />
              <KVRow label="R5 Fillet" value={`${filletVal.toFixed(2)} ${fieldMeta.unit}`} />
              <KVRow label="Outer Skin" value={`${skinVal.toFixed(2)} ${fieldMeta.unit}`} />
              <KVRow label="Base Plane" value={`${baseVal.toFixed(2)} ${fieldMeta.unit}`} />
            </Card>
          </>
        )}

        {props.activeTab === 'probes' && (
          <>
            <Card title="Query Mode & Picking" rightLabel={props.probeArmed ? 'Armed' : 'Shift+Click'}>
              <div className="grid grid-cols-3 gap-1 mb-2">
                {(
                  [
                    { id: 'nodes', label: 'Nodes' },
                    { id: 'elements', label: 'Elements' },
                    { id: 'path', label: 'Path Plot' },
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
                label={fieldMeta.shortName}
                value={
                  props.cursor.active
                    ? `${props.cursor.scalarValue.toFixed(2)} ${fieldMeta.unit}`
                    : '-'
                }
              />
            </Card>

            <Card title="Active Probe Callouts" rightLabel={`${props.probes.length} Items`}>
              <div className="space-y-1 max-h-36 overflow-y-auto cae-scroll">
                {props.probes.map((p) => {
                  const val = scalarFromNormalized(p.scalarNorm, props.activeField);
                  return (
                    <div
                      key={p.id}
                      className="p-1.5 bg-[#26282b] border border-[#34373d] tabular-nums text-[9.5px]"
                    >
                      <div className="text-[#e6e8ec] font-semibold truncate">{p.label}</div>
                      <div className="flex justify-between text-[#92969f] mt-0.5">
                        <span>
                          #{p.nodeId} ({p.engPos[2].toFixed(0)} mm)
                        </span>
                        <span className="text-[#d8dbe0]">
                          {val.toFixed(1)} {fieldMeta.unit}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={props.onClearUserProbes}
                className="mt-2 w-full py-1 bg-[#2b2d30] border border-[#3e4147] text-[#c8ccd2] hover:bg-[#34373d] hover:text-white tabular-nums text-[10px]"
              >
                Clear User Probes
              </button>
            </Card>

            <Card title="Export & Reporting" rightLabel="CSV / PNG">
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={props.onExportCsv}
                  className="w-full py-1 bg-[#2b2d30] border border-[#3e4147] text-[#d8dbe0] hover:bg-[#38557a] hover:text-white tabular-nums text-[10px]"
                >
                  Export Nodal Probes (.csv)
                </button>
                <button
                  type="button"
                  onClick={props.onExportPng}
                  className="w-full py-1 bg-[#2b2d30] border border-[#3e4147] text-[#d8dbe0] hover:bg-[#38557a] hover:text-white tabular-nums text-[10px]"
                >
                  Capture Viewport Snapshot (.png)
                </button>
                <button
                  type="button"
                  onClick={props.onExportLogs}
                  className="w-full py-1 bg-[#2b2d30] border border-[#3e4147] text-[#d8dbe0] hover:bg-[#38557a] hover:text-white tabular-nums text-[10px]"
                >
                  Save Solver Log (.log)
                </button>
              </div>
            </Card>
          </>
        )}
      </div>
    </div>
  );
};
