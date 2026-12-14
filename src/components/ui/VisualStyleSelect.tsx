import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Film, Info, Target } from 'lucide-react';
import type { OutputSettings } from '../../types/studio';

export type VisualStyleValue = OutputSettings['visualStyle'];

interface VisualStyleOptionInfo {
  value: VisualStyleValue;
  description: string;
  usage: string;
}

export const VISUAL_STYLE_OPTIONS: VisualStyleOptionInfo[] = [
  {
    value: 'Commercial Product Advertisement',
    description:
      'Gaya iklan produk profesional dengan tampilan premium, komposisi visual menarik, pencahayaan terkontrol, dan penyajian produk yang persuasif.',
    usage:
      'Cocok untuk kampanye pemasaran, iklan produk, promosi komersial, dan konten yang bertujuan meningkatkan daya tarik serta minat beli.',
  },
  {
    value: 'Realistic Lifestyle',
    description:
      'Menampilkan produk dalam situasi kehidupan sehari-hari secara natural dan realistis. Mengutamakan interaksi manusia, lingkungan nyata, dan penggunaan produk sebagaimana mestinya.',
    usage:
      'Cocok untuk produk rumah tangga, elektronik, perlengkapan perjalanan, fashion, kecantikan, dan demonstrasi penggunaan produk dalam kehidupan sehari-hari.',
  },
  {
    value: 'Cinematic Product Showcase',
    description:
      'Gaya sinematik dengan pergerakan kamera halus, permainan cahaya dramatis, komposisi artistik, dan pengambilan gambar detail untuk menonjolkan keindahan serta karakteristik produk.',
    usage:
      'Cocok untuk parfum, kosmetik, produk premium, aksesori, fashion, dan produk yang mengutamakan estetika visual.',
  },
  {
    value: 'UGC Affiliate Style',
    description:
      'Gaya konten ulasan produk seperti dibuat oleh pengguna atau kreator affiliate. Mengutamakan demonstrasi langsung, interaksi natural, pengalaman penggunaan, dan penyampaian promosi yang santai serta persuasif.',
    usage:
      'Sangat cocok untuk TikTok Affiliate, TikTok Shop, Instagram Reels, dan konten promosi produk yang mengutamakan review, demonstrasi, rekomendasi, serta ajakan membeli.',
  },
  {
    value: 'Professional Studio Product Video',
    description:
      'Gaya video produk profesional yang diproduksi dalam lingkungan studio. Menggunakan pencahayaan presisi, latar terkontrol, komposisi rapi, dan detail produk yang tajam.',
    usage:
      'Cocok untuk katalog produk, presentasi produk, materi promosi profesional, marketplace, dan kebutuhan pemasaran brand.',
  },
  {
    value: 'Minimalist Product Demonstration',
    description:
      'Gaya demonstrasi sederhana dan bersih yang berfokus pada bentuk, fitur, material, dan cara kerja produk. Menghindari dekorasi berlebihan dan gerakan kamera yang tidak diperlukan.',
    usage:
      'Cocok untuk gadget, elektronik, peralatan rumah tangga, aksesori, dan produk yang membutuhkan penjelasan fitur serta cara penggunaan secara jelas.',
  },
];

interface VisualStyleSelectProps {
  value: VisualStyleValue;
  onChange: (value: VisualStyleValue) => void;
}

export const VisualStyleSelect: React.FC<VisualStyleSelectProps> = ({
  value,
  onChange,
}) => {
  const [open, setOpen] = useState(false);
  const [activeInfoStyle, setActiveInfoStyle] = useState<VisualStyleValue | null>(null);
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

  // Close on outside click or Escape
  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        !triggerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setOpen(false);
        setActiveInfoStyle(null);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setActiveInfoStyle(null);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  // Keep portaled menu anchored to trigger button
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
      const openUpward = spaceBelow < 240 && spaceAbove > spaceBelow;

      const top = openUpward
        ? Math.max(12, rect.top - Math.min(spaceAbove, 380) - 6)
        : rect.bottom + 6;
      const maxHeight = openUpward
        ? Math.min(spaceAbove, 380)
        : Math.max(220, spaceBelow);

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

  // Keep desktop floating tooltip positioned beside the menu without clipping
  useEffect(() => {
    if (!open || !activeInfoStyle || menuCoords.isMobile || !menuRef.current) return;

    const updatePopoverPosition = () => {
      if (!menuRef.current) return;
      const rect = menuRef.current.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const popoverWidth = 300;
      const estimatedHeight = 240;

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
  }, [open, activeInfoStyle, menuCoords]);

  const activeInfo = activeInfoStyle
    ? VISUAL_STYLE_OPTIONS.find((o) => o.value === activeInfoStyle) || null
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
          if (open) setActiveInfoStyle(null);
        }}
        className="flex w-full items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-left text-xs text-zinc-100 transition hover:border-zinc-700 focus:border-violet-500 focus:outline-none"
      >
        <span className="truncate">{value}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-zinc-400 transition-transform ${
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
              aria-label="Visual Style"
              onMouseLeave={() => {
                if (!menuCoords.isMobile) {
                  setActiveInfoStyle(null);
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
                {VISUAL_STYLE_OPTIONS.map((opt) => {
                  const isSelected = opt.value === value;
                  const isInfoActive = activeInfoStyle === opt.value;

                  return (
                    <div
                      key={opt.value}
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => {
                        if (!menuCoords.isMobile) {
                          setActiveInfoStyle(opt.value);
                        }
                      }}
                      onClick={() => {
                        onChange(opt.value);
                        setOpen(false);
                        setActiveInfoStyle(null);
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
                        <span className="truncate">{opt.value}</span>
                      </div>

                      <button
                        type="button"
                        aria-label={`Info ${opt.value}`}
                        title="Lihat deskripsi & penggunaan"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveInfoStyle((prev) =>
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

              {/* Mobile inline info card (inside portaled dropdown) */}
              {activeInfo && menuCoords.isMobile && (
                <div className="mt-2 rounded-lg border border-zinc-700/80 bg-zinc-900 p-3 text-left shadow-lg">
                  <div className="text-xs font-semibold text-zinc-100 border-b border-zinc-800 pb-1.5">
                    {activeInfo.value}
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

            {/* Desktop floating tooltip/popover */}
            {activeInfo && !menuCoords.isMobile && (
              <div
                role="tooltip"
                style={{ top: popoverCoords.top, left: popoverCoords.left }}
                className="fixed z-[9999] w-[300px] rounded-xl border border-zinc-700/90 bg-zinc-900/95 p-3.5 shadow-2xl shadow-black/80 backdrop-blur-md pointer-events-none"
              >
                <div className="text-xs font-semibold text-zinc-100 border-b border-zinc-800 pb-2">
                  {activeInfo.value}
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
