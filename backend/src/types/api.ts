export type SurplusCategory =
  | "Makanan Matang"
  | "Snack"
  | "Bahan Segar";

export type PriceType = "gratis" | "tebus";
export type SurplusStatus = "active" | "hidden";
export type ClaimStatus = "active" | "picked_up" | "cancelled";
export type CookingMethod = "Teflon" | "Rice Cooker";
export type IngredientGroup =
  | "Karbohidrat"
  | "Protein"
  | "Sayur & Buah"
  | "Bumbu & Pelengkap";
export type CookbookId = "mustika-rasa" | "isi-piringku";

export interface CookbookMeta {
  id: CookbookId;
  title: string;
  publisher: string;
  summary: string;
}

export interface FoodSafetyChecks {
  untouchedExcess: boolean;
  hygienicAndSafe: boolean;
  halalAndWithinWindow: boolean;
}

export interface FoodSafetyChecklistItem {
  key: keyof FoodSafetyChecks;
  label: string;
}

export interface SurplusPostDTO {
  id: string;
  title: string;
  vendor: string;
  category: SurplusCategory;
  priceType: PriceType;
  priceAmount: number;
  portionsLeft: number;
  totalPortions: number;
  gramsPerPortion: number;
  estimatedRetailValueRp: number;
  savingsPerPortionRp: number;
  pickupWindow: string;
  location: string;
  latitude: number | null;
  longitude: number | null;
  mapsUrl: string | null;
  whatsapp: string;
  description: string;
  photoUrl: string | null;
  isCampusEvent: boolean;
  safetyChecks: FoodSafetyChecks;
  status: SurplusStatus;
  isAvailable: boolean;
  isSeed: boolean;
  shareWhatsappUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClaimDTO {
  id: string;
  code: string;
  postId: string;
  title: string;
  vendor: string;
  location: string;
  latitude: number | null;
  longitude: number | null;
  mapsUrl: string | null;
  pickupWindow: string;
  whatsapp: string;
  priceType: PriceType;
  priceAmount: number;
  portions: number;
  gramsSaved: number;
  moneySavedRp: number;
  userName: string;
  note: string | null;
  status: ClaimStatus;
  pickupChecklist: string[];
  whatsappUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface IngredientDTO {
  id: string;
  name: string;
  group: IngredientGroup;
}

export interface IsiPiringkuBreakdown {
  karbohidrat: string;
  protein: string;
  seratVitamin: string;
}

export interface RecipeDTO {
  id: string;
  title: string;
  cookbookId: CookbookId;
  cookbookTitle: string;
  cookbookNote: string;
  prepTime: string;
  prepMinutes: number;
  method: CookingMethod;
  servings: number;
  ingredients: string[];
  nutritionTags: string[];
  isiPiringku: IsiPiringkuBreakdown;
  kcal: number;
  wasteSavedGrams: number;
  moneySavedRp: number;
  steps: string[];
  shareWhatsappUrl: string;
}

export interface RecipeIngredientRef {
  id: string;
  name: string;
}

export interface RecipeMatchDTO extends RecipeDTO {
  matchPercent: number;
  matchedCount: number;
  totalRequired: number;
  matchedIngredients: RecipeIngredientRef[];
  missingIngredients: RecipeIngredientRef[];
}

export interface CookLogDTO {
  id: string;
  recipeId: string;
  recipeTitle: string;
  servings: number;
  gramsSaved: number;
  moneySavedRp: number;
  createdAt: string;
}

export interface StorageTipDTO {
  id: string;
  item: string;
  category: "bahan" | "label";
  shelfLife: string;
  storagePlace: string;
  tip: string;
  spoilageWarningSigns: string[];
}

export interface IslamicValueDTO {
  id: string;
  reference: string;
  title: string;
  quote: string;
  campusTakeaway: string;
}

export interface PollOptionResultDTO {
  id: string;
  label: string;
  baseVotes: number;
  liveVotes: number;
  totalVotes: number;
  percentage: number;
}

export interface PollQuestionDTO {
  id: string;
  question: string;
  totalVotes: number;
  userVoteOptionId: string | null;
  options: PollOptionResultDTO[];
}

export interface ImpactBreakdown {
  baseline: {
    portionsSaved: number;
    gramsSaved: number;
    moneySavedRp: number;
  };
  liveClaims: {
    portionsSaved: number;
    gramsSaved: number;
    moneySavedRp: number;
  };
  liveCooking: {
    portionsSaved: number;
    gramsSaved: number;
    moneySavedRp: number;
  };
}

export interface ImpactSummaryDTO {
  portionsSaved: number;
  gramsSaved: number;
  kgSaved: number;
  moneySavedRp: number;
  breakdown: ImpactBreakdown;
  labels: {
    portionsSaved: string;
    foodWastePrevented: string;
    estimatedSavings: string;
  };
}

export interface SurveyPromptDTO {
  title: string;
  description: string;
  ctaLabel: string;
  googleFormUrl: string;
}

export interface AppConfigDTO {
  googleFormUrl: string;
  publicAppUrl: string;
  baselineImpact: {
    portionsSaved: number;
    gramsSaved: number;
    moneySavedRp: number;
  };
  surveyPrompt: SurveyPromptDTO;
  categories: SurplusCategory[];
  cookingMethods: Array<"Semua Alat" | CookingMethod>;
  ingredientGroups: IngredientGroup[];
  cookbooks: CookbookMeta[];
  foodSafetyChecklist: FoodSafetyChecklistItem[];
}

export interface AnalyticsSummaryDTO {
  impact: ImpactSummaryDTO;
  communityParticipation: {
    uniqueDevices: number;
    totalClaims: number;
    totalCookLogs: number;
    totalPollRespondents: number;
    totalUserPosts: number;
    estimatedLiveParticipants: number;
    targetParticipants: number;
  };
  surplusStats: {
    activePosts: number;
    availablePosts: number;
    soldOutPosts: number;
    availablePortions: number;
    totalPortionsOffered: number;
  };
  pollSummary: PollQuestionDTO[];
}
