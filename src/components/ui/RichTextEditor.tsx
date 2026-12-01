import React, { useId, useState } from 'react';
import { Bold, Code2, Heading3, Italic, List, Table as TableIcon } from 'lucide-react';
import { cn } from '../../utils/format';

interface RichTextEditorProps {
  label: string;
  value: string;
  onChange: (next: string) => void;
  rows?: number;
  helperText?: string;
  placeholder?: string;
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  label,
  value,
  onChange,
  rows = 6,
  helperText,
  placeholder,
}) => {
  const id = useId();
  const [sourceMode, setSourceMode] = useState(false);

  const insertSnippet = (snippet: string) => {
    onChange(value ? `${value}\n${snippet}` : snippet);
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          {label}
        </label>
        <span className="text-[0.7rem] text-[var(--text-faint)] font-mono-telemetry">
          {value.trim().split(/\s+/).filter(Boolean).length} words
        </span>
      </div>

      <div className="rounded-xl border border-[var(--border-strong)] overflow-hidden bg-[var(--bg-input)]">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-1 px-2.5 py-1.5 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => insertSnippet('**Key Highlight:** ')}
              title="Insert Bold Highlight"
              className="p-1.5 rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => insertSnippet('*Analyst commentary:* ')}
              title="Insert Italic Emphasis"
              className="p-1.5 rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
            >
              <Italic className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => insertSnippet('### Strategic Sub-Section')}
              title="Insert Section Heading"
              className="p-1.5 rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
            >
              <Heading3 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => insertSnippet('• Key market takeaway point')}
              title="Insert Bullet Point"
              className="p-1.5 rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() =>
                insertSnippet('| Segment | 2025 Share | 2032 CAGR |\n| Core Tier | 48.2% | 9.4% |')
              }
              title="Insert Data Table Snippet"
              className="p-1.5 rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
            >
              <TableIcon className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSourceMode((prev) => !prev)}
            className={cn(
              'inline-flex items-center gap-1 px-2 py-1 rounded text-[0.7rem] font-semibold transition-colors',
              sourceMode
                ? 'bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            )}
          >
            <Code2 className="w-3 h-3" />
            <span>{sourceMode ? 'Editorial View' : 'HTML / Structured'}</span>
          </button>
        </div>

        <textarea
          id={id}
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={cn(
            'w-full p-3.5 bg-transparent text-sm text-[var(--text-primary)] focus:outline-none resize-y leading-relaxed',
            sourceMode && 'font-mono-telemetry text-xs'
          )}
        />
      </div>

      {helperText && <p className="text-xs text-[var(--text-muted)]">{helperText}</p>}
    </div>
  );
};
