import React from 'react';
import { ShieldCheck } from 'lucide-react';
import type { AnalysisProject, NavTabId } from '../types/studio';
import { EmptyAnalysisState, InfoGrid, StudioCard } from '../components/ui/StudioUI';

interface ProductAnalysisPageProps {
  project: AnalysisProject;
  onNavigate: (tab: NavTabId) => void;
}

export const ProductAnalysisPage: React.FC<ProductAnalysisPageProps> = ({
  project,
  onNavigate,
}) => {
  if (!project.referenceProduct && !project.userProduct) {
    return (
      <EmptyAnalysisState
        title="Analisis Produk Belum Tersedia"
        description="Unggah video referensi dan foto produk pengguna lalu jalankan ANALISIS VIDEO untuk melihat perbandingan produk referensi vs Product Source of Truth."
        actionLabel="Ke Input Video & Produk"
        onAction={() => onNavigate('input')}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* User Product Source of Truth Gallery */}
      {project.productPhotos.length > 0 && (
        <StudioCard
          title="Product Source of Truth — Identitas Visual Produk Pengguna"
          subtitle="Seluruh foto ini dianalisis sebagai satu identitas produk yang sama dan wajib dipertahankan pada prompt final."
          action={
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/15 px-3 py-1 text-xs font-medium text-cyan-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              {project.productPhotos.length} Foto Referensi
            </span>
          }
        >
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {project.productPhotos.map((photo, i) => (
              <div
                key={photo.id}
                className="overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950"
              >
                <img
                  src={photo.dataUrl}
                  alt={photo.label}
                  className="aspect-square w-full object-contain bg-zinc-900"
                />
                <div className="p-2 text-center">
                  <div className="truncate text-[11px] font-medium text-zinc-200">
                    {photo.label}
                  </div>
                  {i === 0 && (
                    <div className="text-[10px] text-cyan-400 font-semibold">Utama</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </StudioCard>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <StudioCard
          title="C. Analisis Produk Referensi (Video)"
          subtitle="Produk yang muncul pada video affiliate referensi dan akan digantikan."
        >
          <InfoGrid
            items={[
              { label: 'Jenis Produk', value: project.referenceProduct?.productType },
              { label: 'Bentuk', value: project.referenceProduct?.shape },
              { label: 'Warna', value: project.referenceProduct?.colors },
              { label: 'Material', value: project.referenceProduct?.material },
              { label: 'Ukuran Relatif', value: project.referenceProduct?.relativeSize },
              { label: 'Kemasan', value: project.referenceProduct?.packaging },
              { label: 'Cara Ditampilkan', value: project.referenceProduct?.displayMethod },
              { label: 'Cara Digunakan', value: project.referenceProduct?.usageMethod },
              { label: 'Identitas Merek yang Dihapus', value: project.referenceProduct?.brandIndicatorsToRemove },
            ]}
          />
        </StudioCard>

        <StudioCard
          title="Analisis Produk Pengguna (Pengganti)"
          subtitle="Karakteristik visual yang wajib dipertahankan tanpa menciptakan detail fiktif."
        >
          <InfoGrid
            items={[
              { label: 'Nama Produk', value: project.userProduct?.productName },
              { label: 'Kategori', value: project.userProduct?.category },
              { label: 'Bentuk', value: project.userProduct?.shape },
              { label: 'Proporsi', value: project.userProduct?.proportions },
              { label: 'Warna', value: project.userProduct?.colors },
              { label: 'Material', value: project.userProduct?.material },
              { label: 'Tekstur', value: project.userProduct?.texture },
              { label: 'Logo & Tulisan', value: project.userProduct?.logoAndText },
              { label: 'Label', value: project.userProduct?.labels },
              { label: 'Detail Desain', value: project.userProduct?.designDetails },
              { label: 'Karakteristik Unik', value: project.userProduct?.uniqueCharacteristics },
              { label: 'Fungsi Penggunaan', value: project.userProduct?.functionalUse },
            ]}
          />
        </StudioCard>
      </div>
    </div>
  );
};
