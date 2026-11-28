import { useState, type FormEvent } from "react";
import { Check, ExternalLink, MessageCircle, X } from "lucide-react";
import { ApiClientError, api } from "../lib/api";
import { formatRupiah } from "../lib/format";
import type {
  ClaimDTO,
  ImpactSummaryDTO,
  SurplusPostDTO,
  SurveyPromptDTO
} from "../types/api";

interface ClaimModalProps {
  post: SurplusPostDTO | null;
  onClose: () => void;
  onClaimed: (payload: {
    claim: ClaimDTO;
    post: SurplusPostDTO;
    impact: ImpactSummaryDTO;
    surveyPrompt: SurveyPromptDTO;
  }) => void;
}

export function ClaimModal({ post, onClose, onClaimed }: ClaimModalProps) {
  const [portions, setPortions] = useState<1 | 2>(1);
  const [userName, setUserName] = useState("");
  const [note, setNote] = useState("");
  const [confirmPickup, setConfirmPickup] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    claim: ClaimDTO;
    surveyPrompt: SurveyPromptDTO;
  } | null>(null);

  if (!post) return null;

  const maxSelectable = Math.min(2, post.portionsLeft);
  const effectivePortions: 1 | 2 = portions > maxSelectable ? 1 : portions;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!post) return;
    setError(null);
    setSubmitting(true);

    try {
      const result = await api.claimSurplus(post.id, {
        portions: effectivePortions,
        userName: userName.trim() || undefined,
        note: note.trim() || undefined,
        confirmPickupWindow: true
      });
      setReceipt({
        claim: result.claim,
        surveyPrompt: result.surveyPrompt
      });
      onClaimed(result);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Gagal mencatat klaim, coba lagi sebentar"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="claim-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-sheet">
        <div className="modal-header">
          <h2 id="claim-modal-title" className="modal-title">
            {receipt ? "Bukti Klaim Pangan" : "Klaim Porsi Pangan"}
          </h2>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onClose}
            aria-label="Tutup modal klaim"
          >
            <X size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-body">
          {!receipt ? (
            <>
              <div className="detail-list">
                <strong style={{ fontSize: "15px", fontWeight: 600 }}>{post.title}</strong>
                <span style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
                  {post.vendor} •{" "}
                  {post.priceType === "gratis"
                    ? "Gratis"
                    : `Tebus ${formatRupiah(post.priceAmount)} / porsi`}
                </span>
                <span style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
                  Lokasi: {post.location}
                </span>
                <span style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
                  Jam ambil: {post.pickupWindow} • Tersisa {post.portionsLeft} porsi
                </span>
              </div>

              {error && <div className="error-banner">{error}</div>}

              <form id="claim-form" className="form-grid" onSubmit={handleSubmit}>
                <div className="field">
                  <label htmlFor="claim-portions" className="field-label">
                    Jumlah Porsi
                  </label>
                  <select
                    id="claim-portions"
                    className="select"
                    value={effectivePortions}
                    onChange={(e) => setPortions(Number(e.target.value) === 2 ? 2 : 1)}
                  >
                    <option value={1}>1 porsi</option>
                    {maxSelectable >= 2 && <option value={2}>2 porsi</option>}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="claim-name" className="field-label">
                    Nama Pengambil (opsional)
                  </label>
                  <input
                    id="claim-name"
                    type="text"
                    className="input"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="Mis. Farhan STEI"
                    maxLength={80}
                  />
                </div>

                <div className="field">
                  <label htmlFor="claim-note" className="field-label">
                    Catatan Pengambilan (opsional)
                  </label>
                  <input
                    id="claim-note"
                    type="text"
                    className="input"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Mis. Diambil pukul 19.45 WIB"
                    maxLength={200}
                  />
                </div>

                <div className="safety-box">
                  <label className="check-line">
                    <input
                      type="checkbox"
                      checked={confirmPickup}
                      onChange={(e) => setConfirmPickup(e.target.checked)}
                      required
                    />
                    <span>
                      Saya siap mengambil tepat waktu dalam rentang {post.pickupWindow} dan
                      menghabiskan makanan yang diklaim
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-full"
                  disabled={submitting || !confirmPickup}
                >
                  {submitting ? "Mencatat klaim..." : "Konfirmasi Klaim Porsi"}
                </button>
              </form>
            </>
          ) : (
            <>
              <div className="claim-slip">
                <div className="claim-slip-top">
                  <span className="claim-code-pill">{receipt.claim.code}</span>
                  <span className="claim-status-label is-active">
                    <Check size={14} strokeWidth={1.5} style={{ marginRight: "4px" }} />
                    Tercatat
                  </span>
                </div>
                <p style={{ fontSize: "15px", fontWeight: 600 }}>{receipt.claim.title}</p>
                <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
                  {receipt.claim.portions} porsi • {receipt.claim.location}
                </p>
                <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
                  Jam ambil: {receipt.claim.pickupWindow}
                </p>
                <hr className="claim-divider" />
                <ul className="checklist-mini">
                  {receipt.claim.pickupChecklist.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="survey-cta-box">
                <strong style={{ fontSize: "14px", fontWeight: 600 }}>
                  {receipt.surveyPrompt.title}
                </strong>
                <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
                  {receipt.surveyPrompt.description}
                </p>
                <a
                  href={receipt.surveyPrompt.googleFormUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                >
                  <span>{receipt.surveyPrompt.ctaLabel}</span>
                  <ExternalLink size={16} strokeWidth={1.5} aria-hidden="true" />
                </a>
              </div>

              <div className="form-grid">
                <a
                  href={receipt.claim.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-yuzu btn-full"
                >
                  <MessageCircle size={18} strokeWidth={1.5} aria-hidden="true" />
                  <span>Konfirmasi via WhatsApp</span>
                </a>
                <button type="button" className="btn btn-primary btn-full" onClick={onClose}>
                  Selesai
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
