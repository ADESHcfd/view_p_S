import React, { useMemo } from 'react';
import {
  Download,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Trash2,
} from 'lucide-react';
import {
  COLOR_PALETTES,
  evaluateFieldNormalized,
  FIELD_METADATA,
  getLegendTicks,
  MODEL_SPECS,
  scalarFromNormalized,
} from '../cae/physicsData';
import {
  CameraPreset,
  ColorMapId,
  FieldId,
  ModelId,
  ProbeCallout,
  ProbeMode,
  ViewportBgMode,
} from '../cae/types';
import { OverlayProjectionRefs } from './CaeViewport3D';

interface ViewportHudOverlaysProps {
  modelId: ModelId;
  fieldId: FieldId;
  currentTime: number;
  timeNorm: number;
  deformScale: number;
  colorMap: ColorMapId;
  viewportBg: ViewportBgMode;
  discreteBands: boolean;
  showCsys: boolean;
  showContour: boolean;
  showNodeIds: boolean;
  probeMode: ProbeMode;
  probeArmed: boolean;
  isPlaying: boolean;
  probes: ProbeCallout[];
  overlayRefs: React.MutableRefObject<OverlayProjectionRefs>;
  onCameraPreset: (preset: CameraPreset) => void;
  onToggleDiscreteBands: () => void;
  onCycleColorMap: () => void;
  onCycleViewportBg: () => void;
  onSelectProbeMode: (mode: ProbeMode) => void;
  onToggleProbeArmed: () => void;
  onClearUserProbes: () => void;
  onExportCsv: () => void;
  onTogglePlay: () => void;
  onStepFrame: (delta: number) => void;
}

export const ViewportHudOverlays: React.FC<ViewportHudOverlaysProps> = ({
  modelId,
  fieldId,
  currentTime,
  timeNorm,
  deformScale,
  colorMap,
  viewportBg,
  discreteBands,
  showCsys,
  showContour,
  showNodeIds,
  probeMode,
  probeArmed,
  isPlaying,
  probes,
  overlayRefs,
  onCameraPreset,
  onToggleDiscreteBands,
  onCycleColorMap,
  onCycleViewportBg,
  onSelectProbeMode,
  onToggleProbeArmed,
  onClearUserProbes,
  onExportCsv,
  onTogglePlay,
  onStepFrame,
}) => {
  const spec = MODEL_SPECS[modelId];
  const fieldMeta = FIELD_METADATA[fieldId];
  const palette = COLOR_PALETTES[colorMap];
  const ticks = useMemo(() => getLegendTicks(fieldMeta), [fieldMeta]);

  // Compute Path Plot curve along axial centerline
  const pathPlotSvg = useMemo(() => {
    if (probeMode !== 'path') return null;
    const w = 230;
    const h = 82;
    const padL = 28;
    const padR = 8;
    const padT = 8;
    const padB = 18;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const corePts: string[] = [];
    const surfPts: string[] = [];
    const nSamples = 24;
    for (let i = 0; i <= nSamples; i++) {
      const u = i / nSamples;
      const zUnit = -1.2 + u * 2.4;
      const coreNorm = evaluateFieldNormalized(
        0.05,
        zUnit,
        0,
        timeNorm,
        fieldId,
        modelId
      );
      const surfNorm = evaluateFieldNormalized(
        0.55,
        zUnit,
        0.4,
        timeNorm,
        fieldId,
        modelId
      );
      const px = padL + u * plotW;
      const pyCore = padT + (1 - coreNorm) * plotH;
      const pySurf = padT + (1 - surfNorm) * plotH;
      corePts.push(`${px.toFixed(1)},${pyCore.toFixed(1)}`);
      surfPts.push(`${px.toFixed(1)},${pySurf.toFixed(1)}`);
    }

    return (
      <div className="absolute bottom-11 right-2 z-10 bg-[#202225] border border-[#484b52] p-2 w-60 tabular-nums text-[9px] text-[#c8ccd2]">
        <div className="flex items-center justify-between border-b border-[#34373d] pb-1 mb-1">
          <span className="font-semibold text-[#e6e8ec]">
            Path Plot: Axial Z (-120..+120 mm)
          </span>
          <span className="text-[#92969f]">{fieldMeta.unit}</span>
        </div>
        <svg width={w} height={h} className="block">
          <line
            x1={padL}
            y1={padT}
            x2={padL}
            y2={padT + plotH}
            stroke="#484b52"
            strokeWidth="1"
          />
          <line
            x1={padL}
            y1={padT + plotH}
            x2={padL + plotW}
            y2={padT + plotH}
            stroke="#484b52"
            strokeWidth="1"
          />
          <polyline
            fill="none"
            stroke="#a86464"
            strokeWidth="1.5"
            points={corePts.join(' ')}
          />
          <polyline
            fill="none"
            stroke="#6b9499"
            strokeWidth="1.3"
            strokeDasharray="3 2"
            points={surfPts.join(' ')}
          />
          <text x={2} y={padT + 6} fill="#c8ccd2" fontSize="8">
            {fieldMeta.max.toFixed(0)}
          </text>
          <text x={2} y={padT + plotH} fill="#c8ccd2" fontSize="8">
            {fieldMeta.min.toFixed(0)}
          </text>
          <text x={padL} y={h - 4} fill="#92969f" fontSize="7.5">
            -120mm
          </text>
          <text x={padL + plotW * 0.44} y={h - 4} fill="#92969f" fontSize="7.5">
            R5
          </text>
          <text x={padL + plotW - 28} y={h - 4} fill="#92969f" fontSize="7.5">
            +120mm
          </text>
        </svg>
        <div className="flex items-center justify-between text-[8px] pt-0.5 text-[#92969f]">
          <span className="text-[#c89696]">-- Core Axis</span>
          <span className="text-[#92b5ba]">.. Outer Skin</span>
          <span>t = {currentTime.toFixed(2)}s</span>
        </div>
      </div>
    );
  }, [probeMode, timeNorm, fieldId, modelId, fieldMeta, currentTime]);

  return (
    <>
      {/* VIEWPORT TOP-LEFT DIAGNOSTIC OVERLAY */}
      <div className="absolute top-2 left-2 z-10 tabular-nums text-[10px] text-[#a4a8b0] leading-snug select-none pointer-events-none bg-[#202225]/92 p-2 border border-[#484b52]">
        <div className="text-[#e6e8ec] font-semibold text-[11px] mb-0.5">
          Salty Viewport
        </div>
        <div>ODB: {spec.fileName}</div>
        <div>Step: Quench_Transient (t = {currentTime.toFixed(3)} s)</div>
        <div>
          Field: {fieldMeta.shortName} - {fieldMeta.label} [{fieldMeta.unit}]
        </div>
        <div>
          Deformed Scale: {deformScale.toFixed(3)}{' '}
          {deformScale <= 1.001 ? '(Undistorted Mesh)' : '(Exaggerated Strain)'}
        </div>
        <div>
          Elements: {spec.elementsCount.toLocaleString()} (C3D8R) | Nodes:{' '}
          {spec.nodesCount.toLocaleString()}
        </div>
      </div>

      {/* VIEWPORT TOP-RIGHT CAD NAVIGATION CUBE */}
      <div className="absolute top-2 right-48 z-10 select-none">
        <div className="w-16 h-16 relative bg-[#25272a] qt-raised flex flex-col items-center justify-center tabular-nums text-[9px] text-[#c8ccd2]">
          <button
            type="button"
            onClick={() => onCameraPreset('TOP')}
            title="Top View (+Z)"
            className="absolute top-0 inset-x-3 text-[8px] text-[#7aa0c4] font-semibold hover:text-white cursor-pointer"
          >
            +Z (TOP)
          </button>
          <button
            type="button"
            onClick={() => onCameraPreset('BOTTOM')}
            title="Bottom View (-Z)"
            className="absolute bottom-0 inset-x-3 text-[8px] text-[#92969f] hover:text-white cursor-pointer"
          >
            -Z (BOT)
          </button>
          <button
            type="button"
            onClick={() => onCameraPreset('FRONT')}
            title="Front View"
            className="absolute left-0.5 text-[8px] text-[#739174] hover:text-white cursor-pointer"
          >
            -X
          </button>
          <button
            type="button"
            onClick={() => onCameraPreset('RIGHT')}
            title="Right View (+X)"
            className="absolute right-0.5 text-[8px] text-[#a86464] hover:text-white cursor-pointer"
          >
            +X
          </button>
          <button
            type="button"
            onClick={() => onCameraPreset('ISO')}
            title="Isometric View (1,1,1)"
            className="font-semibold text-[10px] text-[#e6e8ec] hover:text-white px-1.5 py-0.5 cursor-pointer"
          >
            ISO
          </button>
        </div>
      </div>

      {/* CAE FRINGE / COLORBAR LEGEND */}
      {showContour && (
        <div className="absolute top-2 right-2 z-10 select-none bg-[#202225] border border-[#484b52] p-2 w-44 tabular-nums text-[9.5px] pointer-events-auto">
          <div className="flex items-center justify-between font-semibold text-[10.5px] text-[#e6e8ec] border-b border-[#34373d] pb-1 mb-1.5">
            <span>
              {fieldMeta.shortName},{' '}
              {fieldMeta.id === 'NT11' ? 'Temp' : fieldMeta.id} [{fieldMeta.unit}]
            </span>
            <button
              type="button"
              onClick={onCycleColorMap}
              title="Cycle Spectrum Palette"
              className="text-[8.5px] text-[#92969f] hover:text-white font-normal"
            >
              [PAL]
            </button>
          </div>
          <div className="flex gap-2">
            {/* Banded or Continuous Spectrum Bar */}
            <button
              type="button"
              onClick={onToggleDiscreteBands}
              title="Click to toggle 9-Band Discrete vs Smooth Gradient"
              className="w-5 h-64 flex flex-col border border-[#141517] shrink-0 overflow-hidden cursor-pointer"
            >
              {discreteBands ? (
                palette.bandsTopToBottom.map((hex, i) => (
                  <div
                    key={hex + i}
                    className="flex-1 w-full border-b border-[#18191b] last:border-b-0"
                    style={{ backgroundColor: hex }}
                  />
                ))
              ) : (
                <div
                  className="w-full h-full"
                  style={{
                    background: `linear-gradient(to bottom, ${palette.bandsTopToBottom.join(
                      ', '
                    )})`,
                  }}
                />
              )}
            </button>
            {/* Scientific Notation Ticks */}
            <div className="flex flex-col justify-between py-0.5 text-[#d8dbe0] tabular-nums text-[9px] leading-none">
              {ticks.map((tick, idx) => (
                <div key={idx} className="flex items-center gap-1">
                  <span className="text-[#787c85]">-</span>
                  <span
                    className={
                      idx === 0 || idx === 8
                        ? 'text-[#e6e8ec] font-semibold'
                        : 'text-[#b8bcc4]'
                    }
                  >
                    {tick}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-2 pt-1.5 border-t border-[#34373d] text-[8.5px] text-[#92969f] space-y-0.5">
            <div className="flex justify-between">
              <span>{fieldMeta.minLabel}:</span>
              <span className="text-[#d8dbe0]">
                +{fieldMeta.min.toFixed(1)} {fieldMeta.unit}
              </span>
            </div>
            <div className="flex justify-between">
              <span>{fieldMeta.maxLabel}:</span>
              <span className="text-[#d8dbe0]">
                +{fieldMeta.max.toFixed(1)} {fieldMeta.unit}
              </span>
            </div>
            <div className="text-[#787c85] text-[8px] pt-0.5">
              Palette:{' '}
              {discreteBands
                ? palette.name
                : palette.name.replace('9-band', 'Continuous')}
            </div>
          </div>
        </div>
      )}

      {/* LEADER LINE PROBES */}
      <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
        <svg
          ref={(el) => {
            overlayRefs.current.probeContainer = el;
          }}
          className="w-full h-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Axis of rotational symmetry label */}
          <g id="cae-axis-callout" opacity={showCsys ? '0.9' : '0'}>
            <line
              stroke="#a86464"
              strokeDasharray="5 3"
              strokeWidth="1.1"
              x1="500"
              y1="52"
              x2="500"
              y2="140"
            />
            <rect
              fill="#202225"
              fillOpacity="0.95"
              height="16"
              stroke="#686c75"
              strokeWidth="0.9"
              width="136"
              x="432"
              y="40"
            />
            <text
              fill="#d8dbe0"
              fontFamily="'Segoe UI', Tahoma, Arial, sans-serif"
              fontSize="8.5"
              fontWeight="bold"
              textAnchor="middle"
              x="500"
              y="51"
            >
              AXIS OF ROT. SYMMETRY
            </text>
          </g>

          {/* Active Probes */}
          {probes.map((probe) => {
            let dynamicSub = probe.sublabel;
            if (probe.id === 'probe-node-104') {
              const liveNorm = evaluateFieldNormalized(
                0.08,
                0.92,
                0.4,
                timeNorm,
                fieldId,
                modelId
              );
              const val = scalarFromNormalized(liveNorm, fieldId);
              dynamicSub = `${fieldMeta.shortName} = ${val.toFixed(1)} ${
                fieldMeta.unit
              } (${timeNorm < 0.1 ? 'Solvus' : 'Quenching'})`;
            }

            const visible = showNodeIds || probe.id.startsWith('probe-user-');

            return (
              <g
                key={probe.id}
                id={probe.id}
                style={{ display: visible ? 'inline' : 'none' }}
              >
                <circle
                  cx="0"
                  cy="0"
                  fill="#e6e8ec"
                  r="2.4"
                  stroke={probe.color}
                  strokeWidth="1.4"
                />
                <polyline
                  fill="none"
                  points="0,0 10,10 20,10"
                  stroke="#7e848e"
                  strokeWidth="1"
                />
                <rect
                  fill="#202225"
                  fillOpacity="0.96"
                  height={probe.detail ? 38 : probe.kind === 'bc' ? 20 : 32}
                  stroke="#565a63"
                  strokeWidth="1"
                  width={probe.kind === 'bc' ? 186 : probe.detail ? 268 : 232}
                  x="0"
                  y="0"
                />
                <text
                  fill="#e6e8ec"
                  fontFamily="'Segoe UI', Tahoma, Arial, sans-serif"
                  fontSize="9"
                  fontWeight="bold"
                  x="0"
                  y="0"
                >
                  {probe.label}
                </text>
                {probe.kind !== 'bc' && (
                  <text
                    fill="#c8ccd2"
                    fontFamily="'Segoe UI', Tahoma, Arial, sans-serif"
                    fontSize="8.5"
                    x="0"
                    y="0"
                  >
                    {dynamicSub}
                  </text>
                )}
                {probe.detail && (
                  <text
                    fill="#92969f"
                    fontFamily="'Segoe UI', Tahoma, Arial, sans-serif"
                    fontSize="8"
                    x="0"
                    y="0"
                  >
                    {probe.detail}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* VIEWPORT BOTTOM-LEFT 3D COORDINATE AXIS TRIAD */}
      {showCsys && (
        <div className="absolute bottom-2 left-2 z-10 select-none bg-[#202225] border border-[#484b52] p-1.5 tabular-nums text-[9px]">
          <svg
            ref={(el) => {
              overlayRefs.current.csysSvg = el;
            }}
            className="w-16 h-16"
            fill="none"
            viewBox="0 0 70 70"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g id="csys-z">
              <line
                stroke="#6e8ead"
                strokeWidth="2"
                x1="34"
                y1="36"
                x2="34"
                y2="12"
              />
              <text
                fill="#8aa7c4"
                fontFamily="'Segoe UI', Tahoma, Arial, sans-serif"
                fontSize="9"
                fontWeight="bold"
                x="34"
                y="8"
                textAnchor="middle"
              >
                Z
              </text>
            </g>
            <g id="csys-x">
              <line
                stroke="#a86464"
                strokeWidth="2"
                x1="34"
                y1="36"
                x2="56"
                y2="48"
              />
              <text
                fill="#c28080"
                fontFamily="'Segoe UI', Tahoma, Arial, sans-serif"
                fontSize="9"
                fontWeight="bold"
                x="60"
                y="51"
                textAnchor="middle"
              >
                X
              </text>
            </g>
            <g id="csys-y">
              <line
                stroke="#739174"
                strokeWidth="2"
                x1="34"
                y1="36"
                x2="12"
                y2="48"
              />
              <text
                fill="#8dab8e"
                fontFamily="'Segoe UI', Tahoma, Arial, sans-serif"
                fontSize="9"
                fontWeight="bold"
                x="8"
                y="51"
                textAnchor="middle"
              >
                Y
              </text>
            </g>
            <rect
              x="31.5"
              y="33.5"
              width="5"
              height="5"
              fill="#d8dbe0"
              stroke="#484b52"
              strokeWidth="1"
            />
          </svg>
          <div className="text-center text-[#92969f] text-[8px] pt-0.5 border-t border-[#34373d]">
            GLOBAL CSYS
          </div>
        </div>
      )}

      {/* Optional Axial Path Plot Mini-Chart */}
      {pathPlotSvg}

      {/* VIEWPORT BOTTOM-RIGHT PROBE & STEP CONTROL PALETTE */}
      <div className="absolute bottom-2 right-2 z-10 select-none flex items-center gap-1 bg-[#25272a] qt-raised px-2 py-1 text-[10px] tabular-nums text-[#c8ccd2]">
        <button
          type="button"
          onClick={() => onStepFrame(-1)}
          title="Previous Frame"
          className="p-0.5 hover:bg-[#34373d] text-[#c8ccd2]"
        >
          <SkipBack size={12} strokeWidth={1.7} />
        </button>
        <button
          type="button"
          onClick={onTogglePlay}
          title={isPlaying ? 'Pause Transient Quench' : 'Play Transient Quench'}
          className={`p-0.5 hover:bg-[#34373d] ${
            isPlaying ? 'text-[#8dab8e]' : 'text-[#c8ccd2]'
          }`}
        >
          {isPlaying ? (
            <Pause size={12} strokeWidth={1.8} />
          ) : (
            <Play size={12} strokeWidth={1.8} />
          )}
        </button>
        <button
          type="button"
          onClick={() => onStepFrame(1)}
          title="Next Frame"
          className="p-0.5 hover:bg-[#34373d] text-[#c8ccd2]"
        >
          <SkipForward size={12} strokeWidth={1.7} />
        </button>

        <div className="h-3 w-[1px] bg-[#484b52] mx-1" />

        <span className="text-[#8a8e97]">Probe:</span>
        {(
          [
            { id: 'nodes', label: 'Nodes' },
            { id: 'elements', label: 'Elements' },
            { id: 'path', label: 'Path Plot' },
          ] as { id: ProbeMode; label: string }[]
        ).map((m) => {
          const active = probeMode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelectProbeMode(m.id)}
              className={`px-1.5 py-0.5 whitespace-nowrap ${
                active
                  ? 'bg-[#1c1e21] qt-inset text-[#e6e8ec]'
                  : 'border border-transparent hover:bg-[#34373d] text-[#c8ccd2]'
              }`}
            >
              {m.label}
            </button>
          );
        })}

        <button
          type="button"
          onClick={onToggleProbeArmed}
          title="Click to arm single-click 3D probing (or hold Shift+Click)"
          className={`px-1.5 py-0.5 whitespace-nowrap ${
            probeArmed
              ? 'bg-[#38557a] qt-inset text-white'
              : 'bg-[#2b2d30] qt-raised text-[#a4a8b0] hover:text-white'
          }`}
        >
          {probeArmed ? 'Pick: ON' : 'Pick'}
        </button>

        <button
          type="button"
          onClick={onCycleViewportBg}
          title="Cycle Viewport Background (Gradient / Solid Colours)"
          className="px-1.5 py-0.5 whitespace-nowrap bg-[#2b2d30] qt-raised text-[#c8ccd2] hover:text-white"
        >
          {viewportBg.startsWith('gradient') ? 'BG: Grad' : 'BG: Solid'}
        </button>

        <div className="h-3 w-[1px] bg-[#484b52] mx-0.5" />

        <button
          className="p-1 hover:bg-[#34373d] text-[#c8ccd2]"
          title="Clear User Probes"
          type="button"
          onClick={onClearUserProbes}
        >
          <Trash2 size={12} strokeWidth={1.6} />
        </button>
        <button
          className="p-1 hover:bg-[#34373d] text-[#c8ccd2]"
          title="Export CSV Query"
          type="button"
          onClick={onExportCsv}
        >
          <Download size={12} strokeWidth={1.6} />
        </button>
      </div>
    </>
  );
};
