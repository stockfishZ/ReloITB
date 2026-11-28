import { ExternalLink, Search } from "lucide-react";
import type {
  IslamicValueDTO,
  PollQuestionDTO,
  StorageTipDTO,
  SurveyPromptDTO
} from "../types/api";

interface EducationTabProps {
  storageTips: StorageTipDTO[];
  storageQuery: string;
  islamicValues: IslamicValueDTO[];
  polls: PollQuestionDTO[];
  surveyPrompt: SurveyPromptDTO | null;
  busyPollId: string | null;
  onStorageQueryChange: (q: string) => void;
  onVotePoll: (pollId: string, optionId: string) => void;
}

export function EducationTab({
  storageTips,
  storageQuery,
  islamicValues,
  polls,
  surveyPrompt,
  busyPollId,
  onStorageQueryChange,
  onVotePoll
}: EducationTabProps) {
  return (
    <div className="section-stack" style={{ gap: "32px" }}>
      {/* Panduan Simpan Anti-Busuk */}
      <section className="section-stack" aria-labelledby="heading-storage">
        <div className="toolbar-row" style={{ justifyContent: "space-between" }}>
          <div>
            <h2 id="heading-storage" style={{ fontSize: "20px", fontWeight: 600 }}>
              Panduan Simpan Anti-Busuk
            </h2>
            <p style={{ fontSize: "14px", color: "var(--text-secondary)" }}>
              Cara menyimpan bahan pangan kos agar lebih tahan lama beserta tanda kerusakan
            </p>
          </div>

          <div className="search-field" style={{ maxWidth: "320px" }}>
            <Search size={18} strokeWidth={1.5} className="search-icon" aria-hidden="true" />
            <input
              type="search"
              className="input"
              value={storageQuery}
              onChange={(e) => onStorageQueryChange(e.target.value)}
              placeholder="Cari bahan atau label"
              aria-label="Cari panduan penyimpanan bahan"
            />
          </div>
        </div>

        {storageTips.length === 0 ? (
          <div className="empty-state">
            <p>Tidak ditemukan panduan penyimpanan untuk kata kunci tersebut</p>
          </div>
        ) : (
          <div className="storage-grid">
            {storageTips.map((tip) => (
              <article key={tip.id} className="panel section-stack" style={{ gap: "12px" }}>
                <div className="card-top-meta">
                  <h3 style={{ fontSize: "16px", fontWeight: 600 }}>{tip.item}</h3>
                  <span className="tag-quiet">{tip.shelfLife}</span>
                </div>

                <p style={{ fontSize: "12px", color: "var(--accent-ink)", fontWeight: 500 }}>
                  Lokasi ideal: {tip.storagePlace}
                </p>

                <p style={{ fontSize: "14px", color: "var(--text-secondary)" }}>{tip.tip}</p>

                <div className="spoilage-box">
                  <p className="spoilage-title">Tanda sudah tidak layak konsumsi</p>
                  <ul className="spoilage-list">
                    {tip.spoilageWarningSigns.map((sign) => (
                      <li key={sign}>{sign}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Nilai Islam */}
      <section className="section-stack" aria-labelledby="heading-islam">
        <div>
          <h2 id="heading-islam" style={{ fontSize: "20px", fontWeight: 600 }}>
            Landasan Nilai Islam dan Etika Pangan
          </h2>
          <p style={{ fontSize: "14px", color: "var(--text-secondary)" }}>
            Menghindari perilaku israf dan tabdzir sekaligus menguatkan kepedulian sosial di lingkungan kampus
          </p>
        </div>

        <div className="islamic-grid">
          {islamicValues.map((item) => (
            <article key={item.id} className="islamic-card">
              <span className="islamic-ref">{item.reference}</span>
              <h3 style={{ fontSize: "16px", fontWeight: 600 }}>{item.title}</h3>
              <blockquote className="islamic-quote" style={{ margin: 0 }}>
                {item.quote}
              </blockquote>
              <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
                {item.campusTakeaway}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Quick Poll & Google Form */}
      <section className="survey-grid" aria-labelledby="heading-survey">
        <div className="panel section-stack">
          <div>
            <h2 id="heading-survey" style={{ fontSize: "18px", fontWeight: 600 }}>
              Jajak Pendapat Singkat
            </h2>
            <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
              Satu suara per perangkat dan dapat diubah kapan saja
            </p>
          </div>

          {polls.map((poll) => (
            <div key={poll.id} className="poll-item">
              <p style={{ fontSize: "14px", fontWeight: 500 }}>{poll.question}</p>
              <div className="poll-options">
                {poll.options.map((opt) => {
                  const selected = poll.userVoteOptionId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className={`poll-option-btn ${selected ? "is-selected" : ""}`}
                      disabled={busyPollId === poll.id}
                      onClick={() => onVotePoll(poll.id, opt.id)}
                    >
                      <span
                        className="poll-bar-bg"
                        style={{
                          width: "100%",
                          transform: `scaleX(${opt.percentage / 100})`,
                          transformOrigin: "left center"
                        }}
                        aria-hidden="true"
                      />
                      <span className="poll-option-text">{opt.label}</span>
                      <span className="poll-option-pct">{opt.percentage}%</span>
                    </button>
                  );
                })}
              </div>
              <span className="mono-count" style={{ color: "var(--text-muted)" }}>
                Total {poll.totalVotes} responden
              </span>
            </div>
          ))}
        </div>

        <div className="panel section-stack">
          <div>
            <h2 style={{ fontSize: "18px", fontWeight: 600 }}>
              {surveyPrompt?.title ?? "Evaluasi Proyek WI2011 ITB"}
            </h2>
            <p style={{ fontSize: "14px", color: "var(--text-secondary)", marginTop: "6px" }}>
              {surveyPrompt?.description ??
                "Bantu kelompok kami mengukur dampak sebelum dan sesudah uji coba AntiMubazir melalui kuesioner resmi."}
            </p>
          </div>

          <ul className="spoilage-list" style={{ margin: 0 }}>
            <li>Mengukur perubahan kesadaran terhadap perilaku mubazir pangan</li>
            <li>Menilai manfaat berbagi pangan dan resep olahan sisa kos</li>
            <li>Target keterlibatan komunitas minimal 50 responden</li>
          </ul>

          <a
            href={surveyPrompt?.googleFormUrl ?? "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-full"
          >
            <span>{surveyPrompt?.ctaLabel ?? "Isi Google Form Survei"}</span>
            <ExternalLink size={16} strokeWidth={1.5} aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
}
