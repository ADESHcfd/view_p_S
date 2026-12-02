import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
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
  children: React.ReactNode;
}> = ({ id, title, rightLabel, highlighted, children }) => (
  <div
    id={id}
    className={`bg-[#202225] border ${
      highlighted ? 'border-[#5c7ea8]' : 'border-[#3a3d44]'
    }`}
  >
    <div className="h-6 bg-[#2b2d30] border-b border-[#34373d] px-2 flex items-center justify-between text-[11px] font-semibold text-[#d8dbe0]">
      <span>{title}</span>
      {rightLabel && (
        <span className="text-[9.5px] font-normal tabular-nums text-[#8e939c]">
          {rightLabel}
        </span>
      )}
    </div>
    <div className="p-2.5 text-[10.5px] text-[#c8ccd2]">{children}</div>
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
        ? 'bg-[#38557a] border-[#52739e] text-white font-semibold'
        : 'bg-[#2b2d30] border-[#3e4147] text-[#c8ccd2] hover:bg-[#34373d] hover:text-white'
    }`;

  const inputCls =
    'w-full bg-[#181a1d] border border-[#3e4147] focus:border-[#5c7ea8] text-[#e6e8ec] px-2 py-0.5 text-[10.5px] tabular-nums outline-none';

  const disabledInputCls =
    'w-full bg-[#24262a] border border-[#32353b] text-[#7a7e88] px-2 py-0.5 text-[10.5px] tabular-nums outline-none cursor-not-allowed';

  const browseBtnCls =
    'px-2.5 py-0.5 bg-[#2b2d30] border border-[#3e4147] text-[10px] text-[#d8dbe0] hover:bg-[#34373d] hover:text-white shrink-0';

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
      <div className="bg-[#181a1d] border border-[#34373d] p-1.5 mb-2">
        <div className="flex items-center justify-between text-[9px] text-[#92969f] mb-1">
          <span>Property Curves vs Temp (degC)</span>
          <span className="flex items-center gap-2">
            <span className="text-[#7aa0c4]">-- E (MPa)</span>
            <span className="text-[#c4ab74]">-- Yield (MPa)</span>
          </span>
        </div>
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[78px] block">
          <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#3e4147" strokeWidth="1" />
          <line
            x1={padL}
            y1={padT + plotH}
            x2={padL + plotW}
            y2={padT + plotH}
            stroke="#3e4147"
            strokeWidth="1"
          />
          <polyline fill="none" stroke="#6e8ead" strokeWidth="1.5" points={ePoints} />
          <polyline
            fill="none"
            stroke="#b59a5c"
            strokeWidth="1.4"
            strokeDasharray="3 2"
            points={yPoints}
          />
          <text x={2} y={padT + 7} fill="#8aa7c4" fontSize="8">
            {(maxE / 1000).toFixed(0)}k
          </text>
          <text x={w - 24} y={padT + 7} fill="#c4ab74" fontSize="8">
            {maxY.toFixed(0)}
          </text>
          <text x={padL} y={h - 3} fill="#92969f" fontSize="7.5">
            {minT}C
          </text>
          <text x={padL + plotW - 22} y={h - 3} fill="#92969f" fontSize="7.5">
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
            <div className="text-[10px] font-semibold text-[#c8ccd2] mb-0.5">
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
            <div className="text-[10px] font-semibold text-[#c8ccd2] mb-0.5">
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
            <div className="text-[10px] font-semibold text-[#c8ccd2] mb-0.5">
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
            <div className="text-[10px] font-semibold text-[#c8ccd2] mb-0.5">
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
              className="py-1 bg-[#2b2d30] border border-[#3e4147] text-[10px] text-[#e6e8ec] hover:bg-[#34373d] hover:text-white"
            >
              Save Preset
            </button>
            <button
              type="button"
              onClick={() => presetFileInputRef.current?.click()}
              className="py-1 bg-[#2b2d30] border border-[#3e4147] text-[10px] text-[#e6e8ec] hover:bg-[#34373d] hover:text-white"
            >
              Load Preset
            </button>
            <button
              type="button"
              onClick={onUpdateInp}
              className="py-1 bg-[#38557a] border border-[#52739e] text-[10px] text-white font-semibold hover:bg-[#42638f]"
            >
              Update .inp
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowInpPreview((v) => !v)}
            className="w-full py-0.5 text-[9.5px] text-[#92969f] hover:text-[#e6e8ec] text-left"
          >
            {showInpPreview
              ? '[-] Hide Generated CalculiX .inp Deck'
              : '[+] Preview Generated CalculiX .inp Deck'}
          </button>

          {showInpPreview && (
            <pre className="p-2 bg-[#16181b] border border-[#34373d] text-[9.5px] text-[#c8ccd2] overflow-x-auto max-h-44 cae-scroll whitespace-pre tabular-nums">
              {inpSnippet}
            </pre>
          )}
        </div>
      </SectionBox>

      {/* 2. MATERIAL PROPERTIES CARD (Matches Bottom Form Card in User Screenshot) */}
      <SectionBox
        id="card-inputs-alloy"
        title="Material Properties"
        rightLabel="MM_TON_S_C"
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
        <div className="bg-[#1b1d20] border border-[#34373d] p-2 mb-2.5">
          <div className="text-[10px] font-semibold text-[#d8dbe0] mb-1.5">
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
            <label className="flex items-center gap-1.5 text-[10px] text-[#d8dbe0] cursor-pointer">
              <input
                type="checkbox"
                checked={constitutiveMode !== 'linear' && creep.enabled}
                disabled={constitutiveMode === 'linear'}
                onChange={(e) => onChangeCreep({ ...creep, enabled: e.target.checked })}
                className="accent-[#6380a6] h-3 w-3 rounded-none"
              />
              <span className={constitutiveMode === 'linear' ? 'text-[#6c7078]' : ''}>
                Implicit Creep (Garofalo TB,CREEP,,8 -&gt; *VISCO)
              </span>
            </label>
            <select
              aria-label="Hardening Law"
              value={hardeningLaw}
              onChange={(e) => onChangeHardeningLaw(e.target.value as HardeningLaw)}
              className="bg-[#181a1d] border border-[#3e4147] text-[#d8dbe0] px-1 py-0.5 text-[9.5px] outline-none"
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
                  ? 'bg-[#38557a] border-[#52739e] text-white font-semibold'
                  : 'bg-[#2b2d30] border-[#3e4147] text-[#d8dbe0] hover:bg-[#34373d]'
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

          <div className="text-[9.5px] text-[#8da8c7] tabular-nums leading-tight">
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
            <div className="mt-2 pt-2 border-t border-[#34373d] space-y-2">
              {curveSvg}

              {constitutiveMode === 'bilinear' ? (
                <>
                  <div className="overflow-x-auto cae-scroll border border-[#34373d] bg-[#181a1d]">
                    <table className="w-full text-[9.5px] tabular-nums border-collapse">
                      <thead>
                        <tr className="bg-[#2b2d30] text-[#b8bcc4] border-b border-[#34373d]">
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
                              className="border-b border-[#26282c] last:border-b-0 hover:bg-[#23262b]"
                            >
                              <td className="p-0.5">
                                <input
                                  type="number"
                                  value={row.tempC}
                                  onChange={(e) =>
                                    updateRow({ tempC: parseFloat(e.target.value) || 0 })
                                  }
                                  className="w-9 bg-transparent text-right text-[#e6e8ec] outline-none"
                                />
                              </td>
                              <td className="p-0.5">
                                <input
                                  type="number"
                                  value={row.E}
                                  onChange={(e) =>
                                    updateRow({ E: parseFloat(e.target.value) || 0 })
                                  }
                                  className="w-12 bg-transparent text-right text-[#e6e8ec] outline-none"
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
                                  className="w-8 bg-transparent text-right text-[#c8ccd2] outline-none"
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
                                  className="w-9 bg-transparent text-right text-[#e6e8ec] outline-none"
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
                                  className="w-9 bg-transparent text-right text-[#c8ccd2] outline-none"
                                />
                              </td>
                              <td className="p-0.5 text-right text-[#92969f] pr-1">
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
                      className="flex-1 py-0.5 bg-[#2b2d30] border border-[#3e4147] text-[9.5px] hover:bg-[#34373d]"
                    >
                      + Add Row
                    </button>
                    <button
                      type="button"
                      disabled={bilinearRows.length <= 2}
                      onClick={() => onChangeBilinearRows(bilinearRows.slice(0, -1))}
                      className="flex-1 py-0.5 bg-[#2b2d30] border border-[#3e4147] text-[9.5px] hover:bg-[#34373d] disabled:opacity-40"
                    >
                      - Remove Last
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeBilinearRows(DEFAULT_BILINEAR_ROWS)}
                      className="flex-1 py-0.5 bg-[#2b2d30] border border-[#3e4147] text-[9.5px] hover:bg-[#34373d]"
                    >
                      Reset AA6082
                    </button>
                  </div>
                </>
              ) : (
                <div className="max-h-40 overflow-y-auto cae-scroll border border-[#34373d] bg-[#181a1d]">
                  <table className="w-full text-[9.5px] tabular-nums border-collapse">
                    <thead className="sticky top-0 bg-[#2b2d30]">
                      <tr className="text-[#b8bcc4] border-b border-[#34373d]">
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
                            className="border-b border-[#26282c] last:border-b-0 hover:bg-[#23262b]"
                          >
                            <td className="p-0.5 text-right text-[#a4a8b0] pr-1">
                              {row.tempC}
                            </td>
                            <td className="p-0.5">
                              <input
                                type="number"
                                value={row.E}
                                onChange={(e) =>
                                  updateMulti({ E: parseFloat(e.target.value) || 0 })
                                }
                                className="w-11 bg-transparent text-right text-[#e6e8ec] outline-none"
                              />
                            </td>
                            <td className="p-0.5">
                              <input
                                type="number"
                                value={row.yield0}
                                onChange={(e) =>
                                  updateMulti({ yield0: parseFloat(e.target.value) || 0 })
                                }
                                className="w-9 bg-transparent text-right text-[#e6e8ec] outline-none"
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
                                className="w-9 bg-transparent text-right text-[#c8ccd2] outline-none"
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
                                className="w-9 bg-transparent text-right text-[#c8ccd2] outline-none"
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
                                className="w-9 bg-transparent text-right text-[#c8ccd2] outline-none"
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
              <div className="bg-[#202225] border border-[#34373d] p-1.5">
                <div className="text-[9.5px] font-semibold text-[#d8dbe0] mb-1 flex justify-between">
                  <span>Garofalo Creep Constants</span>
                  <span className="text-[#8e939c] font-normal">
                    {creep.enabled ? '*VISCO Active' : 'Disabled'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <div>
                    <div className="text-[9px] text-[#8e939c]">C1 (1/s)</div>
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
                    <div className="text-[9px] text-[#8e939c]">C2 (1/MPa)</div>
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
                    <div className="text-[9px] text-[#8e939c]">C3 (-)</div>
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
                    <div className="text-[9px] text-[#8e939c]">C4 Q/R (K)</div>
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
                    <div className="text-[9px] text-[#8e939c]">TOFFSET (K)</div>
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
                    <div className="text-[9px] text-[#8e939c]">CETOL</div>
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
          <span className="w-28 shrink-0 text-[10.5px] font-semibold text-[#d8dbe0]">
            Material preset:
          </span>
          <select
            aria-label="Material preset"
            value={scalar.preset}
            onChange={(e) => onSelectPreset(e.target.value as MaterialPresetId)}
            className="flex-1 bg-[#181a1d] border border-[#3e4147] focus:border-[#5c7ea8] text-[#e6e8ec] px-2 py-0.5 text-[10.5px] outline-none"
          >
            <option value="AA6082">AA6082 (Al-Mg-Si Structural)</option>
            <option value="AA6061">AA6061 (Al-Mg-Si-Cu Tooling)</option>
            <option value="AA6063">AA6063 (High-Cond Extrusion)</option>
            <option value="Custom">Custom</option>
          </select>
        </div>
        <div className="text-[9.5px] text-[#8e939c] mb-2.5">{presetSummary}</div>

        {/* Horizontal Label | Input | Unit Rows matching user screenshot */}
        <div className="space-y-1.5">
          <div className="grid grid-cols-[112px_1fr_86px] items-center gap-1.5">
            <span className="text-[10px] text-[#c8ccd2]">Alpha CTE</span>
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
            <span className="text-[9.5px] text-[#8e939c]">per degC</span>
          </div>

          <div className="grid grid-cols-[112px_1fr_86px] items-center gap-1.5">
            <span className="text-[10px] text-[#c8ccd2]">Beta</span>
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
            <span className="text-[9.5px] text-[#8e939c]">per phase frac</span>
          </div>

          <div
            id="row-inputs-tref"
            className="grid grid-cols-[112px_1fr_86px] items-center gap-1.5"
          >
            <span className="text-[10px] text-[#e6e8ec] font-semibold">T Reference</span>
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
              className="w-full bg-[#181a1d] border border-[#5c7ea8] text-[#e6e8ec] px-2 py-0.5 text-[10.5px] tabular-nums outline-none"
            />
            <span className="text-[9.5px] text-[#8e939c]">degC</span>
          </div>
          <div className="grid grid-cols-[112px_1fr] items-center gap-1.5">
            <span className="text-[9px] text-[#8e939c]">Quick T_ref</span>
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
            <span className="text-[10px] text-[#c8ccd2]">E Modulus</span>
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
            <span className="text-[9.5px] text-[#8e939c]">MPa</span>
          </div>

          <div className="grid grid-cols-[112px_1fr_86px] items-center gap-1.5">
            <span className="text-[10px] text-[#c8ccd2]">Poisson Ratio</span>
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
            <span className="text-[9.5px] text-[#8e939c]">dimensionless</span>
          </div>

          <div className="grid grid-cols-[112px_1fr_86px] items-center gap-1.5">
            <span className="text-[10px] text-[#c8ccd2]">Density</span>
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
            <span className="text-[9.5px] text-[#8e939c]">tonne/mm3</span>
          </div>

          <div className="pt-1 pb-0.5">
            <label className="flex items-center gap-1.5 text-[10px] text-[#d8dbe0] cursor-pointer">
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
            <span className="text-[10px] text-[#c8ccd2]">Yield Strength</span>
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
            <span className="text-[9.5px] text-[#8e939c]">MPa</span>
          </div>

          <div
            id="row-inputs-thermal"
            className="grid grid-cols-[112px_1fr_86px] items-center gap-1.5"
          >
            <span className="text-[10px] text-[#c8ccd2]">Thermal Conductivity</span>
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
            <span className="text-[9.5px] text-[#8e939c]">N/(s.K)</span>
          </div>

          <div className="grid grid-cols-[112px_1fr_86px] items-center gap-1.5">
            <span className="text-[10px] text-[#c8ccd2]">Specific Heat</span>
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
            <span className="text-[9.5px] text-[#8e939c]">N.mm/(tonne.K)</span>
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
        <label className="flex items-center gap-1.5 mb-2 text-[10px] text-[#d8dbe0] cursor-pointer">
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
            <div className="text-[9px] text-[#8e939c]">k0 (s^-n)</div>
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
            <div className="text-[9px] text-[#8e939c]">Q (J/mol)</div>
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
            <div className="text-[9px] text-[#8e939c]">Avrami n</div>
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
            <div className="text-[9px] text-[#8e939c]">Max dt (s)</div>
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
            <div className="text-[9px] text-[#8e939c]">T high (C)</div>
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
            <div className="text-[9px] text-[#8e939c]">T low (C)</div>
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
