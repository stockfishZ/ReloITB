import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { ApiClientError, api } from "../lib/api";

interface QrModalProps {
  open: boolean;
  defaultUrl: string;
  onClose: () => void;
}

export function QrModal({ open, defaultUrl, onClose }: QrModalProps) {
  const [customUrl, setCustomUrl] = useState("");
  const [qrSvg, setQrSvg] = useState<string>("");
  const [resolvedUrl, setResolvedUrl] = useState<string>(defaultUrl);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const target =
      customUrl.trim() ||
      (typeof window !== "undefined" ? window.location.origin : defaultUrl);
    setLoading(true);
    setError(null);
    api
      .getQrCode(target)
      .then((res) => {
        setQrSvg(res.svg);
        setResolvedUrl(res.url);
      })
      .catch((err) => {
        setError(err instanceof ApiClientError ? err.message : "Gagal membuat QR");
      })
      .finally(() => setLoading(false));
  }, [open, defaultUrl, customUrl]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-sheet">
        <div className="modal-header">
          <h2 id="qr-modal-title" className="modal-title">
            QR Uji Lapangan WI2011
          </h2>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onClose}
            aria-label="Tutup modal QR"
          >
            <X size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-body">
          <p style={{ fontSize: "14px", color: "var(--text-secondary)" }}>
            Pindai kode QR ini dari ponsel responden saat demo kelas atau sosialisasi sekitar ITB agar semua perangkat terhubung langsung
          </p>

          {error && <div className="error-banner">{error}</div>}

          <div className="qr-frame" aria-live="polite">
            {loading ? (
              <span className="mono-count">Membuat kode QR...</span>
            ) : (
              <div dangerouslySetInnerHTML={{ __html: qrSvg }} />
            )}
          </div>

          <p className="mono-count" style={{ wordBreak: "break-all", textAlign: "center" }}>
            {resolvedUrl}
          </p>

          <div className="field">
            <label htmlFor="qr-custom-url" className="field-label">
              Ganti tautan tujuan QR (opsional)
            </label>
            <input
              id="qr-custom-url"
              type="url"
              className="input"
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              placeholder="https://antimubazir.example.com"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
