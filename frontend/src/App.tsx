import { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
  QrCode,
  ShoppingBag,
  SlidersHorizontal,
  Utensils
} from "lucide-react";
import { ClaimModal } from "./components/ClaimModal";
import { EducationTab } from "./components/EducationTab";
import { OverviewLedger, type AppTab } from "./components/OverviewLedger";
import { PostSurplusModal } from "./components/PostSurplusModal";
import { PresenterModal } from "./components/PresenterModal";
import { QrModal } from "./components/QrModal";
import { RecipeModal } from "./components/RecipeModal";
import { RecipesTab } from "./components/RecipesTab";
import { SurplusTab } from "./components/SurplusTab";
import { useSse } from "./hooks/useSse";
import { ApiClientError, api } from "./lib/api";
import type {
  AppConfigDTO,
  ClaimDTO,
  CookingMethod,
  CookLogDTO,
  ImpactSummaryDTO,
  IngredientDTO,
  IngredientGroup,
  IslamicValueDTO,
  PollQuestionDTO,
  PriceType,
  RecipeMatchDTO,
  StorageTipDTO,
  SurplusCategory,
  SurplusPostDTO,
  SurveyPromptDTO
} from "./types/api";

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>("surplus");
  const [config, setConfig] = useState<AppConfigDTO | null>(null);
  const [impact, setImpact] = useState<ImpactSummaryDTO | null>(null);

  // Tab 1: Berbagi Pangan
  const [posts, setPosts] = useState<SurplusPostDTO[]>([]);
  const [claims, setClaims] = useState<ClaimDTO[]>([]);
  const [surplusLoading, setSurplusLoading] = useState(true);
  const [surplusSearch, setSurplusSearch] = useState("");
  const [surplusCategory, setSurplusCategory] = useState<"Semua" | SurplusCategory>("Semua");
  const [priceType, setPriceType] = useState<"all" | PriceType>("all");
  const [availableOnly, setAvailableOnly] = useState(true);
  const [busyClaimCode, setBusyClaimCode] = useState<string | null>(null);

  // Tab 2: Olahan Sisa
  const [groupedIngredients, setGroupedIngredients] = useState<
    Record<IngredientGroup, IngredientDTO[]>
  >({
    Karbohidrat: [],
    Protein: [],
    "Sayur & Buah": []
  });
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [recipeMethod, setRecipeMethod] = useState<"Semua Alat" | CookingMethod>("Semua Alat");
  const [recipeSearch, setRecipeSearch] = useState("");
  const [recipes, setRecipes] = useState<RecipeMatchDTO[]>([]);
  const [cookLogs, setCookLogs] = useState<CookLogDTO[]>([]);
  const [recipesLoading, setRecipesLoading] = useState(false);

  // Tab 3: Simpan & Edukasi
  const [storageTips, setStorageTips] = useState<StorageTipDTO[]>([]);
  const [storageQuery, setStorageQuery] = useState("");
  const [islamicValues, setIslamicValues] = useState<IslamicValueDTO[]>([]);
  const [polls, setPolls] = useState<PollQuestionDTO[]>([]);
  const [surveyPrompt, setSurveyPrompt] = useState<SurveyPromptDTO | null>(null);
  const [busyPollId, setBusyPollId] = useState<string | null>(null);

  // Modals & Toast
  const [claimingPost, setClaimingPost] = useState<SurplusPostDTO | null>(null);
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [activeRecipe, setActiveRecipe] = useState<RecipeMatchDTO | null>(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [presenterModalOpen, setPresenterModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Escape key closes open modals
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      setClaimingPost(null);
      setPostModalOpen(false);
      setActiveRecipe(null);
      setQrModalOpen(false);
      setPresenterModalOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const fetchSurplus = useCallback(async () => {
    setSurplusLoading(true);
    try {
      const data = await api.listSurplus({
        q: surplusSearch,
        category: surplusCategory,
        availableOnly,
        priceType
      });
      setPosts(data);
    } catch {
      showToast("Gagal memuat daftar pangan");
    } finally {
      setSurplusLoading(false);
    }
  }, [surplusSearch, surplusCategory, availableOnly, priceType, showToast]);

  const fetchClaims = useCallback(async () => {
    try {
      const data = await api.listMyClaims();
      setClaims(data);
    } catch {
      // Ignore silent background fetch failure
    }
  }, []);

  const fetchRecipes = useCallback(async () => {
    setRecipesLoading(true);
    try {
      const data = await api.listRecipes({
        ingredients: selectedIngredients,
        method: recipeMethod,
        q: recipeSearch
      });
      setRecipes(data);
    } catch {
      showToast("Gagal memuat daftar resep");
    } finally {
      setRecipesLoading(false);
    }
  }, [selectedIngredients, recipeMethod, recipeSearch, showToast]);

  const fetchStorageTips = useCallback(async () => {
    try {
      const data = await api.listStorageTips({ q: storageQuery });
      setStorageTips(data);
    } catch {
      // Ignore silent fetch error
    }
  }, [storageQuery]);

  // Initial bootstrap load
  useEffect(() => {
    Promise.all([
      api.getConfig().then((cfg) => {
        setConfig(cfg);
        setSurveyPrompt(cfg.surveyPrompt);
      }),
      api.getImpact().then(setImpact),
      api.listMyClaims().then(setClaims),
      api.listIngredients().then((res) => setGroupedIngredients(res.grouped)),
      api.listCookLogs().then(setCookLogs),
      api.listIslamicValues().then(setIslamicValues),
      api.listPolls().then((res) => {
        setPolls(res.polls);
        setSurveyPrompt(res.surveyPrompt);
      })
    ]).catch(() => {
      showToast("Sebagian data awal gagal dimuat, periksa koneksi server");
    });
  }, [showToast]);

  useEffect(() => {
    void fetchSurplus();
  }, [fetchSurplus]);

  useEffect(() => {
    void fetchRecipes();
  }, [fetchRecipes]);

  useEffect(() => {
    void fetchStorageTips();
  }, [fetchStorageTips]);

  // Real-time SSE sync across devices
  const { isLive } = useSse({
    onImpactUpdated: (nextImpact) => setImpact(nextImpact),
    onSurplusCreated: () => {
      void fetchSurplus();
    },
    onSurplusUpdated: () => {
      void fetchSurplus();
    },
    onSurplusDeleted: () => {
      void fetchSurplus();
    },
    onPollVoted: (updatedPolls) => {
      setPolls((prev) =>
        updatedPolls.map((incoming) => {
          const existing = prev.find((p) => p.id === incoming.id);
          return {
            ...incoming,
            userVoteOptionId: existing?.userVoteOptionId ?? null
          };
        })
      );
    },
    onConfigUpdated: () => {
      api.getConfig().then((cfg) => {
        setConfig(cfg);
        setSurveyPrompt(cfg.surveyPrompt);
      }).catch(() => {});
    },
    onDemoReset: (nextImpact) => {
      setImpact(nextImpact);
      void fetchSurplus();
      void fetchClaims();
      api.listCookLogs().then(setCookLogs).catch(() => {});
      api.listPolls().then((res) => setPolls(res.polls)).catch(() => {});
    }
  });

  async function handleUpdateClaimStatus(code: string, status: "picked_up" | "cancelled") {
    setBusyClaimCode(code);
    try {
      const result = await api.updateClaimStatus(code, status);
      setImpact(result.impact);
      await Promise.all([fetchClaims(), fetchSurplus()]);
      showToast(
        status === "picked_up"
          ? `Klaim ${code} ditandai sudah diambil`
          : `Klaim ${code} dibatalkan dan porsi dikembalikan`
      );
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Gagal memperbarui klaim");
    } finally {
      setBusyClaimCode(null);
    }
  }

  async function handleVotePoll(pollId: string, optionId: string) {
    setBusyPollId(pollId);
    try {
      const result = await api.votePoll(pollId, optionId);
      setPolls((prev) => prev.map((p) => (p.id === pollId ? result.poll : p)));
      setSurveyPrompt(result.surveyPrompt);
      showToast("Suara jajak pendapat tersimpan");
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Gagal mengirim suara");
    } finally {
      setBusyPollId(null);
    }
  }

  function handleToggleIngredient(id: string) {
    setSelectedIngredients((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  const navItems: Array<{ id: AppTab; label: string; mobileLabel: string; icon: typeof ShoppingBag }> = [
    { id: "surplus", label: "Berbagi Pangan", mobileLabel: "Berbagi", icon: ShoppingBag },
    { id: "recipes", label: "Olahan Sisa & Gizi", mobileLabel: "Olahan Sisa", icon: Utensils },
    { id: "education", label: "Simpan & Edukasi", mobileLabel: "Edukasi", icon: BookOpen }
  ];

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="container">
          <div className="topbar-inner">
            <div className="brand-lockup">
              <div className="brand-mark" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                  <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                </svg>
              </div>
              <div className="brand-text">
                <span className="brand-name">AntiMubazir</span>
                <span className="brand-meta">Proyek Akhir WI2011 Agama Islam ITB</span>
              </div>
            </div>

            <div className="topbar-actions">
              <span
                className="sync-status"
                title={isLive ? "Tersinkron langsung antar perangkat" : "Menghubungkan sinkronisasi"}
              >
                <span className={`sync-dot ${isLive ? "is-online" : ""}`} aria-hidden="true" />
                <span className="sync-label">{isLive ? "Sinkron langsung" : "Lokal"}</span>
              </span>

              <button
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={() => setQrModalOpen(true)}
                title="QR Uji Lapangan"
                aria-label="Buka QR Uji Lapangan"
              >
                <QrCode size={18} strokeWidth={1.5} aria-hidden="true" />
              </button>

              <button
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={() => setPresenterModalOpen(true)}
                title="Panel Presenter"
                aria-label="Buka Panel Presenter"
              >
                <SlidersHorizontal size={18} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </div>

          <nav className="desktop-nav" aria-label="Navigasi utama">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-tab ${activeTab === item.id ? "is-active" : ""}`}
                  onClick={() => setActiveTab(item.id)}
                >
                  <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="main-wrap">
        <div className="container">
          <OverviewLedger
            activeTab={activeTab}
            impact={impact}
            onOpenPostModal={() => setPostModalOpen(true)}
            onOpenQrModal={() => setQrModalOpen(true)}
            onSwitchTab={setActiveTab}
          />

          {activeTab === "surplus" && (
            <SurplusTab
              posts={posts}
              claims={claims}
              loading={surplusLoading}
              searchQuery={surplusSearch}
              selectedCategory={surplusCategory}
              priceType={priceType}
              availableOnly={availableOnly}
              categories={
                config?.categories ?? [
                  "Makanan Matang",
                  "Roti & Kue",
                  "Bahan Segar",
                  "Event Kampus"
                ]
              }
              onSearchChange={setSurplusSearch}
              onCategoryChange={setSurplusCategory}
              onPriceTypeChange={setPriceType}
              onAvailableOnlyChange={setAvailableOnly}
              onOpenClaim={setClaimingPost}
              onUpdateClaimStatus={handleUpdateClaimStatus}
              busyClaimCode={busyClaimCode}
            />
          )}

          {activeTab === "recipes" && (
            <RecipesTab
              groupedIngredients={groupedIngredients}
              ingredientGroups={
                config?.ingredientGroups ?? ["Karbohidrat", "Protein", "Sayur & Buah"]
              }
              selectedIngredients={selectedIngredients}
              cookingMethods={config?.cookingMethods ?? ["Semua Alat", "Teflon", "Rice Cooker"]}
              selectedMethod={recipeMethod}
              searchQuery={recipeSearch}
              recipes={recipes}
              cookLogs={cookLogs}
              loading={recipesLoading}
              onToggleIngredient={handleToggleIngredient}
              onResetIngredients={() => setSelectedIngredients([])}
              onMethodChange={setRecipeMethod}
              onSearchChange={setRecipeSearch}
              onOpenRecipe={setActiveRecipe}
            />
          )}

          {activeTab === "education" && (
            <EducationTab
              storageTips={storageTips}
              storageQuery={storageQuery}
              islamicValues={islamicValues}
              polls={polls}
              surveyPrompt={surveyPrompt}
              busyPollId={busyPollId}
              onStorageQueryChange={setStorageQuery}
              onVotePoll={handleVotePoll}
            />
          )}
        </div>
      </main>

      <footer className="app-footer">
        <div className="container footer-inner">
          <span>AntiMubazir — Kelompok 1 Kelas K30 • WI2011 Agama Islam ITB</span>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setPresenterModalOpen(true)}
          >
            Panel Presenter & Reset Demo
          </button>
        </div>
      </footer>

      <nav className="bottom-nav" aria-label="Navigasi bawah">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              className={`bottom-nav-btn ${activeTab === item.id ? "is-active" : ""}`}
              onClick={() => setActiveTab(item.id)}
            >
              <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
              <span>{item.mobileLabel}</span>
            </button>
          );
        })}
      </nav>

      {claimingPost && (
        <ClaimModal
          key={claimingPost.id}
          post={claimingPost}
          onClose={() => setClaimingPost(null)}
          onClaimed={(result) => {
            setImpact(result.impact);
            setClaims((prev) => [result.claim, ...prev]);
            setPosts((prev) =>
              prev.map((p) => (p.id === result.post.id ? result.post : p))
            );
            showToast(`Klaim ${result.claim.code} berhasil dicatat`);
          }}
        />
      )}

      <PostSurplusModal
        open={postModalOpen}
        categories={
          config?.categories ?? [
            "Makanan Matang",
            "Roti & Kue",
            "Bahan Segar",
            "Event Kampus"
          ]
        }
        checklist={config?.foodSafetyChecklist ?? []}
        onClose={() => setPostModalOpen(false)}
        onCreated={(created) => {
          setPosts((prev) => [created, ...prev]);
          showToast(`Penawaran "${created.title}" berhasil diterbitkan`);
        }}
      />

      {activeRecipe && (
        <RecipeModal
          key={activeRecipe.id}
          recipe={activeRecipe}
          onClose={() => setActiveRecipe(null)}
          onCooked={(result) => {
            setImpact(result.impact);
            setCookLogs((prev) => [result.cookLog, ...prev]);
            showToast(`Dampak memasak ${result.cookLog.recipeTitle} tercatat`);
          }}
        />
      )}

      <QrModal
        open={qrModalOpen}
        defaultUrl={config?.publicAppUrl ?? "http://localhost:5173"}
        onClose={() => setQrModalOpen(false)}
      />

      <PresenterModal
        open={presenterModalOpen}
        config={config}
        onClose={() => setPresenterModalOpen(false)}
        onDemoReset={() => {
          void fetchSurplus();
          void fetchClaims();
          api.getImpact().then(setImpact).catch(() => {});
          api.listCookLogs().then(setCookLogs).catch(() => {});
          api.listPolls().then((res) => setPolls(res.polls)).catch(() => {});
          showToast("Data demo telah dikembalikan ke kondisi awal");
        }}
        onConfigSaved={(updated) => {
          setConfig(updated);
          setSurveyPrompt(updated.surveyPrompt);
        }}
      />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
