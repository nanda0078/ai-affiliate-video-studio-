import React, { useState } from 'react';
import { ChevronDown, ChevronRight, AlertCircle, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { ConsistencyStatus } from '../../types/studio';

export const StudioCard: React.FC<{
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}> = ({ title, subtitle, action, children, className = '' }) => (
  <div className={`rounded-xl border border-zinc-800/80 bg-zinc-900/70 backdrop-blur-sm ${className}`}>
    {(title || action) && (
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 px-5 py-4">
        <div>
          {title && <h3 className="text-sm font-semibold text-zinc-100">{title}</h3>}
          {subtitle && <p className="mt-0.5 text-xs text-zinc-400">{subtitle}</p>}
        </div>
        {action && <div className="flex items-center gap-2">{action}</div>}
      </div>
    )}
    <div className="p-5">{children}</div>
  </div>
);

export const CollapsiblePanel: React.FC<{
  code: string;
  title: string;
  badge?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}> = ({ code, title, badge, defaultOpen = false, children }) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-900/60">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-zinc-800/40"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-500/15 text-xs font-bold text-violet-300 border border-violet-500/30">
            {code}
          </span>
          <span className="truncate text-sm font-semibold text-zinc-100">{title}</span>
          {badge && (
            <span className="hidden sm:inline-flex rounded-full bg-zinc-800 px-2.5 py-0.5 text-[11px] font-medium text-zinc-300">
              {badge}
            </span>
          )}
        </div>
        {open ? (
          <ChevronDown className="h-4 w-4 shrink-0 text-zinc-400" />
        ) : (
          <ChevronRight className="h-4 w-4 shrink-0 text-zinc-400" />
        )}
      </button>
      {open && <div className="border-t border-zinc-800/80 p-4">{children}</div>}
    </div>
  );
};

export const InfoGrid: React.FC<{
  items: Array<{ label: string; value?: string | number | null }>;
}> = ({ items }) => (
  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
    {items.map((item) => (
      <div key={item.label} className="rounded-lg border border-zinc-800/70 bg-zinc-950/60 p-3">
        <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
          {item.label}
        </div>
        <div className="mt-1 text-sm text-zinc-200 leading-relaxed">
          {item.value !== undefined && item.value !== null && String(item.value).trim() !== ''
            ? String(item.value)
            : '—'}
        </div>
      </div>
    ))}
  </div>
);

export const ConsistencyBadge: React.FC<{ status: ConsistencyStatus }> = ({ status }) => {
  if (status === 'Valid') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Valid
      </span>
    );
  }
  if (status === 'Warning') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-300">
        <AlertTriangle className="h-3.5 w-3.5" />
        Warning
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/15 px-2.5 py-0.5 text-xs font-medium text-rose-300">
      <AlertCircle className="h-3.5 w-3.5" />
      Conflict Detected
    </span>
  );
};

export const EmptyAnalysisState: React.FC<{
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, description, actionLabel, onAction }) => (
  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-zinc-900/30 px-6 py-12 text-center">
    <p className="text-sm font-semibold text-zinc-200">{title}</p>
    <p className="mt-1.5 max-w-md text-xs text-zinc-400 leading-relaxed">{description}</p>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-violet-500"
      >
        {actionLabel}
      </button>
    )}
  </div>
);
