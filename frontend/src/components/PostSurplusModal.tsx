import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { ApiClientError, api } from "../lib/api";
import type {
  FoodSafetyChecklistItem,
  FoodSafetyChecks,
  PriceType,
  SurplusCategory,
  SurplusPostDTO
} from "../types/api";

interface PostSurplusModalProps {
  open: boolean;
  categories: SurplusCategory[];
  checklist: FoodSafetyChecklistItem[];
  onClose: () => void;
  onCreated: (post: SurplusPostDTO) => void;
}

const DEFAULT_CHECKS: FoodSafetyChecks = {
  untouchedExcess: false,
  hygienicAndSafe: false,
  halalAndWithinWindow: false
};

export function PostSurplusModal({
  open,
  categories,
  checklist,
  onClose,
  onCreated
}: PostSurplusModalProps) {
  const [title, setTitle] = useState("");
  const [vendor, setVendor] = useState("");
  const [category, setCategory] = useState<SurplusCategory>("Makanan Matang");
  const [priceType, setPriceType] = useState<PriceType>("gratis");
  const [priceAmount, setPriceAmount] = useState(5000);
  const [portions, setPortions] = useState(5);
  const [pickupWindow, setPickupWindow] = useState("");
  const [location, setLocation] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [description, setDescription] = useState("");
  const [checks, setChecks] = useState<FoodSafetyChecks>(DEFAULT_CHECKS);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const allChecked =
    checks.untouchedExcess && checks.hygienicAndSafe && checks.halalAndWithinWindow;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const created = await api.createSurplus({
        title,
        vendor,
        category,
        priceType,
        priceAmount: priceType === "tebus" ? priceAmount : 0,
        portions,
        pickupWindow,
        location,
        whatsapp,
        description,
        safetyChecks: checks
      });
      setTitle("");
      setVendor("");
      setPickupWindow("");
      setLocation("");
      setWhatsapp("");
      setDescription("");
      setChecks(DEFAULT_CHECKS);
      onCreated(created);
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Gagal menerbitkan penawaran, periksa data yang diisi"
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
      aria-labelledby="post-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-sheet">
        <div className="modal-header">
          <h2 id="post-modal-title" className="modal-title">
            Bagikan Makanan Berlebih
          </h2>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onClose}
            aria-label="Tutup modal bagikan makanan"
          >
            <X size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-body">
          {error && <div className="error-banner">{error}</div>}

          <form className="form-grid" onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="post-title" className="field-label">
                Nama Paket Makanan
              </label>
              <input
                id="post-title"
                className="input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Mis. 8 Kotak Nasi Box Seminar Labtek V"
                required
                minLength={3}
                maxLength={120}
              />
            </div>

            <div className="form-row-2">
              <div className="field">
                <label htmlFor="post-vendor" className="field-label">
                  Penyedia atau Panitia
                </label>
                <input
                  id="post-vendor"
                  className="input"
                  value={vendor}
                  onChange={(e) => setVendor(e.target.value)}
                  placeholder="Mis. Panitia Seminar STEI"
                  required
                  minLength={2}
                  maxLength={100}
                />
              </div>

              <div className="field">
                <label htmlFor="post-category" className="field-label">
                  Kategori
                </label>
                <select
                  id="post-category"
                  className="select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SurplusCategory)}
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row-2">
              <div className="field">
                <label htmlFor="post-price-type" className="field-label">
                  Skema Harga
                </label>
                <select
                  id="post-price-type"
                  className="select"
                  value={priceType}
                  onChange={(e) => setPriceType(e.target.value as PriceType)}
                >
                  <option value="gratis">Gratis</option>
                  <option value="tebus">Tebus Murah</option>
                </select>
              </div>

              {priceType === "tebus" ? (
                <div className="field">
                  <label htmlFor="post-price-amount" className="field-label">
                    Harga Tebus (Rp)
                  </label>
                  <input
                    id="post-price-amount"
                    type="number"
                    className="input"
                    min={1000}
                    max={50000}
                    step={500}
                    value={priceAmount}
                    onChange={(e) => setPriceAmount(Number(e.target.value))}
                    required
                  />
                </div>
              ) : (
                <div className="field">
                  <label htmlFor="post-portions" className="field-label">
                    Jumlah Porsi
                  </label>
                  <input
                    id="post-portions"
                    type="number"
                    className="input"
                    min={1}
                    max={200}
                    value={portions}
                    onChange={(e) => setPortions(Number(e.target.value))}
                    required
                  />
                </div>
              )}
            </div>

            <div className="form-row-2">
              {priceType === "tebus" && (
                <div className="field">
                  <label htmlFor="post-portions-tebus" className="field-label">
                    Jumlah Porsi
                  </label>
                  <input
                    id="post-portions-tebus"
                    type="number"
                    className="input"
                    min={1}
                    max={200}
                    value={portions}
                    onChange={(e) => setPortions(Number(e.target.value))}
                    required
                  />
                </div>
              )}

              <div className="field">
                <label htmlFor="post-window" className="field-label">
                  Jam Pengambilan
                </label>
                <input
                  id="post-window"
                  className="input"
                  value={pickupWindow}
                  onChange={(e) => setPickupWindow(e.target.value)}
                  placeholder="Mis. 17.00 - 18.30 WIB"
                  required
                  minLength={3}
                  maxLength={80}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="post-location" className="field-label">
                Titik Pengambilan (ITB / Bandung)
              </label>
              <input
                id="post-location"
                className="input"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Mis. Selasar GKU Barat Lt. 1, Kampus ITB"
                required
                minLength={4}
                maxLength={200}
              />
            </div>

            <div className="field">
              <label htmlFor="post-wa" className="field-label">
                Nomor WhatsApp Kontak
              </label>
              <input
                id="post-wa"
                type="tel"
                className="input"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="Mis. 081234567890"
                required
                minLength={8}
                maxLength={25}
              />
            </div>

            <div className="field">
              <label htmlFor="post-desc" className="field-label">
                Deskripsi dan Komposisi Makanan
              </label>
              <textarea
                id="post-desc"
                className="textarea"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan isi menu, kondisi kemasan, dan info alergen"
                required
                minLength={5}
                maxLength={600}
              />
            </div>

            <div className="safety-box">
              <p style={{ fontSize: "13px", fontWeight: 600 }}>
                Verifikasi Keamanan Pangan (Wajib Dicentang)
              </p>
              {checklist.map((item) => (
                <label key={item.key} className="check-line">
                  <input
                    type="checkbox"
                    checked={checks[item.key]}
                    onChange={(e) =>
                      setChecks((prev) => ({
                        ...prev,
                        [item.key]: e.target.checked
                      }))
                    }
                    required
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={submitting || !allChecked}
            >
              {submitting ? "Menerbitkan..." : "Terbitkan Penawaran"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
