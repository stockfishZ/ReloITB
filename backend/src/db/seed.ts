import type { DatabaseSync } from "node:sqlite";
import type { AppEnv } from "../config/env.js";
import type {
  CookbookId,
  CookbookMeta,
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

export const INGREDIENT_GROUPS = [
  "Karbohidrat",
  "Protein",
  "Sayur & Buah",
  "Bumbu & Pelengkap"
] as const;

export const COOKBOOKS: CookbookMeta[] = [
  {
    id: "mustika-rasa",
    title: "Mustika Rasa (1967)",
    publisher: "Departemen Pertanian RI",
    summary: "Adaptasi resep klasik rumahan Nusantara untuk porsi harian anak kos"
  },
  {
    id: "isi-piringku",
    title: "Panduan Isi Piringku",
    publisher: "Kementerian Kesehatan RI",
    summary: "Adaptasi menu gizi seimbang pangan lokal yang praktis dan terjangkau"
  }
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
    priceAmount: 16000,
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
    priceAmount: 14000,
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
    priceAmount: 13000,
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
    priceAmount: 12000,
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
  // Karbohidrat (8)
  { id: "nasi", name: "Nasi Sisa", group: "Karbohidrat" },
  { id: "roti", name: "Roti Tawar", group: "Karbohidrat" },
  { id: "kentang", name: "Kentang", group: "Karbohidrat" },
  { id: "mie", name: "Mie Rebus / Instan", group: "Karbohidrat" },
  { id: "bihun", name: "Bihun / Soun", group: "Karbohidrat" },
  { id: "jagung", name: "Jagung Manis", group: "Karbohidrat" },
  { id: "singkong", name: "Singkong / Ubi", group: "Karbohidrat" },
  { id: "oat", name: "Oatmeal", group: "Karbohidrat" },

  // Protein (8)
  { id: "telur", name: "Telur", group: "Protein" },
  { id: "tempe", name: "Tempe", group: "Protein" },
  { id: "tahu", name: "Tahu", group: "Protein" },
  { id: "ayam", name: "Ayam Suwir / Sisa", group: "Protein" },
  { id: "keju", name: "Keju", group: "Protein" },
  { id: "teri", name: "Ikan Teri / Pindang", group: "Protein" },
  { id: "sosis", name: "Sosis / Kornet", group: "Protein" },
  { id: "kacang-tanah", name: "Kacang Tanah", group: "Protein" },

  // Sayur & Buah (12)
  { id: "bayam", name: "Bayam", group: "Sayur & Buah" },
  { id: "kangkung", name: "Kangkung", group: "Sayur & Buah" },
  { id: "sawi", name: "Sawi Hijau / Pakcoy", group: "Sayur & Buah" },
  { id: "wortel", name: "Wortel", group: "Sayur & Buah" },
  { id: "kol", name: "Kol / Kubis", group: "Sayur & Buah" },
  { id: "tauge", name: "Tauge", group: "Sayur & Buah" },
  { id: "buncis", name: "Buncis", group: "Sayur & Buah" },
  { id: "tomat", name: "Tomat", group: "Sayur & Buah" },
  { id: "terong", name: "Terong", group: "Sayur & Buah" },
  { id: "timun", name: "Timun", group: "Sayur & Buah" },
  { id: "labu-siam", name: "Labu Siam", group: "Sayur & Buah" },
  { id: "pisang", name: "Pisang Matang", group: "Sayur & Buah" },

  // Bumbu & Pelengkap (6)
  { id: "bawang", name: "Bawang Merah & Putih", group: "Bumbu & Pelengkap" },
  { id: "daun-bawang", name: "Daun Bawang", group: "Bumbu & Pelengkap" },
  { id: "cabai", name: "Cabai Rawit / Merah", group: "Bumbu & Pelengkap" },
  { id: "kecap", name: "Kecap Manis", group: "Bumbu & Pelengkap" },
  { id: "santan", name: "Santan / Susu Cair", group: "Bumbu & Pelengkap" },
  { id: "jahe-kunyit", name: "Jahe / Kunyit / Serai", group: "Bumbu & Pelengkap" }
];

interface SeedRecipe {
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
}

const SEED_RECIPES: SeedRecipe[] = [
  {
    id: "rc-1",
    title: "Nasi Goreng Kampung Sayur Tempe",
    cookbookId: "mustika-rasa",
    cookbookTitle: "Mustika Rasa (1967)",
    cookbookNote: "Adaptasi nasi goreng Jawa klasik dengan tambahan tempe dan sayuran sisa kulkas",
    prepTime: "12 menit",
    prepMinutes: 12,
    method: "Teflon",
    servings: 1,
    ingredients: ["nasi", "telur", "tempe", "wortel", "kol", "timun", "bawang", "kecap"],
    nutritionTags: ["Karbohidrat", "Protein Nabati & Hewani", "Serat"],
    isiPiringku: {
      karbohidrat: "1 piring nasi sisa (±150g)",
      protein: "Telur orak-arik dan tempe dadu",
      seratVitamin: "Wortel, irisan kol, dan lalap timun segar"
    },
    kcal: 470,
    wasteSavedGrams: 320,
    moneySavedRp: 14000,
    steps: [
      "Potong dadu tempe sisa, iris tipis kol dan wortel agar cepat matang, lalu siapkan irisan timun untuk pelengkap",
      "Tumis bawang merah dan bawang putih dengan 1 sdm minyak hingga harum, lalu orak-arik telur",
      "Masukkan tempe dan wortel, aduk 2 menit sampai agak lunak, kemudian tambahkan kol",
      "Tuang nasi sisa, beri kecap manis dan garam secukupnya, lalu aduk dengan api sedang hingga matang merata dan sajikan bersama timun"
    ]
  },
  {
    id: "rc-2",
    title: "Orek Tempe Buncis Kecap",
    cookbookId: "mustika-rasa",
    cookbookTitle: "Mustika Rasa (1967)",
    cookbookNote: "Adaptasi tumisan tempe rumahan Nusantara dengan buncis renyah dan nasi hangat",
    prepTime: "12 menit",
    prepMinutes: 12,
    method: "Teflon",
    servings: 2,
    ingredients: ["tempe", "buncis", "bawang", "cabai", "kecap", "nasi"],
    nutritionTags: ["Protein Nabati", "Serat Sayur", "Karbohidrat"],
    isiPiringku: {
      karbohidrat: "Nasi hangat pendamping (±150g per porsi)",
      protein: "Tempe potong dadu atau korek api",
      seratVitamin: "Buncis iris serong kaya serat dan vitamin"
    },
    kcal: 420,
    wasteSavedGrams: 280,
    moneySavedRp: 12000,
    steps: [
      "Potong dadu tempe dan iris serong buncis yang sudah dicuci bersih",
      "Tumis irisan bawang merah, bawang putih, dan cabai di teflon dengan sedikit minyak sampai harum",
      "Masukkan tempe, aduk hingga bagian luarnya agak kecokelatan",
      "Tambahkan buncis, 3 sdm air, kecap manis, dan garam, masak 3 menit lalu sajikan bersama nasi hangat"
    ]
  },
  {
    id: "rc-3",
    title: "Perkedel Kentang Tahu Daun Bawang",
    cookbookId: "mustika-rasa",
    cookbookTitle: "Mustika Rasa (1967)",
    cookbookNote: "Adaptasi perkedel kentang klasik yang diperkaya tahu putih sebagai lauk hemat",
    prepTime: "15 menit",
    prepMinutes: 15,
    method: "Teflon",
    servings: 2,
    ingredients: ["kentang", "tahu", "telur", "daun-bawang", "bawang"],
    nutritionTags: ["Karbohidrat", "Protein Nabati & Hewani", "Lauk Hemat"],
    isiPiringku: {
      karbohidrat: "Kentang kukus atau rebus yang dilumatkan",
      protein: "Tahu putih lumat dan telur pengikat",
      seratVitamin: "Irisan daun bawang dan bawang tumis"
    },
    kcal: 340,
    wasteSavedGrams: 270,
    moneySavedRp: 11000,
    steps: [
      "Kukus atau rebus kentang hingga empuk, tiriskan lalu lumatkan bersama tahu putih",
      "Tumis sebentar irisan bawang merah dan bawang putih hingga wangi, lalu campurkan ke adonan kentang-tahu",
      "Tambahkan irisan daun bawang, garam, lada, dan setengah bagian kocokan telur, lalu bentuk bulat pipih",
      "Celupkan ke sisa kocokan telur dan panggang di teflon dengan minyak secukupnya hingga kedua sisi kecokelatan"
    ]
  },
  {
    id: "rc-4",
    title: "Tumis Kangkung Teri Sederhana",
    cookbookId: "mustika-rasa",
    cookbookTitle: "Mustika Rasa (1967)",
    cookbookNote: "Adaptasi cah kangkung khas Nusantara dengan gurih alami ikan teri tanpa penyedap berlebih",
    prepTime: "10 menit",
    prepMinutes: 10,
    method: "Teflon",
    servings: 2,
    ingredients: ["kangkung", "teri", "tomat", "bawang", "cabai", "nasi"],
    nutritionTags: ["Serat & Zat Besi", "Protein & Kalsium", "Karbohidrat"],
    isiPiringku: {
      karbohidrat: "Nasi hangat pendamping (±150g per porsi)",
      protein: "Ikan teri atau suwiran pindang",
      seratVitamin: "Kangkung segar dan tomat potong"
    },
    kcal: 360,
    wasteSavedGrams: 260,
    moneySavedRp: 10500,
    steps: [
      "Siangi kangkung, pisahkan batang dan daun, lalu cuci bersih dan tiriskan",
      "Goreng sebentar ikan teri di teflon dengan sedikit minyak hingga renyah, lalu sisihkan di pinggir teflon",
      "Tumis bawang merah, bawang putih, cabai, dan potongan tomat hingga layu",
      "Masukkan batang kangkung terlebih dahulu selama 1 menit, susul daunnya dengan api besar hingga layu segar dan sajikan dengan nasi"
    ]
  },
  {
    id: "rc-5",
    title: "Roti Panggang Pisang Keju",
    cookbookId: "isi-piringku",
    cookbookTitle: "Panduan Isi Piringku",
    cookbookNote: "Sarapan praktis porsi seimbang memanfaatkan roti tawar sisa dan pisang matang berbintik",
    prepTime: "8 menit",
    prepMinutes: 8,
    method: "Teflon",
    servings: 1,
    ingredients: ["roti", "pisang", "keju"],
    nutritionTags: ["Karbohidrat", "Protein & Kalsium", "Kalium & Serat Buah"],
    isiPiringku: {
      karbohidrat: "2 lembar roti tawar",
      protein: "Isian keju parut atau lembaran",
      seratVitamin: "Irisan pisang matang sumber kalium dan serat buah"
    },
    kcal: 340,
    wasteSavedGrams: 200,
    moneySavedRp: 11000,
    steps: [
      "Iris tipis pisang matang yang kulitnya sudah berbintik cokelat untuk rasa manis alami",
      "Susun irisan pisang dan keju di antara dua lembar roti tawar",
      "Panaskan teflon dengan api kecil tanpa atau dengan sedikit olesan minyak atau margarin",
      "Panggang kedua sisi roti selama 2 sampai 3 menit per sisi hingga keju meleleh dan permukaan renyah"
    ]
  },
  {
    id: "rc-6",
    title: "Mie atau Bihun Goreng Sayur Ayam",
    cookbookId: "mustika-rasa",
    cookbookTitle: "Mustika Rasa (1967)",
    cookbookNote: "Adaptasi bakmi atau bihun goreng rumahan dengan suwiran ayam sisa dan sayuran renyah",
    prepTime: "14 menit",
    prepMinutes: 14,
    method: "Teflon",
    servings: 2,
    ingredients: ["mie", "bihun", "ayam", "kol", "wortel", "daun-bawang", "kecap", "bawang"],
    nutritionTags: ["Karbohidrat", "Protein Hewani", "Serat Sayur"],
    isiPiringku: {
      karbohidrat: "Mie atau bihun rebus yang ditiriskan",
      protein: "Ayam suwir sisa atau matang",
      seratVitamin: "Irisan kol, wortel korek api, dan daun bawang"
    },
    kcal: 450,
    wasteSavedGrams: 310,
    moneySavedRp: 13500,
    steps: [
      "Seduh atau rebus sebentar mie atau bihun hingga kenyal, tiriskan dan campur sedikit kecap manis agar tidak lengket",
      "Tumis irisan bawang merah dan bawang putih di teflon hingga harum",
      "Masukkan wortel, kol, dan ayam suwir, aduk 2 menit sampai sayuran mulai layu",
      "Masukkan mie atau bihun, tambahkan daun bawang, garam, lada, dan kecap manis, lalu aduk rata hingga panas merata"
    ]
  },
  {
    id: "rc-7",
    title: "Nasi Liwet Teri Daun Bawang Rice Cooker",
    cookbookId: "mustika-rasa",
    cookbookTitle: "Mustika Rasa (1967)",
    cookbookNote: "Adaptasi nasi liwet Sunda klasik memakai rice cooker kos dengan rempah sederhana",
    prepTime: "18 menit",
    prepMinutes: 18,
    method: "Rice Cooker",
    servings: 2,
    ingredients: ["nasi", "teri", "bawang", "cabai", "daun-bawang", "jahe-kunyit"],
    nutritionTags: ["Karbohidrat", "Protein & Kalsium", "Aromatik Rempah"],
    isiPiringku: {
      karbohidrat: "Nasi liwet gurih matang atau nasi sisa yang dihangatkan ulang",
      protein: "Ikan teri tabur gurih",
      seratVitamin: "Daun bawang, cabai utuh, dan rempah jahe/serai"
    },
    kcal: 430,
    wasteSavedGrams: 300,
    moneySavedRp: 13000,
    steps: [
      "Tumis sebentar irisan bawang, cabai, dan jahe atau serai geprek bersama teri menggunakan panci rice cooker mode Cook yang diolesi 1 sdm minyak",
      "Masukkan nasi sisa bersama 4 sdm air hangat atau beras yang sudah dicuci dengan takaran air normal",
      "Aduk perlahan lalu tutup rice cooker dan tekan mode Cook hingga tombol berpindah ke Warm",
      "Taburi irisan daun bawang, aduk ringan sebelum disajikan hangat"
    ]
  },
  {
    id: "rc-8",
    title: "Orak-Arik Telur Tauge Sawi & Tahu",
    cookbookId: "isi-piringku",
    cookbookTitle: "Panduan Isi Piringku",
    cookbookNote: "Menu cepat 1 teflon dengan komposisi sepertiga piring karbohidrat, protein ganda, dan sayur tinggi serat",
    prepTime: "10 menit",
    prepMinutes: 10,
    method: "Teflon",
    servings: 1,
    ingredients: ["telur", "tahu", "tauge", "sawi", "bawang", "nasi"],
    nutritionTags: ["Protein Ganda", "Serat & Vitamin C", "Gizi Seimbang"],
    isiPiringku: {
      karbohidrat: "1 porsi nasi hangat (±150g)",
      protein: "1 butir telur orak-arik dan tahu dadu",
      seratVitamin: "Tauge segar dan irisan sawi hijau"
    },
    kcal: 410,
    wasteSavedGrams: 260,
    moneySavedRp: 11500,
    steps: [
      "Potong dadu tahu dan potong-potong sawi hijau sepanjang 3 cm, cuci bersama tauge hingga bersih",
      "Tumis bawang merah dan bawang putih dengan sedikit minyak di teflon, lalu masukkan tahu hingga permukaannya kokoh",
      "Sisihkan tahu di pinggir teflon, pecahkan telur dan buat orak-arik",
      "Masukkan sawi dan tauge, bumbui garam dan lada, masak 2 menit agar tetap renyah lalu sajikan bersama nasi"
    ]
  },
  {
    id: "rc-9",
    title: "Nasi Tim Ayam Wortel Rice Cooker",
    cookbookId: "isi-piringku",
    cookbookTitle: "Panduan Isi Piringku",
    cookbookNote: "Olahan nasi sisa lembut bernutrisi seimbang untuk pemulihan tenaga atau makan malam ringan",
    prepTime: "20 menit",
    prepMinutes: 20,
    method: "Rice Cooker",
    servings: 2,
    ingredients: ["nasi", "ayam", "wortel", "daun-bawang", "bawang", "jahe-kunyit"],
    nutritionTags: ["Karbohidrat Lembut", "Protein Hewani", "Vitamin A"],
    isiPiringku: {
      karbohidrat: "Nasi sisa yang dikukus lembut dengan kaldu",
      protein: "Ayam suwir atau cincang sisa",
      seratVitamin: "Wortel dadu kecil, daun bawang, dan jahe hangat"
    },
    kcal: 390,
    wasteSavedGrams: 290,
    moneySavedRp: 14000,
    steps: [
      "Campurkan ayam suwir, parutan atau dadu kecil wortel, bawang putih geprek, dan sedikit jahe iris dengan garam serta lada",
      "Tata campuran ayam wortel di dasar mangkuk tahan panas, lalu padatkan nasi sisa di atasnya dengan tambahan 5 sdm air",
      "Kukus mangkuk di dalam rice cooker selama 15 menit pada mode Cook hingga nasi lembut dan bumbu meresap",
      "Balikkan ke piring saji dan taburi irisan daun bawang"
    ]
  },
  {
    id: "rc-10",
    title: "Sup Telur Tomat Labu Siam Rice Cooker",
    cookbookId: "isi-piringku",
    cookbookTitle: "Panduan Isi Piringku",
    cookbookNote: "Kuah hangat rendah minyak dengan setengah porsi sayur berwarna sesuai panduan Kemenkes",
    prepTime: "12 menit",
    prepMinutes: 12,
    method: "Rice Cooker",
    servings: 2,
    ingredients: ["telur", "tomat", "labu-siam", "wortel", "daun-bawang", "bawang"],
    nutritionTags: ["Protein Mudah Cerna", "Serat & Vitamin", "Rendah Minyak"],
    isiPiringku: {
      karbohidrat: "Cocok dipadukan dengan 1 porsi nasi atau kentang rebus",
      protein: "Serabut telur kocok dalam kuah bening",
      seratVitamin: "Labu siam, wortel, tomat segar, dan daun bawang"
    },
    kcal: 220,
    wasteSavedGrams: 250,
    moneySavedRp: 10000,
    steps: [
      "Kupas tipis labu siam dan wortel lalu potong dadu kecil; potong-potong tomat matang",
      "Didihkan 450 ml air di panci rice cooker mode Cook bersama bawang putih geprek, wortel, dan labu siam selama 6 menit hingga empuk",
      "Masukkan potongan tomat, garam, dan lada, lalu tuang kocokan telur perlahan sambil diaduk memutar",
      "Taburi irisan daun bawang sebelum disajikan selagi hangat"
    ]
  },
  {
    id: "rc-11",
    title: "Bubur Oat Pisang Santan Rice Cooker",
    cookbookId: "isi-piringku",
    cookbookTitle: "Panduan Isi Piringku",
    cookbookNote: "Sarapan tinggi serat larut dengan karbohidrat kompleks, buah segar, dan protein nabati kacang",
    prepTime: "10 menit",
    prepMinutes: 10,
    method: "Rice Cooker",
    servings: 1,
    ingredients: ["oat", "pisang", "santan", "kacang-tanah"],
    nutritionTags: ["Serat Larut Tinggi", "Protein Nabati", "Energi Bertahap"],
    isiPiringku: {
      karbohidrat: "Oatmeal dimasak lembut sebagai karbohidrat kompleks",
      protein: "Taburan kacang tanah sangrai cincang",
      seratVitamin: "Irisan pisang matang kaya kalium dan serat"
    },
    kcal: 370,
    wasteSavedGrams: 190,
    moneySavedRp: 10500,
    steps: [
      "Masukkan oatmeal bersama 200 ml air dan sedikit santan atau susu cair ke dalam panci rice cooker",
      "Masak pada mode Cook selama 4 sampai 5 menit sambil sesekali diaduk hingga mengental",
      "Tuang ke mangkuk, susun irisan pisang matang di atasnya",
      "Taburi kacang tanah sangrai yang dicincang kasar sebagai pelengkap protein dan tekstur renyah"
    ]
  },
  {
    id: "rc-12",
    title: "Sayur Bening Bayam Jagung Rice Cooker",
    cookbookId: "mustika-rasa",
    cookbookTitle: "Mustika Rasa (1967)",
    cookbookNote: "Adaptasi sayur bening bayam klasik Nusantara tanpa tumis minyak, praktis di rice cooker",
    prepTime: "10 menit",
    prepMinutes: 10,
    method: "Rice Cooker",
    servings: 2,
    ingredients: ["bayam", "jagung", "tomat", "bawang", "tahu"],
    nutritionTags: ["Zat Besi & Folat", "Serat Sayur", "Protein Nabati"],
    isiPiringku: {
      karbohidrat: "Jagung manis pipil atau potong serta pendamping nasi",
      protein: "Potongan tahu putih lembut dalam kuah bening",
      seratVitamin: "Daun bayam segar dan tomat matang"
    },
    kcal: 240,
    wasteSavedGrams: 260,
    moneySavedRp: 9500,
    steps: [
      "Didihkan 450 ml air di rice cooker bersama irisan bawang merah dan potongan jagung manis selama 5 menit",
      "Masukkan potongan tahu putih dan irisan tomat, bumbui garam dan sedikit gula",
      "Setelah jagung matang, masukkan daun bayam yang sudah dicuci bersih",
      "Aduk sebentar selama 1 menit lalu cabut mode Cook agar warna dan vitamin bayam tetap terjaga"
    ]
  },
  {
    id: "rc-13",
    title: "Tumis Terong Sosis & Kacang Seimbang",
    cookbookId: "isi-piringku",
    cookbookTitle: "Panduan Isi Piringku",
    cookbookNote: "Pemanfaatan bahan kulkas berwarna ungu-merah-hijau dengan porsi seimbang untuk makan siang kos",
    prepTime: "13 menit",
    prepMinutes: 13,
    method: "Teflon",
    servings: 2,
    ingredients: ["terong", "sosis", "tomat", "timun", "bawang", "cabai", "kecap", "nasi"],
    nutritionTags: ["Antioksidan Sayur", "Protein Hewani", "Karbohidrat"],
    isiPiringku: {
      karbohidrat: "Nasi hangat pendamping (±150g per porsi)",
      protein: "Irisan sosis atau kornet tumis",
      seratVitamin: "Terong tumis, tomat matang, dan lalap timun segar"
    },
    kcal: 430,
    wasteSavedGrams: 280,
    moneySavedRp: 12500,
    steps: [
      "Potong serong terong dan iris tipis sosis atau siapkan kornet; potong timun untuk lalapan",
      "Tumis bawang merah, bawang putih, cabai, dan sosis di teflon dengan 1 sdm minyak hingga harum",
      "Masukkan terong dan tomat, tambahkan 3 sdm air lalu tutup teflon 3 menit hingga terong empuk",
      "Bumbui kecap manis dan garam secukupnya, aduk rata lalu sajikan bersama nasi dan irisan timun"
    ]
  },
  {
    id: "rc-14",
    title: "Kolak Singkong Pisang Santan Rice Cooker",
    cookbookId: "isi-piringku",
    cookbookTitle: "Panduan Isi Piringku",
    cookbookNote: "Camilan pangan lokal pengganti jajanan manis kemasan, memadukan umbi dan buah matang",
    prepTime: "20 menit",
    prepMinutes: 20,
    method: "Rice Cooker",
    servings: 2,
    ingredients: ["singkong", "pisang", "santan", "jahe-kunyit"],
    nutritionTags: ["Umbi Lokal", "Kalium Buah", "Camilan Hangat"],
    isiPiringku: {
      karbohidrat: "Singkong atau ubi kupas potong dadu",
      protein: "Pelengkap santan atau susu cair rendah gula",
      seratVitamin: "Potongan pisang matang dan jahe geprek"
    },
    kcal: 330,
    wasteSavedGrams: 270,
    moneySavedRp: 11000,
    steps: [
      "Kupas singkong atau ubi lalu potong dadu ukuran sedang agar cepat empuk",
      "Rebus potongan singkong di rice cooker dengan 350 ml air dan jahe geprek selama 12 menit hingga empuk",
      "Masukkan potongan pisang matang dan santan atau susu cair, tambahkan sejumput garam",
      "Aduk perlahan selama 3 menit hingga kuah hangat merata sebelum disajikan"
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
      id, title, cookbook_id, cookbook_title, cookbook_note,
      prep_time, prep_minutes, method, servings,
      ingredients_json, nutrition_tags_json, isi_piringku_json,
      kcal, waste_saved_grams, money_saved_rp, steps_json, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  SEED_RECIPES.forEach((rec, idx) => {
    insertRecipe.run(
      rec.id,
      rec.title,
      rec.cookbookId,
      rec.cookbookTitle,
      rec.cookbookNote,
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
