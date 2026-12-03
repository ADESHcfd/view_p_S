import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, SlidersHorizontal } from 'lucide-react';
import {
  BLUEPRINT_MATERIAL_PRESETS,
  computePlasticSlopeH,
  DEFAULT_BILINEAR_ROWS,
  generateCalculixInpText,
  TREF_QUICK_PRESETS,
} from '../cae/physicsData';
import {
  AnalysisSettingsState,
  BilinearTempRow,
  ConstitutiveMode,
  GarofaloCreepState,
  HardeningLaw,
  JmakParamsState,
  MaterialPresetId,
  MultilinearTempRow,
  PipelinePathsState,
  ScalarMaterialState,
  TreeSelectionId,
} from '../cae/types';

interface InputsMaterialsCardsProps {
  selectedTreeItem: TreeSelectionId;
  paths: PipelinePathsState;
  jmak: JmakParamsState;
  constitutiveMode: ConstitutiveMode;
  hardeningLaw: HardeningLaw;
  scalar: ScalarMaterialState;
  bilinearRows: BilinearTempRow[];
  multilinearRows: MultilinearTempRow[];
  creep: GarofaloCreepState;
  analysis: AnalysisSettingsState;
  onChangePaths: (next: PipelinePathsState) => void;
  onChangeJmak: (next: JmakParamsState) => void;
  onChangeConstitutiveMode: (mode: ConstitutiveMode) => void;
  onChangeHardeningLaw: (law: HardeningLaw) => void;
  onSelectPreset: (preset: MaterialPresetId) => void;
  onChangeScalar: (next: ScalarMaterialState) => void;
  onChangeBilinearRows: (rows: BilinearTempRow[]) => void;
  onChangeMultilinearRows: (rows: MultilinearTempRow[]) => void;
  onChangeCreep: (next: GarofaloCreepState) => void;
  onSavePresetJson: () => void;
  onLoadPresetJson: (file: File) => void;
  onUpdateInp: () => void;
}

const SectionBox: React.FC<{
  id?: string;
  title: string;
  rightLabel?: string;
  highlighted?: boolean;
  collapsible?: boolean;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  children: React.ReactNode;
}> = ({
  id,
  title,
  rightLabel,
  highlighted,
  collapsible,
  collapsed,
  onToggleCollapse,
  children,
}) => (
  <div
    id={id}
    className={`bg-[var(--cae-card-bg)] border ${
      highlighted ? 'border-[var(--cae-accent-focus)]' : 'border-[var(--cae-border-card)]'
    }`}
  >
    <div
      onClick={collapsible ? onToggleCollapse : undefined}
      className={`h-7 bg-[var(--cae-card-hdr)] border-b border-[var(--cae-border-subtle)] px-2.5 flex items-center justify-between text-[11px] font-semibold text-[var(--cae-text-main)] ${
        collapsible ? 'cursor-pointer hover:bg-[var(--cae-row-hover)] select-none' : ''
      }`}
    >
      <span className="flex items-center gap-1.5">
        {collapsible &&
          (collapsed ? (
            <ChevronRight size={13} strokeWidth={1.8} />
          ) : (
            <ChevronDown size={13} strokeWidth={1.8} />
          ))}
        <span>{title}</span>
      </span>
      {rightLabel && (
        <span className="text-[9.5px] font-normal tabular-nums text-[var(--cae-text-dim)]">
          {rightLabel}
        </span>
      )}
    </div>
    {!collapsed && (
      <div className="p-2.5 text-[10.5px] text-[var(--cae-text-body)]">{children}</div>
    )}
  </div>
);

export const InputsMaterialsCards: React.FC<InputsMaterialsCardsProps> = ({
  selectedTreeItem,
  paths,
  jmak,
  constitutiveMode,
  hardeningLaw,
  scalar,
  bilinearRows,
  multilinearRows,
  creep,
  analysis,
  onChangePaths,
  onChangeJmak,
  onChangeConstitutiveMode,
  onChangeHardeningLaw,
  onSelectPreset,
  onChangeScalar,
  onChangeBilinearRows,
  onChangeMultilinearRows,
  onChangeCreep,
  onSavePresetJson,
  onLoadPresetJson,
  onUpdateInp,
}) => {
  const [showInpPreview, setShowInpPreview] = useState<boolean>(false);
  const [tablesExpanded, setTablesExpanded] = useState<boolean>(false);
  const [matCollapsed, setMatCollapsed] = useState<boolean>(false);
  const presetFileInputRef = useRef<HTMLInputElement | null>(null);
  const pathPickerRef = useRef<HTMLInputElement | null>(null);
  const pathPickerFieldRef = useRef<keyof PipelinePathsState>('tfrd');

  useEffect(() => {
    if (
      selectedTreeItem === 'inputs-elastic' ||
      selectedTreeItem === 'inputs-plastic' ||
      selectedTreeItem === 'inputs-creep'
    ) {
      setTablesExpanded(true);
    }
    const map: Partial<Record<TreeSelectionId, string>> = {
      'inputs-files': 'card-inputs-files',
      'inputs-root': 'card-inputs-alloy',
      'inputs-alloy': 'card-inputs-alloy',
      'inputs-tref': 'row-inputs-tref',
      'inputs-thermal': 'row-inputs-thermal',
      'inputs-elastic': 'card-inputs-tables',
      'inputs-plastic': 'card-inputs-tables',
      'inputs-creep': 'card-inputs-tables',
      'inputs-jmak': 'card-inputs-jmak',
    };
    const targetId = map[selectedTreeItem];
    if (targetId) {
      document.getElementById(targetId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [selectedTreeItem]);

  const btnCls = (active: boolean) =>
    `px-2 py-1 text-[10px] tabular-nums border text-center ${
      active
        ? 'bg-[var(--cae-accent-bg)] border-[var(--cae-accent-border)] text-white font-semibold'
        : 'bg-[var(--cae-btn-bg)] border-[var(--cae-border-ctrl)] text-[var(--cae-text-body)] hover:bg-[var(--cae-btn-hover)] hover:text-[var(--cae-text-bright)]'
    }`;

  const inputCls =
    'w-full bg-[var(--cae-input-bg)] border border-[var(--cae-border-ctrl)] focus:border-[var(--cae-accent-focus)] text-[var(--cae-text-bright)] px-2 py-0.5 text-[10.5px] tabular-nums outline-none';

  const disabledInputCls =
    'w-full bg-[var(--cae-input-dis-bg)] border border-[var(--cae-border-dis)] text-[var(--cae-text-dis)] px-2 py-0.5 text-[10.5px] tabular-nums outline-none cursor-not-allowed';

  const browseBtnCls =
    'px-2.5 py-0.5 bg-[var(--cae-btn-bg)] border border-[var(--cae-border-ctrl)] text-[10px] text-[var(--cae-text-main)] hover:bg-[var(--cae-btn-hover)] hover:text-[var(--cae-text-bright)] shrink-0';

  const triggerPathPick = (field: keyof PipelinePathsState, accept: string) => {
    pathPickerFieldRef.current = field;
    if (pathPickerRef.current) {
      pathPickerRef.current.accept = accept;
      pathPickerRef.current.click();
    }
  };

  const inpSnippet = useMemo(
    () =>
      generateCalculixInpText({
        presetName: scalar.preset === 'Custom' ? 'CUSTOM' : scalar.preset,
        constitutiveMode,
        hardeningLaw,
        scalar,
        bilinearRows,
        multilinearRows,
        creep,
        analysis,
      }),
    [
      scalar,
      constitutiveMode,
      hardeningLaw,
      bilinearRows,
      multilinearRows,
      creep,
      analysis,
    ]
  );

  // Build SVG mini curve points for E(T) and Yield(T)
  const curveSvg = useMemo(() => {
    const pts =
      constitutiveMode === 'multilinear'
        ? multilinearRows.map((r) => ({
            t: r.tempC,
            e: r.E,
            y: r.yield0,
          }))
        : bilinearRows.map((r) => ({
            t: r.tempC,
            e: r.E,
            y: r.yieldStress,
          }));

    if (pts.length < 2) return null;
    const w = 320;
    const h = 78;
    const padL = 28;
    const padR = 26;
    const padT = 8;
    const padB = 16;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const minT = Math.min(...pts.map((p) => p.t));
    const maxT = Math.max(minT + 1, ...pts.map((p) => p.t));
    const maxE = Math.max(1000, ...pts.map((p) => p.e));
    const maxY = Math.max(10, ...pts.map((p) => p.y));

    const ePoints = pts
      .map((p) => {
        const x = padL + ((p.t - minT) / (maxT - minT)) * plotW;
        const y = padT + (1 - p.e / maxE) * plotH;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

    const yPoints = pts
      .map((p) => {
        const x = padL + ((p.t - minT) / (maxT - minT)) * plotW;
        const y = padT + (1 - p.y / maxY) * plotH;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

    return (
      <div className="bg-[var(--cae-input-bg)] border border-[var(--cae-border-subtle)] p-1.5 mb-2">
        <div className="flex items-center justify-between text-[9px] text-[var(--cae-text-muted)] mb-1">
          <span>Property Curves vs Temp (degC)</span>
          <span className="flex items-center gap-2">
            <span className="text-[var(--cae-curve-e)]">-- E (MPa)</span>
            <span className="text-[var(--cae-curve-y)]">-- Yield (MPa)</span>
          </span>
        </div>
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[78px] block">
          <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="var(--cae-svg-axis-line)" strokeWidth="1" />
          <line
            x1={padL}
            y1={padT + plotH}
            x2={padL + plotW}
            y2={padT + plotH}
            stroke="var(--cae-svg-axis-line)"
            strokeWidth="1"
          />
          <polyline fill="none" stroke="var(--cae-curve-e)" strokeWidth="1.5" points={ePoints} />
          <polyline
            fill="none"
            stroke="var(--cae-curve-y)"
            strokeWidth="1.4"
            strokeDasharray="3 2"
            points={yPoints}
          />
          <text x={2} y={padT + 7} fill="var(--cae-curve-e)" fontSize="8">
            {(maxE / 1000).toFixed(0)}k
          </text>
          <text x={w - 24} y={padT + 7} fill="var(--cae-curve-y)" fontSize="8">
            {maxY.toFixed(0)}
          </text>
          <text x={padL} y={h - 3} fill="var(--cae-text-muted)" fontSize="7.5">
            {minT}C
          </text>
          <text x={padL + plotW - 22} y={h - 3} fill="var(--cae-text-muted)" fontSize="7.5">
            {maxT}C
          </text>
        </svg>
      </div>
    );
  }, [constitutiveMode, bilinearRows, multilinearRows]);

  const presetSummary =
    scalar.preset !== 'Custom'
      ? BLUEPRINT_MATERIAL_PRESETS[scalar.preset].summary
      : 'Custom — User-calibrated MM_TON_S_C alloy parameters';

  const isTableOverridden = constitutiveMode !== 'linear';

  return (
    <div className="space-y-2.5">
      {/* Hidden local pickers for Browse buttons & Load Preset */}
      <input
        ref={pathPickerRef}
        type="file"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) {
            onChangePaths({ ...paths, [pathPickerFieldRef.current]: f.name });
          }
          e.target.value = '';
        }}
      />
      <input
        ref={presetFileInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onLoadPresetJson(file);
          e.target.value = '';
        }}
      />

      {/* 1. FILE SETTINGS CARD (Matches Top Form Card in User Screenshot) */}
      <SectionBox
        id="card-inputs-files"
        title="File Settings"
        rightLabel="Paths & Presets"
        highlighted={selectedTreeItem === 'inputs-files'}
      >
        <div className="space-y-2">
          <div>
            <div className="text-[10px] font-semibold text-[var(--cae-text-body)] mb-0.5">
              Thermal FRD file
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={paths.tfrd}
                onChange={(e) => onChangePaths({ ...paths, tfrd: e.target.value })}
                className={inputCls}
              />
              <button
                type="button"
                onClick={() => triggerPathPick('tfrd', '.frd')}
                className={browseBtnCls}
              >
                Browse
              </button>
            </div>
          </div>

          <div>
            <div className="text-[10px] font-semibold text-[var(--cae-text-body)] mb-0.5">
              CalculiX executable
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={paths.ccx}
                onChange={(e) => onChangePaths({ ...paths, ccx: e.target.value })}
                className={inputCls}
              />
              <button
                type="button"
                onClick={() => triggerPathPick('ccx', '.exe,*')}
                className={browseBtnCls}
              >
                Browse
              </button>
            </div>
          </div>

          <div>
            <div className="text-[10px] font-semibold text-[var(--cae-text-body)] mb-0.5">
              CalculiX Input Deck (.inp)
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={paths.inpDeck}
                onChange={(e) => onChangePaths({ ...paths, inpDeck: e.target.value })}
                className={inputCls}
              />
              <button
                type="button"
                onClick={() => triggerPathPick('inpDeck', '.inp')}
                className={browseBtnCls}
              >
                Browse / Set
              </button>
            </div>
          </div>

          <div>
            <div className="text-[10px] font-semibold text-[var(--cae-text-body)] mb-0.5">
              Output directory
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={paths.outDir}
                onChange={(e) => onChangePaths({ ...paths, outDir: e.target.value })}
                className={inputCls}
              />
              <button
                type="button"
                onClick={() => triggerPathPick('outDir', '*')}
                className={browseBtnCls}
              >
                Browse
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5 pt-1">
            <button
              type="button"
              onClick={onSavePresetJson}
              className="py-1 bg-[var(--cae-btn-bg)] border border-[var(--cae-border-ctrl)] text-[10px] text-[var(--cae-text-bright)] hover:bg-[var(--cae-btn-hover)]"
            >
              Save Preset
            </button>
            <button
              type="button"
              onClick={() => presetFileInputRef.current?.click()}
              className="py-1 bg-[var(--cae-btn-bg)] border border-[var(--cae-border-ctrl)] text-[10px] text-[var(--cae-text-bright)] hover:bg-[var(--cae-btn-hover)]"
            >
              Load Preset
            </button>
            <button
              type="button"
              onClick={onUpdateInp}
              className="py-1 bg-[var(--cae-accent-bg)] border border-[var(--cae-accent-border)] text-[10px] text-white font-semibold hover:bg-[var(--cae-accent-hover)]"
            >
              Update .inp
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowInpPreview((v) => !v)}
            className="w-full py-0.5 text-[9.5px] text-[var(--cae-text-muted)] hover:text-[var(--cae-text-bright)] text-left"
          >
            {showInpPreview
              ? '[-] Hide Generated CalculiX .inp Deck'
              : '[+] Preview Generated CalculiX .inp Deck'}
          </button>

          {showInpPreview && (
            <pre className="p-2 bg-[var(--cae-input-bg)] border border-[var(--cae-border-subtle)] text-[9.5px] text-[var(--cae-text-body)] overflow-x-auto max-h-44 cae-scroll whitespace-pre tabular-nums">
              {inpSnippet}
            </pre>
          )}
        </div>
      </SectionBox>

      {/* 2. MATERIAL PROPERTIES CARD (Collapsible) */}
      <SectionBox
        id="card-inputs-alloy"
        title="Material Properties"
        rightLabel={`${scalar.preset} · MM_TON_S_C`}
        collapsible
        collapsed={matCollapsed}
        onToggleCollapse={() => setMatCollapsed((v) => !v)}
        highlighted={
          selectedTreeItem === 'inputs-alloy' ||
          selectedTreeItem === 'inputs-root' ||
          selectedTreeItem === 'inputs-tref' ||
          selectedTreeItem === 'inputs-elastic' ||
          selectedTreeItem === 'inputs-plastic' ||
          selectedTreeItem === 'inputs-creep' ||
          selectedTreeItem === 'inputs-thermal'
        }
      >
        {/* Constitutive Material Model sub-box */}
        <div className="bg-[var(--cae-card-alt-bg)] border border-[var(--cae-border-subtle)] p-2 mb-2.5">
          <div className="text-[10px] font-semibold text-[var(--cae-text-main)] mb-1.5">
            Constitutive Material Model
          </div>
          <div className="grid grid-cols-3 gap-1 mb-1.5">
            <button
              type="button"
              onClick={() => onChangeConstitutiveMode('linear')}
              className={btnCls(constitutiveMode === 'linear')}
            >
              Linear Elastic
            </button>
            <button
              type="button"
              onClick={() => onChangeConstitutiveMode('bilinear')}
              className={btnCls(constitutiveMode === 'bilinear')}
            >
              7-Pt Bilinear + Creep
            </button>
            <button
              type="button"
              onClick={() => onChangeConstitutiveMode('multilinear')}
              className={btnCls(constitutiveMode === 'multilinear')}
            >
              13-Pt Multilinear
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label className="flex items-center gap-1.5 text-[10px] text-[var(--cae-text-main)] cursor-pointer">
              <input
                type="checkbox"
                checked={constitutiveMode !== 'linear' && creep.enabled}
                disabled={constitutiveMode === 'linear'}
                onChange={(e) => onChangeCreep({ ...creep, enabled: e.target.checked })}
                className="accent-[#6380a6] h-3 w-3 rounded-none"
              />
              <span className={constitutiveMode === 'linear' ? 'text-[var(--cae-text-dis)]' : ''}>
                Implicit Creep (Garofalo TB,CREEP,,8 -&gt; *VISCO)
              </span>
            </label>
            <select
              aria-label="Hardening Law"
              value={hardeningLaw}
              onChange={(e) => onChangeHardeningLaw(e.target.value as HardeningLaw)}
              className="bg-[var(--cae-input-bg)] border border-[var(--cae-border-ctrl)] text-[var(--cae-text-main)] px-1 py-0.5 text-[9.5px] outline-none"
            >
              <option value="ISOTROPIC">ISOTROPIC</option>
              <option value="KINEMATIC">KINEMATIC</option>
            </select>
          </div>

          {constitutiveMode !== 'linear' && (
            <button
              id="card-inputs-tables"
              type="button"
              onClick={() => setTablesExpanded((v) => !v)}
              className={`w-full py-1 px-2 border flex items-center justify-center gap-1.5 text-[10px] mb-1.5 ${
                tablesExpanded
                  ? 'bg-[var(--cae-accent-bg)] border-[var(--cae-accent-border)] text-white font-semibold'
                  : 'bg-[var(--cae-btn-bg)] border-[var(--cae-border-ctrl)] text-[var(--cae-text-main)] hover:bg-[var(--cae-btn-hover)]'
              }`}
            >
              <SlidersHorizontal size={12} strokeWidth={1.6} />
              <span>
                {tablesExpanded ? 'Hide' : 'View / Edit'} Temp-Dep{' '}
                {constitutiveMode === 'bilinear' ? 'Bilinear' : 'Multilinear'} &amp; Creep
                Tables...
              </span>
            </button>
          )}

          <div className="text-[9.5px] text-[var(--cae-accent-text)] tabular-nums leading-tight">
            Active:{' '}
            {constitutiveMode === 'linear'
              ? 'Linear Elastic'
              : constitutiveMode === 'bilinear'
              ? 'Temp-Dep Bilinear (50-595 C)'
              : 'Temp-Dep Multilinear (20-550 C)'}
            {constitutiveMode !== 'linear' && creep.enabled
              ? ` + Garofalo Creep -> *VISCO (CETOL=${creep.cetol.toExponential(1)}, ${
                  analysis.nlgeom ? 'NLGEOM, ' : ''
                }${analysis.lineSearch ? 'LNSRCH, ' : ''}NEQIT=${analysis.neqit})`
              : ` -> *${analysis.stepType}`}
          </div>

          {/* Inline Expandable Curve Plot + Editable Temp Table + Garofalo Creep */}
          {constitutiveMode !== 'linear' && tablesExpanded && (
            <div className="mt-2 pt-2 border-t border-[var(--cae-border-subtle)] space-y-2">
              {curveSvg}

              {constitutiveMode === 'bilinear' ? (
                <>
                  <div className="overflow-x-auto cae-scroll border border-[var(--cae-border-subtle)] bg-[var(--cae-input-bg)]">
                    <table className="w-full text-[9.5px] tabular-nums border-collapse">
                      <thead>
                        <tr className="bg-[var(--cae-card-hdr)] text-[var(--cae-text-soft)] border-b border-[var(--cae-border-subtle)]">
                          <th className="py-1 px-1 text-right font-semibold">T(C)</th>
                          <th className="py-1 px-1 text-right font-semibold">E(MPa)</th>
                          <th className="py-1 px-1 text-right font-semibold">nu</th>
                          <th className="py-1 px-1 text-right font-semibold">Sy</th>
                          <th className="py-1 px-1 text-right font-semibold">ET</th>
                          <th className="py-1 px-1 text-right font-semibold">H</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bilinearRows.map((row, idx) => {
                          const H = computePlasticSlopeH(row.E, row.tangentMod);
                          const updateRow = (patch: Partial<BilinearTempRow>) => {
                            onChangeBilinearRows(
                              bilinearRows.map((r, i) =>
                                i === idx ? { ...r, ...patch } : r
                              )
                            );
                          };
                          return (
                            <tr
                              key={idx}
                              className="border-b border-[var(--cae-border-row-alt)] last:border-b-0 hover:bg-[var(--cae-row-hover)]"
                            >
                              <td className="p-0.5">
                                <input
                                  type="number"
                                  value={row.tempC}
                                  onChange={(e) =>
                                    updateRow({ tempC: parseFloat(e.target.value) || 0 })
                                  }
                                  className="w-9 bg-transparent text-right text-[var(--cae-text-bright)] outline-none"
                                />
                              </td>
                              <td className="p-0.5">
                                <input
                                  type="number"
                                  value={row.E}
                                  onChange={(e) =>
                                    updateRow({ E: parseFloat(e.target.value) || 0 })
                                  }
                                  className="w-12 bg-transparent text-right text-[var(--cae-text-bright)] outline-none"
                                />
                              </td>
                              <td className="p-0.5">
                                <input
                                  type="number"
                                  step="0.01"
                                  value={row.poisson}
                                  onChange={(e) =>
                                    updateRow({ poisson: parseFloat(e.target.value) || 0 })
                                  }
                                  className="w-8 bg-transparent text-right text-[var(--cae-text-body)] outline-none"
                                />
                              </td>
                              <td className="p-0.5">
                                <input
                                  type="number"
                                  value={row.yieldStress}
                                  onChange={(e) =>
                                    updateRow({
                                      yieldStress: parseFloat(e.target.value) || 0,
                                    })
                                  }
                                  className="w-9 bg-transparent text-right text-[var(--cae-text-bright)] outline-none"
                                />
                              </td>
                              <td className="p-0.5">
                                <input
                                  type="number"
                                  value={row.tangentMod}
                                  onChange={(e) =>
                                    updateRow({
                                      tangentMod: parseFloat(e.target.value) || 0,
                                    })
                                  }
                                  className="w-9 bg-transparent text-right text-[var(--cae-text-body)] outline-none"
                                />
                              </td>
                              <td className="p-0.5 text-right text-[var(--cae-text-muted)] pr-1">
                                {H.toFixed(0)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        const last = bilinearRows[bilinearRows.length - 1];
                        onChangeBilinearRows([
                          ...bilinearRows,
                          {
                            tempC: (last?.tempC ?? 550) + 25,
                            E: Math.max(5000, (last?.E ?? 10000) - 2000),
                            poisson: last?.poisson ?? 0.38,
                            cte: last?.cte ?? 2.95e-5,
                            yieldStress: Math.max(3, (last?.yieldStress ?? 5) - 1),
                            tangentMod: last?.tangentMod ?? 20,
                          },
                        ]);
                      }}
                      className="flex-1 py-0.5 bg-[var(--cae-btn-bg)] border border-[var(--cae-border-ctrl)] text-[9.5px] hover:bg-[var(--cae-btn-hover)]"
                    >
                      + Add Row
                    </button>
                    <button
                      type="button"
                      disabled={bilinearRows.length <= 2}
                      onClick={() => onChangeBilinearRows(bilinearRows.slice(0, -1))}
                      className="flex-1 py-0.5 bg-[var(--cae-btn-bg)] border border-[var(--cae-border-ctrl)] text-[9.5px] hover:bg-[var(--cae-btn-hover)] disabled:opacity-40"
                    >
                      - Remove Last
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeBilinearRows(DEFAULT_BILINEAR_ROWS)}
                      className="flex-1 py-0.5 bg-[var(--cae-btn-bg)] border border-[var(--cae-border-ctrl)] text-[9.5px] hover:bg-[var(--cae-btn-hover)]"
                    >
                      Reset AA6082
                    </button>
                  </div>
                </>
              ) : (
                <div className="max-h-40 overflow-y-auto cae-scroll border border-[var(--cae-border-subtle)] bg-[var(--cae-input-bg)]">
                  <table className="w-full text-[9.5px] tabular-nums border-collapse">
                    <thead className="sticky top-0 bg-[var(--cae-card-hdr)]">
                      <tr className="text-[var(--cae-text-soft)] border-b border-[var(--cae-border-subtle)]">
                        <th className="py-1 px-1 text-right font-semibold">T(C)</th>
                        <th className="py-1 px-1 text-right font-semibold">E</th>
                        <th className="py-1 px-1 text-right font-semibold">Sy(0)</th>
                        <th className="py-1 px-1 text-right font-semibold">0.2%</th>
                        <th className="py-1 px-1 text-right font-semibold">0.5%</th>
                        <th className="py-1 px-1 text-right font-semibold">1.0%</th>
                      </tr>
                    </thead>
                    <tbody>
                      {multilinearRows.map((row, idx) => {
                        const updateMulti = (patch: Partial<MultilinearTempRow>) => {
                          onChangeMultilinearRows(
                            multilinearRows.map((r, i) =>
                              i === idx ? { ...r, ...patch } : r
                            )
                          );
                        };
                        return (
                          <tr
                            key={row.tempC + '-' + idx}
                            className="border-b border-[var(--cae-border-row-alt)] last:border-b-0 hover:bg-[var(--cae-row-hover)]"
                          >
                            <td className="p-0.5 text-right text-[var(--cae-text-sub)] pr-1">
                              {row.tempC}
                            </td>
                            <td className="p-0.5">
                              <input
                                type="number"
                                value={row.E}
                                onChange={(e) =>
                                  updateMulti({ E: parseFloat(e.target.value) || 0 })
                                }
                                className="w-11 bg-transparent text-right text-[var(--cae-text-bright)] outline-none"
                              />
                            </td>
                            <td className="p-0.5">
                              <input
                                type="number"
                                value={row.yield0}
                                onChange={(e) =>
                                  updateMulti({ yield0: parseFloat(e.target.value) || 0 })
                                }
                                className="w-9 bg-transparent text-right text-[var(--cae-text-bright)] outline-none"
                              />
                            </td>
                            <td className="p-0.5">
                              <input
                                type="number"
                                value={row.stress02}
                                onChange={(e) =>
                                  updateMulti({
                                    stress02: parseFloat(e.target.value) || 0,
                                  })
                                }
                                className="w-9 bg-transparent text-right text-[var(--cae-text-body)] outline-none"
                              />
                            </td>
                            <td className="p-0.5">
                              <input
                                type="number"
                                value={row.stress05}
                                onChange={(e) =>
                                  updateMulti({
                                    stress05: parseFloat(e.target.value) || 0,
                                  })
                                }
                                className="w-9 bg-transparent text-right text-[var(--cae-text-body)] outline-none"
                              />
                            </td>
                            <td className="p-0.5">
                              <input
                                type="number"
                                value={row.stress10}
                                onChange={(e) =>
                                  updateMulti({
                                    stress10: parseFloat(e.target.value) || 0,
                                  })
                                }
                                className="w-9 bg-transparent text-right text-[var(--cae-text-body)] outline-none"
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Garofalo Creep Parameters */}
              <div className="bg-[var(--cae-card-bg)] border border-[var(--cae-border-subtle)] p-1.5">
                <div className="text-[9.5px] font-semibold text-[var(--cae-text-main)] mb-1 flex justify-between">
                  <span>Garofalo Creep Constants</span>
                  <span className="text-[var(--cae-text-dim)] font-normal">
                    {creep.enabled ? '*VISCO Active' : 'Disabled'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <div>
                    <div className="text-[9px] text-[var(--cae-text-dim)]">C1 (1/s)</div>
                    <input
                      type="text"
                      disabled={!creep.enabled}
                      value={creep.c1.toExponential(1)}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        if (!Number.isNaN(v)) onChangeCreep({ ...creep, c1: v });
                      }}
                      className={creep.enabled ? inputCls : disabledInputCls}
                    />
                  </div>
                  <div>
                    <div className="text-[9px] text-[var(--cae-text-dim)]">C2 (1/MPa)</div>
                    <input
                      type="number"
                      step="0.005"
                      disabled={!creep.enabled}
                      value={creep.c2}
                      onChange={(e) =>
                        onChangeCreep({ ...creep, c2: parseFloat(e.target.value) || 0 })
                      }
                      className={creep.enabled ? inputCls : disabledInputCls}
                    />
                  </div>
                  <div>
                    <div className="text-[9px] text-[var(--cae-text-dim)]">C3 (-)</div>
                    <input
                      type="number"
                      step="0.1"
                      disabled={!creep.enabled}
                      value={creep.c3}
                      onChange={(e) =>
                        onChangeCreep({ ...creep, c3: parseFloat(e.target.value) || 0 })
                      }
                      className={creep.enabled ? inputCls : disabledInputCls}
                    />
                  </div>
                  <div>
                    <div className="text-[9px] text-[var(--cae-text-dim)]">C4 Q/R (K)</div>
                    <input
                      type="number"
                      step="100"
                      disabled={!creep.enabled}
                      value={creep.c4}
                      onChange={(e) =>
                        onChangeCreep({ ...creep, c4: parseFloat(e.target.value) || 0 })
                      }
                      className={creep.enabled ? inputCls : disabledInputCls}
                    />
                  </div>
                  <div>
                    <div className="text-[9px] text-[var(--cae-text-dim)]">TOFFSET (K)</div>
                    <input
                      type="number"
                      disabled={!creep.enabled}
                      value={creep.toffset}
                      onChange={(e) =>
                        onChangeCreep({
                          ...creep,
                          toffset: parseFloat(e.target.value) || 0,
                        })
                      }
                      className={creep.enabled ? inputCls : disabledInputCls}
                    />
                  </div>
                  <div>
                    <div className="text-[9px] text-[var(--cae-text-dim)]">CETOL</div>
                    <input
                      type="text"
                      disabled={!creep.enabled}
                      value={creep.cetol.toExponential(1)}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        if (!Number.isNaN(v)) onChangeCreep({ ...creep, cetol: v });
                      }}
                      className={creep.enabled ? inputCls : disabledInputCls}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Material preset selector + description */}
        <div className="flex items-center gap-2 mb-1">
          <span className="w-28 shrink-0 text-[10.5px] font-semibold text-[var(--cae-text-main)]">
            Material preset:
          </span>
          <select
            aria-label="Material preset"
            value={scalar.preset}
            onChange={(e) => onSelectPreset(e.target.value as MaterialPresetId)}
            className="flex-1 bg-[var(--cae-input-bg)] border border-[var(--cae-border-ctrl)] focus:border-[var(--cae-accent-focus)] text-[var(--cae-text-bright)] px-2 py-0.5 text-[10.5px] outline-none"
          >
            <option value="AA6082">AA6082 (Al-Mg-Si Structural)</option>
            <option value="AA6061">AA6061 (Al-Mg-Si-Cu Tooling)</option>
            <option value="AA6063">AA6063 (High-Cond Extrusion)</option>
            <option value="Custom">Custom</option>
          </select>
        </div>
        <div className="text-[9.5px] text-[var(--cae-text-dim)] mb-2.5">{presetSummary}</div>

        {/* Horizontal Label | Input | Unit Rows */}
        <div className="space-y-1.5">
          <div className="grid grid-cols-[112px_1fr_86px] items-center gap-1.5">
            <span className="text-[10px] text-[var(--cae-text-body)]">Alpha CTE</span>
            <input
              type="text"
              disabled={isTableOverridden}
              value={scalar.alpha.toExponential(2)}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                if (!Number.isNaN(v)) {
                  onChangeScalar({ ...scalar, preset: 'Custom', alpha: v });
                }
              }}
              className={isTableOverridden ? disabledInputCls : inputCls}
            />
            <span className="text-[9.5px] text-[var(--cae-text-dim)]">per degC</span>
          </div>

          <div className="grid grid-cols-[112px_1fr_86px] items-center gap-1.5">
            <span className="text-[10px] text-[var(--cae-text-body)]">Beta</span>
            <input
              type="number"
              step="0.0001"
              value={scalar.beta}
              onChange={(e) =>
                onChangeScalar({
                  ...scalar,
                  preset: 'Custom',
                  beta: parseFloat(e.target.value) || 0,
                })
              }
              className={inputCls}
            />
            <span className="text-[9.5px] text-[var(--cae-text-dim)]">per phase frac</span>
          </div>

          <div
            id="row-inputs-tref"
            className="grid grid-cols-[112px_1fr_86px] items-center gap-1.5"
          >
            <span className="text-[10px] text-[var(--cae-text-bright)] font-semibold">T Reference</span>
            <input
              type="number"
              step="5"
              value={scalar.tref}
              onChange={(e) =>
                onChangeScalar({
                  ...scalar,
                  tref: parseFloat(e.target.value) || 0,
                })
              }
              className="w-full bg-[var(--cae-input-bg)] border border-[var(--cae-accent-focus)] text-[var(--cae-text-bright)] px-2 py-0.5 text-[10.5px] tabular-nums outline-none"
            />
            <span className="text-[9.5px] text-[var(--cae-text-dim)]">degC</span>
          </div>
          <div className="grid grid-cols-[112px_1fr] items-center gap-1.5">
            <span className="text-[9px] text-[var(--cae-text-dim)]">Quick T_ref</span>
            <div className="grid grid-cols-4 gap-1">
              {TREF_QUICK_PRESETS.map((q) => (
                <button
                  key={q.tempC}
                  type="button"
                  onClick={() => onChangeScalar({ ...scalar, tref: q.tempC })}
                  className={btnCls(Math.abs(scalar.tref - q.tempC) < 0.5)}
                >
                  {q.tempC === 525 ? '525 Sol' : `${q.tempC} C`}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-[112px_1fr_86px] items-center gap-1.5">
            <span className="text-[10px] text-[var(--cae-text-body)]">E Modulus</span>
            <input
              type="number"
              disabled={isTableOverridden}
              value={scalar.E}
              onChange={(e) =>
                onChangeScalar({
                  ...scalar,
                  preset: 'Custom',
                  E: parseFloat(e.target.value) || 0,
                })
              }
              className={isTableOverridden ? disabledInputCls : inputCls}
            />
            <span className="text-[9.5px] text-[var(--cae-text-dim)]">MPa</span>
          </div>

          <div className="grid grid-cols-[112px_1fr_86px] items-center gap-1.5">
            <span className="text-[10px] text-[var(--cae-text-body)]">Poisson Ratio</span>
            <input
              type="number"
              step="0.01"
              disabled={isTableOverridden}
              value={scalar.poisson}
              onChange={(e) =>
                onChangeScalar({
                  ...scalar,
                  preset: 'Custom',
                  poisson: parseFloat(e.target.value) || 0,
                })
              }
              className={isTableOverridden ? disabledInputCls : inputCls}
            />
            <span className="text-[9.5px] text-[var(--cae-text-dim)]">dimensionless</span>
          </div>

          <div className="grid grid-cols-[112px_1fr_86px] items-center gap-1.5">
            <span className="text-[10px] text-[var(--cae-text-body)]">Density</span>
            <input
              type="text"
              value={scalar.density.toExponential(1)}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                if (!Number.isNaN(v)) {
                  onChangeScalar({ ...scalar, preset: 'Custom', density: v });
                }
              }}
              className={inputCls}
            />
            <span className="text-[9.5px] text-[var(--cae-text-dim)]">tonne/mm3</span>
          </div>

          <div className="pt-1 pb-0.5">
            <label className="flex items-center gap-1.5 text-[10px] text-[var(--cae-text-main)] cursor-pointer">
              <input
                type="checkbox"
                checked={scalar.plasticEnabled}
                onChange={(e) =>
                  onChangeScalar({ ...scalar, plasticEnabled: e.target.checked })
                }
                className="accent-[#6380a6] h-3 w-3 rounded-none"
              />
              <span>Enable Plastic Hardening (*PLASTIC)</span>
            </label>
          </div>

          <div className="grid grid-cols-[112px_1fr_86px] items-center gap-1.5">
            <span className="text-[10px] text-[var(--cae-text-body)]">Yield Strength</span>
            <input
              type="number"
              disabled={isTableOverridden || !scalar.plasticEnabled}
              value={scalar.yieldStress}
              onChange={(e) =>
                onChangeScalar({
                  ...scalar,
                  preset: 'Custom',
                  yieldStress: parseFloat(e.target.value) || 0,
                })
              }
              className={
                isTableOverridden || !scalar.plasticEnabled
                  ? disabledInputCls
                  : inputCls
              }
            />
            <span className="text-[9.5px] text-[var(--cae-text-dim)]">MPa</span>
          </div>

          <div
            id="row-inputs-thermal"
            className="grid grid-cols-[112px_1fr_86px] items-center gap-1.5"
          >
            <span className="text-[10px] text-[var(--cae-text-body)]">Thermal Conductivity</span>
            <input
              type="number"
              disabled={analysis.couplingMode === 'ONE_WAY'}
              value={scalar.cond}
              onChange={(e) =>
                onChangeScalar({
                  ...scalar,
                  preset: 'Custom',
                  cond: parseFloat(e.target.value) || 0,
                })
              }
              className={analysis.couplingMode === 'ONE_WAY' ? disabledInputCls : inputCls}
            />
            <span className="text-[9.5px] text-[var(--cae-text-dim)]">N/(s.K)</span>
          </div>

          <div className="grid grid-cols-[112px_1fr_86px] items-center gap-1.5">
            <span className="text-[10px] text-[var(--cae-text-body)]">Specific Heat</span>
            <input
              type="text"
              disabled={analysis.couplingMode === 'ONE_WAY'}
              value={scalar.specHeat.toExponential(1)}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                if (!Number.isNaN(v)) {
                  onChangeScalar({ ...scalar, preset: 'Custom', specHeat: v });
                }
              }}
              className={analysis.couplingMode === 'ONE_WAY' ? disabledInputCls : inputCls}
            />
            <span className="text-[9.5px] text-[var(--cae-text-dim)]">N.mm/(tonne.K)</span>
          </div>
        </div>
      </SectionBox>

      {/* 3. JMAK KINETICS PARAMETERS */}
      <SectionBox
        id="card-inputs-jmak"
        title="JMAK Kinetics Parameters"
        rightLabel={jmak.useTtt ? 'TTT Model' : 'Arrhenius'}
        highlighted={selectedTreeItem === 'inputs-jmak'}
      >
        <label className="flex items-center gap-1.5 mb-2 text-[10px] text-[var(--cae-text-main)] cursor-pointer">
          <input
            type="checkbox"
            checked={jmak.useTtt}
            onChange={(e) => onChangeJmak({ ...jmak, useTtt: e.target.checked })}
            className="accent-[#6380a6] h-3 w-3 rounded-none"
          />
          <span>Use TTT branching model (locks k0, Q, T high/low)</span>
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          <div>
            <div className="text-[9px] text-[var(--cae-text-dim)]">k0 (s^-n)</div>
            <input
              type="text"
              disabled={jmak.useTtt}
              value={jmak.k0.toExponential(0)}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                if (!Number.isNaN(v)) onChangeJmak({ ...jmak, k0: v });
              }}
              className={jmak.useTtt ? disabledInputCls : inputCls}
            />
          </div>
          <div>
            <div className="text-[9px] text-[var(--cae-text-dim)]">Q (J/mol)</div>
            <input
              type="number"
              disabled={jmak.useTtt}
              value={jmak.Q}
              onChange={(e) =>
                onChangeJmak({ ...jmak, Q: parseFloat(e.target.value) || 0 })
              }
              className={jmak.useTtt ? disabledInputCls : inputCls}
            />
          </div>
          <div>
            <div className="text-[9px] text-[var(--cae-text-dim)]">Avrami n</div>
            <input
              type="number"
              step="0.05"
              value={jmak.n}
              onChange={(e) =>
                onChangeJmak({ ...jmak, n: parseFloat(e.target.value) || 0 })
              }
              className={inputCls}
            />
          </div>
          <div>
            <div className="text-[9px] text-[var(--cae-text-dim)]">Max dt (s)</div>
            <input
              type="number"
              step="0.01"
              value={jmak.dt}
              onChange={(e) =>
                onChangeJmak({ ...jmak, dt: parseFloat(e.target.value) || 0 })
              }
              className={inputCls}
            />
          </div>
          <div>
            <div className="text-[9px] text-[var(--cae-text-dim)]">T high (C)</div>
            <input
              type="number"
              disabled={jmak.useTtt}
              value={jmak.tHigh}
              onChange={(e) =>
                onChangeJmak({ ...jmak, tHigh: parseFloat(e.target.value) || 0 })
              }
              className={jmak.useTtt ? disabledInputCls : inputCls}
            />
          </div>
          <div>
            <div className="text-[9px] text-[var(--cae-text-dim)]">T low (C)</div>
            <input
              type="number"
              disabled={jmak.useTtt}
              value={jmak.tLow}
              onChange={(e) =>
                onChangeJmak({ ...jmak, tLow: parseFloat(e.target.value) || 0 })
              }
              className={jmak.useTtt ? disabledInputCls : inputCls}
            />
          </div>
        </div>
      </SectionBox>
    </div>
  );
};
