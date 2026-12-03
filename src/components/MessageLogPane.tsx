import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { LogEntry } from '../cae/types';

interface MessageLogPaneProps {
  open: boolean;
  logs: LogEntry[];
  inpPreviewText: string;
  onToggleOpen: () => void;
  onClearLogs: () => void;
  onExportLogs: () => void;
  onDownloadInp: () => void;
  onCommand: (cmd: string) => void;
}

export const MessageLogPane: React.FC<MessageLogPaneProps> = ({
  open,
  logs,
  inpPreviewText,
  onToggleOpen,
  onClearLogs,
  onExportLogs,
  onDownloadInp,
  onCommand,
}) => {
  const [bottomTab, setBottomTab] = useState<'log' | 'deck'>('log');
  const [expanded, setExpanded] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [cmdInput, setCmdInput] = useState('');
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open && bottomTab === 'log' && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, bottomTab, open]);

  const submitCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = cmdInput.trim();
    if (!trimmed) return;
    onCommand(trimmed);
    setCmdInput('');
  };

  const handleCopyInp = () => {
    navigator.clipboard?.writeText(inpPreviewText).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const handleTabSelect = (tab: 'log' | 'deck') => {
    setBottomTab(tab);
    if (!open) {
      onToggleOpen();
    }
  };

  const paneHeightClass = !open
    ? 'h-7'
    : bottomTab === 'deck'
    ? expanded
      ? 'h-64'
      : 'h-44'
    : expanded
    ? 'h-48'
    : 'h-24';

  return (
    <div
      className={`${paneHeightClass} bg-[var(--cae-log-bg)] border-t border-[var(--cae-border-outer)] flex flex-col shrink-0 text-[10px] tabular-nums select-text`}
    >
      {/* Tabbed Header: Message Log | Deck Syntax Preview (*.inp) */}
      <div className="h-7 bg-[var(--cae-panel-bg)] border-b border-[var(--cae-border-seam)] flex items-center justify-between px-2 text-[var(--cae-text-muted)] shrink-0 select-none">
        <div className="flex items-end h-full gap-1 pt-0.5">
          <button
            type="button"
            onClick={() => handleTabSelect('log')}
            className={`px-2.5 h-full text-[10px] border-t border-l border-r flex items-center gap-1.5 ${
              open && bottomTab === 'log'
                ? 'bg-[var(--cae-log-bg)] border-[var(--cae-border-hud)] text-[var(--cae-text-bright)] font-semibold border-t-2 border-t-[var(--cae-accent-focus)] -mb-[1px]'
                : 'bg-[var(--cae-tab-idle-bg)] border-[var(--cae-border-subtle)] text-[var(--cae-text-muted)] hover:text-[var(--cae-text-bright)]'
            }`}
          >
            <span>Message Log</span>
            <span className="text-[9px] text-[var(--cae-text-dim)]">({logs.length})</span>
          </button>
          <button
            type="button"
            onClick={() => handleTabSelect('deck')}
            className={`px-2.5 h-full text-[10px] border-t border-l border-r flex items-center ${
              open && bottomTab === 'deck'
                ? 'bg-[var(--cae-log-bg)] border-[var(--cae-border-hud)] text-[var(--cae-text-bright)] font-semibold border-t-2 border-t-[var(--cae-accent-focus)] -mb-[1px]'
                : 'bg-[var(--cae-tab-idle-bg)] border-[var(--cae-border-subtle)] text-[var(--cae-text-muted)] hover:text-[var(--cae-text-bright)]'
            }`}
          >
            Deck Syntax Preview (*.inp)
          </button>
        </div>

        <div className="flex items-center gap-2 text-[9.5px]">
          {open && (
            <>
              {bottomTab === 'log' ? (
                <>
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
                </>
              ) : (
                <>
                  <button
                    className="hover:text-[var(--cae-text-bright)]"
                    type="button"
                    onClick={handleCopyInp}
                  >
                    {copied ? 'Copied' : 'Copy .inp'}
                  </button>
                  <span>|</span>
                  <button
                    className="hover:text-[var(--cae-text-bright)]"
                    type="button"
                    onClick={onDownloadInp}
                  >
                    Update .inp Deck
                  </button>
                </>
              )}
              <span>|</span>
              <button
                className="hover:text-[var(--cae-text-bright)]"
                type="button"
                onClick={() => setExpanded((v) => !v)}
              >
                {expanded ? 'Compact' : 'Tall'}
              </button>
              <span>|</span>
            </>
          )}
          <button
            className="hover:text-[var(--cae-text-bright)] inline-flex items-center gap-0.5"
            type="button"
            onClick={onToggleOpen}
            title={open ? 'Collapse Console Drawer' : 'Expand Console Drawer'}
          >
            {open ? <ChevronDown size={12} /> : <ChevronUp size={12} />}
            <span>{open ? 'Collapse' : 'Expand'}</span>
          </button>
        </div>
      </div>

      {open &&
        (bottomTab === 'log' ? (
          <>
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto cae-scroll px-2.5 py-1 space-y-0.5 leading-tight text-[var(--cae-text-soft)]"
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
              className="h-5 border-t border-[var(--cae-border-subtle)] bg-[var(--cae-log-cmd-bg)] flex items-center px-2.5 gap-1.5 shrink-0"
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
          </>
        ) : (
          <div className="flex-1 overflow-y-auto cae-scroll px-3 py-2 text-[10.5px] leading-snug text-[var(--cae-text-main)] bg-[var(--cae-card-bg)]">
            <pre className="whitespace-pre-wrap break-words font-sans tabular-nums m-0">
              {inpPreviewText}
            </pre>
          </div>
        ))}
    </div>
  );
};
