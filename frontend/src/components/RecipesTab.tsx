import { Clock, RotateCcw, Search, Share2, Utensils } from "lucide-react";
import { formatRupiah, formatShortTime } from "../lib/format";
import type {
  CookingMethod,
  CookLogDTO,
  IngredientDTO,
  IngredientGroup,
  RecipeMatchDTO
} from "../types/api";

interface RecipesTabProps {
  groupedIngredients: Record<IngredientGroup, IngredientDTO[]>;
  ingredientGroups: IngredientGroup[];
  selectedIngredients: string[];
  cookingMethods: Array<"Semua Alat" | CookingMethod>;
  selectedMethod: "Semua Alat" | CookingMethod;
  searchQuery: string;
  recipes: RecipeMatchDTO[];
  cookLogs: CookLogDTO[];
  loading: boolean;
  onToggleIngredient: (id: string) => void;
  onResetIngredients: () => void;
  onMethodChange: (method: "Semua Alat" | CookingMethod) => void;
  onSearchChange: (q: string) => void;
  onOpenRecipe: (recipe: RecipeMatchDTO) => void;
}

export function RecipesTab({
  groupedIngredients,
  ingredientGroups,
  selectedIngredients,
  cookingMethods,
  selectedMethod,
  searchQuery,
  recipes,
  cookLogs,
  loading,
  onToggleIngredient,
  onResetIngredients,
  onMethodChange,
  onSearchChange,
  onOpenRecipe
}: RecipesTabProps) {
  return (
    <div className="section-stack">
      <section className="panel section-stack" aria-label="Pilih bahan tersisa">
        <div className="list-meta">
          <div>
            <h2 style={{ fontSize: "17px", fontWeight: 600, color: "var(--text-primary)" }}>
              Bahan yang Tersedia di Kos
            </h2>
            <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
              {selectedIngredients.length > 0
                ? `${selectedIngredients.length} bahan dipilih — resep diurutkan dari kecocokan tertinggi`
                : "Pilih bahan sisa untuk mengurutkan resep paling sesuai"}
            </p>
          </div>
          {selectedIngredients.length > 0 && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onResetIngredients}
            >
              <RotateCcw size={16} strokeWidth={1.5} aria-hidden="true" />
              <span>Reset Bahan</span>
            </button>
          )}
        </div>

        <div className="ingredient-groups">
          {ingredientGroups.map((group) => {
            const list = groupedIngredients[group] ?? [];
            return (
              <div key={group} className="group-block">
                <p className="group-title">{group}</p>
                <div className="chip-row">
                  {list.map((ing) => {
                    const active = selectedIngredients.includes(ing.id);
                    return (
                      <button
                        key={ing.id}
                        type="button"
                        className={`chip ${active ? "is-active" : ""}`}
                        aria-pressed={active}
                        onClick={() => onToggleIngredient(ing.id)}
                      >
                        <span>{ing.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="panel toolbar">
        <div className="toolbar-row" style={{ justifyContent: "space-between" }}>
          <div className="chip-row" role="group" aria-label="Filter alat masak">
            {cookingMethods.map((method) => (
              <button
                key={method}
                type="button"
                className={`chip ${selectedMethod === method ? "is-active" : ""}`}
                onClick={() => onMethodChange(method)}
              >
                <span>{method === "Teflon" ? "Teflon / Kompor" : method}</span>
              </button>
            ))}
          </div>

          <div className="search-field" style={{ maxWidth: "320px" }}>
            <Search size={18} strokeWidth={1.5} className="search-icon" aria-hidden="true" />
            <input
              type="search"
              className="input"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari nama resep atau bahan"
              aria-label="Cari resep olahan sisa"
            />
          </div>
        </div>
      </div>

      <div className="list-meta">
        <span>Rekomendasi menu Isi Piringku</span>
        <span className="mono-count">
          {loading ? "Memuat..." : `${recipes.length} resep`}
        </span>
      </div>

      {recipes.length === 0 ? (
        <div className="empty-state">
          <p>Tidak ada resep yang sesuai dengan pencarian dan alat masak ini</p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              onSearchChange("");
              onMethodChange("Semua Alat");
            }}
          >
            Reset filter resep
          </button>
        </div>
      ) : (
        <div className="cards-grid">
          {recipes.map((recipe) => {
            const hasSelection = selectedIngredients.length > 0;
            return (
              <article key={recipe.id} className="surplus-card">
                <div>
                  <div className="card-top-meta">
                    <span className="category-tag">
                      <Utensils size={14} strokeWidth={1.5} aria-hidden="true" />
                      <span>{recipe.method}</span>
                    </span>
                    <span className="mono-count">
                      {recipe.prepTime} • {recipe.servings} porsi
                    </span>
                  </div>

                  <h3 className="card-title">{recipe.title}</h3>

                  {hasSelection && (
                    <div className="match-bar-wrap" style={{ marginTop: "12px" }}>
                      <div className="match-track" aria-hidden="true">
                        <div
                          className="match-fill"
                          style={{
                            transform: `scaleX(${Math.max(0.04, recipe.matchPercent / 100)})`
                          }}
                        />
                      </div>
                      <span className="mono-count">
                        {recipe.matchPercent}% ({recipe.matchedCount}/{recipe.totalRequired})
                      </span>
                    </div>
                  )}

                  <div className="badge-row" style={{ marginTop: "12px" }}>
                    {recipe.matchedIngredients.map((item) => (
                      <span key={item.id} className="tag-quiet tag-matched">
                        {item.name}
                      </span>
                    ))}
                    {recipe.missingIngredients.map((item) => (
                      <span key={item.id} className="tag-quiet tag-missing">
                        {item.name}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="section-stack" style={{ gap: "12px" }}>
                  <div className="detail-list">
                    <div className="detail-row">
                      <span className="detail-icon" aria-hidden="true">
                        <Clock size={16} strokeWidth={1.5} />
                      </span>
                      <span>
                        {recipe.kcal} kcal • Hemat {formatRupiah(recipe.moneySavedRp)} •{" "}
                        {recipe.wasteSavedGrams} g terselamatkan
                      </span>
                    </div>
                  </div>

                  <div className="card-footer">
                    <div className="badge-row">
                      {recipe.nutritionTags.slice(0, 2).map((tag) => (
                        <span key={tag} className="tag-quiet">
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="card-actions">
                      <a
                        href={recipe.shareWhatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-ghost btn-icon"
                        title="Bagikan resep ke WhatsApp"
                        aria-label={`Bagikan resep ${recipe.title} ke WhatsApp`}
                      >
                        <Share2 size={18} strokeWidth={1.5} aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => onOpenRecipe(recipe)}
                      >
                        Lihat Resep
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {cookLogs.length > 0 && (
        <section className="panel section-stack" aria-label="Riwayat masak saya">
          <div className="list-meta">
            <h3 style={{ fontSize: "16px", fontWeight: 600, color: "var(--text-primary)" }}>
              Riwayat Masak Perangkat Ini
            </h3>
            <span className="mono-count">{cookLogs.length} catatan</span>
          </div>
          <div className="detail-list">
            {cookLogs.slice(0, 5).map((log) => (
              <div
                key={log.id}
                className="detail-row"
                style={{ justifyContent: "space-between", alignItems: "center" }}
              >
                <span>
                  {log.recipeTitle} ({log.servings} porsi)
                </span>
                <span className="mono-count">
                  {log.gramsSaved} g • {formatRupiah(log.moneySavedRp)} •{" "}
                  {formatShortTime(log.createdAt)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
