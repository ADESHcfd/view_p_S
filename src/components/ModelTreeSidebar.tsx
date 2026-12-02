import React from 'react';
import {
  Anchor,
  Box,
  Crosshair,
  FileCode2,
  Flame,
  FolderOpen,
  Gauge,
  Layers,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Pause,
  Play,
  Shapes,
  Thermometer,
  Waves,
} from 'lucide-react';
import {
  FIELD_METADATA,
  formatSci,
  MODEL_MATERIAL_PROPS,
  MODEL_SPECS,
  SIMULATION_FRAMES,
} from '../cae/physicsData';
import {
  AnalysisSettingsState,
  ConstitutiveMode,
  FieldId,
  GarofaloCreepState,
  JmakParamsState,
  ModelId,
  ScalarMaterialState,
  TreeSelectionId,
} from '../cae/types';

interface ModelTreeSidebarProps {
  open: boolean;
  modelId: ModelId;
  activeField: FieldId;
  activeFrameIndex: number;
  isPlaying: boolean;
  cutaway: boolean;
  selectedTreeItem: TreeSelectionId;
  constitutiveMode: ConstitutiveMode;
  scalarMaterial: ScalarMaterialState;
  creepState: GarofaloCreepState;
  jmakState: JmakParamsState;
  analysisState: AnalysisSettingsState;
  onToggleOpen: () => void;
  onSelectTreeItem: (id: TreeSelectionId) => void;
  onSelectField: (field: FieldId) => void;
  onSelectFrame: (index: number) => void;
  onTogglePlay: () => void;
  onToggleCutaway: () => void;
}

export const ModelTreeSidebar: React.FC<ModelTreeSidebarProps> = ({
  open,
  modelId,
  activeField,
  activeFrameIndex,
  isPlaying,
  cutaway,
  selectedTreeItem,
  constitutiveMode,
  scalarMaterial,
  creepState,
  jmakState,
  analysisState,
  onToggleOpen,
  onSelectTreeItem,
  onSelectField,
  onSelectFrame,
  onTogglePlay,
  onToggleCutaway,
}) => {
  const spec = MODEL_SPECS[modelId];
  const fieldMeta = FIELD_METADATA[activeField];
  const matProps = MODEL_MATERIAL_PROPS[modelId];

  if (!open) {
    return (
      <div className="w-7 bg-[#25272a] border-r border-[#18191b] flex flex-col items-center py-2 shrink-0 select-none z-20">
        <button
          type="button"
          onClick={onToggleOpen}
          title="Expand Pipeline Sidebar"
          className="text-[#a4a8b0] hover:text-white p-1"
        >
          <PanelLeftOpen size={14} strokeWidth={1.6} />
        </button>
      </div>
    );
  }

  const sectionCardCls = (active: boolean) =>
    `w-full text-left px-2 py-1.5 border transition-none ${
      active
        ? 'bg-[#38557a] border-[#52739e] text-white'
        : 'bg-[#2c2f34] border-[#3a3d44] hover:bg-[#34373d] text-[#e6e8ec]'
    }`;

  const rowCls = (selected: boolean) =>
    `w-full text-left flex items-center gap-1.5 py-0.5 px-1.5 ${
      selected
        ? 'bg-[#38557a] text-white font-semibold'
        : 'hover:bg-[#313337] text-[#c8ccd2]'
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
    selectedTreeItem === 'materials';

  return (
    <div className="w-60 bg-[#25272a] border-r border-[#18191b] flex flex-col shrink-0 select-none z-20">
      {/* Header bar */}
      <div className="h-6 bg-[#2b2d30] border-b border-[#18191b] flex items-center justify-between px-2 font-semibold text-[11px] text-[#d8dbe0] shrink-0">
        <span>Pipeline Navigation</span>
        <button
          className="text-[#92969f] hover:text-white"
          type="button"
          title="Collapse Pipeline Sidebar"
          onClick={onToggleOpen}
        >
          <PanelLeftClose size={13} strokeWidth={1.6} />
        </button>
      </div>

      {/* Scrollable Navigation Sections */}
      <div className="flex-1 overflow-y-auto cae-scroll p-1.5 text-[11px] text-[#c8ccd2] space-y-1.5 leading-snug">
        {/* 1A: FILE SETTINGS (Top Left Entry Card matching blueprint sketch) */}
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
                isFileSelected ? 'text-[#dce6f2]' : 'text-[#92969f]'
              }`}
            >
              After loading geom and file name
            </div>
          </button>
        </div>

        {/* 1B: MATERIAL PROPERTIES (Second Left Entry Card matching blueprint sketch) */}
        <div>
          <button
            type="button"
            onClick={() => onSelectTreeItem('inputs-alloy')}
            className={sectionCardCls(isMaterialSelected)}
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-semibold text-[11px]">
                <Shapes size={13} strokeWidth={1.7} className="shrink-0" />
                <span>Material Properties</span>
              </span>
              <span className="text-[9px] tabular-nums opacity-80">
                {scalarMaterial.preset}
              </span>
            </div>
            <div
              className={`mt-0.5 text-[9.5px] pl-4 ${
                isMaterialSelected ? 'text-[#dce6f2]' : 'text-[#92969f]'
              }`}
            >
              {constitutiveMode === 'linear'
                ? 'Linear Elastic'
                : constitutiveMode === 'bilinear'
                ? '7-Pt Bilinear + Creep'
                : '13-Pt Multilinear + Creep'}
            </div>
          </button>

          {/* Sub-sections inside Material Properties */}
          <div className="pl-2.5 mt-1 space-y-0.5 border-l border-[#34373d] ml-2">
            <button
              type="button"
              onClick={() => onSelectTreeItem('inputs-tref')}
              className={rowCls(selectedTreeItem === 'inputs-tref')}
            >
              <Thermometer size={11.5} strokeWidth={1.6} className="text-[#92969f] shrink-0" />
              <span className="truncate">
                T Reference ({scalarMaterial.tref.toFixed(0)} degC)
              </span>
            </button>
            <button
              type="button"
              onClick={() => onSelectTreeItem('inputs-elastic')}
              className={rowCls(selectedTreeItem === 'inputs-elastic')}
            >
              <Box size={11.5} strokeWidth={1.6} className="text-[#92969f] shrink-0" />
              <span className="truncate">Elasticity &amp; Curve Tables</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectTreeItem('inputs-creep')}
              className={rowCls(selectedTreeItem === 'inputs-creep')}
            >
              <Gauge size={11.5} strokeWidth={1.6} className="text-[#92969f] shrink-0" />
              <span className="truncate">
                Garofalo Creep ({constitutiveMode !== 'linear' && creepState.enabled ? '*VISCO' : 'Off'})
              </span>
            </button>
            <button
              type="button"
              onClick={() => onSelectTreeItem('inputs-thermal')}
              className={rowCls(selectedTreeItem === 'inputs-thermal')}
            >
              <Waves size={11.5} strokeWidth={1.6} className="text-[#92969f] shrink-0" />
              <span className="truncate">
                Thermal k / Cp ({analysisState.couplingMode})
              </span>
            </button>
            <button
              type="button"
              onClick={() => onSelectTreeItem('inputs-jmak')}
              className={rowCls(selectedTreeItem === 'inputs-jmak')}
            >
              <Flame size={11.5} strokeWidth={1.6} className="text-[#92969f] shrink-0" />
              <span className="truncate">
                JMAK Kinetics ({jmakState.useTtt ? 'TTT Model' : 'Arrhenius'})
              </span>
            </button>
          </div>
        </div>

        {/* 2. MESH & BOUNDARY CONDITIONS */}
        <div className="pt-0.5">
          <button
            type="button"
            onClick={() => onSelectTreeItem('parts')}
            className={`w-full text-left flex items-center gap-1.5 py-1 px-1.5 ${
              selectedTreeItem === 'parts' || selectedTreeItem === 'model'
                ? 'bg-[#38557a] text-white font-semibold'
                : 'hover:bg-[#313337] text-[#e6e8ec] font-semibold'
            }`}
          >
            <FolderOpen size={12} strokeWidth={1.6} className="shrink-0" />
            <span className="truncate">Mesh &amp; BCs ({spec.partName})</span>
          </button>

          <div className="pl-2.5 mt-0.5 space-y-0.5 border-l border-[#34373d] ml-2">
            <button
              type="button"
              onClick={() => {
                onSelectTreeItem('set-core');
                onToggleCutaway();
              }}
              className={`w-full text-left flex items-center justify-between py-0.5 px-1.5 ${
                selectedTreeItem === 'set-core' || cutaway
                  ? 'bg-[#313337] text-[#e6e8ec]'
                  : 'hover:bg-[#313337] text-[#c8ccd2]'
              }`}
              title="Click to toggle 90 deg Core Cutaway Slice"
            >
              <span className="flex items-center gap-1.5 truncate">
                <Layers size={11.5} strokeWidth={1.6} className="text-[#92969f] shrink-0" />
                <span className="truncate">Set: SET_HEX8_CORE</span>
              </span>
              <span className="text-[9px] tabular-nums text-[#92969f]">
                {cutaway ? 'SLICE' : 'FULL'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onSelectTreeItem('surf-quench')}
              className={rowCls(selectedTreeItem === 'surf-quench')}
            >
              <Waves size={11.5} strokeWidth={1.6} className="text-[#92969f] shrink-0" />
              <span className="truncate">Surface: SURF_QUENCH_EXT</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectTreeItem('bc-fixity')}
              className={rowCls(selectedTreeItem === 'bc-fixity')}
            >
              <Anchor size={11.5} strokeWidth={1.6} className="text-[#92969f] shrink-0" />
              <span className="truncate">BC: BC_BASE_FIXITY (UY=0)</span>
            </button>
          </div>
        </div>

        {/* 3. ANALYSIS SETTINGS & STEP */}
        <div>
          <div
            className={`flex items-center justify-between py-1 px-1.5 ${
              selectedTreeItem === 'step'
                ? 'bg-[#38557a] text-white'
                : 'hover:bg-[#313337] text-[#e6e8ec]'
            }`}
          >
            <button
              type="button"
              onClick={() => onSelectTreeItem('step')}
              className="flex items-center gap-1.5 text-left flex-1 truncate font-semibold"
            >
              <Gauge size={12} strokeWidth={1.6} className="shrink-0" />
              <span className="truncate">
                Analysis ({analysisState.nlgeom ? 'NLGEOM ' : ''}
                {constitutiveMode !== 'linear' && creepState.enabled
                  ? '*VISCO'
                  : `*${analysisState.stepType}`})
              </span>
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              title={isPlaying ? 'Pause Transient Quench' : 'Play Transient Quench'}
              className="px-1 text-[#d8dbe0] hover:text-white"
            >
              {isPlaying ? <Pause size={11} strokeWidth={1.8} /> : <Play size={11} strokeWidth={1.8} />}
            </button>
          </div>

          <div className="pl-2.5 mt-0.5 space-y-0.5 tabular-nums text-[10px] text-[#92969f] border-l border-[#34373d] ml-2">
            {SIMULATION_FRAMES.map((frame) => {
              const active = frame.index === activeFrameIndex;
              return (
                <button
                  key={frame.index}
                  type="button"
                  onClick={() => onSelectFrame(frame.index)}
                  className={`w-full text-left flex items-center gap-1.5 py-0.5 px-1.5 hover:bg-[#313337] ${
                    active ? 'text-[#e6e8ec] font-semibold bg-[#2d3035]' : 'text-[#92969f]'
                  }`}
                >
                  <span className="w-2.5 text-center">{active ? '>' : '-'}</span>
                  <span>{frame.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. FIELD OUTPUTS & PROBES */}
        <div>
          <div className="pt-0.5 text-[10px] font-semibold text-[#92969f] px-1.5 flex items-center gap-1.5">
            <Crosshair size={11} strokeWidth={1.6} />
            <span>Field Outputs (Post)</span>
          </div>
          <div className="pl-2.5 mt-0.5 space-y-0.5 border-l border-[#34373d] ml-2">
            {(
              [
                { id: 'NT11', title: 'NT11 - Temperature' },
                { id: 'MISES', title: 'MISES - Von Mises' },
                { id: 'UMAG', title: 'UMAG - Displacement' },
                { id: 'SDV1', title: 'SDV1 - JMAK Fraction' },
              ] as { id: FieldId; title: string }[]
            ).map((f) => {
              const active = activeField === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    onSelectField(f.id);
                    onSelectTreeItem(`field-${f.id}` as TreeSelectionId);
                  }}
                  className={rowCls(active && selectedTreeItem === `field-${f.id}`)}
                >
                  <Palette size={11.5} strokeWidth={1.6} className="shrink-0 opacity-85" />
                  <span className={active ? 'font-semibold' : ''}>{f.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Summary Inspector */}
      <div className="h-40 border-t border-[#18191b] bg-[#202225] flex flex-col p-2 shrink-0">
        <div className="text-[10px] font-semibold text-[#b8bcc4] pb-1 border-b border-[#34373d] mb-1.5 flex justify-between">
          <span>
            {selectedTreeItem.startsWith('inputs') || selectedTreeItem === 'materials'
              ? 'Material & Deck Summary'
              : selectedTreeItem === 'surf-quench'
              ? 'Surface Film Condition'
              : selectedTreeItem === 'bc-fixity'
              ? 'Boundary Fixity'
              : 'Field Parameters'}
          </span>
          <span className="text-[#8a8e97] font-normal">MM_TON_S_C</span>
        </div>

        {selectedTreeItem.startsWith('inputs') || selectedTreeItem === 'materials' ? (
          <div className="grid grid-cols-2 gap-y-0.5 tabular-nums text-[10px] text-[#d8dbe0]">
            <span className="text-[#8e939c]">Alloy / Model:</span>
            <span className="font-semibold truncate">
              {scalarMaterial.preset} ({constitutiveMode})
            </span>
            <span className="text-[#8e939c]">T Reference:</span>
            <span>{scalarMaterial.tref.toFixed(1)} degC</span>
            <span className="text-[#8e939c]">E Modulus:</span>
            <span>{scalarMaterial.E.toFixed(0)} MPa</span>
            <span className="text-[#8e939c]">Density:</span>
            <span>{scalarMaterial.density.toExponential(1)} t/mm3</span>
            <span className="text-[#8e939c]">Beta:</span>
            <span>{scalarMaterial.beta.toFixed(4)} /X</span>
            <span className="text-[#8e939c]">Visco Creep:</span>
            <span>
              {constitutiveMode !== 'linear' && creepState.enabled
                ? `ON (n=${creepState.c3})`
                : 'OFF'}
            </span>
          </div>
        ) : selectedTreeItem === 'surf-quench' ? (
          <div className="grid grid-cols-2 gap-y-0.5 tabular-nums text-[10px] text-[#d8dbe0]">
            <span className="text-[#8e939c]">Surface Set:</span>
            <span className="font-semibold truncate">SURF_QUENCH_EXT</span>
            <span className="text-[#8e939c]">Condition:</span>
            <span>*FILM Convective</span>
            <span className="text-[#8e939c]">HTC Coeff:</span>
            <span>{matProps.htcCoeffWm2K.toLocaleString()} W/m2.K</span>
            <span className="text-[#8e939c]">Sink Temp:</span>
            <span>+25.0 degC</span>
            <span className="text-[#8e939c]">Wetted Area:</span>
            <span>{matProps.wettedAreaMm2.toLocaleString()} mm2</span>
            <span className="text-[#8e939c]">Faces:</span>
            <span>{matProps.quadFaces.toLocaleString()} Quad4</span>
          </div>
        ) : selectedTreeItem === 'bc-fixity' ? (
          <div className="grid grid-cols-2 gap-y-0.5 tabular-nums text-[10px] text-[#d8dbe0]">
            <span className="text-[#8e939c]">BC Name:</span>
            <span className="font-semibold truncate">BC_BASE_FIXITY</span>
            <span className="text-[#8e939c]">Type:</span>
            <span>*BOUNDARY Disp</span>
            <span className="text-[#8e939c]">DOF UY:</span>
            <span>0.000 mm (Fixed)</span>
            <span className="text-[#8e939c]">Node Set:</span>
            <span>NSET_BASE_Z0</span>
            <span className="text-[#8e939c]">Constrained:</span>
            <span>{matProps.constrainedNodes.toLocaleString()} Nodes</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-y-0.5 tabular-nums text-[10px] text-[#d8dbe0]">
            <span className="text-[#8e939c]">Variable:</span>
            <span className="font-semibold">{fieldMeta.shortName}</span>
            <span className="text-[#8e939c]">Unit:</span>
            <span>{fieldMeta.unitLabel}</span>
            <span className="text-[#8e939c]">Domain Min:</span>
            <span>{formatSci(fieldMeta.min)}</span>
            <span className="text-[#8e939c]">Domain Max:</span>
            <span>{formatSci(fieldMeta.max)}</span>
            <span className="text-[#8e939c]">Interpolation:</span>
            <span>{fieldMeta.interpolation}</span>
          </div>
        )}
      </div>
    </div>
  );
};
