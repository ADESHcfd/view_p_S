import React from 'react';
import {
  Download,
  Trash2,
} from 'lucide-react';
import {
  MODEL_SPECS,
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
  viewportBg,
  showCsys,
  showNodeIds,
  probeMode,
  probeArmed,
  probes,
  overlayRefs,
  onCameraPreset,
  onCycleViewportBg,
  onSelectProbeMode,
  onToggleProbeArmed,
  onClearUserProbes,
  onExportCsv,
}) => {
  const spec = MODEL_SPECS[modelId];

  return (
    <>
      {/* VIEWPORT TOP-LEFT GEOMETRY & MESH OVERLAY */}
      <div
        className="absolute top-3 left-3 z-10 tabular-nums text-[10px] text-[var(--cae-text-sub)] leading-snug select-none pointer-events-none px-2.5 py-2 border border-[var(--cae-border-hud)]"
        style={{ backgroundColor: 'var(--cae-hud-bg)' }}
      >
        <div className="text-[var(--cae-text-bright)] font-semibold text-[11px] mb-0.5 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 bg-[var(--cae-accent-bg)] inline-block" />
          <span>{spec.fileName}</span>
        </div>
        <div>Part: {spec.partName}</div>
        <div>
          Mesh: {spec.elementsCount.toLocaleString()} C3D8R · {spec.nodesCount.toLocaleString()} Nodes
        </div>
        <div>Units: MM_TON_S_C</div>
      </div>

      {/* VIEWPORT TOP-RIGHT CAD NAVIGATION CUBE */}
      <div className="absolute top-3 right-3 z-10 select-none">
        <div
          className="w-16 h-16 relative border border-[var(--cae-border-hud)] flex flex-col items-center justify-center tabular-nums text-[9px] text-[var(--cae-text-body)]"
          style={{ backgroundColor: 'var(--cae-hud-bg)' }}
        >
          <button
            type="button"
            onClick={() => onCameraPreset('TOP')}
            title="Top View (+Z)"
            className="absolute top-0.5 inset-x-3 text-[8px] text-[var(--cae-accent-text)] font-semibold hover:text-[var(--cae-text-bright)] cursor-pointer"
          >
            +Z
          </button>
          <button
            type="button"
            onClick={() => onCameraPreset('BOTTOM')}
            title="Bottom View (-Z)"
            className="absolute bottom-0.5 inset-x-3 text-[8px] text-[var(--cae-text-muted)] hover:text-[var(--cae-text-bright)] cursor-pointer"
          >
            -Z
          </button>
          <button
            type="button"
            onClick={() => onCameraPreset('FRONT')}
            title="Front View"
            className="absolute left-1 text-[8px] text-[#16a34a] hover:text-[var(--cae-text-bright)] cursor-pointer"
          >
            -X
          </button>
          <button
            type="button"
            onClick={() => onCameraPreset('RIGHT')}
            title="Right View (+X)"
            className="absolute right-1 text-[8px] text-[#dc2626] hover:text-[var(--cae-text-bright)] cursor-pointer"
          >
            +X
          </button>
          <button
            type="button"
            onClick={() => onCameraPreset('ISO')}
            title="Isometric View (1,1,1)"
            className="font-semibold text-[10px] text-[var(--cae-text-bright)] hover:text-[var(--cae-accent-text)] px-1.5 py-0.5 cursor-pointer"
          >
            ISO
          </button>
        </div>
      </div>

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
              fill="var(--cae-svg-box)"
              fillOpacity="0.95"
              height="16"
              stroke="var(--cae-svg-axis-stroke)"
              strokeWidth="0.9"
              width="136"
              x="432"
              y="40"
            />
            <text
              fill="var(--cae-text-main)"
              fontFamily="'Plus Jakarta Sans', 'Inter', system-ui, sans-serif"
              fontSize="8.5"
              fontWeight="bold"
              textAnchor="middle"
              x="500"
              y="51"
            >
              AXIS OF ROT. SYMMETRY
            </text>
          </g>

          {/* Active Geometry / Mesh / BC Probes */}
          {probes.map((probe) => {
            const dynamicSub =
              probe.kind === 'node'
                ? `X=${probe.engPos[0].toFixed(1)}, Y=${probe.engPos[1].toFixed(1)}, Z=${probe.engPos[2].toFixed(1)} mm`
                : probe.sublabel;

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
                  fill="var(--cae-svg-box)"
                  r="2.4"
                  stroke={probe.color}
                  strokeWidth="1.4"
                />
                <polyline
                  fill="none"
                  points="0,0 10,10 20,10"
                  stroke="var(--cae-svg-line)"
                  strokeWidth="1"
                />
                <rect
                  fill="var(--cae-svg-box)"
                  fillOpacity="0.96"
                  height={probe.detail ? 38 : probe.kind === 'bc' ? 20 : 32}
                  stroke="var(--cae-svg-stroke)"
                  strokeWidth="1"
                  width={probe.kind === 'bc' ? 186 : probe.detail ? 268 : 232}
                  x="0"
                  y="0"
                />
                <text
                  fill="var(--cae-text-bright)"
                  fontFamily="'Plus Jakarta Sans', 'Inter', system-ui, sans-serif"
                  fontSize="9"
                  fontWeight="bold"
                  x="0"
                  y="0"
                >
                  {probe.label}
                </text>
                {probe.kind !== 'bc' && (
                  <text
                    fill="var(--cae-text-body)"
                    fontFamily="'Plus Jakarta Sans', 'Inter', system-ui, sans-serif"
                    fontSize="8.5"
                    x="0"
                    y="0"
                  >
                    {dynamicSub}
                  </text>
                )}
                {probe.detail && (
                  <text
                    fill="var(--cae-text-muted)"
                    fontFamily="'Plus Jakarta Sans', 'Inter', system-ui, sans-serif"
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
        <div
          className="absolute bottom-3 left-3 z-10 select-none border border-[var(--cae-border-hud)] p-1.5 tabular-nums text-[9px]"
          style={{ backgroundColor: 'var(--cae-hud-bg)' }}
        >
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
                stroke="#3b82f6"
                strokeWidth="2"
                x1="34"
                y1="36"
                x2="34"
                y2="12"
              />
              <text
                fill="#3b82f6"
                fontFamily="'Plus Jakarta Sans', 'Inter', system-ui, sans-serif"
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
                stroke="#dc2626"
                strokeWidth="2"
                x1="34"
                y1="36"
                x2="56"
                y2="48"
              />
              <text
                fill="#dc2626"
                fontFamily="'Plus Jakarta Sans', 'Inter', system-ui, sans-serif"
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
                stroke="#16a34a"
                strokeWidth="2"
                x1="34"
                y1="36"
                x2="12"
                y2="48"
              />
              <text
                fill="#16a34a"
                fontFamily="'Plus Jakarta Sans', 'Inter', system-ui, sans-serif"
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
              fill="var(--cae-text-bright)"
              stroke="var(--cae-border-hud)"
              strokeWidth="1"
            />
          </svg>
          <div className="text-center text-[var(--cae-text-muted)] text-[8px] pt-0.5 border-t border-[var(--cae-border-subtle)]">
            GLOBAL CSYS
          </div>
        </div>
      )}

      {/* VIEWPORT BOTTOM-RIGHT GEOMETRY & PROBE PALETTE */}
      <div
        className="absolute bottom-3 right-3 z-10 select-none flex items-center gap-1 border border-[var(--cae-border-hud)] px-2 py-1 text-[10px] tabular-nums text-[var(--cae-text-body)]"
        style={{ backgroundColor: 'var(--cae-hud-bg)' }}
      >
        <span className="text-[var(--cae-text-faint)]">Query:</span>
        {(
          [
            { id: 'nodes', label: 'Nodes' },
            { id: 'elements', label: 'Elements' },
          ] as { id: ProbeMode; label: string }[]
        ).map((m) => {
          const active = probeMode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelectProbeMode(m.id)}
              className={`px-1.5 py-0.5 whitespace-nowrap border ${
                active
                  ? 'bg-[var(--cae-accent-bg)] border-[var(--cae-accent-border)] text-white font-semibold'
                  : 'border-transparent hover:bg-[var(--cae-btn-hover)] text-[var(--cae-text-body)]'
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
          className={`px-1.5 py-0.5 whitespace-nowrap border ${
            probeArmed
              ? 'bg-[var(--cae-accent-bg)] border-[var(--cae-accent-border)] text-white font-semibold'
              : 'bg-[var(--cae-btn-bg)] border-[var(--cae-border-ctrl)] text-[var(--cae-text-sub)] hover:text-[var(--cae-text-bright)]'
          }`}
        >
          {probeArmed ? 'Pick: ON' : 'Pick'}
        </button>

        <button
          type="button"
          onClick={onCycleViewportBg}
          title="Cycle Viewport Background (Gradient / Solid Colours)"
          className="px-1.5 py-0.5 whitespace-nowrap bg-[var(--cae-btn-bg)] border border-[var(--cae-border-ctrl)] text-[var(--cae-text-body)] hover:text-[var(--cae-text-bright)]"
        >
          {viewportBg.startsWith('gradient') ? 'BG: Grad' : 'BG: Solid'}
        </button>

        <div className="h-3 w-[1px] bg-[var(--cae-border-hud)] mx-0.5" />

        <button
          className="p-1 hover:bg-[var(--cae-btn-hover)] text-[var(--cae-text-body)]"
          title="Clear User Probes"
          type="button"
          onClick={onClearUserProbes}
        >
          <Trash2 size={12} strokeWidth={1.6} />
        </button>
        <button
          className="p-1 hover:bg-[var(--cae-btn-hover)] text-[var(--cae-text-body)]"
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
