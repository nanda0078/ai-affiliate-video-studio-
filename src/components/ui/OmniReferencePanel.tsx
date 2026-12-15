import React from 'react';
import { UserCheck, Mic, ImagePlus, Trash2, Info } from 'lucide-react';
import type { OmniReferenceSettings } from '../../types/studio';
import { DEFAULT_OMNI_REFERENCE } from '../../utils/defaults';
import { readFileAsDataUrl } from '../../services/videoProcessor';
import { StudioCard } from './StudioUI';

interface OmniReferencePanelProps {
  value?: OmniReferenceSettings;
  onChange: (next: OmniReferenceSettings) => void;
}

export const OmniReferencePanel: React.FC<OmniReferencePanelProps> = ({
  value,
  onChange,
}) => {
  const omni: OmniReferenceSettings = {
    ...DEFAULT_OMNI_REFERENCE,
    ...(value || {}),
  };

  const update = (patch: Partial<OmniReferenceSettings>) => {
    onChange({ ...omni, ...patch });
  };

  const handleAddCharImage = async (file?: File) => {
    if (!file || omni.characterRefImages.length >= 3) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      update({ characterRefImages: [...omni.characterRefImages, dataUrl] });
    } catch {
      // ignore invalid file read
    }
  };

  return (
    <StudioCard
      title="Omni 1.2 Flash — Character & Voice Reference Tags (v2.0)"
      subtitle="Opsional: aktifkan tag referensi karakter [tag your character image] dan suara [tag voice] untuk menjaga konsistensi di seluruh adegan."
    >
      <div className="space-y-4">
        <div className="rounded-lg border border-cyan-500/25 bg-cyan-950/15 px-3.5 py-2.5 text-[11px] text-cyan-200/90 flex items-start gap-2.5">
          <Info className="h-4 w-4 shrink-0 text-cyan-400 mt-0.5" />
          <span>
            <strong>Kompatibilitas Omni 1.2 Flash:</strong> Tag{' '}
            <code className="rounded bg-zinc-900 px-1 py-0.5 text-violet-300">
              [tag your character image]
            </code>{' '}
            dan{' '}
            <code className="rounded bg-zinc-900 px-1 py-0.5 text-cyan-300">
              [tag voice]
            </code>{' '}
            berfungsi sebagai penanda referensi pada prompt teks (bagian{' '}
            <strong>5. SUBJECT DESCRIPTION</strong>,{' '}
            <strong>15. TEMPORAL CONSISTENCY</strong>, dan{' '}
            <strong>20. AUDIO INSTRUCTIONS</strong>). Saat menempelkan prompt ke antarmuka Omni 1.2 Flash, pastikan Anda melampirkan/mengikat gambar karakter (maks. 3 foto) dan sampel suara pada platform tersebut.
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* 1. Character Reference Tag */}
          <div
            className={`rounded-xl border p-4 space-y-3 transition ${
              omni.enableCharacterTag
                ? 'border-violet-500/40 bg-violet-950/10'
                : 'border-zinc-800 bg-zinc-950/50'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-violet-400" />
                <div>
                  <div className="text-xs font-semibold text-zinc-100">
                    Character Reference Tag
                  </div>
                  <div className="font-mono text-[10px] text-violet-300">
                    [tag your character image]
                  </div>
                </div>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={omni.enableCharacterTag}
                  onChange={(e) => update({ enableCharacterTag: e.target.checked })}
                  className="h-4 w-4 accent-violet-500 rounded"
                />
                <span className="text-zinc-300 font-medium">
                  {omni.enableCharacterTag ? 'Aktif' : 'Nonaktif'}
                </span>
              </label>
            </div>

            {omni.enableCharacterTag && (
              <div className="space-y-3 pt-1">
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">
                    Nama / Label Karakter
                  </label>
                  <input
                    type="text"
                    value={omni.characterName}
                    onChange={(e) => update({ characterName: e.target.value })}
                    placeholder="Contoh: Kreator Hijab Pastel / Presenter Utama"
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100 focus:border-violet-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">
                    Deskripsi Ciri Karakter (Wajah, Rambut/Hijab, Pakaian)
                  </label>
                  <textarea
                    rows={2}
                    value={omni.characterDescription}
                    onChange={(e) => update({ characterDescription: e.target.value })}
                    placeholder="Contoh: Wanita usia 24 tahun, hijab pashmina krem, blazer kasual beige, ekspresi ramah"
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100 focus:border-violet-500 focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] text-zinc-400">
                      Gambar Referensi Karakter ({omni.characterRefImages.length}/3)
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {omni.characterRefImages.map((img, idx) => (
                      <div
                        key={idx}
                        className="relative h-16 w-16 overflow-hidden rounded-lg border border-zinc-700 bg-zinc-900"
                      >
                        <img
                          src={img}
                          alt={`Karakter ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          aria-label={`Hapus gambar karakter ${idx + 1}`}
                          onClick={() =>
                            update({
                              characterRefImages: omni.characterRefImages.filter(
                                (_, i) => i !== idx
                              ),
                            })
                          }
                          className="absolute right-0.5 top-0.5 rounded bg-black/75 p-0.5 text-rose-300 hover:text-rose-200"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                    {omni.characterRefImages.length < 3 && (
                      <label className="flex h-16 w-16 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-zinc-700 bg-zinc-900/50 text-zinc-400 hover:border-violet-500 hover:text-violet-300">
                        <ImagePlus className="h-4 w-4" />
                        <span className="mt-0.5 text-[9px]">Tambah</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleAddCharImage(e.target.files?.[0])}
                        />
                      </label>
                    )}
                  </div>
                </div>

                <p className="text-[11px] text-emerald-300/90">
                  Tag <code>[tag your character image]</code> aktif dan akan disisipkan pada bagian{' '}
                  <strong>5. SUBJECT DESCRIPTION</strong>.
                </p>
              </div>
            )}
          </div>

          {/* 2. Voice Reference Tag */}
          <div
            className={`rounded-xl border p-4 space-y-3 transition ${
              omni.enableVoiceTag
                ? 'border-cyan-500/40 bg-cyan-950/10'
                : 'border-zinc-800 bg-zinc-950/50'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Mic className="h-4 w-4 text-cyan-400" />
                <div>
                  <div className="text-xs font-semibold text-zinc-100">
                    Voice Reference Tag
                  </div>
                  <div className="font-mono text-[10px] text-cyan-300">
                    [tag voice]
                  </div>
                </div>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={omni.enableVoiceTag}
                  onChange={(e) => update({ enableVoiceTag: e.target.checked })}
                  className="h-4 w-4 accent-cyan-500 rounded"
                />
                <span className="text-zinc-300 font-medium">
                  {omni.enableVoiceTag ? 'Aktif' : 'Nonaktif'}
                </span>
              </label>
            </div>

            {omni.enableVoiceTag && (
              <div className="space-y-3 pt-1">
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">
                    Nama / Referensi Suara
                  </label>
                  <input
                    type="text"
                    value={omni.voiceLabel}
                    onChange={(e) => update({ voiceLabel: e.target.value })}
                    placeholder="Contoh: Voice Sample Kreator Wanita 01"
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100 focus:border-cyan-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">
                    Karakteristik Suara (Warna Suara, Aksen, Intonasi, Artikulasi)
                  </label>
                  <textarea
                    rows={3}
                    value={omni.voiceCharacteristics}
                    onChange={(e) => update({ voiceCharacteristics: e.target.value })}
                    placeholder="Contoh: Suara wanita muda hangat dan jelas, aksen Indonesia natural, intonasi antusias namun persuasif, tempo sedang"
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100 focus:border-cyan-500 focus:outline-none"
                  />
                </div>

                <p className="text-[11px] text-emerald-300/90">
                  Tag <code>[tag voice]</code> aktif dan akan disisipkan pada bagian{' '}
                  <strong>20. AUDIO INSTRUCTIONS</strong>.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </StudioCard>
  );
};
