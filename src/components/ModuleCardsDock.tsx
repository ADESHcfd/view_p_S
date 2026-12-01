import React from 'react';
import {
  PanelRightClose,
  PanelRightOpen,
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
  ColorMapId,
  CursorReadout,
  FieldId,
  ModelId,
  ProbeCallout,
  ProbeMode,
  RenderMode,
  TreeSelectionId,
  ViewportBgMode,
} from '../cae/types';

export type InspectorTabId =
  | 'fields'
  | 'mesh'
  | 'step'
  | 'materials'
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
  { id: 'fields', label: 'Fields' },
  { id: 'mesh', label: 'Mesh' },
  { id: 'step', label: 'Step' },
  { id: 'materials', label: 'Material' },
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
      <div className="w-7 bg-[#25272a] border-l border-[#18191b] flex flex-col items-center py-2 shrink-0 select-none z-20">
        <button
          type="button"
          onClick={props.onToggleOpen}
          title="Expand Properties & Cards Dock"
          className="text-[#a4a8b0] hover:text-white p-1"
        >
          <PanelRightOpen size={14} strokeWidth={1.6} />
        </button>
      </div>
    );
  }

  // Live computed field samples for the current step time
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

  return (
    <div className="w-72 bg-[#25272a] border-l border-[#18191b] flex flex-col shrink-0 select-none z-20">
      {/* Dock header */}
      <div className="h-6 bg-[#2b2d30] border-b border-[#18191b] flex items-center justify-between px-2 font-semibold text-[11px] text-[#d8dbe0] shrink-0">
        <span>Workbench Inspector</span>
        <button
          className="text-[#92969f] hover:text-white"
          type="button"
          title="Collapse Workbench Inspector"
          onClick={props.onToggleOpen}
        >
          <PanelRightClose size={13} strokeWidth={1.6} />
        </button>
      </div>

      {/* Horizontal Tab Strip */}
      <div className="flex bg-[#202225] border-b border-[#18191b] shrink-0">
        {TABS.map((tab) => {
          const active = props.activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => props.onSelectTab(tab.id)}
              className={`flex-1 py-1.5 text-[10.5px] border-r border-[#18191b] last:border-r-0 ${
                active
                  ? 'bg-[#2b2d30] text-white font-semibold border-t-2 border-t-[#5c7ea8]'
                  : 'text-[#92969f] hover:bg-[#27292d] hover:text-[#d8dbe0]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Cards Body */}
      <div className="flex-1 overflow-y-auto cae-scroll p-2 space-y-2">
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

            <Card title="Deformation & Section Cut" rightLabel={`${props.deformScale.toFixed(1)}x`}>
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
              <div className="grid grid-cols-2 gap-1">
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
            </Card>

            <Card title="Regional Field Readout" rightLabel={`t=${props.currentTime.toFixed(2)}s`}>
              <KVRow label="Core Axis" value={`${coreVal.toFixed(2)} ${fieldMeta.unit}`} />
              <KVRow label="R5 Fillet" value={`${filletVal.toFixed(2)} ${fieldMeta.unit}`} />
              <KVRow label="Outer Skin" value={`${skinVal.toFixed(2)} ${fieldMeta.unit}`} />
              <KVRow label="Base Plane" value={`${baseVal.toFixed(2)} ${fieldMeta.unit}`} />
              <KVRow
                label="Core-Skin Delta"
                value={`${Math.abs(coreVal - skinVal).toFixed(2)} ${fieldMeta.unit}`}
              />
            </Card>
          </>
        )}

        {props.activeTab === 'mesh' && (
          <>
            <Card title="Mesh Topology & Quality" rightLabel="C3D8R">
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
                Run Jacobian Check
              </button>
            </Card>

            <Card title="Viewport Display Mode" rightLabel={props.renderMode}>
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
              <div className="grid grid-cols-2 gap-1">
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
              <div className="grid grid-cols-2 gap-1 mt-1">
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
              <KVRow label="Bath Sink" value="+25.0 deg C" />
              <KVRow label="Wetted Area" value={`${mat.wettedAreaMm2.toLocaleString()} mm2`} />
              <KVRow label="Boundary Faces" value={`${mat.quadFaces.toLocaleString()} Quad4`} />
              <button
                type="button"
                onClick={() =>
                  props.onSelectTreeItem(
                    props.selectedTreeItem === 'surf-quench' ? 'field-NT11' : 'surf-quench'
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
                    props.selectedTreeItem === 'bc-fixity' ? 'field-NT11' : 'bc-fixity'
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
            <Card title="Transient Quench Playback" rightLabel={`Frame ${props.activeFrameIndex}`}>
              <KVRow label="Step Name" value="Step-1: Quench_Transient" />
              <KVRow label="Elapsed Time" value={`${props.currentTime.toFixed(3)} / 12.500 s`} />
              <div className="w-full h-2 bg-[#181a1d] border border-[#34373d] my-2">
                <div
                  className="h-full bg-[#5c7ea8]"
                  style={{ width: `${Math.min(100, Math.max(0, props.timeNorm * 100))}%` }}
                />
              </div>
              <div className="grid grid-cols-3 gap-1">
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
            </Card>

            <Card title="Solution Time Increments" rightLabel="5 Frames">
              <div className="space-y-1">
                {SIMULATION_FRAMES.map((frame) => {
                  const active = frame.index === props.activeFrameIndex;
                  return (
                    <button
                      key={frame.index}
                      type="button"
                      onClick={() => props.onSelectFrame(frame.index)}
                      className={`w-full flex items-center justify-between px-2 py-1 tabular-nums text-[10px] border ${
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

            <Card title="Thermal Boundary Parameters" rightLabel="Quench">
              <KVRow label="Initial Solvus" value={`+${mat.solvusTempC.toFixed(1)} deg C`} />
              <KVRow label="Bath Sink Temp" value="+25.0 deg C" />
              <KVRow label="Film Coeff" value={`${mat.htcCoeffWm2K.toLocaleString()} W/m2.K`} />
              <KVRow label="Peak Cooling Rate" value="-142.0 C/s" />
            </Card>

            <Card title="Solver & Convergence Control" rightLabel="NLGEOM">
              <KVRow label="Procedure" value="Coupled Temp-Disp" />
              <KVRow label="NLGEOM" value="ON" />
              <KVRow label="Init / Max dT" value="0.050 / 0.250 s" />
              <KVRow label="Residual Tol" value="5.00E-03" />
              <KVRow label="Status" value="Converged" />
            </Card>
          </>
        )}

        {props.activeTab === 'materials' && (
          <>
            <Card title="Active Model & Alloy" rightLabel={mat.alloy}>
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
              <KVRow label="Alloy Spec" value={mat.alloy} />
              <KVRow label="Density" value={`${mat.densityKgM3.toLocaleString()} kg/m3`} />
              <KVRow label="Solvus Ref" value={`${mat.solvusTempC.toFixed(1)} deg C`} />
              <KVRow label="Height / OD" value={`${spec.heightMm} / ${spec.outerRadiusMm * 2} mm`} />
            </Card>

            <Card title="Elastic-Plastic Constants" rightLabel="Mechanical">
              <KVRow label="Young's Modulus E" value={`${mat.modulusGpa.toFixed(1)} GPa`} />
              <KVRow label="Poisson Ratio nu" value={mat.poisson.toFixed(3)} />
              <KVRow label="Yield Stress (25C)" value={`${mat.yieldMpa.toLocaleString()} MPa`} />
              <KVRow label="Thermal Exp alpha" value={`${mat.expansionPerK} /K`} />
            </Card>

            <Card title="Thermal Transport Properties" rightLabel="Fourier">
              <KVRow label="Conductivity k" value={`${mat.conductivityWmK.toFixed(1)} W/(m.K)`} />
              <KVRow label="Specific Heat cp" value={`${mat.specificHeatJKgK} J/(kg.K)`} />
              <KVRow label="Diffusivity alpha" value={`${mat.diffusivityMm2s.toFixed(2)} mm2/s`} />
              <KVRow label="Surface Emissivity" value={mat.emissivity.toFixed(2)} />
            </Card>

            <Card title="JMAK Phase Kinetics (SDV1)" rightLabel="Avrami">
              <KVRow label="Pre-Exp k_0" value={mat.jmakK0} />
              <KVRow label="Avrami Exp n" value={`${mat.avramiN.toFixed(2)} (DRX)`} />
              <KVRow label="Activation Q" value={`${mat.activationEnergyKjMol} kJ/mol`} />
              <button
                type="button"
                onClick={() => props.onSelectField('SDV1')}
                className={`mt-2 w-full py-1 tabular-nums text-[10px] border ${
                  props.activeField === 'SDV1'
                    ? 'bg-[#38557a] border-[#52739e] text-white'
                    : 'bg-[#2b2d30] border-[#3e4147] text-[#d8dbe0] hover:bg-[#34373d]'
                }`}
              >
                Plot SDV1 Fraction in 3D
              </button>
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
