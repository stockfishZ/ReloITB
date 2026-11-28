import type {
  AnalyticsSummaryDTO,
  AppConfigDTO,
  ClaimDTO,
  CookLogDTO,
  FoodSafetyChecks,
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
} from "../types/api";

const DEVICE_STORAGE_KEY = "antimubazir_device_id";
const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "/api/v1";

function getOrCreateDeviceId(): string {
  let id = localStorage.getItem(DEVICE_STORAGE_KEY);
  if (!id || !/^[a-zA-Z0-9_-]{8,64}$/.test(id)) {
    const randomPart =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    id = `dev-${randomPart}`;
    localStorage.setItem(DEVICE_STORAGE_KEY, id);
  }
  return id;
}

export class ApiClientError extends Error {
  public readonly code: string;
  public readonly status: number;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function apiRequest<T>(
  path: string,
  options: RequestInit & { presenterPin?: string } = {}
): Promise<T> {
  const deviceId = getOrCreateDeviceId();
  const headers = new Headers(options.headers);
  headers.set("X-Device-Id", deviceId);

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (options.presenterPin) {
    headers.set("X-Presenter-Pin", options.presenterPin);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: "include"
  });

  const returnedDeviceId = response.headers.get("X-Device-Id");
  if (returnedDeviceId && /^[a-zA-Z0-9_-]{8,64}$/.test(returnedDeviceId)) {
    localStorage.setItem(DEVICE_STORAGE_KEY, returnedDeviceId);
  }

  const payload = (await response.json().catch(() => null)) as
    | { ok: true; data: T }
    | { ok: false; error?: { code?: string; message?: string } }
    | null;

  if (!response.ok || !payload || !payload.ok) {
    const code = payload && !payload.ok ? (payload.error?.code ?? "API_ERROR") : "API_ERROR";
    const message =
      payload && !payload.ok
        ? (payload.error?.message ?? "Gagal memproses permintaan")
        : `Permintaan gagal (${response.status})`;
    throw new ApiClientError(response.status, code, message);
  }

  return payload.data;
}

export const api = {
  getConfig: () => apiRequest<AppConfigDTO>("/config"),

  getImpact: () => apiRequest<ImpactSummaryDTO>("/impact"),

  getAnalyticsSummary: () => apiRequest<AnalyticsSummaryDTO>("/analytics/summary"),

  getQrCode: (url?: string) => {
    const qs = url ? `?url=${encodeURIComponent(url)}&format=json` : "?format=json";
    return apiRequest<{ url: string; dataUrl: string; svg: string }>(`/qr${qs}`);
  },

  listSurplus: (params: {
    q?: string;
    category?: string;
    availableOnly?: boolean;
    priceType?: "all" | PriceType;
  }) => {
    const sp = new URLSearchParams();
    if (params.q) sp.set("q", params.q);
    if (params.category && params.category !== "Semua") sp.set("category", params.category);
    if (params.availableOnly) sp.set("availableOnly", "true");
    if (params.priceType && params.priceType !== "all") sp.set("priceType", params.priceType);
    const qs = sp.toString();
    return apiRequest<SurplusPostDTO[]>(`/surplus${qs ? `?${qs}` : ""}`);
  },

  createSurplus: (input: {
    title: string;
    vendor: string;
    category: SurplusCategory;
    priceType: PriceType;
    priceAmount?: number;
    portions: number;
    pickupWindow: string;
    location: string;
    whatsapp: string;
    description: string;
    safetyChecks: FoodSafetyChecks;
  }) =>
    apiRequest<SurplusPostDTO>("/surplus", {
      method: "POST",
      body: JSON.stringify(input)
    }),

  claimSurplus: (
    postId: string,
    input: {
      portions: 1 | 2;
      userName?: string;
      note?: string;
      confirmPickupWindow: true;
    }
  ) =>
    apiRequest<{
      claim: ClaimDTO;
      post: SurplusPostDTO;
      impact: ImpactSummaryDTO;
      surveyPrompt: SurveyPromptDTO;
    }>(`/surplus/${encodeURIComponent(postId)}/claims`, {
      method: "POST",
      body: JSON.stringify(input)
    }),

  listMyClaims: () => apiRequest<ClaimDTO[]>("/claims"),

  updateClaimStatus: (code: string, status: "picked_up" | "cancelled") =>
    apiRequest<{
      claim: ClaimDTO;
      post: SurplusPostDTO | null;
      impact: ImpactSummaryDTO;
    }>(`/claims/${encodeURIComponent(code)}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status })
    }),

  listIngredients: () =>
    apiRequest<{
      items: IngredientDTO[];
      grouped: Record<IngredientGroup, IngredientDTO[]>;
    }>("/ingredients"),

  listRecipes: (params: { ingredients?: string[]; method?: string; q?: string }) => {
    const sp = new URLSearchParams();
    if (params.ingredients && params.ingredients.length > 0) {
      sp.set("ingredients", params.ingredients.join(","));
    }
    if (params.method && params.method !== "Semua Alat") {
      sp.set("method", params.method);
    }
    if (params.q) {
      sp.set("q", params.q);
    }
    const qs = sp.toString();
    return apiRequest<RecipeMatchDTO[]>(`/recipes${qs ? `?${qs}` : ""}`);
  },

  cookRecipe: (recipeId: string, servings?: number) =>
    apiRequest<{
      cookLog: CookLogDTO;
      impact: ImpactSummaryDTO;
      surveyPrompt: SurveyPromptDTO;
    }>(`/recipes/${encodeURIComponent(recipeId)}/cook`, {
      method: "POST",
      body: JSON.stringify(servings ? { servings } : {})
    }),

  listCookLogs: () => apiRequest<CookLogDTO[]>("/recipes/cook-logs"),

  listStorageTips: (params: { q?: string; category?: "bahan" | "label" }) => {
    const sp = new URLSearchParams();
    if (params.q) sp.set("q", params.q);
    if (params.category) sp.set("category", params.category);
    const qs = sp.toString();
    return apiRequest<StorageTipDTO[]>(`/storage-tips${qs ? `?${qs}` : ""}`);
  },

  listIslamicValues: () => apiRequest<IslamicValueDTO[]>("/islamic-values"),

  listPolls: () =>
    apiRequest<{
      polls: PollQuestionDTO[];
      surveyPrompt: SurveyPromptDTO;
    }>("/polls"),

  votePoll: (pollId: string, optionId: string) =>
    apiRequest<{
      poll: PollQuestionDTO;
      surveyPrompt: SurveyPromptDTO;
    }>(`/polls/${encodeURIComponent(pollId)}/vote`, {
      method: "POST",
      body: JSON.stringify({ optionId })
    }),

  verifyPin: (pin: string) =>
    apiRequest<{ valid: boolean }>("/admin/verify-pin", {
      method: "POST",
      presenterPin: pin
    }),

  demoReset: (pin: string) =>
    apiRequest<{ impact: ImpactSummaryDTO; postsCount: number; resetAt: string }>(
      "/admin/demo-reset",
      {
        method: "POST",
        presenterPin: pin,
        body: JSON.stringify({})
      }
    ),

  updateAdminConfig: (
    pin: string,
    patch: { googleFormUrl?: string; publicAppUrl?: string }
  ) =>
    apiRequest<AppConfigDTO>("/admin/config", {
      method: "PATCH",
      presenterPin: pin,
      body: JSON.stringify(patch)
    }),

  getExportCsvUrl: () => `${API_BASE}/admin/export?format=csv`
};

export function getSseEndpointUrl(): string {
  return `${API_BASE}/events`;
}
