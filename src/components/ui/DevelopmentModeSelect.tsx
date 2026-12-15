import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Film, Info, Target } from 'lucide-react';
import { createPortal } from 'react-dom';
import type { DevelopmentMode } from '../../types/studio';

interface DevelopmentModeOptionInfo {
  value: DevelopmentMode;
  label: string;
  description: string;
  usage: string;
}

export const DEVELOPMENT_MODE_OPTIONS: DevelopmentModeOptionInfo[] = [
  {
    value: 'reference_replication',
    label: 'MODE A — Reference Motion Replication',
    description:
      'Mempelajari video referensi dan mempertahankan urutan adegan, gerakan yang relevan, interaksi produk, sudut & pergerakan kamera, komposisi, serta tempo video, dengan produk referensi diganti oleh produk Anda.',
    usage:
      'Cocok saat Anda ingin meniru struktur, gaya pengambilan gambar, dan alur video affiliate yang sudah terbukti efektif.',
  },
  {
    value: 'product_showcase',
    label: 'MODE B — Product Showcase',
    description:
      'Menyusun konsep demonstrasi baru yang berfokus pada karakteristik, bentuk, fungsi, keunggulan visual, dan cara penggunaan produk Anda.',
    usage:
      'Cocok untuk menonjolkan detail fisik, fitur utama, dan cara kerja produk secara jelas, terutama bila fungsi produk Anda berbeda dari video referensi.',
  },
  {
    value: 'creative_variation',
    label: 'MODE C — Creative Affiliate Variation',
    description:
      'Menghasilkan beberapa alternatif konsep affiliate baru berdasarkan produk Anda dengan pendekatan visual, gerakan, komposisi, dan alur adegan yang berbeda.',
    usage:
      'Cocok untuk membuat berbagai variasi konten promosi (A/B testing hook, gaya penyajian, dan komposisi) agar tidak terpaku pada satu konsep saja.',
  },
];

interface DevelopmentModeSelectProps {
  value: DevelopmentMode;
  onChange: (value: DevelopmentMode) => void;
}

export const DevelopmentModeSelect: React.FC<DevelopmentModeSelectProps> = ({
  value,
  onChange,
}) => {
  const [open, setOpen] = useState(false);
  const [activeInfoMode, setActiveInfoMode] = useState<DevelopmentMode | null>(null);
  const [menuCoords, setMenuCoords] = useState<{
    top: number;
    left: number;
    width: number;
    maxHeight: number;
    isMobile: boolean;
  }>({ top: 0, left: 0, width: 280, maxHeight: 400, isMobile: false });
  const [popoverCoords, setPopoverCoords] = useState<{
    top: number;
    left: number;
  }>({ top: 0, left: 0 });

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        !triggerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setOpen(false);
        setActiveInfoMode(null);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setActiveInfoMode(null);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open || !triggerRef.current) return;

    const updateMenuPosition = () => {
      if (!triggerRef.current) return;
      const rect = triggerRef.current.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isMobile = vw < 768;

      const spaceBelow = vh - rect.bottom - 12;
      const spaceAbove = rect.top - 12;
      const openUpward = spaceBelow < 200 && spaceAbove > spaceBelow;

      const top = openUpward
        ? Math.max(12, rect.top - Math.min(spaceAbove, 360) - 6)
        : rect.bottom + 6;
      const maxHeight = openUpward
        ? Math.min(spaceAbove, 360)
        : Math.max(200, spaceBelow);

      setMenuCoords({
        top,
        left: Math.max(12, Math.min(rect.left, vw - rect.width - 12)),
        width: rect.width,
        maxHeight,
        isMobile,
      });
    };

    updateMenuPosition();
    window.addEventListener('resize', updateMenuPosition);
    window.addEventListener('scroll', updateMenuPosition, true);
    return () => {
      window.removeEventListener('resize', updateMenuPosition);
      window.removeEventListener('scroll', updateMenuPosition, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open || !activeInfoMode || menuCoords.isMobile || !menuRef.current) return;

    const updatePopoverPosition = () => {
      if (!menuRef.current) return;
      const rect = menuRef.current.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const popoverWidth = 310;
      const estimatedHeight = 230;

      let left = rect.right + 10;
      if (left + popoverWidth > vw - 12) {
        left = rect.left - popoverWidth - 10;
      }
      if (left < 12) {
        left = Math.max(12, Math.min(rect.left, vw - popoverWidth - 12));
      }

      const top = Math.max(12, Math.min(rect.top, vh - estimatedHeight - 12));
      setPopoverCoords({ top, left });
    };

    updatePopoverPosition();
    window.addEventListener('resize', updatePopoverPosition);
    window.addEventListener('scroll', updatePopoverPosition, true);
    return () => {
      window.removeEventListener('resize', updatePopoverPosition);
      window.removeEventListener('scroll', updatePopoverPosition, true);
    };
  }, [open, activeInfoMode, menuCoords]);

  const activeOption =
    DEVELOPMENT_MODE_OPTIONS.find((o) => o.value === value) ||
    DEVELOPMENT_MODE_OPTIONS[0];
  const activeInfo = activeInfoMode
    ? DEVELOPMENT_MODE_OPTIONS.find((o) => o.value === activeInfoMode) || null
    : null;

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          setOpen((prev) => !prev);
          if (open) setActiveInfoMode(null);
        }}
        className="flex w-full items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2 text-left text-sm text-zinc-100 transition hover:border-zinc-700 focus:border-violet-500 focus:outline-none"
      >
        <span className="truncate">{activeOption.label}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open &&
        createPortal(
          <>
            <div
              ref={menuRef}
              role="listbox"
              aria-label="Mode Pengembangan Video Target"
              onMouseLeave={() => {
                if (!menuCoords.isMobile) {
                  setActiveInfoMode(null);
                }
              }}
              style={{
                top: menuCoords.top,
                left: menuCoords.left,
                width: menuCoords.width,
                maxHeight: menuCoords.maxHeight,
              }}
              className="fixed z-[9998] overflow-y-auto rounded-xl border border-zinc-700/90 bg-zinc-950 p-1.5 shadow-2xl shadow-black/80"
            >
              <div className="space-y-0.5">
                {DEVELOPMENT_MODE_OPTIONS.map((opt) => {
                  const isSelected = opt.value === value;
                  const isInfoActive = activeInfoMode === opt.value;

                  return (
                    <div
                      key={opt.value}
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => {
                        if (!menuCoords.isMobile) {
                          setActiveInfoMode(opt.value);
                        }
                      }}
                      onClick={() => {
                        onChange(opt.value);
                        setOpen(false);
                        setActiveInfoMode(null);
                      }}
                      className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs transition ${
                        isSelected
                          ? 'bg-violet-600/25 text-violet-100 font-medium'
                          : isInfoActive
                            ? 'bg-zinc-800/90 text-zinc-100'
                            : 'text-zinc-300 hover:bg-zinc-800/70 hover:text-zinc-100'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Check
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isSelected ? 'text-violet-400 opacity-100' : 'opacity-0'
                          }`}
                        />
                        <span className="truncate">{opt.label}</span>
                      </div>

                      <button
                        type="button"
                        aria-label={`Info ${opt.label}`}
                        title="Lihat deskripsi & penggunaan"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveInfoMode((prev) =>
                            prev === opt.value ? null : opt.value
                          );
                        }}
                        className={`shrink-0 rounded-md p-1 transition ${
                          isInfoActive
                            ? 'bg-cyan-500/20 text-cyan-300'
                            : 'text-zinc-500 hover:bg-zinc-700/70 hover:text-zinc-200'
                        }`}
                      >
                        <Info className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {activeInfo && menuCoords.isMobile && (
                <div className="mt-2 rounded-lg border border-zinc-700/80 bg-zinc-900 p-3 text-left shadow-lg">
                  <div className="text-xs font-semibold text-zinc-100 border-b border-zinc-800 pb-1.5">
                    {activeInfo.label}
                  </div>
                  <div className="mt-2 space-y-2 text-[11px] leading-relaxed">
                    <div>
                      <div className="flex items-center gap-1.5 font-semibold text-violet-300">
                        <Film className="h-3 w-3 shrink-0" />
                        Deskripsi
                      </div>
                      <p className="mt-0.5 text-zinc-300">{activeInfo.description}</p>
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 font-semibold text-cyan-300">
                        <Target className="h-3 w-3 shrink-0" />
                        Penggunaan
                      </div>
                      <p className="mt-0.5 text-zinc-300">{activeInfo.usage}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {activeInfo && !menuCoords.isMobile && (
              <div
                role="tooltip"
                style={{ top: popoverCoords.top, left: popoverCoords.left }}
                className="fixed z-[9999] w-[310px] rounded-xl border border-zinc-700/90 bg-zinc-900/95 p-3.5 shadow-2xl shadow-black/80 backdrop-blur-md pointer-events-none"
              >
                <div className="text-xs font-semibold text-zinc-100 border-b border-zinc-800 pb-2">
                  {activeInfo.label}
                </div>
                <div className="mt-2.5 space-y-2.5 text-[11px] leading-relaxed">
                  <div>
                    <div className="flex items-center gap-1.5 font-semibold text-violet-300">
                      <Film className="h-3.5 w-3.5 shrink-0" />
                      Deskripsi
                    </div>
                    <p className="mt-1 text-zinc-200">{activeInfo.description}</p>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 font-semibold text-cyan-300">
                      <Target className="h-3.5 w-3.5 shrink-0" />
                      Penggunaan
                    </div>
                    <p className="mt-1 text-zinc-200">{activeInfo.usage}</p>
                  </div>
                </div>
              </div>
            )}
          </>,
          document.body
        )}
    </div>
  );
};
