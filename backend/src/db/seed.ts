import type { DatabaseSync } from "node:sqlite";
import type { AppEnv } from "../config/env.js";
import type {
  CookingMethod,
  FoodSafetyChecklistItem,
  IngredientGroup,
  IsiPiringkuBreakdown,
  PriceType,
  SurplusCategory
} from "../types/api.js";
import { withTransaction } from "./database.js";

export const BASELINE_IMPACT = {
  portionsSaved: 0,
  gramsSaved: 0,
  moneySavedRp: 0
} as const;

export const SURPLUS_CATEGORIES: SurplusCategory[] = [
  "Makanan Matang",
  "Snack",
  "Bahan Segar"
];

export const COOKING_METHODS: Array<"Semua Alat" | CookingMethod> = [
  "Semua Alat",
  "Teflon",
  "Rice Cooker"
];

export const INGREDIENT_GROUPS: IngredientGroup[] = [
  "Karbohidrat",
  "Protein",
  "Sayur & Buah"
];

export const FOOD_SAFETY_CHECKLIST: FoodSafetyChecklistItem[] = [
  {
    key: "untouchedExcess",
    label: "Makanan adalah stok berlebih yang belum tersentuh konsumen (bukan sisa piring)."
  },
  {
    key: "hygienicAndSafe",
    label: "Sudah dicek aroma, rasa, tampilan, serta suhu dan disimpan secara higienis."
  },
  {
    key: "halalAndWithinWindow",
    label: "Halal dan aman dikonsumsi sebelum batas jam pengambilan yang tertera."
  }
];

interface SeedSurplusPost {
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
  pickupWindow: string;
  location: string;
  latitude: number;
  longitude: number;
  mapsUrl: string;
  whatsapp: string;
  description: string;
  photoUrl: string | null;
  isCampusEvent: boolean;
  minutesAgo: number;
}

const SEED_SURPLUS_POSTS: SeedSurplusPost[] = [
  {
    id: "sp-1",
    title: "Paket Roti Manis & Croissant Sore",
    vendor: "Dago Artisanal Bakery",
    category: "Snack",
    priceType: "tebus",
    priceAmount: 5000,
    portionsLeft: 7,
    totalPortions: 10,
    gramsPerPortion: 220,
    estimatedRetailValueRp: 22000,
    pickupWindow: "19.30 - 21.00 WIB",
    location: "Jl. Ir. H. Juanda No. 114, Dago (Dekat Simpang Dago)",
    latitude: -6.8856,
    longitude: 107.6135,
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=-6.8856,107.6135",
    whatsapp: "6281234567001",
    description:
      "Paket kejutan berisi 2-3 roti panggang hari ini (cokelat, keju, atau abon) yang tidak habis terjual sebelum toko tutup.",
    photoUrl: null,
    isCampusEvent: false,
    minutesAgo: 12
  },
  {
    id: "sp-2",
    title: "Nasi Box Seminar Nasional STEI",
    vendor: "Panitia Seminar GKU Barat ITB",
    category: "Makanan Matang",
    priceType: "gratis",
    priceAmount: 0,
    portionsLeft: 12,
    totalPortions: 15,
    gramsPerPortion: 400,
    estimatedRetailValueRp: 25000,
    pickupWindow: "16.15 - 17.30 WIB",
    location: "Selasar GKU Barat Lt. 1 (Depan Ruang 9009), Kampus ITB Ganesha",
    latitude: -6.8906,
    longitude: 107.6096,
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=-6.8906,107.6096",
    whatsapp: "6281234567002",
    description:
      "Sisa konsumsi peserta seminar: nasi putih, ayam crispy sambal matah, selada segar, dan irisan timun dalam kemasan kraft rapi.",
    photoUrl: "assets/sample-ricebox.jpg",
    isCampusEvent: true,
    minutesAgo: 18
  },
  {
    id: "sp-3",
    title: "Paket Sayur Lauk Sore Kantin Salman",
    vendor: "Warung Berkah Kantin Salman",
    category: "Makanan Matang",
    priceType: "tebus",
    priceAmount: 5000,
    portionsLeft: 6,
    totalPortions: 8,
    gramsPerPortion: 380,
    estimatedRetailValueRp: 18000,
    pickupWindow: "17.30 - 19.00 WIB",
    location: "Kantin Masjid Salman ITB, Jl. Ganesha No. 7",
    latitude: -6.8936,
    longitude: 107.6111,
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=-6.8936,107.6111",
    whatsapp: "6281234567003",
    description:
      "Nasi hangat dengan pilihan 1 lauk protein (telur balado / orek tempe) dan 1 sayur tumis sore agar tidak tersisa.",
    photoUrl: null,
    isCampusEvent: false,
    minutesAgo: 35
  },
  {
    id: "sp-4",
    title: "Kantong Sayur & Buah Matang Segar",
    vendor: "Lapak Bu Ani — Pasar Simpang Dago",
    category: "Bahan Segar",
    priceType: "tebus",
    priceAmount: 5000,
    portionsLeft: 5,
    totalPortions: 6,
    gramsPerPortion: 750,
    estimatedRetailValueRp: 17000,
    pickupWindow: "15.00 - 17.30 WIB",
    location: "Kios Timur Pasar Simpang Dago, Jl. Ir. H. Juanda",
    latitude: -6.8845,
    longitude: 107.6132,
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=-6.8845,107.6132",
    whatsapp: "6281234567004",
    description:
      "Paket bahan masak anak kos (~750g): pisang ambon berbintik manis, tomat matang, wortel, dan bayam segar untuk dimasak hari ini/besok.",
    photoUrl: null,
    isCampusEvent: false,
    minutesAgo: 52
  },
  {
    id: "sp-5",
    title: "Nasi Ayam Geprek & Lalapan Sore",
    vendor: "Warung Tamansari Jaya",
    category: "Makanan Matang",
    priceType: "tebus",
    priceAmount: 5000,
    portionsLeft: 4,
    totalPortions: 6,
    gramsPerPortion: 360,
    estimatedRetailValueRp: 16000,
    pickupWindow: "20.00 - 21.15 WIB",
    location: "Jl. Tamansari No. 42 (Seberang Sabuga / Kebun Binatang)",
    latitude: -6.888,
    longitude: 107.6079,
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=-6.888,107.6079",
    whatsapp: "6281234567005",
    description:
      "Porsi nasi ayam geprek + tahu goreng sisa stok malam. Cocok untuk mahasiswa yang masih nugas atau lembur di kampus.",
    photoUrl: null,
    isCampusEvent: false,
    minutesAgo: 75
  },
  {
    id: "sp-6",
    title: "Snack Box & Kue Basah Rapat Himpunan",
    vendor: "Katering Acara Kampus — Sekre HMJ",
    category: "Snack",
    priceType: "gratis",
    priceAmount: 0,
    portionsLeft: 9,
    totalPortions: 12,
    gramsPerPortion: 200,
    estimatedRetailValueRp: 15000,
    pickupWindow: "17.00 - 18.30 WIB",
    location: "Area Campus Center (CC) Timur, Kampus ITB",
    latitude: -6.8915,
    longitude: 107.6104,
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=-6.8915,107.6104",
    whatsapp: "6281234567006",
    description:
      "Kotak snack masih tersegel rapi berisi lemper ayam, risoles sayur, dan bolu kukus sisa rapat koordinasi.",
    photoUrl: null,
    isCampusEvent: true,
    minutesAgo: 110
  }
];

interface SeedIngredient {
  id: string;
  name: string;
  group: IngredientGroup;
}

const SEED_INGREDIENTS: SeedIngredient[] = [
  { id: "nasi", name: "Nasi Sisa", group: "Karbohidrat" },
  { id: "roti", name: "Roti Tawar", group: "Karbohidrat" },
  { id: "kentang", name: "Kentang", group: "Karbohidrat" },
  { id: "mie", name: "Mie / Bihun", group: "Karbohidrat" },
  { id: "telur", name: "Telur Ayam", group: "Protein" },
  { id: "tempe", name: "Tempe", group: "Protein" },
  { id: "tahu", name: "Tahu", group: "Protein" },
  { id: "keju", name: "Keju / Susu", group: "Protein" },
  { id: "ayam", name: "Ayam Suwir", group: "Protein" },
  { id: "bayam", name: "Bayam / Batangnya", group: "Sayur & Buah" },
  { id: "wortel", name: "Wortel", group: "Sayur & Buah" },
  { id: "kol", name: "Kol / Sawi Layu", group: "Sayur & Buah" },
  { id: "tomat", name: "Tomat Matang", group: "Sayur & Buah" },
  { id: "pisang", name: "Pisang Kematangan", group: "Sayur & Buah" },
  { id: "bawang", name: "Bawang Merah/Putih", group: "Sayur & Buah" },
  { id: "daun-bawang", name: "Daun Bawang", group: "Sayur & Buah" }
];

interface SeedRecipe {
  id: string;
  title: string;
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
}

const SEED_RECIPES: SeedRecipe[] = [
  {
    id: "rc-1",
    title: "Nasi Goreng Sayur Tempe",
    prepTime: "12 menit",
    prepMinutes: 12,
    method: "Teflon",
    servings: 1,
    ingredients: ["nasi", "tempe", "telur", "wortel", "kol", "bawang"],
    nutritionTags: ["Karbohidrat", "Protein Nabati & Hewani", "Serat"],
    isiPiringku: {
      karbohidrat: "1 piring nasi sisa (±150g)",
      protein: "Telur orak-arik + tempe dadu",
      seratVitamin: "Wortel & irisan kol/sawi"
    },
    kcal: 470,
    wasteSavedGrams: 320,
    moneySavedRp: 14000,
    steps: [
      "Potong dadu tempe sisa, iris tipis kol/sawi layu dan wortel agar cepat matang.",
      "Tumis bawang merah/putih dengan 1 sdm minyak hingga harum, lalu orak-arik telur.",
      "Masukkan tempe dan wortel, aduk 2 menit sampai agak lunak.",
      "Tuang nasi sisa semalam, tambahkan kecap manis, garam, dan merica, lalu masak dengan api sedang hingga berasap harum."
    ]
  },
  {
    id: "rc-2",
    title: "Bola-Bola Nasi Keju / Telur",
    prepTime: "15 menit",
    prepMinutes: 15,
    method: "Teflon",
    servings: 2,
    ingredients: ["nasi", "telur", "keju", "wortel", "daun-bawang"],
    nutritionTags: ["Karbohidrat", "Protein & Kalsium", "Serat Ringan"],
    isiPiringku: {
      karbohidrat: "Nasi sisa pulen (±140g)",
      protein: "Telur kocok & isian keju/telur rebus",
      seratVitamin: "Wortel parut & daun bawang"
    },
    kcal: 390,
    wasteSavedGrams: 260,
    moneySavedRp: 12000,
    steps: [
      "Haluskan sedikit nasi sisa hangat atau campur langsung dengan wortel parut, irisan daun bawang, garam, dan lada.",
      "Ambil segenggam nasi, isi bagian tengahnya dengan potongan keju atau telur rebus cincang, lalu bulatkan.",
      "Celupkan bola nasi ke dalam kocokan telur.",
      "Panggang di teflon dengan sedikit minyak sambil dibolak-balik hingga permukaannya keemasan dan renyah."
    ]
  },
  {
    id: "rc-3",
    title: "Omelet Sayur Layu Anti-Mubazir",
    prepTime: "10 menit",
    prepMinutes: 10,
    method: "Teflon",
    servings: 1,
    ingredients: ["telur", "kol", "wortel", "tomat", "daun-bawang", "bawang"],
    nutritionTags: ["Protein Tinggi", "Serat & Vitamin", "Rendah Limbah"],
    isiPiringku: {
      karbohidrat: "Padukan dengan nasi/roti pendamping (opsional)",
      protein: "2 butir telur ayam",
      seratVitamin: "Kol, wortel, tomat & daun bawang"
    },
    kcal: 280,
    wasteSavedGrams: 220,
    moneySavedRp: 10000,
    steps: [
      "Cuci bersih kol, wortel, atau tomat yang mulai layu, lalu iris tipis atau cincang kecil.",
      "Kocok 2 butir telur dengan garam, lada, dan irisan daun bawang.",
      "Tumis sebentar irisan sayur dengan sedikit minyak di teflon agar layu merata dan manis alami keluar.",
      "Tuang kocokan telur di atas sayur, tutup teflon 3 menit dengan api kecil, balik sekali hingga matang."
    ]
  },
  {
    id: "rc-4",
    title: "Tumis Batang Bayam & Tahu",
    prepTime: "10 menit",
    prepMinutes: 10,
    method: "Teflon",
    servings: 2,
    ingredients: ["bayam", "tahu", "bawang", "tomat"],
    nutritionTags: ["Protein Nabati", "Serat & Zat Besi", "Menu Pendamping"],
    isiPiringku: {
      karbohidrat: "Pelengkap nasi hangat saat makan",
      protein: "Tahu goreng setengah matang",
      seratVitamin: "Batang & daun bayam serta tomat (zat besi & vit C)"
    },
    kcal: 230,
    wasteSavedGrams: 250,
    moneySavedRp: 9000,
    steps: [
      "Jangan buang batang bayam yang masih muda: kupas sedikit serat luarnya yang keras, lalu potong serong 3 cm.",
      "Potong dadu tahu putih/kuning, goreng setengah matang di teflon.",
      "Tumis bawang iris dan tomat hingga layu, masukkan batang bayam terlebih dahulu dengan 3 sdm air.",
      "Setelah batang empuk, masukkan daun bayam dan tahu, bumbui garam/saus tiram, masak 1 menit saja agar vitamin terjaga."
    ]
  },
  {
    id: "rc-5",
    title: "Roti Panggang Pisang Kayu Manis",
    prepTime: "8 menit",
    prepMinutes: 8,
    method: "Teflon",
    servings: 1,
    ingredients: ["roti", "pisang", "keju"],
    nutritionTags: ["Karbohidrat", "Kalium & Serat Buah", "Sarapan Cepat"],
    isiPiringku: {
      karbohidrat: "2 lembar roti tawar",
      protein: "Olesan keju / susu",
      seratVitamin: "Irisan pisang matang (kalium & serat buah)"
    },
    kcal: 340,
    wasteSavedGrams: 200,
    moneySavedRp: 11000,
    steps: [
      "Iris tipis pisang yang kulitnya sudah berbintik cokelat (rasanya justru paling manis alami tanpa tambahan gula banyak).",
      "Olesi tipis permukaan roti tawar hampir kedaluwarsa dengan margarin atau susu kental/keju.",
      "Susun irisan pisang di atas roti, taburi bubuk kayu manis (opsional).",
      "Panggang di teflon api kecil hingga bagian bawah renyah dan pisang terkaramelisasi lembut."
    ]
  },
  {
    id: "rc-6",
    title: "Perkedel Nasi Sisa",
    prepTime: "15 menit",
    prepMinutes: 15,
    method: "Teflon",
    servings: 2,
    ingredients: ["nasi", "telur", "daun-bawang", "bawang", "kentang"],
    nutritionTags: ["Karbohidrat", "Protein", "Lauk Hemat"],
    isiPiringku: {
      karbohidrat: "Nasi sisa & kentang rebus lumat",
      protein: "1 butir telur pengikat adonan",
      seratVitamin: "Daun bawang & bawang tumis"
    },
    kcal: 360,
    wasteSavedGrams: 280,
    moneySavedRp: 11000,
    steps: [
      "Lumatkan nasi sisa (bisa ditambah kentang rebus sisa jika ada) menggunakan sendok atau ulekan hingga agak pulen.",
      "Campurkan irisan daun bawang, bawang goreng/tumis, 1 butir telur, garam, dan lada.",
      "Bentuk pipih bulat sesuai ukuran perkedel.",
      "Masak di teflon dengan minyak secukupnya sampai kedua sisi kecokelatan dan kokoh."
    ]
  },
  {
    id: "rc-7",
    title: "Sup Telur Tomat Kilat",
    prepTime: "8 menit",
    prepMinutes: 8,
    method: "Rice Cooker",
    servings: 1,
    ingredients: ["telur", "tomat", "daun-bawang", "bawang"],
    nutritionTags: ["Protein", "Vitamin C & Likopen", "Hidrasi Hangat"],
    isiPiringku: {
      karbohidrat: "Cocok disantap dengan nasi hangat",
      protein: "Serabut telur dalam kuah kaldu",
      seratVitamin: "Tomat matang (likopen & vit C) + daun bawang"
    },
    kcal: 210,
    wasteSavedGrams: 210,
    moneySavedRp: 9500,
    steps: [
      "Didihkan 350 ml air di rice cooker (mode Cook) bersama bawang putih geprek dan potongan tomat yang sudah sangat matang.",
      "Setelah air mendidih dan tomat hancur memberi rasa gurih asam segar, tambahkan garam dan lada.",
      "Tuang kocokan telur perlahan sambil diaduk memutar agar membentuk serabut lembut.",
      "Taburi irisan daun bawang sebelum disajikan hangat bersama nasi."
    ]
  },
  {
    id: "rc-8",
    title: "Orak-Arik Tempe Wortel",
    prepTime: "12 menit",
    prepMinutes: 12,
    method: "Teflon",
    servings: 2,
    ingredients: ["tempe", "wortel", "telur", "bawang"],
    nutritionTags: ["Protein Tinggi", "Serat & Vitamin A", "Tahan Seharian"],
    isiPiringku: {
      karbohidrat: "Lauk pendamping nasi kos",
      protein: "Tempe sisa & telur orak-arik",
      seratVitamin: "Wortel serut (vitamin A & serat)"
    },
    kcal: 350,
    wasteSavedGrams: 240,
    moneySavedRp: 10500,
    steps: [
      "Hancurkan kasar atau potong korek api kecil tempe sisa; serut atau potong korek api wortel.",
      "Tumis bawang merah dan bawang putih hingga wangi, lalu masukkan tempe hingga setengah kering.",
      "Tambahkan wortel dan 2 sdm air agar cepat empuk, lalu sisihkan di pinggir teflon.",
      "Masukkan telur, orak-arik lalu aduk rata bersama tempe dan wortel dengan sedikit kecap manis dan garam."
    ]
  },
  {
    id: "rc-9",
    title: "Nugget Nasi Sayur Kukus-Panggang",
    prepTime: "20 menit",
    prepMinutes: 20,
    method: "Rice Cooker",
    servings: 2,
    ingredients: ["nasi", "wortel", "ayam", "telur", "daun-bawang"],
    nutritionTags: ["Karbohidrat", "Protein Lengkap", "Serat Sayur"],
    isiPiringku: {
      karbohidrat: "Nasi sisa padat kukus",
      protein: "Ayam suwir & telur ayam",
      seratVitamin: "Wortel parut & daun bawang"
    },
    kcal: 410,
    wasteSavedGrams: 300,
    moneySavedRp: 15000,
    steps: [
      "Campur nasi sisa, suwiran ayam sisa, parutan wortel, irisan daun bawang, 1 butir telur, dan bumbu garam lada.",
      "Padatkan adonan dalam mangkuk tahan panas lalu kukus menggunakan saringan kukusan rice cooker selama 12 menit.",
      "Setelah agak dingin, potong kotak seperti nugget.",
      "Bisa langsung dimakan atau dipanggang sebentar di teflon agar luarnya garing."
    ]
  },
  {
    id: "rc-10",
    title: "Puding Roti Sisa Rice Cooker",
    prepTime: "18 menit",
    prepMinutes: 18,
    method: "Rice Cooker",
    servings: 2,
    ingredients: ["roti", "telur", "keju", "pisang"],
    nutritionTags: ["Karbohidrat", "Protein & Kalsium", "Camilan Bergizi"],
    isiPiringku: {
      karbohidrat: "Potongan roti tawar hampir kedaluwarsa",
      protein: "Telur kocok, susu & parutan keju",
      seratVitamin: "Irisan pisang matang alami"
    },
    kcal: 380,
    wasteSavedGrams: 230,
    moneySavedRp: 13000,
    steps: [
      "Sobek-sobek roti tawar yang mulai mengeras dan tata di dalam panci rice cooker yang sudah diolesi sedikit margarin.",
      "Kocok 1 butir telur dengan 150 ml susu cair (atau larutan susu bubuk/kental manis) dan sedikit gula.",
      "Tuang campuran susu-telur ke atas roti, tambahkan irisan pisang atau parutan keju di atasnya.",
      "Tekan tombol Cook pada rice cooker sekitar 12-15 menit (ulangi sekali jika masih basah) hingga matang lembut."
    ]
  },
  {
    id: "rc-11",
    title: "Mie Goreng Kos Penyelamat Kulkas",
    prepTime: "10 menit",
    prepMinutes: 10,
    method: "Rice Cooker",
    servings: 1,
    ingredients: ["mie", "telur", "kol", "bayam", "bawang"],
    nutritionTags: ["Karbohidrat", "Protein", "Serat Sayur"],
    isiPiringku: {
      karbohidrat: "Mie / bihun sisa",
      protein: "Telur orak-arik",
      seratVitamin: "Kol & daun bayam layu"
    },
    kcal: 440,
    wasteSavedGrams: 240,
    moneySavedRp: 11000,
    steps: [
      "Rebus mie/bihun sisa di panci rice cooker mode Cook selama 3 menit lalu tiriskan.",
      "Tumis bawang iris dan masukkan telur orak-arik langsung di dasar panci yang sudah diolesi 1 sdm minyak.",
      "Masukkan kol dan daun bayam layu, aduk hingga layu.",
      "Campurkan mie bersama kecap manis dan bumbu, aduk cepat sebelum tombol pindah ke Warm."
    ]
  }
];

interface SeedStorageTip {
  id: string;
  item: string;
  category: "bahan" | "label";
  shelfLife: string;
  storagePlace: string;
  tip: string;
  spoilageWarningSigns: string[];
}

const SEED_STORAGE_TIPS: SeedStorageTip[] = [
  {
    id: "st-1",
    item: "Nasi Matang",
    category: "bahan",
    shelfLife: "2-3 hari di kulkas",
    storagePlace: "Kulkas (Chiller 4°C) / Freezer",
    tip: "Jangan biarkan nasi hangat tertutup rapat di suhu ruang lebih dari 4-6 jam karena memicu bakteri Bacillus cereus. Dinginkan dulu tanpa tutup sebentar, simpan di wadah tertutup dalam kulkas (tahan 2-3 hari) atau bekukan per porsi hingga 2 minggu. Hangatkan ulang sampai benar-benar panas.",
    spoilageWarningSigns: [
      "Bau asam atau apek menyengat",
      "Permukaan berlendir atau berair lengket",
      "Muncul bintik jamur atau warna berubah kekuningan/abu-abu"
    ]
  },
  {
    id: "st-2",
    item: "Sayuran Hijau (Bayam, Kangkung, Sawi)",
    category: "bahan",
    shelfLife: "4-7 hari",
    storagePlace: "Chiller Kulkas (Laci Sayur)",
    tip: "Jangan langsung dicuci sebelum disimpan karena air berlebih mempercepat pembusukan. Bungkus sayur kering dengan tisu dapur atau kertas koran bersih lalu masukkan ke plastik berlubang/wadah berongga di laci kulkas.",
    spoilageWarningSigns: [
      "Daun menghitam, basah, dan berlendir",
      "Aroma busuk menyengat seperti amonia",
      "Batang terasa lembek hancur saat ditekan"
    ]
  },
  {
    id: "st-3",
    item: "Tempe & Tahu",
    category: "bahan",
    shelfLife: "Tahu: 4-5 hari • Tempe: 3-5 hari",
    storagePlace: "Chiller Kulkas",
    tip: "Untuk tahu putih, rendam seluruh bagian tahu dalam wadah berisi air matang bersih di kulkas dan ganti airnya setiap hari. Untuk tempe, simpan terbungkus rapi dalam wadah kedap udara agar fermentasi melambat.",
    spoilageWarningSigns: [
      "Tahu terasa sangat licin/berlendir dan air rendaman keruh berbau asam",
      "Tempe berbau amonia tajam menyengat dan terasa pahit",
      "Muncul spora jamur hitam/oranye pekat pada permukaan tempe"
    ]
  },
  {
    id: "st-4",
    item: "Roti Tawar",
    category: "bahan",
    shelfLife: "Suhu ruang: 3-4 hari • Freezer: 1 bulan",
    storagePlace: "Suhu Ruang Sejuk atau Freezer",
    tip: "Menyimpan roti di kulkas biasa (chiller) justru membuat roti cepat kering/keras (retrogradasi pati). Jika tidak habis dalam 3 hari, bekukan langsung di freezer dan panggang di teflon saat akan dimakan.",
    spoilageWarningSigns: [
      "Bintik jamur hijau, putih kapas, atau hitam (buang seluruh kemasan jika berjamur)",
      "Bau apek atau asam seperti ragi basi",
      "Tekstur basah berair atau lengket tidak wajar"
    ]
  },
  {
    id: "st-5",
    item: "Telur Ayam",
    category: "bahan",
    shelfLife: "2-3 minggu",
    storagePlace: "Rak Tengah Kulkas (Bukan Pintu)",
    tip: "Simpan telur dengan ujung lancip menghadap ke bawah agar kantung udara tetap di atas dan kuning telur stabil. Hindari menaruh di rak pintu kulkas karena suhu sering berubah saat pintu dibuka-tutup.",
    spoilageWarningSigns: [
      "Mengapung penuh saat direndam dalam segelas air",
      "Bau belerang/busuk tajam saat dipecahkan",
      "Putih telur sangat encer keruh atau kuning telur bercampur noda hitam/hijau"
    ]
  },
  {
    id: "st-6",
    item: "Cabai & Tomat",
    category: "bahan",
    shelfLife: "Cabai: 1-2 minggu • Tomat: 5-7 hari",
    storagePlace: "Kulkas (Cabai) / Suhu Ruang (Tomat belum matang)",
    tip: "Petik tangkai cabai sebelum disimpan, alasi wadah dengan tisu kering, dan taruh 1 siung bawang putih kupas di dalamnya untuk menghambat jamur. Tomat matang simpan di kulkas; tomat yang masih keras biarkan di suhu ruang.",
    spoilageWarningSigns: [
      "Kulit keriput berair, lembek, dan mengeluarkan cairan keruh",
      "Muncul bercak jamur putih atau hitam di sekitar pangkal tangkai",
      "Aroma asam fermentasi yang kuat"
    ]
  },
  {
    id: "st-7",
    item: "Pisang",
    category: "bahan",
    shelfLife: "4-6 hari (suhu ruang)",
    storagePlace: "Suhu Ruang, Gantung / Pisahkan",
    tip: "Bungkus pangkal tangkai tandan pisang dengan plastik atau kertas untuk memperlambat pelepasan gas etilen. Jika pisang sudah terlalu matang berbintik cokelat, kupas dan bekukan di freezer untuk smoothie atau roti panggang.",
    spoilageWarningSigns: [
      "Kulit hitam seluruhnya disertai daging buah lembek berair",
      "Bau alkohol atau asam menyengat tanda fermentasi berlebih",
      "Muncul jamur di bagian ujung atau belahan kulit"
    ]
  },
  {
    id: "st-8",
    item: "Panduan Label: Best Before vs Expired Date",
    category: "label",
    shelfLife: "Aturan Keamanan Pangan",
    storagePlace: "Edukasi Label Kemasan",
    tip: "\"Best Before / Baik Digunakan Sebelum\" menandakan puncak kualitas rasa/tekstur—pangan kering (biskuit, mie, roti, susu UHT belum dibuka) umumnya masih aman dikonsumsi jika kemasan utuh, tidak berjamur, dan bau/rasanya normal. Sebaliknya, \"Expired Date / Kedaluwarsa\" adalah batas keamanan ketat—jangan dikonsumsi jika sudah lewat.",
    spoilageWarningSigns: [
      "Kemasan menggembung, bocor, berkarat, atau segel rusak",
      "Perubahan warna, gumpalan tidak wajar, atau bau tengik/asam",
      "Sudah melewati tanggal Expired Date (EXP / Gunakan Sebelum)"
    ]
  }
];

interface SeedIslamicValue {
  id: string;
  reference: string;
  title: string;
  quote: string;
  campusTakeaway: string;
}

const SEED_ISLAMIC_VALUES: SeedIslamicValue[] = [
  {
    id: "iv-1",
    reference: "QS. Al-A'raf: 31",
    title: "Makan Secukupnya, Jauhi Berlebihan (Israf)",
    quote:
      "\"...Makan dan minumlah, tetapi jangan berlebihan. Sungguh, Allah tidak menyukai orang yang berlebih-lebihan.\"",
    campusTakeaway:
      "Ambil porsi makan sesuai kebutuhan tubuh di kantin atau acara kampus agar tidak menyisakan makanan di piring."
  },
  {
    id: "iv-2",
    reference: "QS. Al-Isra': 26-27",
    title: "Larangan Pemborosan (Tabdzir)",
    quote:
      "\"...Dan janganlah kamu menghambur-hamburkan (hartamu) secara boros. Sesungguhnya orang-orang yang pemboros itu adalah saudara setan...\"",
    campusTakeaway:
      "Membuang makanan layak makan adalah bentuk tabdzir terhadap rezeki Allah. Bagikan surplus pangan sebelum membusuk."
  },
  {
    id: "iv-3",
    reference: "QS. Al-Ma'un: 1-3",
    title: "Kepedulian Sosial & Memberi Makan",
    quote:
      "\"Tahukah kamu (orang) yang mendustakan agama? ...dan tidak mendorong memberi makan orang miskin.\"",
    campusTakeaway:
      "Menyalurkan surplus pangan dari event kampus atau warung dengan harga terjangkau membantu mahasiswa dan warga yang membutuhkan."
  },
  {
    id: "iv-4",
    reference: "HR. Muslim (Pesan kepada Abu Dzar)",
    title: "Berbagi Kuah & Makanan dengan Tetangga",
    quote:
      "\"Wahai Abu Dzar, apabila kamu memasak sayur (kuah), perbanyaklah airnya (kuahnya), lalu perhatikanlah tetanggamu (berikan sebagian kepada mereka).\"",
    campusTakeaway:
      "Semangat berbagi pangan tidak harus menunggu mewah—lebihan makanan kos, rapat himpunan, atau warung bisa langsung dibagikan ke tetangga dan teman sekitar."
  },
  {
    id: "iv-5",
    reference: "HR. Muslim (Keberkahan Makanan)",
    title: "Menghargai Setiap Butir Rezeki",
    quote:
      "Rasulullah SAW mengajarkan untuk menghabiskan makanan hingga bersih dan tidak meremehkan sedikit pun makanan yang tersisa, karena kita tidak tahu di bagian mana letak keberkahannya.",
    campusTakeaway:
      "Biasakan olah kembali bahan sisa layak makan di kos dengan cara yang higienis dan bergizi seimbang."
  },
  {
    id: "iv-6",
    reference: "QS. Al-Ma'idah: 2",
    title: "Tolong-Menolong dalam Kebaikan (Ta'awun)",
    quote:
      "\"...Dan tolong-menolonglah kamu dalam (mengerjakan) kebajikan dan takwa, dan jangan tolong-menolong dalam berbuat dosa dan permusuhan...\"",
    campusTakeaway:
      "Kolaborasi antara panitia acara kampus, kantin, warung, dan mahasiswa adalah wujud nyata ta'awun menjaga ketahanan pangan."
  }
];

interface SeedPoll {
  id: string;
  question: string;
  options: Array<{ id: string; label: string; baseVotes: number }>;
}

const SEED_POLLS: SeedPoll[] = [
  {
    id: "poll-1",
    question:
      "Seberapa sering kamu melihat atau menyisakan makanan layak makan di sekitar kos/kampus dalam seminggu?",
    options: [
      { id: "a", label: "Hampir tidak pernah (0x)", baseVotes: 9 },
      { id: "b", label: "Kadang-kadang (1-2x)", baseVotes: 24 },
      { id: "c", label: "Cukup sering (3x atau lebih)", baseVotes: 15 }
    ]
  },
  {
    id: "poll-2",
    question:
      "Apakah kamu bersedia mengambil/menebus makanan berlebih layak konsumsi (Rp 0 - Rp 5.000) di area ITB?",
    options: [
      { id: "a", label: "Sangat bersedia, sangat membantu uang saku", baseVotes: 34 },
      { id: "b", label: "Bersedia jika kebersihan & kehalalannya jelas", baseVotes: 18 },
      { id: "c", label: "Belum tertarik", baseVotes: 3 }
    ]
  }
];

function upsertConfigDefault(db: DatabaseSync, key: string, value: string, now: string, overwrite: boolean): void {
  if (overwrite) {
    db.prepare(
      `INSERT INTO app_config (key, value, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
    ).run(key, value, now);
  } else {
    db.prepare(
      `INSERT INTO app_config (key, value, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(key) DO NOTHING`
    ).run(key, value, now);
  }
}

function insertAllSeedRows(db: DatabaseSync, env: AppEnv, overwriteConfig: boolean): void {
  const now = new Date().toISOString();

  upsertConfigDefault(db, "google_form_url", env.GOOGLE_FORM_URL, now, overwriteConfig);
  upsertConfigDefault(db, "public_app_url", env.PUBLIC_APP_URL, now, overwriteConfig);

  const insertPost = db.prepare(`
    INSERT INTO surplus_posts (
      id, title, vendor, category, price_type, price_amount,
      portions_left, total_portions, grams_per_portion, estimated_retail_value_rp,
      pickup_window, location, latitude, longitude, maps_url, whatsapp, description,
      photo_url, is_campus_event, safety_badges_json, safety_checks_json,
      status, is_seed, created_by_device, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', ?, 'active', 1, NULL, ?, ?)
  `);

  const defaultSafetyChecks = JSON.stringify({
    untouchedExcess: true,
    hygienicAndSafe: true,
    halalAndWithinWindow: true
  });

  SEED_SURPLUS_POSTS.forEach((post) => {
    const createdAt = new Date(Date.now() - post.minutesAgo * 60_000).toISOString();
    insertPost.run(
      post.id,
      post.title,
      post.vendor,
      post.category,
      post.priceType,
      post.priceAmount,
      post.portionsLeft,
      post.totalPortions,
      post.gramsPerPortion,
      post.estimatedRetailValueRp,
      post.pickupWindow,
      post.location,
      post.latitude,
      post.longitude,
      post.mapsUrl,
      post.whatsapp,
      post.description,
      post.photoUrl,
      post.isCampusEvent ? 1 : 0,
      defaultSafetyChecks,
      createdAt,
      createdAt
    );
  });

  const insertIngredient = db.prepare(
    `INSERT INTO ingredients (id, name, group_name, sort_order) VALUES (?, ?, ?, ?)`
  );
  SEED_INGREDIENTS.forEach((ing, idx) => {
    insertIngredient.run(ing.id, ing.name, ing.group, idx + 1);
  });

  const insertRecipe = db.prepare(`
    INSERT INTO recipes (
      id, title, prep_time, prep_minutes, method, servings,
      ingredients_json, nutrition_tags_json, isi_piringku_json,
      kcal, waste_saved_grams, money_saved_rp, steps_json, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  SEED_RECIPES.forEach((rec, idx) => {
    insertRecipe.run(
      rec.id,
      rec.title,
      rec.prepTime,
      rec.prepMinutes,
      rec.method,
      rec.servings,
      JSON.stringify(rec.ingredients),
      JSON.stringify(rec.nutritionTags),
      JSON.stringify(rec.isiPiringku),
      rec.kcal,
      rec.wasteSavedGrams,
      rec.moneySavedRp,
      JSON.stringify(rec.steps),
      idx + 1
    );
  });

  const insertStorage = db.prepare(`
    INSERT INTO storage_tips (
      id, item, category, shelf_life, storage_place, tip, spoilage_signs_json, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  SEED_STORAGE_TIPS.forEach((tip, idx) => {
    insertStorage.run(
      tip.id,
      tip.item,
      tip.category,
      tip.shelfLife,
      tip.storagePlace,
      tip.tip,
      JSON.stringify(tip.spoilageWarningSigns),
      idx + 1
    );
  });

  const insertIslamic = db.prepare(`
    INSERT INTO islamic_values (
      id, reference, title, quote, campus_takeaway, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?)
  `);
  SEED_ISLAMIC_VALUES.forEach((val, idx) => {
    insertIslamic.run(val.id, val.reference, val.title, val.quote, val.campusTakeaway, idx + 1);
  });

  const insertPoll = db.prepare(`INSERT INTO poll_questions (id, question, sort_order) VALUES (?, ?, ?)`);
  const insertOption = db.prepare(
    `INSERT INTO poll_options (poll_id, option_id, label, base_votes, sort_order) VALUES (?, ?, ?, ?, ?)`
  );
  SEED_POLLS.forEach((poll, pIdx) => {
    insertPoll.run(poll.id, poll.question, pIdx + 1);
    poll.options.forEach((opt, oIdx) => {
      insertOption.run(poll.id, opt.id, opt.label, opt.baseVotes, oIdx + 1);
    });
  });
}

export function seedIfEmpty(db: DatabaseSync, env: AppEnv): void {
  const counts = db
    .prepare(
      `SELECT
        (SELECT COUNT(*) FROM surplus_posts) AS posts_count,
        (SELECT COUNT(*) FROM ingredients) AS ingredients_count,
        (SELECT COUNT(*) FROM recipes) AS recipes_count`
    )
    .get() as { posts_count: number; ingredients_count: number; recipes_count: number };

  if (counts.posts_count === 0 && counts.ingredients_count === 0 && counts.recipes_count === 0) {
    withTransaction(db, () => {
      insertAllSeedRows(db, env, false);
    });
  } else {
    const now = new Date().toISOString();
    upsertConfigDefault(db, "google_form_url", env.GOOGLE_FORM_URL, now, false);
    upsertConfigDefault(db, "public_app_url", env.PUBLIC_APP_URL, now, false);
  }
}

export function resetDemoData(
  db: DatabaseSync,
  env: AppEnv,
  options: { resetConfig?: boolean } = {}
): void {
  withTransaction(db, () => {
    db.exec(`
      DELETE FROM poll_votes;
      DELETE FROM poll_options;
      DELETE FROM poll_questions;
      DELETE FROM cook_logs;
      DELETE FROM claims;
      DELETE FROM surplus_posts;
      DELETE FROM recipes;
      DELETE FROM ingredients;
      DELETE FROM storage_tips;
      DELETE FROM islamic_values;
    `);
    insertAllSeedRows(db, env, Boolean(options.resetConfig));
  });
}
