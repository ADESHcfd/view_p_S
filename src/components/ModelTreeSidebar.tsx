import React, { useState } from 'react';
import {
  Activity,
  Anchor,
  Box,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Cpu,
  FileCode2,
  Flame,
  Gauge,
  PanelLeftClose,
  PanelLeftOpen,
  Shapes,
  SlidersHorizontal,
  Thermometer,
  Waves,
} from 'lucide-react';
import {
  MODEL_MATERIAL_PROPS,
  MODEL_SPECS,
} from '../cae/physicsData';
import {
  AnalysisSettingsState,
  BoundaryConditionState,
  ConstitutiveMode,
  GarofaloCreepState,
  JmakParamsState,
  ModelId,
  RunStatus,
  ScalarMaterialState,
  TreeSelectionId,
} from '../cae/types';

interface ModelTreeSidebarProps {
  open: boolean;
  modelId: ModelId;
  selectedTreeItem: TreeSelectionId;
  constitutiveMode: ConstitutiveMode;
  scalarMaterial: ScalarMaterialState;
  creepState: GarofaloCreepState;
  jmakState: JmakParamsState;
  analysisState: AnalysisSettingsState;
  bcState: BoundaryConditionState;
  runStatus: RunStatus;
  onToggleOpen: () => void;
  onSelectTreeItem: (id: TreeSelectionId) => void;
}

export const ModelTreeSidebar: React.FC<ModelTreeSidebarProps> = ({
  open,
  modelId,
  selectedTreeItem,
  constitutiveMode,
  scalarMaterial,
  creepState,
  jmakState,
  analysisState,
  bcState,
  runStatus,
  onToggleOpen,
  onSelectTreeItem,
}) => {
  const [materialExpanded, setMaterialExpanded] = useState(true);
  const spec = MODEL_SPECS[modelId];
  const matProps = MODEL_MATERIAL_PROPS[modelId];

  if (!open) {
    return (
      <div className="w-7 bg-[var(--cae-panel-bg)] border-r border-[var(--cae-border-seam)] flex flex-col items-center py-2 shrink-0 select-none z-20">
        <button
          type="button"
          onClick={onToggleOpen}
          title="Expand Pipeline Sidebar"
          className="text-[var(--cae-text-sub)] hover:text-[var(--cae-text-bright)] p-1"
        >
          <PanelLeftOpen size={14} strokeWidth={1.6} />
        </button>
      </div>
    );
  }

  const sectionCardCls = (active: boolean) =>
    `w-full text-left px-2 py-1.5 border transition-none ${
      active
        ? 'bg-[var(--cae-accent-bg)] border-[var(--cae-accent-border)] text-white'
        : 'bg-[var(--cae-btn-bg)] border-[var(--cae-border-card)] hover:bg-[var(--cae-btn-hover)] text-[var(--cae-text-bright)]'
    }`;

  const rowCls = (selected: boolean) =>
    `w-full text-left flex items-center gap-1.5 py-0.5 px-1.5 ${
      selected
        ? 'bg-[var(--cae-accent-bg)] text-white font-semibold'
        : 'hover:bg-[var(--cae-row-hover)] text-[var(--cae-text-body)]'
    }`;

  const isFileSelected = selectedTreeItem === 'inputs-files';
  const isMaterialSelected =
    selectedTreeItem === 'inputs-root' ||
    selectedTreeItem === 'inputs-alloy' ||
    selectedTreeItem === 'inputs-tref' ||
    selectedTreeItem === 'inputs-elastic' ||
    selectedTreeItem === 'inputs-plastic' ||
    selectedTreeItem === 'inputs-creep' ||
    selectedTreeItem === 'inputs-thermal' ||
    selectedTreeItem === 'inputs-jmak' ||
    selectedTreeItem === 'materials';

  return (
    <div className="w-60 bg-[var(--cae-panel-bg)] border-r border-[var(--cae-border-seam)] flex flex-col shrink-0 select-none z-20">
      {/* Header bar */}
      <div className="h-6 bg-[var(--cae-card-hdr)] border-b border-[var(--cae-border-seam)] flex items-center justify-between px-2 font-semibold text-[11px] text-[var(--cae-text-main)] shrink-0">
        <span>Pipeline Navigation</span>
        <button
          className="text-[var(--cae-text-muted)] hover:text-[var(--cae-text-bright)]"
          type="button"
          title="Collapse Pipeline Sidebar"
          onClick={onToggleOpen}
        >
          <PanelLeftClose size={13} strokeWidth={1.6} />
        </button>
      </div>

      {/* Scrollable Navigation Sections */}
      <div className="flex-1 overflow-y-auto cae-scroll p-1.5 text-[11px] text-[var(--cae-text-body)] space-y-1.5 leading-snug">
        {/* 1A: FILE SETTINGS */}
        <div>
          <button
            type="button"
            onClick={() => onSelectTreeItem('inputs-files')}
            className={sectionCardCls(isFileSelected)}
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-semibold text-[11px]">
                <FileCode2 size={13} strokeWidth={1.7} className="shrink-0" />
                <span>File Settings</span>
              </span>
              <span className="text-[9px] tabular-nums opacity-80">.frd / .inp</span>
            </div>
            <div
              className={`mt-0.5 text-[9.5px] pl-4 ${
                isFileSelected ? 'text-[var(--cae-accent-subtext)]' : 'text-[var(--cae-text-muted)]'
              }`}
            >
              After loading geom and file name
            </div>
          </button>
        </div>

        {/* 1B: MATERIAL PROPERTIES (Collapsible) */}
        <div>
          <div className={sectionCardCls(isMaterialSelected)}>
            <div className="flex items-center justify-between gap-1">
              <button
                type="button"
                onClick={() => {
                  if (isMaterialSelected) {
                    setMaterialExpanded((v) => !v);
                  } else {
                    setMaterialExpanded(true);
                    onSelectTreeItem('inputs-alloy');
                  }
                }}
                className="flex-1 text-left min-w-0"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="flex items-center gap-1.5 font-semibold text-[11px] min-w-0">
                    <Shapes size={13} strokeWidth={1.7} className="shrink-0" />
                    <span className="truncate">Material Properties</span>
                  </span>
                  <span className="text-[9px] tabular-nums opacity-80 shrink-0">
                    {scalarMaterial.preset}
                  </span>
                </div>
                <div
                  className={`mt-0.5 text-[9.5px] pl-4 ${
                    isMaterialSelected
                      ? 'text-[var(--cae-accent-subtext)]'
                      : 'text-[var(--cae-text-muted)]'
                  }`}
                >
                  {constitutiveMode === 'linear'
                    ? 'Linear Elastic'
                    : constitutiveMode === 'bilinear'
                    ? '7-Pt Bilinear + Creep'
                    : '13-Pt Multilinear + Creep'}
                </div>
              </button>
              <button
                type="button"
                aria-label={
                  materialExpanded
                    ? 'Collapse Material Properties'
                    : 'Expand Material Properties'
                }
                title={
                  materialExpanded
                    ? 'Collapse Material Properties'
                    : 'Expand Material Properties'
                }
                onClick={(e) => {
                  e.stopPropagation();
                  setMaterialExpanded((v) => !v);
                }}
                className="p-1 shrink-0 opacity-80 hover:opacity-100"
              >
                {materialExpanded ? (
                  <ChevronDown size={13} strokeWidth={1.8} />
                ) : (
                  <ChevronRight size={13} strokeWidth={1.8} />
                )}
              </button>
            </div>
          </div>

          {/* Sub-sections inside Material Properties */}
          {materialExpanded && (
            <div className="pl-2.5 mt-1 space-y-0.5 border-l border-[var(--cae-border-subtle)] ml-2">
              <button
                type="button"
                onClick={() => onSelectTreeItem('inputs-tref')}
                className={rowCls(selectedTreeItem === 'inputs-tref')}
              >
                <Thermometer size={11.5} strokeWidth={1.6} className="opacity-75 shrink-0" />
                <span className="truncate">
                  T Reference ({scalarMaterial.tref.toFixed(0)} degC)
                </span>
              </button>
              <button
                type="button"
                onClick={() => onSelectTreeItem('inputs-elastic')}
                className={rowCls(selectedTreeItem === 'inputs-elastic')}
              >
                <Box size={11.5} strokeWidth={1.6} className="opacity-75 shrink-0" />
                <span className="truncate">Elasticity &amp; Curve Tables</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectTreeItem('inputs-creep')}
                className={rowCls(selectedTreeItem === 'inputs-creep')}
              >
                <Gauge size={11.5} strokeWidth={1.6} className="opacity-75 shrink-0" />
                <span className="truncate">
                  Garofalo Creep ({constitutiveMode !== 'linear' && creepState.enabled ? '*VISCO' : 'Off'})
                </span>
              </button>
              <button
                type="button"
                onClick={() => onSelectTreeItem('inputs-thermal')}
                className={rowCls(selectedTreeItem === 'inputs-thermal')}
              >
                <Waves size={11.5} strokeWidth={1.6} className="opacity-75 shrink-0" />
                <span className="truncate">
                  Thermal k / Cp ({analysisState.couplingMode})
                </span>
              </button>
              <button
                type="button"
                onClick={() => onSelectTreeItem('inputs-jmak')}
                className={rowCls(selectedTreeItem === 'inputs-jmak')}
              >
                <Flame size={11.5} strokeWidth={1.6} className="opacity-75 shrink-0" />
                <span className="truncate">
                  JMAK Kinetics ({jmakState.useTtt ? 'TTT Model' : 'Arrhenius'})
                </span>
              </button>
            </div>
          )}
        </div>

        {/* 1C: BOUNDARY CONDITIONS (Below Material Properties) */}
        <div>
          <button
            type="button"
            onClick={() => onSelectTreeItem('bc-controls')}
            className={sectionCardCls(selectedTreeItem === 'bc-controls')}
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-semibold text-[11px]">
                <Anchor size={13} strokeWidth={1.7} className="shrink-0" />
                <span>Boundary Conditions</span>
              </span>
              <span className="text-[9px] tabular-nums opacity-80">
                {bcState.customItems.length} BCs
              </span>
            </div>
            <div
              className={`mt-0.5 text-[9.5px] pl-4 ${
                selectedTreeItem === 'bc-controls'
                  ? 'text-[var(--cae-accent-subtext)]'
                  : 'text-[var(--cae-text-muted)]'
              }`}
            >
              {bcState.selectionMode === 'auto'
                ? `Auto (${bcState.fixtureAxis}-Axis)`
                : `3-2-1 NSETs (${bcState.fixtureAxis}-Axis)`}
            </div>
          </button>
        </div>

        {/* 1D: ANALYSIS SETTINGS */}
        <div>
          <button
            type="button"
            onClick={() => onSelectTreeItem('analysis-settings')}
            className={sectionCardCls(selectedTreeItem === 'analysis-settings')}
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-semibold text-[11px]">
                <SlidersHorizontal size={13} strokeWidth={1.7} className="shrink-0" />
                <span>Analysis Settings</span>
              </span>
              <span className="text-[9px] tabular-nums opacity-80">
                *{analysisState.stepType}
              </span>
            </div>
            <div
              className={`mt-0.5 text-[9.5px] pl-4 ${
                selectedTreeItem === 'analysis-settings'
                  ? 'text-[var(--cae-accent-subtext)]'
                  : 'text-[var(--cae-text-muted)]'
              }`}
            >
              {analysisState.couplingMode} | dt={analysisState.initialInc} s
            </div>
          </button>
        </div>

        {/* 1E: PARALLELISATION */}
        <div>
          <button
            type="button"
            onClick={() => onSelectTreeItem('parallel-settings')}
            className={sectionCardCls(selectedTreeItem === 'parallel-settings')}
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-semibold text-[11px]">
                <Cpu size={13} strokeWidth={1.7} className="shrink-0" />
                <span>Parallelisation</span>
              </span>
              <span className="text-[9px] tabular-nums opacity-80">
                {analysisState.threads}T
              </span>
            </div>
            <div
              className={`mt-0.5 text-[9.5px] pl-4 ${
                selectedTreeItem === 'parallel-settings'
                  ? 'text-[var(--cae-accent-subtext)]'
                  : 'text-[var(--cae-text-muted)]'
              }`}
            >
              {analysisState.matrixSolver} | {analysisState.matrixStorage}
            </div>
          </button>
        </div>

        {/* 1F: VERIFY SETTINGS */}
        <div>
          <button
            type="button"
            onClick={() => onSelectTreeItem('verify-settings')}
            className={sectionCardCls(selectedTreeItem === 'verify-settings')}
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-semibold text-[11px]">
                <CheckCircle2 size={13} strokeWidth={1.7} className="shrink-0" />
                <span>Verify Settings</span>
              </span>
              <span className="text-[9px] tabular-nums opacity-80">.inp</span>
            </div>
            <div
              className={`mt-0.5 text-[9.5px] pl-4 ${
                selectedTreeItem === 'verify-settings'
                  ? 'text-[var(--cae-accent-subtext)]'
                  : 'text-[var(--cae-text-muted)]'
              }`}
            >
              Deck Parameter Audit
            </div>
          </button>
        </div>

        {/* 1G: RUN MONITOR */}
        <div>
          <button
            type="button"
            onClick={() => onSelectTreeItem('run-monitor')}
            className={sectionCardCls(selectedTreeItem === 'run-monitor')}
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-semibold text-[11px]">
                <Activity size={13} strokeWidth={1.7} className="shrink-0" />
                <span>Run Monitor</span>
              </span>
              <span className="text-[9px] tabular-nums opacity-80">
                {runStatus}
              </span>
            </div>
            <div
              className={`mt-0.5 text-[9.5px] pl-4 ${
                selectedTreeItem === 'run-monitor'
                  ? 'text-[var(--cae-accent-subtext)]'
                  : 'text-[var(--cae-text-muted)]'
              }`}
            >
              Pipeline Execution &amp; STA/CVG
            </div>
          </button>
        </div>
      </div>

      {/* Bottom Summary Inspector */}
      <div className="h-40 border-t border-[var(--cae-border-seam)] bg-[var(--cae-card-bg)] flex flex-col p-2 shrink-0">
        <div className="text-[10px] font-semibold text-[var(--cae-text-soft)] pb-1 border-b border-[var(--cae-border-subtle)] mb-1.5 flex justify-between">
          <span>
            {selectedTreeItem.startsWith('inputs') || selectedTreeItem === 'materials'
              ? 'Material & Deck Summary'
              : selectedTreeItem === 'surf-quench'
              ? 'Surface Film Condition'
              : selectedTreeItem === 'bc-fixity'
              ? 'Boundary Fixity'
              : 'Mesh & Geometry Summary'}
          </span>
          <span className="text-[var(--cae-text-faint)] font-normal">MM_TON_S_C</span>
        </div>

        {selectedTreeItem.startsWith('inputs') || selectedTreeItem === 'materials' ? (
          <div className="grid grid-cols-2 gap-y-0.5 tabular-nums text-[10px] text-[var(--cae-text-main)]">
            <span className="text-[var(--cae-text-dim)]">Alloy / Model:</span>
            <span className="font-semibold truncate">
              {scalarMaterial.preset} ({constitutiveMode})
            </span>
            <span className="text-[var(--cae-text-dim)]">T Reference:</span>
            <span>{scalarMaterial.tref.toFixed(1)} degC</span>
            <span className="text-[var(--cae-text-dim)]">E Modulus:</span>
            <span>{scalarMaterial.E.toFixed(0)} MPa</span>
            <span className="text-[var(--cae-text-dim)]">Density:</span>
            <span>{scalarMaterial.density.toExponential(1)} t/mm3</span>
            <span className="text-[var(--cae-text-dim)]">Beta:</span>
            <span>{scalarMaterial.beta.toFixed(4)} /X</span>
            <span className="text-[var(--cae-text-dim)]">Visco Creep:</span>
            <span>
              {constitutiveMode !== 'linear' && creepState.enabled
                ? `ON (n=${creepState.c3})`
                : 'OFF'}
            </span>
          </div>
        ) : selectedTreeItem === 'surf-quench' ? (
          <div className="grid grid-cols-2 gap-y-0.5 tabular-nums text-[10px] text-[var(--cae-text-main)]">
            <span className="text-[var(--cae-text-dim)]">Surface Set:</span>
            <span className="font-semibold truncate">SURF_QUENCH_EXT</span>
            <span className="text-[var(--cae-text-dim)]">Condition:</span>
            <span>*FILM Convective</span>
            <span className="text-[var(--cae-text-dim)]">HTC Coeff:</span>
            <span>{matProps.htcCoeffWm2K.toLocaleString()} W/m2.K</span>
            <span className="text-[var(--cae-text-dim)]">Sink Temp:</span>
            <span>+25.0 degC</span>
            <span className="text-[var(--cae-text-dim)]">Wetted Area:</span>
            <span>{matProps.wettedAreaMm2.toLocaleString()} mm2</span>
            <span className="text-[var(--cae-text-dim)]">Faces:</span>
            <span>{matProps.quadFaces.toLocaleString()} Quad4</span>
          </div>
        ) : selectedTreeItem === 'bc-fixity' ? (
          <div className="grid grid-cols-2 gap-y-0.5 tabular-nums text-[10px] text-[var(--cae-text-main)]">
            <span className="text-[var(--cae-text-dim)]">BC Name:</span>
            <span className="font-semibold truncate">BC_BASE_FIXITY</span>
            <span className="text-[var(--cae-text-dim)]">Type:</span>
            <span>*BOUNDARY Disp</span>
            <span className="text-[var(--cae-text-dim)]">DOF UY:</span>
            <span>0.000 mm (Fixed)</span>
            <span className="text-[var(--cae-text-dim)]">Node Set:</span>
            <span>NSET_BASE_Z0</span>
            <span className="text-[var(--cae-text-dim)]">Constrained:</span>
            <span>{matProps.constrainedNodes.toLocaleString()} Nodes</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-y-0.5 tabular-nums text-[10px] text-[var(--cae-text-main)]">
            <span className="text-[var(--cae-text-dim)]">Part Name:</span>
            <span className="font-semibold truncate">{spec.partName}</span>
            <span className="text-[var(--cae-text-dim)]">Element Type:</span>
            <span>Hex8 (C3D8R)</span>
            <span className="text-[var(--cae-text-dim)]">Elements:</span>
            <span>{spec.elementsCount.toLocaleString()}</span>
            <span className="text-[var(--cae-text-dim)]">Nodes:</span>
            <span>{spec.nodesCount.toLocaleString()}</span>
            <span className="text-[var(--cae-text-dim)]">Min Jacobian:</span>
            <span>{spec.minJacobian.toFixed(3)}</span>
          </div>
        )}
      </div>
    </div>
  );
};
