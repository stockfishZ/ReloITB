import { useState } from "react";
import { Check, ExternalLink, Share2, X } from "lucide-react";
import { ApiClientError, api } from "../lib/api";
import { formatRupiah } from "../lib/format";
import type {
  CookLogDTO,
  ImpactSummaryDTO,
  RecipeMatchDTO,
  SurveyPromptDTO
} from "../types/api";

interface RecipeModalProps {
  recipe: RecipeMatchDTO | null;
  onClose: () => void;
  onCooked: (payload: {
    cookLog: CookLogDTO;
    impact: ImpactSummaryDTO;
    surveyPrompt: SurveyPromptDTO;
  }) => void;
}

export function RecipeModal({ recipe, onClose, onCooked }: RecipeModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cookedPrompt, setCookedPrompt] = useState<SurveyPromptDTO | null>(null);

  if (!recipe) return null;

  async function handleCook() {
    if (!recipe) return;
    setError(null);
    setSubmitting(true);
    try {
      const result = await api.cookRecipe(recipe.id);
      setCookedPrompt(result.surveyPrompt);
      onCooked(result);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Gagal mencatat aktivitas memasak"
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
      aria-labelledby="recipe-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-sheet">
        <div className="modal-header">
          <h2 id="recipe-modal-title" className="modal-title">
            {recipe.title}
          </h2>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onClose}
            aria-label="Tutup detail resep"
          >
            <X size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-body">
          <div className="list-meta">
            <span>
              {recipe.method} • {recipe.prepTime} • {recipe.servings} porsi
            </span>
            <span className="mono-count">{recipe.kcal} kcal</span>
          </div>

          <div className="isi-piringku-box">
            <div className="list-meta">
              <strong style={{ fontSize: "14px", fontWeight: 600 }}>
                Komposisi Isi Piringku
              </strong>
              <span className="mono-count">
                {recipe.wasteSavedGrams} g • Hemat {formatRupiah(recipe.moneySavedRp)}
              </span>
            </div>

            <div className="isi-piringku-bar" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>

            <div className="isi-piringku-grid">
              <div className="isi-item">
                <strong>Karbohidrat</strong>
                <span>{recipe.isiPiringku.karbohidrat}</span>
              </div>
              <div className="isi-item">
                <strong>Protein</strong>
                <span>{recipe.isiPiringku.protein}</span>
              </div>
              <div className="isi-item">
                <strong>Serat dan Vitamin</strong>
                <span>{recipe.isiPiringku.seratVitamin}</span>
              </div>
            </div>
          </div>

          <div className="section-stack" style={{ gap: "8px" }}>
            <h3 style={{ fontSize: "15px", fontWeight: 600 }}>Langkah Memasak</h3>
            <ol className="spoilage-list" style={{ margin: 0, paddingLeft: "20px", gap: "8px" }}>
              {recipe.steps.map((step, idx) => (
                <li key={idx} style={{ color: "var(--text-primary)" }}>
                  {step}
                </li>
              ))}
            </ol>
          </div>

          {error && <div className="error-banner">{error}</div>}

          {cookedPrompt && (
            <div className="survey-cta-box">
              <strong style={{ fontSize: "14px", fontWeight: 600 }}>
                Dampak memasak sudah ditambahkan ke catatan kumulatif
              </strong>
              <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
                {cookedPrompt.description}
              </p>
              <a
                href={cookedPrompt.googleFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                <span>{cookedPrompt.ctaLabel}</span>
                <ExternalLink size={16} strokeWidth={1.5} aria-hidden="true" />
              </a>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <div className="toolbar-row" style={{ justifyContent: "space-between" }}>
            <a
              href={recipe.shareWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              <Share2 size={16} strokeWidth={1.5} aria-hidden="true" />
              <span>Bagikan</span>
            </a>

            <button
              type="button"
              className="btn btn-primary"
              style={{ flex: 1 }}
              disabled={submitting || Boolean(cookedPrompt)}
              onClick={handleCook}
            >
              {cookedPrompt ? (
                <>
                  <Check size={16} strokeWidth={1.5} aria-hidden="true" />
                  <span>Tercatat</span>
                </>
              ) : submitting ? (
                "Mencatat..."
              ) : (
                "Saya Masak Ini (Catat Dampak)"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
