import { BookOpen, Plus, QrCode, ShoppingBag, Utensils } from "lucide-react";
import { formatRupiah, formatWeightKg } from "../lib/format";
import type { ImpactSummaryDTO } from "../types/api";

export type AppTab = "surplus" | "recipes" | "education";

interface OverviewLedgerProps {
  activeTab: AppTab;
  impact: ImpactSummaryDTO | null;
  onOpenPostModal: () => void;
  onOpenQrModal: () => void;
  onSwitchTab: (tab: AppTab) => void;
}

const TAB_COPY: Record<
  AppTab,
  { context: string; headline: string; body: string }
> = {
  surplus: {
    context: "Area ITB Ganesha, Salman, Tamansari, dan Dago",
    headline: "Selamatkan pangan layak sebelum terbuang",
    body: "Tebus murah atau ambil gratis stok pangan berlebih yang belum tersentuh konsumen dari kantin, bakery, warung, dan acara kampus."
  },
  recipes: {
    context: "Panduan Isi Piringku untuk dapur kos",
    headline: "Olah bahan sisa menjadi menu seimbang",
    body: "Pilih bahan yang tersisa di kulkas atau kamar kos, lalu cocokan dengan resep cepat teflon dan rice cooker beserta estimasi gizi dan hematnya."
  },
  education: {
    context: "Edukasi umur simpan dan nilai anti-israf WI2011",
    headline: "Simpan lebih awet, jaga amanah rezeki",
    body: "Kenali tanda pangan masih layak simpan, pahami landasan etika Islam terhadap pemborosan pangan, dan isi jajak pendapat kampus."
  }
};

export function OverviewLedger({
  activeTab,
  impact,
  onOpenPostModal,
  onOpenQrModal,
  onSwitchTab
}: OverviewLedgerProps) {
  const copy = TAB_COPY[activeTab];

  return (
    <section className="overview-grid" aria-label="Ringkasan dan Dampak">
      <div className="intro-panel">
        <div>
          <p className="context-line">{copy.context}</p>
          <h1 className="hero-headline">{copy.headline}</h1>
          <p className="hero-subcopy">{copy.body}</p>
        </div>

        <div className="hero-actions">
          {activeTab === "surplus" ? (
            <>
              <button
                type="button"
                className="btn btn-primary"
                onClick={onOpenPostModal}
              >
                <Plus size={18} strokeWidth={1.5} aria-hidden="true" />
                <span>Bagikan Makanan</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onOpenQrModal}
              >
                <QrCode size={18} strokeWidth={1.5} aria-hidden="true" />
                <span>QR Uji Lapangan</span>
              </button>
            </>
          ) : activeTab === "recipes" ? (
            <>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onSwitchTab("surplus")}
              >
                <ShoppingBag size={18} strokeWidth={1.5} aria-hidden="true" />
                <span>Lihat Berbagi Pangan</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onSwitchTab("education")}
              >
                <BookOpen size={18} strokeWidth={1.5} aria-hidden="true" />
                <span>Panduan Umur Simpan</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onSwitchTab("surplus")}
              >
                <ShoppingBag size={18} strokeWidth={1.5} aria-hidden="true" />
                <span>Jelajahi Surplus</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onSwitchTab("recipes")}
              >
                <Utensils size={18} strokeWidth={1.5} aria-hidden="true" />
                <span>Cari Resep Sisa</span>
              </button>
            </>
          )}
        </div>
      </div>

      <aside className="impact-ledger" aria-label="Catatan Dampak Penyelamatan">
        <div className="palette-rule" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>

        <div className="ledger-head">
          <h2 className="ledger-title">Catatan Dampak Kumulatif</h2>
          <span className="ledger-sub">WI2011 K30</span>
        </div>

        <div className="ledger-stats">
          <div className="ledger-stat">
            <span className="ledger-value">
              {impact ? impact.portionsSaved.toLocaleString("id-ID") : "—"}
            </span>
            <span className="ledger-label">Porsi Terselamatkan</span>
          </div>
          <div className="ledger-stat">
            <span className="ledger-value">
              {impact ? formatWeightKg(impact.gramsSaved) : "—"}
            </span>
            <span className="ledger-label">Food Waste Dicegah</span>
          </div>
          <div className="ledger-stat">
            <span className="ledger-value">
              {impact ? formatRupiah(impact.moneySavedRp) : "—"}
            </span>
            <span className="ledger-label">Estimasi Hemat</span>
          </div>
        </div>

        <div className="ledger-foot">
          <span>Gabungan uji coba kampus dan aktivitas pengguna langsung</span>
          <span className="mono-count">
            {impact
              ? `+${impact.breakdown.liveClaims.portionsSaved + impact.breakdown.liveCooking.portionsSaved} baru`
              : ""}
          </span>
        </div>
      </aside>
    </section>
  );
}
