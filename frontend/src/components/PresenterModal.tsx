import { useEffect, useState, type FormEvent } from "react";
import { Download, RotateCcw, X } from "lucide-react";
import { ApiClientError, api } from "../lib/api";
import type { AnalyticsSummaryDTO, AppConfigDTO } from "../types/api";

interface PresenterModalProps {
  open: boolean;
  config: AppConfigDTO | null;
  onClose: () => void;
  onDemoReset: () => void;
  onConfigSaved: (config: AppConfigDTO) => void;
}

export function PresenterModal({
  open,
  config,
  onClose,
  onDemoReset,
  onConfigSaved
}: PresenterModalProps) {
  const [pin, setPin] = useState("");
  const [unlockedPin, setUnlockedPin] = useState<string | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsSummaryDTO | null>(null);
  const [googleFormUrl, setGoogleFormUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setGoogleFormUrl(config?.googleFormUrl ?? "");
    api
      .getAnalyticsSummary()
      .then(setAnalytics)
      .catch(() => {});
  }, [open, config]);

  if (!open) return null;

  async function handleUnlock(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await api.verifyPin(pin);
      setUnlockedPin(pin);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "PIN tidak valid");
    } finally {
      setBusy(false);
    }
  }

  async function handleResetDemo() {
    if (!unlockedPin) return;
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      await api.demoReset(unlockedPin);
      const updated = await api.getAnalyticsSummary();
      setAnalytics(updated);
      onDemoReset();
      setNotice("Data demo berhasil dikembalikan ke kondisi awal");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Gagal reset demo");
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveConfig(e: FormEvent) {
    e.preventDefault();
    if (!unlockedPin) return;
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      const updated = await api.updateAdminConfig(unlockedPin, { googleFormUrl });
      onConfigSaved(updated);
      setNotice("Tautan Google Form diperbarui");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Gagal menyimpan pengaturan");
    } finally {
      setBusy(false);
    }
  }

  async function handleDownloadCsv() {
    if (!unlockedPin) return;
    setError(null);
    try {
      const response = await fetch(api.getExportCsvUrl(), {
        headers: { "X-Presenter-Pin": unlockedPin }
      });
      if (!response.ok) {
        throw new Error("Gagal mengunduh CSV");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "antimubazir-export.csv";
      anchor.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("Gagal mengunduh berkas CSV");
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="presenter-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-sheet">
        <div className="modal-header">
          <h2 id="presenter-modal-title" className="modal-title">
            Panel Presenter WI2011
          </h2>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onClose}
            aria-label="Tutup panel presenter"
          >
            <X size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-body">
          {analytics && (
            <div className="detail-list">
              <strong style={{ fontSize: "14px", fontWeight: 600 }}>
                Partisipasi Komunitas Langsung
              </strong>
              <span className="mono-count">
                Perangkat unik: {analytics.communityParticipation.uniqueDevices} /{" "}
                {analytics.communityParticipation.targetParticipants} target
              </span>
              <span className="mono-count">
                Klaim aktif: {analytics.communityParticipation.totalClaims} • Masak:{" "}
                {analytics.communityParticipation.totalCookLogs} • Polling:{" "}
                {analytics.communityParticipation.totalPollRespondents}
              </span>
            </div>
          )}

          {error && <div className="error-banner">{error}</div>}
          {notice && (
            <div
              style={{
                padding: "10px 12px",
                borderRadius: "var(--radius-control)",
                backgroundColor: "var(--sem-positive-bg)",
                color: "var(--sem-positive-ink)",
                fontSize: "13px"
              }}
            >
              {notice}
            </div>
          )}

          {!unlockedPin ? (
            <form className="form-grid" onSubmit={handleUnlock}>
              <div className="field">
                <label htmlFor="presenter-pin" className="field-label">
                  Masukkan PIN Presenter (default pengembangan: 2011)
                </label>
                <input
                  id="presenter-pin"
                  type="password"
                  className="input"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="PIN"
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary btn-full" disabled={busy}>
                {busy ? "Memeriksa..." : "Buka Kontrol Presenter"}
              </button>
            </form>
          ) : (
            <div className="section-stack" style={{ gap: "16px" }}>
              <form className="form-grid" onSubmit={handleSaveConfig}>
                <div className="field">
                  <label htmlFor="admin-gform" className="field-label">
                    Tautan Google Form Survei
                  </label>
                  <input
                    id="admin-gform"
                    type="url"
                    className="input"
                    value={googleFormUrl}
                    onChange={(e) => setGoogleFormUrl(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-secondary" disabled={busy}>
                  Simpan Tautan Survei
                </button>
              </form>

              <div className="toolbar-row">
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                  onClick={handleDownloadCsv}
                >
                  <Download size={16} strokeWidth={1.5} aria-hidden="true" />
                  <span>Ekspor CSV</span>
                </button>
                <button
                  type="button"
                  className="btn btn-yuzu"
                  style={{ flex: 1 }}
                  disabled={busy}
                  onClick={handleResetDemo}
                >
                  <RotateCcw size={16} strokeWidth={1.5} aria-hidden="true" />
                  <span>Reset Demo</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
