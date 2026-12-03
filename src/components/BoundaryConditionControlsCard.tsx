import React, { useRef, useState } from 'react';
import { TrendingUp, X } from 'lucide-react';
import { GRAVITY_VECTOR_MAP } from '../cae/physicsData';
import {
  BcAxis,
  BoundaryConditionState,
  CustomBcLoadItem,
  GravityDirId,
  Method3Protocol,
} from '../cae/types';

interface BoundaryConditionControlsCardProps {
  bcState: BoundaryConditionState;
  nlgeom: boolean;
  partFileName: string;
  onChangeBcState: (next: BoundaryConditionState) => void;
  onChangeNlgeom: (nlgeom: boolean) => void;
  onInspectCurves: () => void;
  onUpdateInp: () => void;
  onLog: (text: string, tone?: 'info' | 'accent' | 'success' | 'warn') => void;
}

export const BoundaryConditionControlsCard: React.FC<
  BoundaryConditionControlsCardProps
> = ({
  bcState,
  nlgeom,
  partFileName,
  onChangeBcState,
  onChangeNlgeom,
  onInspectCurves,
  onUpdateInp,
  onLog,
}) => {
  const [openModal, setOpenModal] = useState<
    null | 'selection' | 'custom' | 'gravity'
  >(null);

  // Local draft state for each modal (committed on OK)
  const [draftSelection, setDraftSelection] =
    useState<BoundaryConditionState>(bcState);
  const [draftCustomItems, setDraftCustomItems] = useState<CustomBcLoadItem[]>(
    bcState.customItems
  );
  const [selectedCustomId, setSelectedCustomId] = useState<string | null>(null);
  const [editingCustomItem, setEditingCustomItem] =
    useState<CustomBcLoadItem | null>(null);
  const [draftGravity, setDraftGravity] = useState({
    gravityEnabled: bcState.gravityEnabled,
    gravityMagnitudeMmS2: bcState.gravityMagnitudeMmS2,
    gravityDirection: bcState.gravityDirection,
    nlgeom,
  });

  const prepomaxFileRef = useRef<HTMLInputElement | null>(null);

  const openSelectionModal = () => {
    setDraftSelection({ ...bcState });
    setOpenModal('selection');
  };

  const openCustomModal = () => {
    setDraftCustomItems(bcState.customItems.map((i) => ({ ...i })));
    setSelectedCustomId(bcState.customItems[0]?.id ?? null);
    setEditingCustomItem(null);
    setOpenModal('custom');
  };

  const openGravityModal = () => {
    setDraftGravity({
      gravityEnabled: bcState.gravityEnabled,
      gravityMagnitudeMmS2: bcState.gravityMagnitudeMmS2,
      gravityDirection: bcState.gravityDirection,
      nlgeom,
    });
    setOpenModal('gravity');
  };

  const inputCls =
    'w-full bg-[var(--cae-input-bg)] border border-[var(--cae-border-ctrl)] focus:border-[var(--cae-accent-focus)] text-[var(--cae-text-bright)] px-2 py-1 text-[10.5px] tabular-nums outline-none';
  const disabledInputCls =
    'w-full bg-[var(--cae-input-dis-bg)] border border-[var(--cae-border-dis)] text-[var(--cae-text-dis)] px-2 py-1 text-[10.5px] tabular-nums outline-none cursor-not-allowed';
  const primaryBtnCls =
    'w-full py-1.5 px-2 bg-[var(--cae-accent-bg)] border border-[var(--cae-accent-border)] text-white font-semibold text-[10.5px] hover:bg-[var(--cae-accent-hover)] text-center';

  const selectionSummary =
    bcState.selectionMode === 'auto'
      ? `Auto (${bcState.fixtureAxis}-Axis)`
      : `3-2-1 Named NSETs (${bcState.fixtureAxis}-Axis)`;

  return (
    <div className="space-y-2.5">
      {/* Header Label */}
      <div className="bg-[var(--cae-card-bg)] border border-[var(--cae-border-card)]">
        <div className="h-6 bg-[var(--cae-card-hdr)] border-b border-[var(--cae-border-subtle)] px-2 flex items-center justify-between text-[11px] font-semibold text-[var(--cae-text-main)]">
          <span>Boundary Condition Controls</span>
          <span className="text-[9.5px] font-normal text-[var(--cae-text-dim)] tabular-nums">
            *BOUNDARY / *DLOAD
          </span>
        </div>

        <div className="p-2.5 space-y-2 text-[10.5px] text-[var(--cae-text-body)]">
          {/* Active Configuration Summary */}
          <div className="bg-[var(--cae-card-alt-bg)] border border-[var(--cae-border-subtle)] p-2 space-y-1">
            <div className="font-semibold text-[var(--cae-text-bright)] mb-1">
              Active Configuration Summary:
            </div>
            <div className="space-y-0.5 text-[10px] tabular-nums">
              <div>
                <span className="font-semibold text-[var(--cae-text-main)]">
                  • Thermal Mesh:
                </span>{' '}
                <span>
                  {bcState.thermalMeshLoaded ? `Loaded (${partFileName})` : 'Not Loaded'}
                </span>
              </div>
              <div>
                <span className="font-semibold text-[var(--cae-text-main)]">
                  • Selection Mode:
                </span>{' '}
                <span>{selectionSummary}</span>
              </div>
              <div>
                <span className="font-semibold text-[var(--cae-text-main)]">
                  • Custom BCs / Loads:
                </span>{' '}
                <span>{bcState.customItems.length} items</span>
              </div>
              <div>
                <span className="font-semibold text-[var(--cae-text-main)]">
                  • Gravity:
                </span>{' '}
                <span>
                  {bcState.gravityEnabled
                    ? `${bcState.gravityMagnitudeMmS2.toFixed(2)} mm/s2 (${bcState.gravityDirection})`
                    : 'Disabled'}
                </span>
              </div>
              <div>
                <span className="font-semibold text-[var(--cae-text-main)]">
                  • NLGEOM:
                </span>{' '}
                <span>{nlgeom || bcState.method3Enabled ? 'Enabled' : 'Disabled'}</span>
              </div>
              <div>
                <span className="font-semibold text-[var(--cae-text-main)]">
                  • Method 3 Plasticity:
                </span>{' '}
                <span className="text-[var(--cae-text-muted)]">
                  {bcState.method3Enabled
                    ? `Enabled (${bcState.solutionTempC.toFixed(0)} -> ${bcState.quenchMediaTempC.toFixed(0)} C)`
                    : 'Disabled'}
                </span>
              </div>
            </div>
          </div>

          {/* Thermal Mesh Quick Status Banner */}
          <button
            type="button"
            onClick={() =>
              onChangeBcState({
                ...bcState,
                thermalMeshLoaded: !bcState.thermalMeshLoaded,
              })
            }
            title="Click to toggle Thermal Mesh Loaded state"
            className="w-full text-left bg-[var(--cae-row-alt)] border border-[var(--cae-border-subtle)] px-2.5 py-1.5 text-[10px] font-semibold text-[var(--cae-text-bright)] hover:bg-[var(--cae-btn-hover)]"
          >
            • Thermal Mesh:{' '}
            {bcState.thermalMeshLoaded ? `Loaded (${partFileName})` : 'Not Loaded'}
          </button>

          {/* Modal Trigger Buttons */}
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={openSelectionModal}
              className={primaryBtnCls}
            >
              Configure Selection and 3-2-1 Mode...
            </button>
            <button
              type="button"
              onClick={openCustomModal}
              className={primaryBtnCls}
            >
              Manage Custom BCs and Loads...
            </button>
            <button
              type="button"
              onClick={openGravityModal}
              className={primaryBtnCls}
            >
              Global Physics and Gravity...
            </button>
          </div>

          {/* Method 3: Temp-Dependent Plasticity Quench Box */}
          <div className="bg-[var(--cae-card-alt-bg)] border border-[var(--cae-border-subtle)] p-2 space-y-2">
            <label className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[var(--cae-text-bright)] cursor-pointer">
              <input
                type="checkbox"
                checked={bcState.method3Enabled}
                onChange={(e) => {
                  const checked = e.target.checked;
                  onChangeBcState({ ...bcState, method3Enabled: checked });
                  if (checked && !nlgeom) {
                    onChangeNlgeom(true);
                  }
                  onLog(
                    `[BC] Method 3 Temp-Dependent Plasticity Quench: ${
                      checked ? 'ENABLED' : 'DISABLED'
                    }`,
                    'accent'
                  );
                }}
                className="accent-[#6380a6] h-3.5 w-3.5 rounded-none"
              />
              <span>Method 3: Temp-Dependent Plasticity Quench</span>
            </label>

            <div className="bg-[var(--cae-row-alt)] border border-[var(--cae-border-subtle)] px-2 py-1.5 text-[9.5px] text-[var(--cae-text-muted)] leading-snug">
              <div className="font-semibold text-[var(--cae-text-main)]">
                Status: {bcState.method3Enabled ? 'Active' : 'Disabled'}
              </div>
              <div>
                {bcState.method3Enabled
                  ? 'Method 3 quench & springback permanent deformation modeling is active.'
                  : 'Click checkbox above to activate Method 3 permanent deformation modeling.'}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="grid grid-cols-[122px_1fr] items-center gap-1.5">
                <span className="text-[10px] text-[var(--cae-text-body)]">Protocol:</span>
                <select
                  aria-label="Method 3 Protocol"
                  value={bcState.method3Protocol}
                  onChange={(e) =>
                    onChangeBcState({
                      ...bcState,
                      method3Protocol: e.target.value as Method3Protocol,
                    })
                  }
                  className={inputCls}
                >
                  <option value="2-step-springback">
                    2-Step Quench &amp; Springback (Permanent Warpage)
                  </option>
                  <option value="1-step-quench">
                    1-Step Direct Quench Thermal Stress
                  </option>
                </select>
              </div>

              <div className="grid grid-cols-[122px_1fr] items-center gap-1.5">
                <span className="text-[10px] text-[var(--cae-text-body)]">
                  Solution Temp (T_init):
                </span>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    step="5"
                    value={bcState.solutionTempC}
                    onChange={(e) =>
                      onChangeBcState({
                        ...bcState,
                        solutionTempC: parseFloat(e.target.value) || 0,
                      })
                    }
                    className={inputCls}
                  />
                  <span className="text-[9.5px] text-[var(--cae-text-dim)] shrink-0">
                    degC
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-[122px_1fr] items-center gap-1.5">
                <span className="text-[10px] text-[var(--cae-text-body)]">
                  Quench Media (T_final):
                </span>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    step="1"
                    value={bcState.quenchMediaTempC}
                    onChange={(e) =>
                      onChangeBcState({
                        ...bcState,
                        quenchMediaTempC: parseFloat(e.target.value) || 0,
                      })
                    }
                    className={inputCls}
                  />
                  <span className="text-[9.5px] text-[var(--cae-text-dim)] shrink-0">
                    degC
                  </span>
                </div>
              </div>
            </div>

            <div className="text-[9.5px] italic text-[var(--cae-log-success)] leading-snug space-y-0.5 pt-0.5">
              <div>• Auto-applies 7-Temp Hardening Table (*PLASTIC)</div>
              <div>• Auto-enables NLGEOM (Large Strains &amp; Rotations)</div>
              <div>• Auto-requests PEEQ (Plastic Strain) &amp; U (Warpage)</div>
            </div>

            <button
              type="button"
              onClick={onInspectCurves}
              className={`${primaryBtnCls} flex items-center justify-center gap-1.5`}
            >
              <TrendingUp size={12} strokeWidth={1.7} />
              <span>Inspect Al6082 Curves (50°C - 595°C)...</span>
            </button>
          </div>

          {/* Update .inp Deck */}
          <button
            type="button"
            onClick={onUpdateInp}
            className={primaryBtnCls}
          >
            Update .inp Deck
          </button>
        </div>
      </div>

      {/* MODAL 1: Configure BC Selection Mode and 3-2-1 */}
      {openModal === 'selection' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 select-none">
          <div className="w-full max-w-md bg-[var(--cae-panel-bg)] border border-[var(--cae-border-hud)] shadow-xl">
            <div className="h-7 bg-[var(--cae-card-hdr)] border-b border-[var(--cae-border-seam)] px-3 flex items-center justify-between text-[11px] font-semibold text-[var(--cae-text-bright)]">
              <span>Configure BC Selection Mode and 3-2-1</span>
              <button
                type="button"
                onClick={() => setOpenModal(null)}
                className="text-[var(--cae-text-muted)] hover:text-[var(--cae-text-bright)]"
              >
                <X size={13} />
              </button>
            </div>

            <div className="p-3 space-y-2.5 text-[10.5px] text-[var(--cae-text-body)]">
              {/* Hidden file picker */}
              <input
                ref={prepomaxFileRef}
                type="file"
                accept=".inp,.frd"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setDraftSelection({ ...draftSelection, prepomaxFile: f.name });
                  }
                  e.target.value = '';
                }}
              />

              {/* BC Selection Mode */}
              <div className="bg-[var(--cae-card-bg)] border border-[var(--cae-border-card)] p-2.5 space-y-1.5">
                <div className="font-semibold text-[var(--cae-accent-text)] text-[10.5px] mb-1">
                  BC Selection Mode
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="bcSelectionMode"
                    checked={draftSelection.selectionMode === 'auto'}
                    onChange={() =>
                      setDraftSelection({ ...draftSelection, selectionMode: 'auto' })
                    }
                    className="accent-[#6380a6]"
                  />
                  <span>Auto (Geometric - finds bottom face automatically)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="bcSelectionMode"
                    checked={draftSelection.selectionMode === 'named-321'}
                    onChange={() =>
                      setDraftSelection({
                        ...draftSelection,
                        selectionMode: 'named-321',
                      })
                    }
                    className="accent-[#6380a6]"
                  />
                  <span>Named Node Sets - 3-2-1 Method (PrePoMax NSETS)</span>
                </label>
                <div className="grid grid-cols-[120px_1fr] items-center gap-2 pt-1">
                  <span>Fixture Plane Axis:</span>
                  <select
                    aria-label="Fixture Plane Axis"
                    value={draftSelection.fixtureAxis}
                    onChange={(e) =>
                      setDraftSelection({
                        ...draftSelection,
                        fixtureAxis: e.target.value as BcAxis,
                      })
                    }
                    className={inputCls}
                  >
                    <option value="Z">Z</option>
                    <option value="Y">Y</option>
                    <option value="X">X</option>
                  </select>
                </div>
              </div>

              {/* Auto Geometric Settings */}
              <div className="bg-[var(--cae-card-bg)] border border-[var(--cae-border-card)] p-2.5 space-y-1.5">
                <div className="font-semibold text-[var(--cae-accent-text)] text-[10.5px]">
                  Auto Geometric Settings
                </div>
                <div className="grid grid-cols-[120px_1fr] items-center gap-2">
                  <span>Plane Tolerance:</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      step="0.005"
                      disabled={draftSelection.selectionMode !== 'auto'}
                      value={draftSelection.planeToleranceMm}
                      onChange={(e) =>
                        setDraftSelection({
                          ...draftSelection,
                          planeToleranceMm: parseFloat(e.target.value) || 0.01,
                        })
                      }
                      className={
                        draftSelection.selectionMode === 'auto'
                          ? inputCls
                          : disabledInputCls
                      }
                    />
                    <span className="text-[9.5px] text-[var(--cae-text-dim)]">mm</span>
                  </div>
                </div>
              </div>

              {/* 3-2-1 Named Node Sets (PrePoMax) */}
              <div className="bg-[var(--cae-card-bg)] border border-[var(--cae-border-card)] p-2.5 space-y-1.5">
                <div className="font-semibold text-[var(--cae-accent-text)] text-[10.5px]">
                  3-2-1 Named Node Sets (PrePoMax)
                </div>
                <div className="grid grid-cols-[112px_1fr_auto] items-center gap-1.5">
                  <span>PrePoMax File:</span>
                  <input
                    type="text"
                    disabled={draftSelection.selectionMode !== 'named-321'}
                    placeholder="Path to PrePoMax .inp or .frd file..."
                    value={draftSelection.prepomaxFile}
                    onChange={(e) =>
                      setDraftSelection({
                        ...draftSelection,
                        prepomaxFile: e.target.value,
                      })
                    }
                    className={
                      draftSelection.selectionMode === 'named-321'
                        ? inputCls
                        : disabledInputCls
                    }
                  />
                  <button
                    type="button"
                    disabled={draftSelection.selectionMode !== 'named-321'}
                    onClick={() => prepomaxFileRef.current?.click()}
                    className="px-2.5 py-1 bg-[var(--cae-btn-bg)] border border-[var(--cae-border-ctrl)] text-[10px] hover:bg-[var(--cae-btn-hover)] disabled:opacity-45"
                  >
                    Browse...
                  </button>
                </div>
                <div className="grid grid-cols-[112px_1fr] items-center gap-1.5">
                  <span>Base NSET Name:</span>
                  <input
                    type="text"
                    disabled={draftSelection.selectionMode !== 'named-321'}
                    value={draftSelection.baseNsetName}
                    onChange={(e) =>
                      setDraftSelection({
                        ...draftSelection,
                        baseNsetName: e.target.value,
                      })
                    }
                    className={
                      draftSelection.selectionMode === 'named-321'
                        ? inputCls
                        : disabledInputCls
                    }
                  />
                </div>
                <div className="grid grid-cols-[112px_1fr] items-center gap-1.5">
                  <span>Pin NSET Name:</span>
                  <input
                    type="text"
                    disabled={draftSelection.selectionMode !== 'named-321'}
                    value={draftSelection.pinNsetName}
                    onChange={(e) =>
                      setDraftSelection({
                        ...draftSelection,
                        pinNsetName: e.target.value,
                      })
                    }
                    className={
                      draftSelection.selectionMode === 'named-321'
                        ? inputCls
                        : disabledInputCls
                    }
                  />
                </div>
                <div className="grid grid-cols-[112px_1fr] items-center gap-1.5">
                  <span>Roller NSET Name:</span>
                  <input
                    type="text"
                    disabled={draftSelection.selectionMode !== 'named-321'}
                    value={draftSelection.rollerNsetName}
                    onChange={(e) =>
                      setDraftSelection({
                        ...draftSelection,
                        rollerNsetName: e.target.value,
                      })
                    }
                    className={
                      draftSelection.selectionMode === 'named-321'
                        ? inputCls
                        : disabledInputCls
                    }
                  />
                </div>
              </div>

              <div className="flex justify-end gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onChangeBcState(draftSelection);
                    onLog(
                      `[BC] Selection mode set to ${
                        draftSelection.selectionMode === 'auto'
                          ? `Auto (${draftSelection.fixtureAxis}-Axis, tol=${draftSelection.planeToleranceMm} mm)`
                          : `3-2-1 Named NSETs (${draftSelection.baseNsetName}/${draftSelection.pinNsetName}/${draftSelection.rollerNsetName})`
                      }.`,
                      'success'
                    );
                    setOpenModal(null);
                  }}
                  className="px-4 py-1 bg-[var(--cae-accent-bg)] border border-[var(--cae-accent-border)] text-white font-semibold hover:bg-[var(--cae-accent-hover)]"
                >
                  OK
                </button>
                <button
                  type="button"
                  onClick={() => setOpenModal(null)}
                  className="px-4 py-1 bg-[var(--cae-btn-bg)] border border-[var(--cae-border-ctrl)] text-[var(--cae-text-main)] hover:bg-[var(--cae-btn-hover)]"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Manage Custom Boundary Conditions and Loads */}
      {openModal === 'custom' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 select-none">
          <div className="w-full max-w-lg bg-[var(--cae-panel-bg)] border border-[var(--cae-border-hud)] shadow-xl">
            <div className="h-7 bg-[var(--cae-card-hdr)] border-b border-[var(--cae-border-seam)] px-3 flex items-center justify-between text-[11px] font-semibold text-[var(--cae-text-bright)]">
              <span>Manage Custom Boundary Conditions and Loads</span>
              <button
                type="button"
                onClick={() => setOpenModal(null)}
                className="text-[var(--cae-text-muted)] hover:text-[var(--cae-text-bright)]"
              >
                <X size={13} />
              </button>
            </div>

            <div className="p-3 space-y-2.5 text-[10.5px] text-[var(--cae-text-body)]">
              {/* Toolbar */}
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const nextItem: CustomBcLoadItem = {
                      id: `bc-${Date.now()}`,
                      name: `BC_CUSTOM_${draftCustomItems.length + 1}`,
                      type: '*BOUNDARY',
                      target: 'NSET_BASE_Z0',
                      step: 'Step-1',
                      details: '1, 3, 0.0',
                    };
                    setEditingCustomItem(nextItem);
                  }}
                  className="px-2.5 py-1 bg-[var(--cae-accent-bg)] border border-[var(--cae-accent-border)] text-white font-semibold hover:bg-[var(--cae-accent-hover)]"
                >
                  Add BC / Load
                </button>
                <button
                  type="button"
                  disabled={!selectedCustomId}
                  onClick={() => {
                    const found = draftCustomItems.find((i) => i.id === selectedCustomId);
                    if (found) setEditingCustomItem({ ...found });
                  }}
                  className="px-2.5 py-1 bg-[var(--cae-accent-bg)] border border-[var(--cae-accent-border)] text-white font-semibold hover:bg-[var(--cae-accent-hover)] disabled:opacity-45"
                >
                  Edit
                </button>
                <button
                  type="button"
                  disabled={!selectedCustomId}
                  onClick={() => {
                    const found = draftCustomItems.find((i) => i.id === selectedCustomId);
                    if (!found) return;
                    const dup: CustomBcLoadItem = {
                      ...found,
                      id: `bc-${Date.now()}`,
                      name: `${found.name}_COPY`,
                    };
                    setDraftCustomItems([...draftCustomItems, dup]);
                    setSelectedCustomId(dup.id);
                  }}
                  className="px-2.5 py-1 bg-[var(--cae-accent-bg)] border border-[var(--cae-accent-border)] text-white font-semibold hover:bg-[var(--cae-accent-hover)] disabled:opacity-45"
                >
                  Duplicate
                </button>
                <button
                  type="button"
                  disabled={!selectedCustomId}
                  onClick={() => {
                    const filtered = draftCustomItems.filter(
                      (i) => i.id !== selectedCustomId
                    );
                    setDraftCustomItems(filtered);
                    setSelectedCustomId(filtered[0]?.id ?? null);
                  }}
                  className="px-2.5 py-1 bg-[var(--cae-accent-bg)] border border-[var(--cae-accent-border)] text-white font-semibold hover:bg-[var(--cae-accent-hover)] disabled:opacity-45"
                >
                  Remove
                </button>
                <button
                  type="button"
                  disabled={draftCustomItems.length === 0}
                  onClick={() => {
                    setDraftCustomItems([]);
                    setSelectedCustomId(null);
                    setEditingCustomItem(null);
                  }}
                  className="px-2.5 py-1 bg-[var(--cae-accent-bg)] border border-[var(--cae-accent-border)] text-white font-semibold hover:bg-[var(--cae-accent-hover)] disabled:opacity-45"
                >
                  Clear All
                </button>
              </div>

              {/* Inline Editor when Adding / Editing */}
              {editingCustomItem && (
                <div className="bg-[var(--cae-card-bg)] border border-[var(--cae-accent-focus)] p-2 space-y-1.5">
                  <div className="grid grid-cols-2 gap-1.5">
                    <div>
                      <div className="text-[9px] text-[var(--cae-text-dim)]">Name</div>
                      <input
                        type="text"
                        value={editingCustomItem.name}
                        onChange={(e) =>
                          setEditingCustomItem({
                            ...editingCustomItem,
                            name: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <div className="text-[9px] text-[var(--cae-text-dim)]">Type</div>
                      <select
                        value={editingCustomItem.type}
                        onChange={(e) =>
                          setEditingCustomItem({
                            ...editingCustomItem,
                            type: e.target.value as CustomBcLoadItem['type'],
                          })
                        }
                        className={inputCls}
                      >
                        <option value="*BOUNDARY">*BOUNDARY</option>
                        <option value="*CLOAD">*CLOAD</option>
                        <option value="*DSLOAD">*DSLOAD</option>
                        <option value="*FILM">*FILM</option>
                      </select>
                    </div>
                    <div>
                      <div className="text-[9px] text-[var(--cae-text-dim)]">
                        Target (NSET / Surface)
                      </div>
                      <input
                        type="text"
                        value={editingCustomItem.target}
                        onChange={(e) =>
                          setEditingCustomItem({
                            ...editingCustomItem,
                            target: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <div className="text-[9px] text-[var(--cae-text-dim)]">Step</div>
                      <input
                        type="text"
                        value={editingCustomItem.step}
                        onChange={(e) =>
                          setEditingCustomItem({
                            ...editingCustomItem,
                            step: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="text-[9px] text-[var(--cae-text-dim)]">
                      Card Data / Details (DOFs or Magnitude)
                    </div>
                    <input
                      type="text"
                      value={editingCustomItem.details}
                      onChange={(e) =>
                        setEditingCustomItem({
                          ...editingCustomItem,
                          details: e.target.value,
                        })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const exists = draftCustomItems.some(
                          (i) => i.id === editingCustomItem.id
                        );
                        if (exists) {
                          setDraftCustomItems(
                            draftCustomItems.map((i) =>
                              i.id === editingCustomItem.id ? editingCustomItem : i
                            )
                          );
                        } else {
                          setDraftCustomItems([...draftCustomItems, editingCustomItem]);
                        }
                        setSelectedCustomId(editingCustomItem.id);
                        setEditingCustomItem(null);
                      }}
                      className="px-3 py-0.5 bg-[var(--cae-accent-bg)] border border-[var(--cae-accent-border)] text-white text-[10px] font-semibold"
                    >
                      Save Item
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingCustomItem(null)}
                      className="px-3 py-0.5 bg-[var(--cae-btn-bg)] border border-[var(--cae-border-ctrl)] text-[10px]"
                    >
                      Cancel Edit
                    </button>
                  </div>
                </div>
              )}

              {/* 5-Column Table */}
              <div className="border border-[var(--cae-border-card)] bg-[var(--cae-card-bg)] h-48 overflow-y-auto cae-scroll">
                <table className="w-full text-[10px] tabular-nums border-collapse">
                  <thead className="sticky top-0 bg-[var(--cae-card-hdr)] border-b border-[var(--cae-border-subtle)] text-[var(--cae-text-main)]">
                    <tr>
                      <th className="py-1 px-2 text-left font-semibold border-r border-[var(--cae-border-subtle)]">
                        Name
                      </th>
                      <th className="py-1 px-2 text-left font-semibold border-r border-[var(--cae-border-subtle)]">
                        Type
                      </th>
                      <th className="py-1 px-2 text-left font-semibold border-r border-[var(--cae-border-subtle)]">
                        Target
                      </th>
                      <th className="py-1 px-2 text-left font-semibold border-r border-[var(--cae-border-subtle)]">
                        Step
                      </th>
                      <th className="py-1 px-2 text-left font-semibold">Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {draftCustomItems.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-12 text-center text-[var(--cae-text-muted)]"
                        >
                          No custom BC or Load items defined. Click Add BC / Load above.
                        </td>
                      </tr>
                    ) : (
                      draftCustomItems.map((item) => {
                        const selected = item.id === selectedCustomId;
                        return (
                          <tr
                            key={item.id}
                            onClick={() => setSelectedCustomId(item.id)}
                            className={`cursor-pointer border-b border-[var(--cae-border-row)] ${
                              selected
                                ? 'bg-[var(--cae-accent-bg)] text-white'
                                : 'hover:bg-[var(--cae-row-hover)]'
                            }`}
                          >
                            <td className="py-1 px-2">{item.name}</td>
                            <td className="py-1 px-2">{item.type}</td>
                            <td className="py-1 px-2">{item.target}</td>
                            <td className="py-1 px-2">{item.step}</td>
                            <td className="py-1 px-2">{item.details}</td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onChangeBcState({ ...bcState, customItems: draftCustomItems });
                    onLog(
                      `[BC] Updated custom BCs & loads (${draftCustomItems.length} item${
                        draftCustomItems.length === 1 ? '' : 's'
                      }).`,
                      'success'
                    );
                    setOpenModal(null);
                  }}
                  className="px-4 py-1 bg-[var(--cae-accent-bg)] border border-[var(--cae-accent-border)] text-white font-semibold hover:bg-[var(--cae-accent-hover)]"
                >
                  OK
                </button>
                <button
                  type="button"
                  onClick={() => setOpenModal(null)}
                  className="px-4 py-1 bg-[var(--cae-btn-bg)] border border-[var(--cae-border-ctrl)] text-[var(--cae-text-main)] hover:bg-[var(--cae-btn-hover)]"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Global Physics and Solver Options */}
      {openModal === 'gravity' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 select-none">
          <div className="w-full max-w-sm bg-[var(--cae-panel-bg)] border border-[var(--cae-border-hud)] shadow-xl">
            <div className="h-7 bg-[var(--cae-card-hdr)] border-b border-[var(--cae-border-seam)] px-3 flex items-center justify-between text-[11px] font-semibold text-[var(--cae-text-bright)]">
              <span>Global Physics and Solver Options</span>
              <button
                type="button"
                onClick={() => setOpenModal(null)}
                className="text-[var(--cae-text-muted)] hover:text-[var(--cae-text-bright)]"
              >
                <X size={13} />
              </button>
            </div>

            <div className="p-3 space-y-2.5 text-[10.5px] text-[var(--cae-text-body)]">
              {/* CalculiX Generic Gravity (*DLOAD) */}
              <div className="bg-[var(--cae-card-bg)] border border-[var(--cae-border-card)] p-2.5 space-y-2">
                <div className="font-semibold text-[var(--cae-accent-text)]">
                  CalculiX Generic Gravity (*DLOAD)
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draftGravity.gravityEnabled}
                    onChange={(e) =>
                      setDraftGravity({
                        ...draftGravity,
                        gravityEnabled: e.target.checked,
                      })
                    }
                    className="accent-[#6380a6] h-3.5 w-3.5 rounded-none"
                  />
                  <span>Activate Self-Weight Gravity</span>
                </label>
                <div className="grid grid-cols-[110px_1fr] items-center gap-2">
                  <span>Gravity Magnitude:</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      step="10"
                      value={draftGravity.gravityMagnitudeMmS2}
                      onChange={(e) =>
                        setDraftGravity({
                          ...draftGravity,
                          gravityMagnitudeMmS2: parseFloat(e.target.value) || 0,
                        })
                      }
                      className={inputCls}
                    />
                    <span className="text-[9.5px] text-[var(--cae-text-dim)] shrink-0">
                      mm/s2
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-[110px_1fr] items-center gap-2">
                  <span>Direction Vector:</span>
                  <select
                    aria-label="Direction Vector"
                    value={draftGravity.gravityDirection}
                    onChange={(e) =>
                      setDraftGravity({
                        ...draftGravity,
                        gravityDirection: e.target.value as GravityDirId,
                      })
                    }
                    className={inputCls}
                  >
                    {Object.entries(GRAVITY_VECTOR_MAP).map(([id, label]) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Large Deformation */}
              <div className="bg-[var(--cae-card-bg)] border border-[var(--cae-border-card)] p-2.5 space-y-1.5">
                <div className="font-semibold text-[var(--cae-accent-text)]">
                  Large Deformation
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draftGravity.nlgeom}
                    onChange={(e) =>
                      setDraftGravity({ ...draftGravity, nlgeom: e.target.checked })
                    }
                    className="accent-[#6380a6] h-3.5 w-3.5 rounded-none"
                  />
                  <span>Enable NLGEOM (Geometric Non-Linearity)</span>
                </label>
              </div>

              <div className="flex justify-end gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onChangeBcState({
                      ...bcState,
                      gravityEnabled: draftGravity.gravityEnabled,
                      gravityMagnitudeMmS2: draftGravity.gravityMagnitudeMmS2,
                      gravityDirection: draftGravity.gravityDirection,
                    });
                    onChangeNlgeom(draftGravity.nlgeom);
                    onLog(
                      `[PHYSICS] Gravity: ${
                        draftGravity.gravityEnabled
                          ? `${draftGravity.gravityMagnitudeMmS2} mm/s2 (${draftGravity.gravityDirection})`
                          : 'OFF'
                      } | NLGEOM: ${draftGravity.nlgeom ? 'YES' : 'NO'}`,
                      'success'
                    );
                    setOpenModal(null);
                  }}
                  className="px-4 py-1 bg-[var(--cae-accent-bg)] border border-[var(--cae-accent-border)] text-white font-semibold hover:bg-[var(--cae-accent-hover)]"
                >
                  OK
                </button>
                <button
                  type="button"
                  onClick={() => setOpenModal(null)}
                  className="px-4 py-1 bg-[var(--cae-btn-bg)] border border-[var(--cae-border-ctrl)] text-[var(--cae-text-main)] hover:bg-[var(--cae-btn-hover)]"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
