/**
 * ReloITB — Dataset & Konfigurasi Lokal (file:// & fallback offline)
 * Sinkron otomatis dengan backend /api/v1 bila server aktif.
 */

function minutesAgoIso(minutes) {
  return new Date(Date.now() - minutes * 60000).toISOString();
}

window.RELOITB_DATA = {
  CONFIG: {
    googleFormUrl: "https://forms.gle/CONTOH-SURVEI-RELOITB",
    publicAppUrl: "https://reloitb.itb.example.com",
    baselineImpact: {
      portionsSaved: 0,
      gramsSaved: 0,
      moneySavedRp: 0
    },
    surveyPrompt: {
      title: "Bantu Evaluasi Proyek WI2011 ITB",
      description:
        "Isi survei singkat Pre/Post ReloITB sekitar satu menit agar dampak pengurangan food waste kampus terukur untuk laporan kelompok.",
      ctaLabel: "Isi Google Form Survei"
    },
    categories: ["Makanan Matang", "Snack", "Bahan Segar"],
    cookingMethods: ["Semua Alat", "Teflon", "Rice Cooker"],
    ingredientGroups: ["Karbohidrat", "Protein", "Sayur & Buah", "Bumbu & Pelengkap"],
    cookbooks: [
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
    ],
    pickupChecklist: [
      "Tunjukkan kode klaim (RLO-XXXX) ke penyedia saat tiba di lokasi.",
      "Ambil dalam rentang waktu pengambilan yang disepakati.",
      "Bawa wadah/tas guna ulang jika memungkinkan dan cek kondisi makanan sebelum disantap."
    ]
  },

  SURPLUS_POSTS: [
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
      createdAt: minutesAgoIso(12),
      status: "active",
      isSeed: true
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
      createdAt: minutesAgoIso(18),
      status: "active",
      isSeed: true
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
      createdAt: minutesAgoIso(35),
      status: "active",
      isSeed: true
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
      createdAt: minutesAgoIso(52),
      status: "active",
      isSeed: true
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
      createdAt: minutesAgoIso(75),
      status: "active",
      isSeed: true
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
      createdAt: minutesAgoIso(110),
      status: "active",
      isSeed: true
    }
  ],

  INGREDIENTS: [
    { id: "nasi", name: "Nasi Sisa", group: "Karbohidrat" },
    { id: "roti", name: "Roti Tawar", group: "Karbohidrat" },
    { id: "kentang", name: "Kentang", group: "Karbohidrat" },
    { id: "mie", name: "Mie Rebus / Instan", group: "Karbohidrat" },
    { id: "bihun", name: "Bihun / Soun", group: "Karbohidrat" },
    { id: "jagung", name: "Jagung Manis", group: "Karbohidrat" },
    { id: "singkong", name: "Singkong / Ubi", group: "Karbohidrat" },
    { id: "oat", name: "Oatmeal", group: "Karbohidrat" },
    { id: "telur", name: "Telur", group: "Protein" },
    { id: "tempe", name: "Tempe", group: "Protein" },
    { id: "tahu", name: "Tahu", group: "Protein" },
    { id: "ayam", name: "Ayam Suwir / Sisa", group: "Protein" },
    { id: "keju", name: "Keju", group: "Protein" },
    { id: "teri", name: "Ikan Teri / Pindang", group: "Protein" },
    { id: "sosis", name: "Sosis / Kornet", group: "Protein" },
    { id: "kacang-tanah", name: "Kacang Tanah", group: "Protein" },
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
    { id: "bawang", name: "Bawang Merah & Putih", group: "Bumbu & Pelengkap" },
    { id: "daun-bawang", name: "Daun Bawang", group: "Bumbu & Pelengkap" },
    { id: "cabai", name: "Cabai Rawit / Merah", group: "Bumbu & Pelengkap" },
    { id: "kecap", name: "Kecap Manis", group: "Bumbu & Pelengkap" },
    { id: "santan", name: "Santan / Susu Cair", group: "Bumbu & Pelengkap" },
    { id: "jahe-kunyit", name: "Jahe / Kunyit / Serai", group: "Bumbu & Pelengkap" }
  ],

  RECIPES: [
    {
      id: "rc-1",
      title: "Nasi Goreng Kampung Sayur Tempe",
      cookbookId: "mustika-rasa",
      cookbookTitle: "Mustika Rasa (1967)",
      cookbookNote: "Adaptasi Nasi Goreng Kampung klasik Nusantara dengan tambahan tempe dan sayur sisa",
      prepTime: "12 menit",
      prepMinutes: 12,
      method: "Teflon",
      servings: 1,
      ingredients: ["nasi", "telur", "tempe", "wortel", "kol", "timun", "bawang", "kecap"],
      nutritionTags: ["Karbohidrat", "Protein Nabati & Hewani", "Serat"],
      isiPiringku: {
        karbohidrat: "1 piring nasi sisa (±150g)",
        protein: "Telur orak-arik + tempe dadu",
        seratVitamin: "Wortel, irisan kol & timun segar"
      },
      kcal: 470,
      wasteSavedGrams: 320,
      moneySavedRp: 14000,
      steps: [
        "Potong dadu tempe sisa, iris tipis kol dan wortel agar cepat matang.",
        "Tumis bawang merah dan bawang putih dengan 1 sdm minyak hingga harum, lalu orak-arik telur.",
        "Masukkan tempe dan wortel, aduk 2 menit sampai agak lunak.",
        "Tuang nasi sisa semalam, tambahkan kecap manis, kol, dan garam; sajikan dengan irisan timun."
      ]
    },
    {
      id: "rc-2",
      title: "Orek Tempe Buncis Kecap",
      cookbookId: "mustika-rasa",
      cookbookTitle: "Mustika Rasa (1967)",
      cookbookNote: "Adaptasi Tumis Tempe Nusantara sederhana dengan buncis dan kecap manis",
      prepTime: "12 menit",
      prepMinutes: 12,
      method: "Teflon",
      servings: 2,
      ingredients: ["tempe", "buncis", "bawang", "cabai", "kecap", "nasi"],
      nutritionTags: ["Protein Nabati", "Serat Sayur", "Tahan Seharian"],
      isiPiringku: {
        karbohidrat: "Disajikan bersama nasi hangat",
        protein: "Tempe potong dadu (±150g)",
        seratVitamin: "Irisan serong buncis & cabai"
      },
      kcal: 360,
      wasteSavedGrams: 260,
      moneySavedRp: 11000,
      steps: [
        "Potong dadu tempe dan iris serong buncis serta cabai.",
        "Tumis bawang merah, bawang putih, dan cabai dengan 1 sdm minyak hingga harum.",
        "Masukkan tempe hingga bagian luar agak kering keemasan.",
        "Tambahkan buncis, kecap manis, dan 3 sdm air lalu masak hingga bumbu meresap."
      ]
    },
    {
      id: "rc-3",
      title: "Perkedel Kentang Tahu Daun Bawang",
      cookbookId: "mustika-rasa",
      cookbookTitle: "Mustika Rasa (1967)",
      cookbookNote: "Adaptasi Perkedel Kentang rumahan dengan tambahan tahu lumat tinggi protein",
      prepTime: "15 menit",
      prepMinutes: 15,
      method: "Teflon",
      servings: 2,
      ingredients: ["kentang", "tahu", "telur", "daun-bawang", "bawang"],
      nutritionTags: ["Karbohidrat", "Protein Nabati & Telur", "Lauk Hemat"],
      isiPiringku: {
        karbohidrat: "Kentang rebus/kukus lumat",
        protein: "Tahu lumat & baluran telur kocok",
        seratVitamin: "Daun bawang & bawang tumis"
      },
      kcal: 340,
      wasteSavedGrams: 270,
      moneySavedRp: 11500,
      steps: [
        "Lumatkan kentang matang dan tahu putih tiris di dalam mangkuk.",
        "Campurkan irisan daun bawang, bawang putih halus/tumis, garam, dan lada.",
        "Bentuk pipih bulat, lalu celupkan ke kocokan telur.",
        "Goreng sebentar di teflon minyak tipis hingga kedua sisi keemasan."
      ]
    },
    {
      id: "rc-4",
      title: "Tumis Kangkung Teri Sederhana",
      cookbookId: "mustika-rasa",
      cookbookTitle: "Mustika Rasa (1967)",
      cookbookNote: "Adaptasi Oseng Kangkung klasik dipadukan dengan ikan teri gurih dan tomat",
      prepTime: "10 menit",
      prepMinutes: 10,
      method: "Teflon",
      servings: 2,
      ingredients: ["kangkung", "teri", "tomat", "bawang", "cabai", "nasi"],
      nutritionTags: ["Zat Besi & Kalsium", "Protein Ikan", "Cepat Saji"],
      isiPiringku: {
        karbohidrat: "Disantap bersama nasi hangat",
        protein: "Ikan teri sangrai/goreng renyah",
        seratVitamin: "Batang & daun kangkung beserta tomat"
      },
      kcal: 290,
      wasteSavedGrams: 240,
      moneySavedRp: 10500,
      steps: [
        "Siangi kangkung (belah batang mudanya agar ikut termakan), cuci tiriskan.",
        "Tumis bawang merah, bawang putih, cabai, dan ikan teri hingga wangi.",
        "Masukkan irisan tomat dan batang kangkung lebih dulu dengan 3 sdm air.",
        "Tambahkan daun kangkung, aduk cepat 1 menit agar tetap hijau segar lalu angkat."
      ]
    },
    {
      id: "rc-5",
      title: "Roti Panggang Pisang Keju",
      cookbookId: "isi-piringku",
      cookbookTitle: "Panduan Isi Piringku",
      cookbookNote: "Adaptasi sarapan cepat Isi Piringku memadukan gandum, protein susu/keju, dan buah matang",
      prepTime: "8 menit",
      prepMinutes: 8,
      method: "Teflon",
      servings: 1,
      ingredients: ["roti", "pisang", "keju"],
      nutritionTags: ["Karbohidrat", "Kalium & Serat Buah", "Sarapan Cepat"],
      isiPiringku: {
        karbohidrat: "2 lembar roti tawar",
        protein: "Parutan keju cheddar",
        seratVitamin: "Irisan pisang matang alami"
      },
      kcal: 340,
      wasteSavedGrams: 200,
      moneySavedRp: 11000,
      steps: [
        "Iris tipis pisang berbintik cokelat yang rasanya sudah manis alami.",
        "Susun irisan pisang dan parutan keju di atas roti tawar yang hampir kedaluwarsa.",
        "Lipat atau tutup dengan selembar roti lainnya.",
        "Panggang di teflon api kecil hingga permukaan garing dan keju meleleh."
      ]
    },
    {
      id: "rc-6",
      title: "Mie atau Bihun Goreng Sayur Ayam",
      cookbookId: "mustika-rasa",
      cookbookTitle: "Mustika Rasa (1967)",
      cookbookNote: "Adaptasi Mie/Bihun Goreng Jawa rumahan untuk menghabiskan sisa sayuran kulkas",
      prepTime: "12 menit",
      prepMinutes: 12,
      method: "Teflon",
      servings: 1,
      ingredients: ["mie", "bihun", "ayam", "kol", "wortel", "daun-bawang", "kecap", "bawang"],
      nutritionTags: ["Karbohidrat", "Protein Ayam", "Serat Sayur"],
      isiPiringku: {
        karbohidrat: "Mie atau bihun seduh sisa stok",
        protein: "Suwiran ayam matang",
        seratVitamin: "Irisan kol, wortel & daun bawang"
      },
      kcal: 450,
      wasteSavedGrams: 280,
      moneySavedRp: 13500,
      steps: [
        "Seduh atau rebus mie atau bihun hingga lunak lalu tiriskan.",
        "Tumis bawang putih dan bawang merah hingga harum, masukkan wortel dan kol.",
        "Tambahkan suwiran ayam sisa, mie/bihun, kecap manis, garam, dan merica.",
        "Aduk merata dengan api besar selama 2 menit, taburi daun bawang sebelum disajikan."
      ]
    },
    {
      id: "rc-7",
      title: "Nasi Liwet Teri Daun Bawang Rice Cooker",
      cookbookId: "mustika-rasa",
      cookbookTitle: "Mustika Rasa (1967)",
      cookbookNote: "Adaptasi Nasi Liwet Sunda/Jawa dalam versi praktis panci rice cooker kos",
      prepTime: "20 menit",
      prepMinutes: 20,
      method: "Rice Cooker",
      servings: 2,
      ingredients: ["nasi", "teri", "bawang", "cabai", "daun-bawang", "jahe-kunyit"],
      nutritionTags: ["Karbohidrat", "Protein & Kalsium", "Aromatik Nusantara"],
      isiPiringku: {
        karbohidrat: "Nasi aron berbumbu rempah",
        protein: "Ikan teri goreng/sangrai",
        seratVitamin: "Daun bawang, bawang, cabai & serai"
      },
      kcal: 420,
      wasteSavedGrams: 290,
      moneySavedRp: 13000,
      steps: [
        "Tumis atau sangrai sebentar bawang merah, bawang putih, cabai utuh, serai memar, dan ikan teri.",
        "Campurkan tumisan beserta sedikit air kaldu dengan beras atau nasi aron di panci rice cooker.",
        "Tekan tombol Cook dan masak hingga matang beraroma harum.",
        "Aduk bersama irisan daun bawang sebelum disajikan hangat."
      ]
    },
    {
      id: "rc-8",
      title: "Orak-Arik Telur Tauge Sawi & Tahu",
      cookbookId: "isi-piringku",
      cookbookTitle: "Panduan Isi Piringku",
      cookbookNote: "Adaptasi menu seimbang Isi Piringku: separuh piring sayur tauge sawi, seperempat protein, seperempat karbohidrat",
      prepTime: "10 menit",
      prepMinutes: 10,
      method: "Teflon",
      servings: 1,
      ingredients: ["telur", "tahu", "tauge", "sawi", "bawang", "nasi"],
      nutritionTags: ["Protein Ganda", "Vitamin C & Folat", "Isi Piringku Seimbang"],
      isiPiringku: {
        karbohidrat: "1 porsi nasi hangat (±120g)",
        protein: "Telur orak-arik + tahu dadu",
        seratVitamin: "Tauge segar & sawi hijau (±150g)"
      },
      kcal: 380,
      wasteSavedGrams: 260,
      moneySavedRp: 12000,
      steps: [
        "Potong tahu dadu kecil dan goreng sebentar di teflon lalu sisihkan di pinggir.",
        "Tumis bawang putih, masukkan telur dan buat orak-arik kasar.",
        "Masukkan potongan sawi hijau dan tauge yang sudah dicuci bersih.",
        "Bumbui garam, merica, dan sedikit kecap asin, aduk cepat 1 menit lalu santap bersama nasi."
      ]
    },
    {
      id: "rc-9",
      title: "Nasi Tim Ayam Wortel Rice Cooker",
      cookbookId: "isi-piringku",
      cookbookTitle: "Panduan Isi Piringku",
      cookbookNote: "Adaptasi menu lunak bergizi Isi Piringku untuk pemulihan tenaga kuliah padat",
      prepTime: "18 menit",
      prepMinutes: 18,
      method: "Rice Cooker",
      servings: 1,
      ingredients: ["nasi", "ayam", "wortel", "daun-bawang", "bawang", "jahe-kunyit"],
      nutritionTags: ["Karbohidrat", "Protein Ayam", "Vitamin A"],
      isiPiringku: {
        karbohidrat: "Nasi sisa dikukus lunak",
        protein: "Ayam suwir kukus bumbu jahe",
        seratVitamin: "Wortel dadu kecil & daun bawang"
      },
      kcal: 410,
      wasteSavedGrams: 300,
      moneySavedRp: 14500,
      steps: [
        "Campurkan nasi sisa dengan 60 ml air hangat, potongan wortel kecil, dan sedikit jahe parut di mangkuk tahan panas.",
        "Susun suwiran ayam sisa di dasar mangkuk agar meresap kaldu.",
        "Kukus di atas saringan rice cooker atau langsung mode Cook selama 12-15 menit.",
        "Taburi irisan daun bawang sebelum disajikan hangat."
      ]
    },
    {
      id: "rc-10",
      title: "Sup Telur Tomat Labu Siam Rice Cooker",
      cookbookId: "isi-piringku",
      cookbookTitle: "Panduan Isi Piringku",
      cookbookNote: "Adaptasi sayur berkuah tinggi serat dan hidrasi dari Pedoman Gizi Seimbang Kemenkes",
      prepTime: "12 menit",
      prepMinutes: 12,
      method: "Rice Cooker",
      servings: 2,
      ingredients: ["telur", "tomat", "labu-siam", "wortel", "daun-bawang", "bawang"],
      nutritionTags: ["Rendah Kalori", "Serat & Antioksidan", "Hidrasi Hangat"],
      isiPiringku: {
        karbohidrat: "Dapat dipadukan dengan nasi atau kentang",
        protein: "Serabut 2 butir telur dalam kuah",
        seratVitamin: "Labu siam, wortel, tomat & daun bawang"
      },
      kcal: 240,
      wasteSavedGrams: 270,
      moneySavedRp: 10500,
      steps: [
        "Didihkan 400 ml air di rice cooker mode Cook bersama bawang putih geprek.",
        "Masukkan potongan labu siam, wortel tipis, dan tomat hingga empuk.",
        "Tuang kocokan telur perlahan sambil diaduk memutar membentuk serabut lembut.",
        "Bumbui garam lada dan taburi daun bawang sebelum diangkat."
      ]
    },
    {
      id: "rc-11",
      title: "Bubur Oat Pisang Santan Rice Cooker",
      cookbookId: "isi-piringku",
      cookbookTitle: "Panduan Isi Piringku",
      cookbookNote: "Adaptasi sarapan serat larut dan lemak sehat lokal dengan pisang matang alami",
      prepTime: "10 menit",
      prepMinutes: 10,
      method: "Rice Cooker",
      servings: 1,
      ingredients: ["oat", "pisang", "santan", "kacang-tanah"],
      nutritionTags: ["Serat Larut Oat", "Kalium Buah", "Protein Nabati"],
      isiPiringku: {
        karbohidrat: "Oatmeal tinggi serat larut",
        protein: "Taburan kacang tanah sangrai",
        seratVitamin: "Pisang matang tanpa gula tambahan"
      },
      kcal: 360,
      wasteSavedGrams: 210,
      moneySavedRp: 11000,
      steps: [
        "Masak oatmeal dengan air di rice cooker mode Cook selama 4-5 menit sambil diaduk.",
        "Tambahkan santan encer atau susu cair dan sejumput garam hingga mengental.",
        "Lumatkan sebagian pisang matang ke dalam bubur sebagai pemanis alami.",
        "Sajikan dengan irisan sisa pisang dan kacang tanah sangrai cincang."
      ]
    },
    {
      id: "rc-12",
      title: "Sayur Bening Bayam Jagung Rice Cooker",
      cookbookId: "mustika-rasa",
      cookbookTitle: "Mustika Rasa (1967)",
      cookbookNote: "Adaptasi Sayur Bening Bayam klasik Mustika Rasa tanpa minyak dan kaya zat besi",
      prepTime: "10 menit",
      prepMinutes: 10,
      method: "Rice Cooker",
      servings: 2,
      ingredients: ["bayam", "jagung", "tomat", "bawang", "tahu"],
      nutritionTags: ["Tanpa Minyak", "Zat Besi & Folat", "Protein Nabati"],
      isiPiringku: {
        karbohidrat: "Pipilan jagung manis (+ nasi opsional)",
        protein: "Potongan tahu putih rebus",
        seratVitamin: "Daun bayam muda & irisan tomat"
      },
      kcal: 220,
      wasteSavedGrams: 280,
      moneySavedRp: 9500,
      steps: [
        "Didihkan 400 ml air di rice cooker bersama irisan bawang merah dan jagung pipil/potong.",
        "Setelah jagung lunak (±5 menit), masukkan potongan tahu putih dan tomat.",
        "Masukkan daun bayam paling akhir, aduk 1 menit lalu cabut mode Cook ke Warm.",
        "Sajikan segera selagi hangat agar kandungan vitamin bayam terjaga."
      ]
    },
    {
      id: "rc-13",
      title: "Tumis Terong Sosis & Kacang Seimbang",
      cookbookId: "isi-piringku",
      cookbookTitle: "Panduan Isi Piringku",
      cookbookNote: "Adaptasi lauk-sayur satu wajan mengikuti komposisi 4 kelompok pangan Isi Piringku",
      prepTime: "12 menit",
      prepMinutes: 12,
      method: "Teflon",
      servings: 1,
      ingredients: ["terong", "sosis", "tomat", "timun", "bawang", "cabai", "kecap", "nasi"],
      nutritionTags: ["Isi Piringku", "Protein Praktis", "Serat Antosianin"],
      isiPiringku: {
        karbohidrat: "1 porsi nasi sisa hangat",
        protein: "Irisan sosis/kornet tumis",
        seratVitamin: "Terong ungu, tomat & lalapan timun"
      },
      kcal: 430,
      wasteSavedGrams: 260,
      moneySavedRp: 12500,
      steps: [
        "Belah dan potong serong terong ungu yang mulai layu, lalu panggang sebentar di teflon.",
        "Tumis bawang, cabai, dan irisan sosis/kornet hingga kecokelatan.",
        "Masukkan tomat, terong, dan kecap manis dengan sedikit air hingga bumbu mengental.",
        "Sajikan bersama nasi hangat dan irisan timun segar."
      ]
    },
    {
      id: "rc-14",
      title: "Kolak Singkong Pisang Santan Rice Cooker",
      cookbookId: "isi-piringku",
      cookbookTitle: "Panduan Isi Piringku",
      cookbookNote: "Adaptasi kudapan energi pangan lokal non-beras (umbi & buah matang) ramah kantong",
      prepTime: "18 menit",
      prepMinutes: 18,
      method: "Rice Cooker",
      servings: 2,
      ingredients: ["singkong", "pisang", "santan", "jahe-kunyit"],
      nutritionTags: ["Pangan Lokal Non-Beras", "Energi Umbi", "Kalium Buah"],
      isiPiringku: {
        karbohidrat: "Potongan singkong atau ubi empuk",
        protein: "Pelengkap kuah santan hangat",
        seratVitamin: "Pisang kematangan & jahe memar"
      },
      kcal: 330,
      wasteSavedGrams: 290,
      moneySavedRp: 10000,
      steps: [
        "Kupas dan potong dadu singkong atau ubi, rebus bersama air dan jahe memar di rice cooker hingga empuk.",
        "Masukkan irisan pisang kematangan yang memberi rasa manis alami.",
        "Tuang santan encer dan sejumput garam, aduk perlahan selama 3 menit di mode Cook.",
        "Sajikan hangat sebagai penyelamat pisang terlalu matang dan umbi sisa."
      ]
    }
  ],

  STORAGE_TIPS: [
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
  ],

  ISLAMIC_VALUES: [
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
  ],

  QUICK_POLL_QUESTIONS: [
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
  ]
};
