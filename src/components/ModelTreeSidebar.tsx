import React from 'react';
import {
  Anchor,
  Box,
  FolderOpen,
  Gauge,
  Layers,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Pause,
  Play,
  Shapes,
  Waves,
} from 'lucide-react';
import {
  FIELD_METADATA,
  formatSci,
  MODEL_SPECS,
  SIMULATION_FRAMES,
} from '../cae/physicsData';
import { FieldId, ModelId, TreeSelectionId } from '../cae/types';

interface ModelTreeSidebarProps {
  open: boolean;
  modelId: ModelId;
  activeField: FieldId;
  activeFrameIndex: number;
  isPlaying: boolean;
  cutaway: boolean;
  selectedTreeItem: TreeSelectionId;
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
  onToggleOpen,
  onSelectTreeItem,
  onSelectField,
  onSelectFrame,
  onTogglePlay,
  onToggleCutaway,
}) => {
  const spec = MODEL_SPECS[modelId];
  const fieldMeta = FIELD_METADATA[activeField];

  if (!open) {
    return (
      <div className="w-7 bg-[#25272a] border-r border-[#18191b] flex flex-col items-center py-2 shrink-0 select-none z-20">
        <button
          type="button"
          onClick={onToggleOpen}
          title="Expand Model Tree"
          className="text-[#a4a8b0] hover:text-white p-1"
        >
          <PanelLeftOpen size={14} strokeWidth={1.6} />
        </button>
      </div>
    );
  }

  return (
    <div className="w-64 bg-[#25272a] border-r border-[#18191b] flex flex-col shrink-0 select-none z-20">
      {/* Dock header bar */}
      <div className="h-6 bg-[#2b2d30] border-b border-[#18191b] flex items-center justify-between px-2 font-semibold text-[11px] text-[#d8dbe0]">
        <span>Model Tree</span>
        <button
          className="text-[#92969f] hover:text-white"
          type="button"
          title="Collapse Model Tree"
          onClick={onToggleOpen}
        >
          <PanelLeftClose size={13} strokeWidth={1.6} />
        </button>
      </div>

      {/* Tree hierarchy items */}
      <div className="flex-1 overflow-y-auto cae-scroll p-1 text-[11px] text-[#c8ccd2] space-y-0.5 leading-snug">
        {/* Root Model */}
        <button
          type="button"
          onClick={() => onSelectTreeItem('model')}
          className={`w-full text-left flex items-center gap-1.5 py-0.5 px-1.5 ${
            selectedTreeItem === 'model'
              ? 'bg-[#38557a] text-white'
              : 'hover:bg-[#313337] text-[#e6e8ec]'
          }`}
        >
          <FolderOpen size={12} strokeWidth={1.6} className="text-[#b59a5c] shrink-0" />
          <span className="font-semibold truncate">
            Model: {spec.jobName.replace('.inp', '')}
          </span>
        </button>

        {/* Children */}
        <div className="pl-3 space-y-0.5">
          <button
            type="button"
            onClick={() => onSelectTreeItem('parts')}
            className={`w-full text-left flex items-center gap-1.5 py-0.5 px-1.5 ${
              selectedTreeItem === 'parts'
                ? 'bg-[#38557a] text-white'
                : 'hover:bg-[#313337] text-[#c8ccd2]'
            }`}
          >
            <Box size={12} strokeWidth={1.6} className="text-[#92969f] shrink-0" />
            <span className="truncate">Part: {spec.partName}</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTreeItem('materials')}
            className={`w-full text-left flex items-center gap-1.5 py-0.5 px-1.5 ${
              selectedTreeItem === 'materials'
                ? 'bg-[#38557a] text-white'
                : 'hover:bg-[#313337] text-[#c8ccd2]'
            }`}
          >
            <Shapes size={12} strokeWidth={1.6} className="text-[#92969f] shrink-0" />
            <span className="truncate">Material: {spec.materialName}</span>
          </button>

          <div className="flex items-center justify-between py-0.5 px-1.5 hover:bg-[#313337] text-[#c8ccd2]">
            <button
              type="button"
              onClick={() => onSelectTreeItem('step')}
              className="flex items-center gap-1.5 text-left flex-1 truncate"
            >
              <Gauge size={12} strokeWidth={1.6} className="text-[#92969f] shrink-0" />
              <span className="truncate">Step-1: NLGEOM Quench</span>
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              title={
                isPlaying ? 'Pause Transient Quench' : 'Play Transient Quench'
              }
              className="px-1 text-[#a4a8b0] hover:text-white"
            >
              {isPlaying ? (
                <Pause size={11} strokeWidth={1.8} />
              ) : (
                <Play size={11} strokeWidth={1.8} />
              )}
            </button>
          </div>

          {/* Simulation Time Frames */}
          <div className="pl-3 space-y-0.5 font-mono-cae text-[10px] text-[#92969f]">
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
                  <span className="w-2.5 text-center">
                    {active ? '>' : '-'}
                  </span>
                  <span>{frame.label}</span>
                </button>
              );
            })}
          </div>

          {/* Field Output Variables */}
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
                className={`w-full text-left flex items-center gap-1.5 py-0.5 px-1.5 ${
                  active
                    ? 'bg-[#38557a] text-white'
                    : 'hover:bg-[#313337] text-[#c8ccd2]'
                }`}
              >
                <Palette size={12} strokeWidth={1.6} className="shrink-0 opacity-85" />
                <span className={active ? 'font-semibold' : ''}>{f.title}</span>
              </button>
            );
          })}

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
              <Layers size={12} strokeWidth={1.6} className="text-[#92969f] shrink-0" />
              <span className="truncate">Set: SET_HEX8_CORE</span>
            </span>
            <span className="text-[9px] font-mono-cae text-[#92969f]">
              {cutaway ? 'SLICE' : 'FULL'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTreeItem('surf-quench')}
            className={`w-full text-left flex items-center gap-1.5 py-0.5 px-1.5 ${
              selectedTreeItem === 'surf-quench'
                ? 'bg-[#38557a] text-white'
                : 'hover:bg-[#313337] text-[#c8ccd2]'
            }`}
          >
            <Waves size={12} strokeWidth={1.6} className="text-[#92969f] shrink-0" />
            <span className="truncate">Surface: SURF_QUENCH_EXT</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTreeItem('bc-fixity')}
            className={`w-full text-left flex items-center gap-1.5 py-0.5 px-1.5 ${
              selectedTreeItem === 'bc-fixity'
                ? 'bg-[#38557a] text-white'
                : 'hover:bg-[#313337] text-[#c8ccd2]'
            }`}
          >
            <Anchor size={12} strokeWidth={1.6} className="text-[#92969f] shrink-0" />
            <span className="truncate">BC: BC_BASE_FIXITY (UY=0)</span>
          </button>
        </div>
      </div>

      {/* Tree bottom: Object Properties Inspector table */}
      <div className="h-44 border-t border-[#18191b] bg-[#202225] flex flex-col p-2 shrink-0">
        <div className="text-[10px] font-semibold text-[#b8bcc4] pb-1 border-b border-[#34373d] mb-1.5 flex justify-between">
          <span>
            {selectedTreeItem === 'materials'
              ? 'Material Properties'
              : selectedTreeItem === 'surf-quench'
              ? 'Surface Film Condition'
              : selectedTreeItem === 'bc-fixity'
              ? 'Boundary Fixity'
              : 'Field Parameters'}
          </span>
          <span className="text-[#8a8e97] font-normal">CalculiX CCX</span>
        </div>

        {selectedTreeItem === 'materials' ? (
          <div className="grid grid-cols-2 gap-y-1 font-mono-cae text-[10px] text-[#d8dbe0]">
            <span className="text-[#8e939c]">Alloy:</span>
            <span className="font-semibold truncate">{spec.materialName}</span>
            <span className="text-[#8e939c]">Modulus E:</span>
            <span>205.0 GPa</span>
            <span className="text-[#8e939c]">Conductivity k:</span>
            <span>14.8 W/(m.K)</span>
            <span className="text-[#8e939c]">Specific Heat:</span>
            <span>435 J/(kg.K)</span>
            <span className="text-[#8e939c]">JMAK k_0:</span>
            <span>2.18E+05 s-1</span>
            <span className="text-[#8e939c]">Avrami Exp n:</span>
            <span>1.42 (DRX)</span>
          </div>
        ) : selectedTreeItem === 'surf-quench' ? (
          <div className="grid grid-cols-2 gap-y-1 font-mono-cae text-[10px] text-[#d8dbe0]">
            <span className="text-[#8e939c]">Surface Set:</span>
            <span className="font-semibold truncate">SURF_QUENCH_EXT</span>
            <span className="text-[#8e939c]">Condition:</span>
            <span>*FILM Convective</span>
            <span className="text-[#8e939c]">HTC Coeff:</span>
            <span>12,500 W/(m2.K)</span>
            <span className="text-[#8e939c]">Sink Temp:</span>
            <span>+25.0 deg C</span>
            <span className="text-[#8e939c]">Wetted Area:</span>
            <span>54,280 mm2</span>
            <span className="text-[#8e939c]">Faces:</span>
            <span>18,420 Quad4</span>
          </div>
        ) : selectedTreeItem === 'bc-fixity' ? (
          <div className="grid grid-cols-2 gap-y-1 font-mono-cae text-[10px] text-[#d8dbe0]">
            <span className="text-[#8e939c]">BC Name:</span>
            <span className="font-semibold truncate">BC_BASE_FIXITY</span>
            <span className="text-[#8e939c]">Type:</span>
            <span>*BOUNDARY Disp</span>
            <span className="text-[#8e939c]">DOF UY (Axial):</span>
            <span>0.000 mm (Fixed)</span>
            <span className="text-[#8e939c]">DOF UX / UZ:</span>
            <span>Free Radial</span>
            <span className="text-[#8e939c]">Node Set:</span>
            <span>NSET_BASE_Z0</span>
            <span className="text-[#8e939c]">Constrained:</span>
            <span>2,840 Nodes</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-y-1 font-mono-cae text-[10px] text-[#d8dbe0]">
            <span className="text-[#8e939c]">Variable:</span>
            <span className="font-semibold">
              {fieldMeta.shortName} (
              {fieldMeta.id === 'NT11' ? 'Temp' : fieldMeta.id})
            </span>
            <span className="text-[#8e939c]">Unit:</span>
            <span>{fieldMeta.unitLabel}</span>
            <span className="text-[#8e939c]">Domain Min:</span>
            <span>{formatSci(fieldMeta.min)}</span>
            <span className="text-[#8e939c]">Domain Max:</span>
            <span>{formatSci(fieldMeta.max)}</span>
            <span className="text-[#8e939c]">Interpolation:</span>
            <span>{fieldMeta.interpolation}</span>
            <span className="text-[#8e939c]">Integration:</span>
            <span>{fieldMeta.integration}</span>
          </div>
        )}
      </div>
    </div>
  );
};
