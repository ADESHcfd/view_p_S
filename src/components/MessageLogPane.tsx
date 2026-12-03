import React, { useEffect, useRef, useState } from 'react';
import { CursorReadout, LogEntry } from '../cae/types';

interface MessageLogPaneProps {
  open: boolean;
  logs: LogEntry[];
  cursor: CursorReadout;
  onClearLogs: () => void;
  onExportLogs: () => void;
  onCommand: (cmd: string) => void;
}

export const MessageLogPane: React.FC<MessageLogPaneProps> = ({
  open,
  logs,
  cursor,
  onClearLogs,
  onExportLogs,
  onCommand,
}) => {
  const [cmdInput, setCmdInput] = useState('');
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const submitCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = cmdInput.trim();
    if (!trimmed) return;
    onCommand(trimmed);
    setCmdInput('');
  };

  const formatCoord = (val: number) =>
    `${val >= 0 ? '+' : ''}${val.toFixed(3)} mm`;

  return (
    <>
      {/* 5. CAE MESSAGE LOG PANE */}
      {open && (
        <div className="h-24 bg-[var(--cae-log-bg)] border-t border-[var(--cae-border-outer)] flex flex-col shrink-0 text-[10px] tabular-nums select-text">
          <div className="h-5 bg-[var(--cae-panel-bg)] border-b border-[var(--cae-border-seam)] flex items-center justify-between px-2 text-[var(--cae-text-muted)] shrink-0 select-none">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[10px] text-[var(--cae-text-main)]">
                Message Log
              </span>
            </div>
            <div className="flex items-center gap-2 text-[9.5px]">
              <button
                className="hover:text-[var(--cae-text-bright)]"
                type="button"
                onClick={onClearLogs}
              >
                Clear
              </button>
              <span>|</span>
              <button
                className="hover:text-[var(--cae-text-bright)]"
                type="button"
                onClick={onExportLogs}
              >
                Export Log
              </button>
            </div>
          </div>

          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto cae-scroll px-2 py-1 space-y-0.5 leading-tight text-[var(--cae-text-soft)]"
          >
            {logs.map((entry) => (
              <div
                key={entry.id}
                style={{
                  color:
                    entry.tone === 'success'
                      ? 'var(--cae-log-success)'
                      : entry.tone === 'accent'
                      ? 'var(--cae-log-accent)'
                      : entry.tone === 'warn'
                      ? 'var(--cae-log-warn)'
                      : 'var(--cae-log-info)',
                }}
              >
                {entry.text}
              </div>
            ))}
          </div>

          {/* Command input */}
          <form
            onSubmit={submitCommand}
            className="h-5 border-t border-[var(--cae-border-subtle)] bg-[var(--cae-log-cmd-bg)] flex items-center px-2 gap-1.5 shrink-0"
          >
            <span className="text-[var(--cae-text-muted)]">Command:</span>
            <input
              type="text"
              value={cmdInput}
              onChange={(e) => setCmdInput(e.target.value)}
              placeholder="theme light | slice on | frame 20 | iso | help"
              className="flex-1 bg-transparent text-[var(--cae-text-main)] placeholder-[var(--cae-text-placeholder)] text-[10px] outline-none tabular-nums"
            />
          </form>
        </div>
      )}

      {/* 6. WORKSTATION STATUS BAR */}
      <div className="h-5 bg-[var(--cae-panel-bg)] border-t border-[var(--cae-border-ctrl)] flex items-center justify-between px-2 text-[9.5px] tabular-nums text-[var(--cae-text-muted)] shrink-0 select-none">
        <div className="flex items-center gap-2.5 truncate">
          <span className="text-[var(--cae-text-body)] font-semibold">Ready</span>
          <span>|</span>
          <span>
            <strong className="text-[var(--cae-text-body)]">Orbit:</strong> MB1
          </span>
          <span>
            <strong className="text-[var(--cae-text-body)]">Pan:</strong> MB2 / MB3
          </span>
          <span>
            <strong className="text-[var(--cae-text-body)]">Zoom:</strong> Wheel
          </span>
          <span>
            <strong className="text-[var(--cae-text-body)]">Probe:</strong> Shift+MB1
          </span>
          {cursor.active && (
            <>
              <span>|</span>
              <span className="text-[var(--cae-text-main)]">
                Node #{cursor.nodeId} | Elem #{cursor.elemId} ({cursor.zoneName})
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-[var(--cae-text-body)]">
            X: {cursor.active ? formatCoord(cursor.xMm) : '+0.000 mm'}
          </span>
          <span className="text-[var(--cae-text-body)]">
            Y: {cursor.active ? formatCoord(cursor.yMm) : '+0.000 mm'}
          </span>
          <span className="text-[var(--cae-text-body)]">
            Z: {cursor.active ? formatCoord(cursor.zMm) : '+120.000 mm'}
          </span>
          <span className="hidden md:inline">|</span>
          <span className="hidden md:inline">Units: MM_TON_S_C</span>
          <span className="hidden sm:inline">|</span>
          <span className="hidden sm:inline text-[var(--cae-text-muted)]">
            Salty Core 2.21
          </span>
        </div>
      </div>
    </>
  );
};
