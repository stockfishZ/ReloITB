import {
  Check,
  Clock,
  MapPin,
  MessageCircle,
  Search,
  Share2,
  ShieldCheck,
  X
} from "lucide-react";
import { formatRupiah, formatShortTime } from "../lib/format";
import type { ClaimDTO, PriceType, SurplusCategory, SurplusPostDTO } from "../types/api";

interface SurplusTabProps {
  posts: SurplusPostDTO[];
  claims: ClaimDTO[];
  loading: boolean;
  searchQuery: string;
  selectedCategory: "Semua" | SurplusCategory;
  priceType: "all" | PriceType;
  availableOnly: boolean;
  categories: SurplusCategory[];
  onSearchChange: (q: string) => void;
  onCategoryChange: (cat: "Semua" | SurplusCategory) => void;
  onPriceTypeChange: (pt: "all" | PriceType) => void;
  onAvailableOnlyChange: (val: boolean) => void;
  onOpenClaim: (post: SurplusPostDTO) => void;
  onUpdateClaimStatus: (code: string, status: "picked_up" | "cancelled") => void;
  busyClaimCode: string | null;
}

const STATUS_LABELS: Record<ClaimDTO["status"], string> = {
  active: "Menunggu diambil",
  picked_up: "Sudah diambil",
  cancelled: "Dibatalkan"
};

export function SurplusTab({
  posts,
  claims,
  loading,
  searchQuery,
  selectedCategory,
  priceType,
  availableOnly,
  categories,
  onSearchChange,
  onCategoryChange,
  onPriceTypeChange,
  onAvailableOnlyChange,
  onOpenClaim,
  onUpdateClaimStatus,
  busyClaimCode
}: SurplusTabProps) {
  return (
    <div className="section-stack">
      <div className="panel toolbar">
        <div className="toolbar-row">
          <div className="search-field">
            <Search size={18} strokeWidth={1.5} className="search-icon" aria-hidden="true" />
            <input
              type="search"
              className="input"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari makanan atau lokasi sekitar ITB"
              aria-label="Cari makanan berlebih"
            />
          </div>

          <label className="toggle-box">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => onAvailableOnlyChange(e.target.checked)}
            />
            <span>Hanya yang tersedia</span>
          </label>
        </div>

        <div className="toolbar-row" style={{ justifyContent: "space-between" }}>
          <div className="chip-row" role="group" aria-label="Filter kategori pangan">
            <button
              type="button"
              className={`chip ${selectedCategory === "Semua" ? "is-active" : ""}`}
              onClick={() => onCategoryChange("Semua")}
            >
              <span className="status-dot" aria-hidden="true" />
              <span>Semua</span>
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`chip ${selectedCategory === cat ? "is-active" : ""}`}
                onClick={() => onCategoryChange(cat)}
              >
                <span>{cat}</span>
              </button>
            ))}
          </div>

          <div className="chip-row" role="group" aria-label="Filter skema harga">
            {(
              [
                ["all", "Semua harga"],
                ["gratis", "Gratis"],
                ["tebus", "Tebus Murah"]
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                className={`chip ${priceType === val ? "is-active" : ""}`}
                onClick={() => onPriceTypeChange(val)}
              >
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="list-meta">
        <span>Daftar pangan berlebih di sekitar kampus</span>
        <span className="mono-count">
          {loading ? "Memuat..." : `${posts.length} penawaran`}
        </span>
      </div>

      {posts.length === 0 ? (
        <div className="empty-state">
          <p>Belum ada penawaran yang cocok dengan filter saat ini</p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              onSearchChange("");
              onCategoryChange("Semua");
              onPriceTypeChange("all");
              onAvailableOnlyChange(false);
            }}
          >
            Tampilkan semua penawaran
          </button>
        </div>
      ) : (
        <div className="cards-grid">
          {posts.map((post) => {
            const soldOut = !post.isAvailable;
            return (
              <article
                key={post.id}
                className={`surplus-card ${soldOut ? "is-soldout" : ""}`}
              >
                <div>
                  <div className="card-top-meta">
                    <span className="category-tag">
                      <span className="status-dot" aria-hidden="true" />
                      <span>{post.category}</span>
                    </span>
                    <span
                      className={`price-badge ${
                        post.priceType === "gratis" ? "is-gratis" : "is-tebus"
                      }`}
                    >
                      {post.priceType === "gratis"
                        ? "Gratis"
                        : `Tebus ${formatRupiah(post.priceAmount)}`}
                    </span>
                  </div>

                  <h3 className="card-title">{post.title}</h3>
                  <p className="card-vendor">{post.vendor}</p>
                  <p className="card-desc">{post.description}</p>
                </div>

                <div className="section-stack" style={{ gap: "12px" }}>
                  <div className="detail-list">
                    <div className="detail-row">
                      <span className="detail-icon" aria-hidden="true">
                        <Clock size={16} strokeWidth={1.5} />
                      </span>
                      <span>Ambil: {post.pickupWindow}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-icon" aria-hidden="true">
                        <MapPin size={16} strokeWidth={1.5} />
                      </span>
                      <span>{post.location}</span>
                    </div>
                  </div>

                  <div className="badge-row">
                    {post.safetyBadges.map((badge) => (
                      <span key={badge} className="tag-quiet">
                        <ShieldCheck
                          size={14}
                          strokeWidth={1.5}
                          style={{ marginRight: "6px" }}
                          aria-hidden="true"
                        />
                        {badge}
                      </span>
                    ))}
                  </div>

                  <div className="card-footer">
                    <div className="portions-meta">
                      <span className="portions-count">
                        {soldOut
                          ? "Habis"
                          : `${post.portionsLeft} dari ${post.totalPortions} porsi`}
                      </span>
                      <span className="portions-sub">
                        Hemat {formatRupiah(post.savingsPerPortionRp)} / porsi
                      </span>
                    </div>

                    <div className="card-actions">
                      <a
                        href={post.shareWhatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-ghost btn-icon"
                        title="Bagikan ke WhatsApp"
                        aria-label={`Bagikan ${post.title} ke WhatsApp`}
                      >
                        <Share2 size={18} strokeWidth={1.5} aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        className="btn btn-primary"
                        disabled={soldOut}
                        onClick={() => onOpenClaim(post)}
                      >
                        {soldOut ? "Habis" : "Klaim Porsi"}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {claims.length > 0 && (
        <section className="panel claims-section" aria-label="Klaim Aktif Saya">
          <div className="list-meta">
            <div>
              <h2 style={{ fontSize: "18px", fontWeight: 600, color: "var(--text-primary)" }}>
                Klaim Aktif Saya
              </h2>
              <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
                Tunjukkan kode klaim dan ikuti daftar periksa saat pengambilan
              </p>
            </div>
            <span className="mono-count">{claims.length} catatan</span>
          </div>

          <div className="claims-grid">
            {claims.map((claim) => {
              const isBusy = busyClaimCode === claim.code;
              return (
                <article key={claim.id} className="claim-slip">
                  <div className="claim-slip-top">
                    <span className="claim-code-pill">{claim.code}</span>
                    <span className={`claim-status-label is-${claim.status}`}>
                      {STATUS_LABELS[claim.status]}
                    </span>
                  </div>

                  <div>
                    <h3 style={{ fontSize: "16px", fontWeight: 600 }}>{claim.title}</h3>
                    <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
                      {claim.vendor} • {claim.portions} porsi • {claim.userName} •{" "}
                      {formatShortTime(claim.createdAt)}
                    </p>
                  </div>

                  <div className="detail-list">
                    <div className="detail-row">
                      <span className="detail-icon" aria-hidden="true">
                        <MapPin size={16} strokeWidth={1.5} />
                      </span>
                      <span>{claim.location}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-icon" aria-hidden="true">
                        <Clock size={16} strokeWidth={1.5} />
                      </span>
                      <span>{claim.pickupWindow}</span>
                    </div>
                  </div>

                  <hr className="claim-divider" />

                  <ul className="checklist-mini">
                    {claim.pickupChecklist.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>

                  <div className="toolbar-row" style={{ justifyContent: "space-between" }}>
                    <a
                      href={claim.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-yuzu"
                    >
                      <MessageCircle size={16} strokeWidth={1.5} aria-hidden="true" />
                      <span>Konfirmasi WhatsApp</span>
                    </a>

                    {claim.status === "active" && (
                      <div className="card-actions">
                        <button
                          type="button"
                          className="btn btn-secondary"
                          disabled={isBusy}
                          onClick={() => onUpdateClaimStatus(claim.code, "picked_up")}
                        >
                          <Check size={16} strokeWidth={1.5} aria-hidden="true" />
                          <span>Diambil</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          disabled={isBusy}
                          onClick={() => onUpdateClaimStatus(claim.code, "cancelled")}
                          title="Batalkan klaim"
                        >
                          <X size={16} strokeWidth={1.5} aria-hidden="true" />
                          <span>Batal</span>
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
