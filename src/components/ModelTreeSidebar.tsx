import React from 'react';
import {
  FIELD_METADATA,
  formatSci,
  MODEL_SPECS,
  SIMULATION_FRAMES,
} from '../cae/physicsData';
import {
  FieldId,
  ModelId,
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
      <div className="w-7 bg-[#21252b] border-r border-[#181a1f] flex flex-col items-center py-2 shrink-0 select-none z-20">
        <button
          type="button"
          onClick={onToggleOpen}
          title="Expand Model Database Tree"
          className="text-[#9da5b4] hover:text-white p-1"
        >
          <span className="material-symbols-outlined text-[14px]">
            account_tree
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="w-64 bg-[#21252b] border-r border-[#181a1f] flex flex-col shrink-0 select-none z-20">
      {/* Dock header bar */}
      <div className="h-6 bg-[#282c34] border-b border-[#181a1f] flex items-center justify-between px-2 font-semibold text-[10.5px] uppercase tracking-wider text-[#9da5b4]">
        <div className="flex items-center gap-1">
          <span className="material-symbols-outlined text-[13px] text-[#61afef]">
            account_tree
          </span>
          <span>Model Database Tree</span>
        </div>
        <button
          className="text-[#5c6370] hover:text-white"
          type="button"
          title="Collapse Model Tree"
          onClick={onToggleOpen}
        >
          <span className="material-symbols-outlined text-[12px]">dock</span>
        </button>
      </div>

      {/* Tree hierarchy items */}
      <div className="flex-1 overflow-y-auto cae-scroll p-1 font-mono-cae text-[10.5px] text-[#abb2bf] space-y-0.5 leading-tight">
        {/* Root Model */}
        <button
          type="button"
          onClick={() => onSelectTreeItem('model')}
          className={`w-full text-left flex items-center gap-1 py-0.5 px-1 ${
            selectedTreeItem === 'model'
              ? 'bg-[#2c313a] text-white'
              : 'hover:bg-[#282c34] text-white'
          }`}
        >
          <span className="material-symbols-outlined text-[12px] text-[#e5c07b]">
            folder_open
          </span>
          <span className="font-bold truncate">
            Model: {spec.jobName.replace('.inp', '')}
          </span>
        </button>

        {/* Children */}
        <div className="pl-3 space-y-0.5">
          <button
            type="button"
            onClick={() => onSelectTreeItem('parts')}
            className={`w-full text-left flex items-center gap-1 py-0.5 px-1 ${
              selectedTreeItem === 'parts'
                ? 'bg-[#2c313a] text-white'
                : 'hover:bg-[#282c34] text-[#d1d5db]'
            }`}
          >
            <span className="material-symbols-outlined text-[12px] text-[#61afef]">
              view_in_ar
            </span>
            <span className="truncate">Parts ({spec.partName})</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTreeItem('materials')}
            className={`w-full text-left flex items-center gap-1 py-0.5 px-1 ${
              selectedTreeItem === 'materials'
                ? 'bg-[#2c313a] text-white'
                : 'hover:bg-[#282c34] text-[#d1d5db]'
            }`}
          >
            <span className="material-symbols-outlined text-[12px] text-[#98c379]">
              category
            </span>
            <span className="truncate">Materials ({spec.materialName})</span>
          </button>

          <div className="flex items-center justify-between py-0.5 px-1 hover:bg-[#282c34] text-[#d1d5db]">
            <button
              type="button"
              onClick={() => onSelectTreeItem('step')}
              className="flex items-center gap-1 text-left flex-1 truncate"
            >
              <span className="material-symbols-outlined text-[12px] text-[#e06c75]">
                speed
              </span>
              <span className="truncate">Steps (Step-1: NLGEOM Quench)</span>
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              title={isPlaying ? 'Pause Transient Quench' : 'Play Transient Quench'}
              className="px-1 text-[#61afef] hover:text-white"
            >
              <span className="material-symbols-outlined text-[12px]">
                {isPlaying ? 'pause' : 'play_arrow'}
              </span>
            </button>
          </div>

          {/* Simulation Time Frames */}
          <div className="pl-3 space-y-0.5 text-[10px] text-[#7f848e]">
            {SIMULATION_FRAMES.map((frame) => {
              const active = frame.index === activeFrameIndex;
              return (
                <button
                  key={frame.index}
                  type="button"
                  onClick={() => onSelectFrame(frame.index)}
                  className={`w-full text-left flex items-center gap-1 py-0.5 px-1 hover:bg-[#282c34] ${
                    active ? 'text-[#98c379] font-semibold' : 'text-[#7f848e]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[11px]">
                    {active ? 'check_circle' : 'radio_button_unchecked'}
                  </span>
                  <span>{frame.label}</span>
                </button>
              );
            })}
          </div>

          {/* Field Output Variables */}
          {(
            [
              { id: 'NT11', title: 'Field: NT11 [Nodal Temp]' },
              { id: 'MISES', title: 'Field: MISES [Von Mises]' },
              { id: 'UMAG', title: 'Field: UMAG [Disp Mag]' },
              { id: 'SDV1', title: 'Field: SDV1 [JMAK Frac]' },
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
                className={`w-full text-left flex items-center gap-1 py-0.5 px-1 ${
                  active
                    ? 'bg-[#2c313a] text-[#61afef] border border-[#3b4252]'
                    : 'hover:bg-[#282c34] text-[#d1d5db]'
                }`}
              >
                <span className="material-symbols-outlined text-[12px]">
                  palette
                </span>
                <span className={active ? 'font-bold' : ''}>{f.title}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              onSelectTreeItem('set-core');
              onToggleCutaway();
            }}
            className={`w-full text-left flex items-center justify-between py-0.5 px-1 ${
              selectedTreeItem === 'set-core' || cutaway
                ? 'bg-[#2c313a] text-[#e5c07b]'
                : 'hover:bg-[#282c34] text-[#d1d5db]'
            }`}
            title="Click to toggle 90° Core Cutaway Slice"
          >
            <span className="flex items-center gap-1 truncate">
              <span className="material-symbols-outlined text-[12px] text-[#e5c07b]">
                layers
              </span>
              <span className="truncate">Element Sets (SET_HEX8_CORE)</span>
            </span>
            <span className="text-[8.5px] text-[#7f848e]">
              {cutaway ? 'SLICE' : 'FULL'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTreeItem('surf-quench')}
            className={`w-full text-left flex items-center gap-1 py-0.5 px-1 ${
              selectedTreeItem === 'surf-quench'
                ? 'bg-[#2c313a] text-[#56b6c2]'
                : 'hover:bg-[#282c34] text-[#d1d5db]'
            }`}
          >
            <span className="material-symbols-outlined text-[12px] text-[#56b6c2]">
              waves
            </span>
            <span className="truncate">Surfaces (SURF_QUENCH_EXT)</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTreeItem('bc-fixity')}
            className={`w-full text-left flex items-center gap-1 py-0.5 px-1 ${
              selectedTreeItem === 'bc-fixity'
                ? 'bg-[#2c313a] text-[#98c379]'
                : 'hover:bg-[#282c34] text-[#d1d5db]'
            }`}
          >
            <span className="material-symbols-outlined text-[12px] text-[#d19a66]">
              anchor
            </span>
            <span className="truncate">BCs (BC_BASE_FIXITY: UY=0)</span>
          </button>
        </div>
      </div>

      {/* Tree bottom: Object Properties Inspector table */}
      <div className="h-44 border-t border-[#181a1f] bg-[#1e222b] flex flex-col p-1.5 shrink-0">
        <div className="text-[9.5px] uppercase font-bold text-[#7f848e] pb-1 border-b border-[#282c34] mb-1 flex justify-between">
          <span>
            {selectedTreeItem === 'materials'
              ? 'Material Calibration'
              : selectedTreeItem === 'surf-quench'
              ? 'Surface Film Cond.'
              : selectedTreeItem === 'bc-fixity'
              ? 'Boundary Fixity'
              : 'Active Field Parameters'}
          </span>
          <span className="text-[#98c379]">CALCULIX CCX</span>
        </div>

        {selectedTreeItem === 'materials' ? (
          <div className="grid grid-cols-2 gap-y-1 font-mono-cae text-[9.5px] text-[#abb2bf]">
            <span className="text-[#5c6370]">Alloy:</span>
            <span className="text-[#98c379] font-semibold truncate">
              {spec.materialName}
            </span>
            <span className="text-[#5c6370]">Modulus E:</span>
            <span className="text-white">205.0 GPa</span>
            <span className="text-[#5c6370]">Conductivity k:</span>
            <span className="text-[#61afef]">14.8 W/(m·K)</span>
            <span className="text-[#5c6370]">Specific Heat:</span>
            <span className="text-[#e5c07b]">435 J/(kg·K)</span>
            <span className="text-[#5c6370]">JMAK k_0:</span>
            <span>2.18E+05 s⁻¹</span>
            <span className="text-[#5c6370]">Avrami Exp n:</span>
            <span>1.42 (DRX)</span>
          </div>
        ) : selectedTreeItem === 'surf-quench' ? (
          <div className="grid grid-cols-2 gap-y-1 font-mono-cae text-[9.5px] text-[#abb2bf]">
            <span className="text-[#5c6370]">Surface Set:</span>
            <span className="text-[#56b6c2] font-semibold">SURF_QUENCH_EXT</span>
            <span className="text-[#5c6370]">Condition:</span>
            <span className="text-white">*FILM Convective</span>
            <span className="text-[#5c6370]">HTC Coeff:</span>
            <span className="text-[#61afef]">12,500 W/(m²·K)</span>
            <span className="text-[#5c6370]">Sink Temp:</span>
            <span className="text-[#98c379]">+25.0 °C (Bath)</span>
            <span className="text-[#5c6370]">Wetted Area:</span>
            <span>54,280 mm²</span>
            <span className="text-[#5c6370]">Faces:</span>
            <span>18,420 Quad4</span>
          </div>
        ) : selectedTreeItem === 'bc-fixity' ? (
          <div className="grid grid-cols-2 gap-y-1 font-mono-cae text-[9.5px] text-[#abb2bf]">
            <span className="text-[#5c6370]">BC Name:</span>
            <span className="text-[#98c379] font-semibold">BC_BASE_FIXITY</span>
            <span className="text-[#5c6370]">Type:</span>
            <span className="text-white">*BOUNDARY Disp</span>
            <span className="text-[#5c6370]">DOF UY (Axial):</span>
            <span className="text-[#61afef]">0.000 mm (Fixed)</span>
            <span className="text-[#5c6370]">DOF UX / UZ:</span>
            <span>Free Radial Exp</span>
            <span className="text-[#5c6370]">Node Set:</span>
            <span>NSET_BASE_Z0</span>
            <span className="text-[#5c6370]">Constrained:</span>
            <span>2,840 Nodes</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-y-1 font-mono-cae text-[9.5px] text-[#abb2bf]">
            <span className="text-[#5c6370]">Variable:</span>
            <span className="text-[#e5c07b] font-semibold">
              {fieldMeta.shortName} ({fieldMeta.id === 'NT11' ? 'Temp' : fieldMeta.id})
            </span>
            <span className="text-[#5c6370]">Unit:</span>
            <span className="text-white">{fieldMeta.unitLabel}</span>
            <span className="text-[#5c6370]">Domain Min:</span>
            <span className="text-[#61afef]">{formatSci(fieldMeta.min)}</span>
            <span className="text-[#5c6370]">Domain Max:</span>
            <span className="text-[#e06c75]">{formatSci(fieldMeta.max)}</span>
            <span className="text-[#5c6370]">Interpolation:</span>
            <span>{fieldMeta.interpolation}</span>
            <span className="text-[#5c6370]">Integration:</span>
            <span>{fieldMeta.integration}</span>
          </div>
        )}
      </div>
    </div>
  );
};
