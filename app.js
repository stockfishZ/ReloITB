(function () {
  "use strict";

  var DATA = window.RELOITB_DATA;
  if (!DATA) return;

  var STORAGE_KEY = "reloitb_wi2011_v4";
  var NOTIF_STORAGE_KEY = "reloitb_provider_notifs_v2";
  var NOTIF_SEEN_KEY = "reloitb_provider_notifs_seen_v2";
  var DEVICE_KEY = "reloitb_device_id";
  var COOK_COOLDOWN_MS = 15000;

  var DEFAULT_GRAMS_BY_CATEGORY = {
    "Makanan Matang": 350,
    Snack: 220,
    "Bahan Segar": 500
  };

  var ICONS = {
    clock:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    pin:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    verified:
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m9 12 2 2 4-4"/></svg>',
    locate:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>',
    share:
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></svg>',
    utensils:
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>',
    book:
      '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/></svg>',
    message:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>',
    check:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    x:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    external:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></svg>',
    bell:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
    chevronsRight:
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 17 5-5-5-5"/><path d="m13 17 5-5-5-5"/></svg>'
  };

  var HERO_DOODLES = {
    surplus:
      '<svg width="292" height="196" viewBox="0 0 292 196" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M38 112 C28 66, 76 28, 142 30 C216 32, 266 64, 258 116 C250 158, 198 176, 138 174 C76 172, 46 150, 38 112 Z" fill="#fbf9ca"/>' +
      '<ellipse cx="148" cy="166" rx="98" ry="12" fill="#e8e5c5"/>' +
      '<path d="M62 72 C52 50, 68 34, 86 44 C94 50, 102 64, 104 82 L74 88 Z" fill="#e6b877" stroke="#263020" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M64 58 L76 54 M70 68 L83 63" stroke="#263020" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M98 62 C88 38, 102 22, 118 32 C126 38, 124 54, 116 66 Z" fill="#9cb687" stroke="#263020" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M116 64 C112 42, 128 28, 140 38 C148 46, 140 60, 128 68 Z" fill="#7b9268" stroke="#263020" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="90,56 172,56 176,164 86,164" fill="#dfb581" stroke="#263020" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="172,56 202,68 206,154 176,164" fill="#c79458" stroke="#263020" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M188 102 L192 158 M174 58 L190 102 L202 70" stroke="#263020" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<rect x="86" y="42" width="90" height="22" rx="4" fill="#edd1a6" stroke="#263020" stroke-width="2"/>' +
      '<path d="M176 46 L194 56 L192 66 L176 62 Z" fill="#d3a166" stroke="#263020" stroke-width="2" stroke-linejoin="round"/>' +
      '<circle cx="131" cy="112" r="21" fill="#f2f098" stroke="#263020" stroke-width="2"/>' +
      '<path d="M127 121 C124 112, 128 103, 138 101 C140 111, 135 119, 127 121 Z" fill="#7b9268" stroke="#263020" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<path d="M126 122 L134 108" stroke="#263020" stroke-width="1.6" stroke-linecap="round"/>' +
      '<rect x="190" y="124" width="56" height="40" rx="8" fill="#f2f098" stroke="#263020" stroke-width="2"/>' +
      '<rect x="188" y="118" width="60" height="12" rx="5" fill="#9cb687" stroke="#263020" stroke-width="2"/>' +
      '<line x1="202" y1="142" x2="232" y2="142" stroke="#263020" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="52" cy="116" r="4" fill="#9cb687" stroke="#263020" stroke-width="1.6"/>' +
      '<path d="M236 62 L242 54 M244 70 L252 66 M232 54 L234 46" stroke="#7b9268" stroke-width="2" stroke-linecap="round"/>' +
      "</svg>",
    recipes:
      '<svg width="292" height="196" viewBox="0 0 292 196" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M32 108 C24 58, 78 24, 152 28 C224 32, 268 68, 262 118 C254 162, 198 176, 138 174 C76 172, 40 150, 32 108 Z" fill="#fbf9ca"/>' +
      '<ellipse cx="148" cy="166" rx="106" ry="12" fill="#e8e5c5"/>' +
      '<circle cx="76" cy="84" r="40" fill="#ffffff" stroke="#263020" stroke-width="2"/>' +
      '<circle cx="76" cy="84" r="30" fill="#e3825c" stroke="#263020" stroke-width="1.8"/>' +
      '<path d="M62 82 C68 74, 80 76, 86 84 C78 90, 68 90, 62 82 Z" fill="#f2f098" stroke="#263020" stroke-width="1.5"/>' +
      '<circle cx="88" cy="74" r="4" fill="#7b9268" stroke="#263020" stroke-width="1.4"/>' +
      '<circle cx="64" cy="96" r="4" fill="#9cb687" stroke="#263020" stroke-width="1.4"/>' +
      '<path d="M64 36 C60 28, 68 24, 64 16 M80 34 C76 26, 84 22, 80 14" stroke="#7b9268" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="218" cy="88" r="38" fill="#ffffff" stroke="#263020" stroke-width="2"/>' +
      '<circle cx="218" cy="88" r="28" fill="#fdfcf4" stroke="#263020" stroke-width="1.6"/>' +
      '<rect x="200" y="72" width="24" height="20" rx="5" fill="#e6b877" stroke="#263020" stroke-width="1.8"/>' +
      '<circle cx="226" cy="94" r="8" fill="#f2f098" stroke="#263020" stroke-width="1.6"/>' +
      '<circle cx="214" cy="100" r="7" fill="#f2f098" stroke="#263020" stroke-width="1.6"/>' +
      '<circle cx="232" cy="76" r="6" fill="#9cb687" stroke="#263020" stroke-width="1.5"/>' +
      '<circle cx="148" cy="114" r="56" fill="#ffffff" stroke="#263020" stroke-width="2.2"/>' +
      '<circle cx="148" cy="114" r="46" fill="#fdfcf4" stroke="#7b9268" stroke-width="1.8"/>' +
      '<path d="M126 116 C110 110, 108 88, 124 80 C138 74, 152 84, 146 98 Z" fill="#e0a458" stroke="#263020" stroke-width="1.8"/>' +
      '<path d="M150 82 C164 72, 186 82, 184 98 C182 112, 162 114, 152 102 Z" fill="#ffffff" stroke="#263020" stroke-width="1.8"/>' +
      '<circle cx="169" cy="94" r="8" fill="#f2d04e" stroke="#263020" stroke-width="1.6"/>' +
      '<path d="M116 128 C122 146, 150 156, 170 144 C178 138, 174 126, 158 124 Z" fill="#7b9268" stroke="#263020" stroke-width="1.8"/>' +
      '<circle cx="136" cy="138" r="6" fill="#9cb687" stroke="#263020" stroke-width="1.4"/>' +
      '<circle cx="176" cy="124" r="9" fill="#d8634a" stroke="#263020" stroke-width="1.6"/>' +
      '<circle cx="148" cy="112" r="22" fill="#fbf9ca" stroke="#263020" stroke-width="2"/>' +
      '<circle cx="144" cy="106" r="2" fill="#b87c42"/>' +
      '<circle cx="153" cy="110" r="2" fill="#b87c42"/>' +
      '<circle cx="147" cy="117" r="2" fill="#b87c42"/>' +
      "</svg>",
    education:
      '<svg width="292" height="196" viewBox="0 0 292 196" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M38 112 C28 62, 80 26, 152 28 C220 30, 264 66, 256 116 C248 158, 198 176, 138 174 C76 172, 46 150, 38 112 Z" fill="#fbf9ca"/>' +
      '<ellipse cx="148" cy="166" rx="98" ry="12" fill="#e8e5c5"/>' +
      '<rect x="54" y="60" width="74" height="98" rx="14" fill="#e9f1e4" stroke="#263020" stroke-width="2"/>' +
      '<rect x="50" y="46" width="82" height="18" rx="6" fill="#7b9268" stroke="#263020" stroke-width="2"/>' +
      '<line x1="66" y1="50" x2="66" y2="60" stroke="#263020" stroke-width="1.6"/>' +
      '<line x1="82" y1="50" x2="82" y2="60" stroke="#263020" stroke-width="1.6"/>' +
      '<line x1="98" y1="50" x2="98" y2="60" stroke="#263020" stroke-width="1.6"/>' +
      '<line x1="114" y1="50" x2="114" y2="60" stroke="#263020" stroke-width="1.6"/>' +
      '<circle cx="80" cy="122" r="14" fill="#9cb687" stroke="#263020" stroke-width="1.8"/>' +
      '<circle cx="104" cy="132" r="12" fill="#7b9268" stroke="#263020" stroke-width="1.8"/>' +
      '<circle cx="96" cy="102" r="12" fill="#f2f098" stroke="#263020" stroke-width="1.8"/>' +
      '<rect x="66" y="76" width="8" height="30" rx="4" fill="#ffffff"/>' +
      '<rect x="164" y="42" width="74" height="44" rx="10" fill="#f2f098" stroke="#263020" stroke-width="2"/>' +
      '<circle cx="182" cy="64" r="9" fill="#9cb687" stroke="#263020" stroke-width="1.8"/>' +
      '<path d="M178 64 L181 67 L187 61" stroke="#263020" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<line x1="198" y1="58" x2="226" y2="58" stroke="#263020" stroke-width="2" stroke-linecap="round"/>' +
      '<line x1="198" y1="70" x2="220" y2="70" stroke="#263020" stroke-width="2" stroke-linecap="round"/>' +
      '<rect x="116" y="96" width="128" height="68" rx="8" fill="#7b9268" stroke="#263020" stroke-width="2"/>' +
      '<rect x="122" y="90" width="58" height="66" rx="4" fill="#ffffff" stroke="#263020" stroke-width="2"/>' +
      '<rect x="180" y="90" width="58" height="66" rx="4" fill="#fdfcf4" stroke="#263020" stroke-width="2"/>' +
      '<line x1="132" y1="108" x2="168" y2="108" stroke="#9cb687" stroke-width="2.4" stroke-linecap="round"/>' +
      '<line x1="132" y1="120" x2="164" y2="120" stroke="#9cb687" stroke-width="2.4" stroke-linecap="round"/>' +
      '<line x1="132" y1="132" x2="158" y2="132" stroke="#9cb687" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M196 130 C192 118, 200 106, 214 104 C216 118, 208 128, 196 130 Z" fill="#9cb687" stroke="#263020" stroke-width="1.8"/>' +
      '<path d="M194 132 L206 114" stroke="#263020" stroke-width="1.8" stroke-linecap="round"/>' +
      "</svg>"
  };

  var TAB_COPY = {
    surplus: {
      context: "Area ITB Ganesha, Salman, Tamansari, dan Ganyang",
      headline: "Selamatkan pangan layak sebelum terbuang",
      body: "Tebus murah atau ambil gratis stok pangan berlebih yang belum tersentuh konsumen dari kantin, bakery, warung, dan acara kampus.",
      primaryLabel: "Bagikan Makanan",
      secondaryLabel: "QR Uji Lapangan"
    },
    recipes: {
      context: "Panduan Isi Piringku untuk dapur kos",
      headline: "Olah bahan sisa menjadi menu seimbang",
      body: "Pilih bahan yang tersisa di kulkas atau kamar kos, lalu cocokan dengan resep cepat teflon dan rice cooker beserta estimasi gizi dan hematnya.",
      primaryLabel: "Lihat Berbagi Pangan",
      secondaryLabel: "Panduan Umur Simpan"
    },
    education: {
      context: "Edukasi umur simpan dan nilai anti-israf WI2011",
      headline: "Simpan lebih awet, jaga amanah rezeki",
      body: "Kenali tanda pangan masih layak simpan, pahami landasan etika Islam terhadap pemborosan pangan, dan isi jajak pendapat kampus.",
      primaryLabel: "Jelajahi Surplus",
      secondaryLabel: "Cari Resep Sisa"
    }
  };

  var runtime = {
    backendBase: null,
    netlifyCloud: false,
    cloudImpact: null,
    sseSource: null,
    isLive: false,
    activeTab: "surplus",
    surplusSearch: "",
    surplusCategory: "Semua",
    priceType: "all",
    availableOnly: true,
    selectedIngredients: [],
    ingredientQuery: "",
    ingredientDropdownOpen: false,
    recipeMethod: "Semua Alat",
    recipeCookbook: "all",
    recipeSearch: "",
    storageQuery: "",
    activeClaimPostId: null,
    activeRecipeId: null,
    activeRecipeCooked: false,
    pendingPostPhotoUrl: null,
    pendingPostCoords: { lat: null, lng: null },
    unlockedPin: null,
    toastTimer: null,
    config: clone(DATA.CONFIG),
    posts: [],
    claims: [],
    ingredients: clone(DATA.INGREDIENTS),
    recipes: clone(DATA.RECIPES),
    cookLogs: [],
    storageTips: clone(DATA.STORAGE_TIPS),
    islamicValues: clone(DATA.ISLAMIC_VALUES),
    polls: [],
    impact: null,
    pollVotesLocal: {},
    notifications: [],
    seenNotificationIds: {},
    notifChannel: null,
    notifPollTimer: null
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatRupiah(amount) {
    return "Rp " + Math.round(Number(amount || 0)).toLocaleString("id-ID");
  }

  function formatWeightKg(grams) {
    var kg = Number(grams || 0) / 1000;
    return kg.toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " kg";
  }

  function formatShortTime(iso) {
    try {
      return new Date(iso).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    } catch (_e) {
      return "";
    }
  }

  function formatUploadedAgo(iso) {
    if (!iso) return "Baru saja diunggah";
    var ts = new Date(iso).getTime();
    if (!isFinite(ts)) return "Baru saja diunggah";
    var diffMin = Math.max(0, Math.floor((Date.now() - ts) / 60000));
    if (diffMin < 1) return "Baru saja diunggah";
    if (diffMin < 60) return "Diunggah " + diffMin + " menit lalu";
    var diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return "Diunggah " + diffHr + " jam lalu";
    try {
      return (
        "Diunggah " +
        new Date(ts).toLocaleDateString("id-ID", { day: "numeric", month: "short" }) +
        " • " +
        formatShortTime(iso)
      );
    } catch (_e) {
      return "Diunggah " + Math.floor(diffHr / 24) + " hari lalu";
    }
  }

  function parseLatLngFromString(raw) {
    var text = String(raw || "").trim();
    if (!text) return null;
    var match =
      text.match(/@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/) ||
      text.match(/[?&](?:q|query|ll)=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/) ||
      text.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
    if (!match) return null;
    var lat = Number(match[1]);
    var lng = Number(match[2]);
    if (!isFinite(lat) || !isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return null;
    }
    return { lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) };
  }

  function buildGoogleMapsUrl(target) {
    var obj = target || {};
    if (obj.mapsUrl && /^https?:\/\//i.test(String(obj.mapsUrl).trim())) {
      return String(obj.mapsUrl).trim();
    }
    if (isFinite(Number(obj.latitude)) && isFinite(Number(obj.longitude)) && obj.latitude !== null && obj.longitude !== null) {
      return (
        "https://www.google.com/maps/search/?api=1&query=" +
        Number(obj.latitude) +
        "," +
        Number(obj.longitude)
      );
    }
    var locQuery = String(obj.location || "ITB Ganesha, Bandung").trim();
    if (locQuery.toLowerCase().indexOf("bandung") === -1) locQuery += ", Bandung";
    return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(locQuery);
  }

  function buildGoogleMapsEmbedUrl(target) {
    var obj = target || {};
    var lat = obj.latitude !== null && obj.latitude !== undefined ? Number(obj.latitude) : NaN;
    var lng = obj.longitude !== null && obj.longitude !== undefined ? Number(obj.longitude) : NaN;
    if (!isFinite(lat) || !isFinite(lng)) {
      var parsed = parseLatLngFromString(obj.mapsUrl);
      if (parsed) {
        lat = parsed.lat;
        lng = parsed.lng;
      }
    }
    if (isFinite(lat) && isFinite(lng)) {
      return "https://maps.google.com/maps?q=" + lat + "," + lng + "&z=17&output=embed";
    }
    var locQuery = String(obj.location || "ITB Ganesha, Bandung").trim();
    if (locQuery.toLowerCase().indexOf("bandung") === -1) locQuery += ", Bandung";
    return "https://maps.google.com/maps?q=" + encodeURIComponent(locQuery) + "&z=16&output=embed";
  }

  function renderMapPinCardHtml(target, compact) {
    var mapsUrl = buildGoogleMapsUrl(target);
    var coords =
      target && target.latitude != null && target.longitude != null
        ? Number(target.latitude).toFixed(5) + ", " + Number(target.longitude).toFixed(5)
        : "Area ITB / Bandung";
    var frameHtml = compact
      ? ""
      : '<iframe class="map-embed-frame" src="' +
        escapeHtml(buildGoogleMapsEmbedUrl(target)) +
        '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Peta titik pengambilan pangan"></iframe>';
    return (
      '<div class="map-pin-card">' +
      '<div class="map-pin-head">' +
      '<span style="display:inline-flex;align-items:center;gap:6px">' +
      ICONS.pin +
      "<span>Titik Lokasi Pangan</span></span>" +
      '<span class="map-pin-coords">' +
      escapeHtml(coords) +
      "</span>" +
      "</div>" +
      frameHtml +
      '<a href="' +
      escapeHtml(mapsUrl) +
      '" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm map-open-btn">' +
      "<span>Buka Titik di Google Maps</span>" +
      ICONS.external +
      "</a>" +
      "</div>"
    );
  }

  function getOrCreateDeviceId() {
    var id = "";
    try {
      id = localStorage.getItem(DEVICE_KEY) || "";
    } catch (_e) {
      id = "";
    }
    if (!id || !/^[a-zA-Z0-9_-]{8,64}$/.test(id)) {
      id = "dev-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
      try {
        localStorage.setItem(DEVICE_KEY, id);
      } catch (_e) {
        // Ignore storage error
      }
    }
    return id;
  }

  function normalizeIndonesianPhone(raw) {
    var digits = String(raw || "").replace(/\D/g, "");
    if (!digits) return null;
    if (digits.charAt(0) === "0") {
      digits = "62" + digits.slice(1);
    } else if (digits.charAt(0) === "8") {
      digits = "62" + digits;
    }
    if (!/^62[0-9]{8,13}$/.test(digits)) return null;
    return digits;
  }

  function buildClaimWhatsappUrl(params) {
    var lines = [
      "Halo, saya *" + params.userName + "* ingin konfirmasi klaim ReloITB:",
      "• Kode Klaim: *" + params.code + "*",
      "• Menu: " + params.title,
      "• Jumlah: " + params.portions + " porsi",
      "• Jam Ambil: " + params.pickupWindow
    ];
    if (params.note && params.note.trim().length > 0) {
      lines.push("• Catatan: " + params.note.trim());
    }
    lines.push("Terima kasih sudah berbagi pangan");
    return "https://wa.me/" + params.whatsapp + "?text=" + encodeURIComponent(lines.join("\n"));
  }

  function buildSurplusShareUrl(post) {
    var priceLabel =
      post.priceType === "gratis"
        ? "GRATIS (Rp 0)"
        : "Tebus Murah " + formatRupiah(post.priceAmount);
    var appUrl = getShareTargetUrl();
    var text = [
      "[ReloITB] Ada stok pangan berlebih sekitar kampus",
      "*" + post.title + "* — " + post.vendor,
      "• Harga: " + priceLabel,
      "• Sisa: " + post.portionsLeft + " porsi",
      "• Ambil: " + post.pickupWindow,
      "• Lokasi: " + post.location,
      "• Peta: " + buildGoogleMapsUrl(post),
      "Klaim sekarang di: " + appUrl
    ].join("\n");
    return "https://wa.me/?text=" + encodeURIComponent(text);
  }

  function buildRecipeShareUrl(recipe) {
    var appUrl = getShareTargetUrl();
    var text = [
      "[ReloITB — Olahan Sisa & Gizi]",
      "Yuk olah bahan sisa jadi *" + recipe.title + "* (" + recipe.method + ", " + recipe.prepTime + ")",
      "• Estimasi energi: " + recipe.kcal + " kcal",
      "• Selamatkan ~" + recipe.wasteSavedGrams + "g pangan dari terbuang",
      "Lihat resepnya di: " + appUrl
    ].join("\n");
    return "https://wa.me/?text=" + encodeURIComponent(text);
  }

  function getShareTargetUrl() {
    if (window.location.protocol === "http:" || window.location.protocol === "https:") {
      return window.location.href.split("#")[0];
    }
    return runtime.config.publicAppUrl || "https://reloitb.itb.example.com";
  }

  function showToast(message) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.remove("is-hidden");
    if (runtime.toastTimer) {
      clearTimeout(runtime.toastTimer);
    }
    runtime.toastTimer = setTimeout(function () {
      el.classList.add("is-hidden");
    }, 3200);
  }

  // --- LocalStorage State Helpers ---
  function createDefaultLocalState() {
    return {
      posts: clone(DATA.SURPLUS_POSTS),
      claims: [],
      cookLogs: [],
      selectedIngredients: [],
      pollVotes: {},
      googleFormUrl: DATA.CONFIG.googleFormUrl
    };
  }

  function loadLocalState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultLocalState();
      var parsed = JSON.parse(raw);
      return {
        posts: Array.isArray(parsed.posts) ? parsed.posts : clone(DATA.SURPLUS_POSTS),
        claims: Array.isArray(parsed.claims) ? parsed.claims : [],
        cookLogs: Array.isArray(parsed.cookLogs) ? parsed.cookLogs : [],
        selectedIngredients: Array.isArray(parsed.selectedIngredients) ? parsed.selectedIngredients : [],
        pollVotes: parsed.pollVotes && typeof parsed.pollVotes === "object" ? parsed.pollVotes : {},
        googleFormUrl: parsed.googleFormUrl || DATA.CONFIG.googleFormUrl
      };
    } catch (_e) {
      return createDefaultLocalState();
    }
  }

  function saveLocalState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          posts: runtime.posts,
          claims: runtime.claims,
          cookLogs: runtime.cookLogs,
          selectedIngredients: runtime.selectedIngredients,
          pollVotes: runtime.pollVotesLocal,
          googleFormUrl: runtime.config.googleFormUrl
        })
      );
    } catch (_e) {
      // Ignore storage quota errors
    }
  }

  function computeLocalImpact() {
    var base = DATA.CONFIG.baselineImpact;
    var claimPortions = 0;
    var claimGrams = 0;
    var claimMoney = 0;

    if (runtime.netlifyCloud && runtime.cloudImpact) {
      claimPortions = Number(runtime.cloudImpact.portionsSaved || 0);
      claimGrams = Number(runtime.cloudImpact.gramsSaved || 0);
      claimMoney = Number(runtime.cloudImpact.moneySavedRp || 0);
    } else {
      runtime.claims.forEach(function (c) {
        if (c.status !== "cancelled") {
          claimPortions += Number(c.portions || 0);
          claimGrams += Number(c.gramsSaved || 0);
          claimMoney += Number(c.moneySavedRp || 0);
        }
      });
    }

    var cookPortions = 0;
    var cookGrams = 0;
    var cookMoney = 0;
    runtime.cookLogs.forEach(function (l) {
      cookPortions += Number(l.servings || 1);
      cookGrams += Number(l.gramsSaved || 0);
      cookMoney += Number(l.moneySavedRp || 0);
    });

    var totalGrams = base.gramsSaved + claimGrams + cookGrams;
    return {
      portionsSaved: base.portionsSaved + claimPortions + cookPortions,
      gramsSaved: totalGrams,
      kgSaved: Number((totalGrams / 1000).toFixed(2)),
      moneySavedRp: base.moneySavedRp + claimMoney + cookMoney,
      breakdown: {
        baseline: clone(base),
        liveClaims: { portionsSaved: claimPortions, gramsSaved: claimGrams, moneySavedRp: claimMoney },
        liveCooking: { portionsSaved: cookPortions, gramsSaved: cookGrams, moneySavedRp: cookMoney }
      }
    };
  }

  function computeLocalPolls() {
    return DATA.QUICK_POLL_QUESTIONS.map(function (q) {
      var userChoice = runtime.pollVotesLocal[q.id] || null;
      var totalVotes = 0;
      var options = q.options.map(function (opt) {
        var live = userChoice === opt.id ? 1 : 0;
        var optTotal = opt.baseVotes + live;
        totalVotes += optTotal;
        return {
          id: opt.id,
          label: opt.label,
          baseVotes: opt.baseVotes,
          liveVotes: live,
          totalVotes: optTotal,
          percentage: 0
        };
      });
      options.forEach(function (opt) {
        opt.percentage = totalVotes > 0 ? Math.round((opt.totalVotes / totalVotes) * 100) : 0;
      });
      return {
        id: q.id,
        question: q.question,
        totalVotes: totalVotes,
        userVoteOptionId: userChoice,
        options: options
      };
    });
  }

  // --- API Helpers ---
  function apiFetch(path, options) {
    if (!runtime.backendBase) {
      return Promise.reject(new Error("OFFLINE"));
    }
    var opts = options || {};
    var headers = Object.assign(
      {
        "X-Device-Id": getOrCreateDeviceId()
      },
      opts.headers || {}
    );
    if (opts.body && !headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }
    if (opts.pin) {
      headers["X-Presenter-Pin"] = opts.pin;
    }

    return fetch(runtime.backendBase + path, {
      method: opts.method || "GET",
      headers: headers,
      body: opts.body,
      credentials: "include"
    }).then(function (resp) {
      var returnedId = resp.headers.get("X-Device-Id");
      if (returnedId && /^[a-zA-Z0-9_-]{8,64}$/.test(returnedId)) {
        try {
          localStorage.setItem(DEVICE_KEY, returnedId);
        } catch (_e) {
          // Ignore
        }
      }
      return resp
        .json()
        .catch(function () {
          return null;
        })
        .then(function (payload) {
          if (!resp.ok || !payload || !payload.ok) {
            var msg =
              payload && payload.error && payload.error.message
                ? payload.error.message
                : "Permintaan gagal (" + resp.status + ")";
            var err = new Error(msg);
            err.status = resp.status;
            throw err;
          }
          return payload.data;
        });
    });
  }

  function probeUrl(baseUrl) {
    return new Promise(function (resolve) {
      var done = false;
      var timer = setTimeout(function () {
        if (!done) {
          done = true;
          resolve(false);
        }
      }, 750);

      fetch(baseUrl + "/health", { method: "GET", credentials: "include" })
        .then(function (res) {
          if (done) return;
          done = true;
          clearTimeout(timer);
          resolve(res.ok);
        })
        .catch(function () {
          if (done) return;
          done = true;
          clearTimeout(timer);
          resolve(false);
        });
    });
  }

  function detectBackend() {
    var candidates = [];
    if (window.location.protocol === "http:" || window.location.protocol === "https:") {
      candidates.push("/api/v1");
      if (window.location.port !== "4000") {
        candidates.push("http://localhost:4000/api/v1");
      }
    } else {
      candidates.push("http://localhost:4000/api/v1");
    }

    return candidates.reduce(function (chain, candidate) {
      return chain.then(function (found) {
        if (found) return found;
        return probeUrl(candidate).then(function (ok) {
          return ok ? candidate : null;
        });
      });
    }, Promise.resolve(null));
  }

  function updateSyncUi(online) {
    runtime.isLive = online;
  }

  function connectSse() {
    if (!runtime.backendBase || typeof EventSource === "undefined") return;
    if (runtime.sseSource) {
      runtime.sseSource.close();
    }

    var source = new EventSource(runtime.backendBase + "/events", { withCredentials: true });
    runtime.sseSource = source;

    source.addEventListener("connected", function (ev) {
      updateSyncUi(true);
      try {
        var d = JSON.parse(ev.data);
        if (d && d.impact) {
          runtime.impact = d.impact;
          renderImpact();
        }
      } catch (_e) {
        // Ignore
      }
    });

    source.addEventListener("impact.updated", function (ev) {
      try {
        var d = JSON.parse(ev.data);
        if (d && d.impact) {
          runtime.impact = d.impact;
          renderImpact();
        }
      } catch (_e) {
        // Ignore
      }
    });

    function refreshPostsFromServer() {
      apiFetch("/surplus")
        .then(function (posts) {
          runtime.posts = posts;
          renderSurplusList();
        })
        .catch(function () {});
    }

    source.addEventListener("surplus.created", refreshPostsFromServer);
    source.addEventListener("surplus.updated", refreshPostsFromServer);
    source.addEventListener("surplus.deleted", refreshPostsFromServer);

    source.addEventListener("poll.voted", function (ev) {
      try {
        var d = JSON.parse(ev.data);
        if (d && Array.isArray(d.polls)) {
          runtime.polls = d.polls.map(function (incoming) {
            var existing = runtime.polls.find(function (p) {
              return p.id === incoming.id;
            });
            return Object.assign({}, incoming, {
              userVoteOptionId: existing ? existing.userVoteOptionId : null
            });
          });
          renderPolls();
        }
      } catch (_e) {
        // Ignore
      }
    });

    source.addEventListener("demo.reset", function () {
      bootstrapFromBackend();
    });

    source.onerror = function () {
      updateSyncUi(false);
    };
  }

  function bootstrapFromBackend() {
    return Promise.all([
      apiFetch("/config"),
      apiFetch("/impact"),
      apiFetch("/surplus"),
      apiFetch("/claims"),
      apiFetch("/ingredients"),
      apiFetch("/recipes"),
      apiFetch("/recipes/cook-logs"),
      apiFetch("/storage-tips"),
      apiFetch("/islamic-values"),
      apiFetch("/polls")
    ]).then(function (res) {
      runtime.config = res[0];
      runtime.impact = res[1];
      runtime.posts = res[2];
      runtime.claims = res[3];
      runtime.ingredients = res[4].items;
      runtime.recipes = res[5];
      runtime.cookLogs = res[6];
      runtime.storageTips = res[7];
      runtime.islamicValues = res[8];
      runtime.polls = res[9].polls;

      updateSyncUi(true);
      renderAll();
    });
  }

  // --- Rendering ---
  function renderImpact() {
    var imp = runtime.impact || computeLocalImpact();
    var pEl = document.getElementById("stat-portions");
    var wEl = document.getElementById("stat-weight");
    var dEl = document.getElementById("stat-live-delta");

    if (pEl) pEl.textContent = Number(imp.portionsSaved).toLocaleString("id-ID");
    if (wEl) wEl.textContent = formatWeightKg(imp.gramsSaved);
    if (dEl && imp.breakdown) {
      var delta =
        Number(imp.breakdown.liveClaims.portionsSaved || 0) +
        Number(imp.breakdown.liveCooking.portionsSaved || 0);
      dEl.textContent = "+" + delta + " baru";
    }
  }

  function renderIntro() {
    var copy = TAB_COPY[runtime.activeTab] || TAB_COPY.surplus;
    var ctx = document.getElementById("hero-context");
    var head = document.getElementById("hero-headline");
    var sub = document.getElementById("hero-subcopy");
    var pLabel = document.getElementById("btn-hero-primary-label");
    var sLabel = document.getElementById("btn-hero-secondary-label");
    var artEl = document.getElementById("hero-illustration");

    if (ctx) ctx.textContent = copy.context;
    if (head) head.textContent = copy.headline;
    if (sub) sub.textContent = copy.body;
    if (pLabel) pLabel.textContent = copy.primaryLabel;
    if (sLabel) sLabel.textContent = copy.secondaryLabel;
    if (artEl) artEl.innerHTML = HERO_DOODLES[runtime.activeTab] || HERO_DOODLES.surplus;
  }

  function getFilteredPosts() {
    var q = runtime.surplusSearch.trim().toLowerCase();
    return runtime.posts
      .filter(function (post) {
        if (post.status === "hidden") return false;
        if (runtime.surplusCategory !== "Semua" && post.category !== runtime.surplusCategory) {
          return false;
        }
        if (runtime.priceType !== "all" && post.priceType !== runtime.priceType) {
          return false;
        }
        if (runtime.availableOnly && Number(post.portionsLeft) <= 0) {
          return false;
        }
        if (q) {
          var hay = [post.title, post.vendor, post.location, post.description]
            .join(" ")
            .toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      })
      .sort(function (a, b) {
        var aAvail = a.portionsLeft > 0 ? 0 : 1;
        var bAvail = b.portionsLeft > 0 ? 0 : 1;
        return aAvail - bAvail;
      });
  }

  function renderSurplusList() {
    var container = document.getElementById("surplus-list");
    var countEl = document.getElementById("surplus-count-label");
    if (!container || !countEl) return;

    var posts = getFilteredPosts();
    countEl.textContent = posts.length + " penawaran";

    if (posts.length === 0) {
      container.innerHTML =
        '<div class="empty-state">' +
        "<p>Belum ada penawaran yang cocok dengan filter saat ini</p>" +
        '<button type="button" class="btn btn-secondary" id="btn-reset-surplus-filter">Tampilkan semua penawaran</button>' +
        "</div>";
      var btnReset = document.getElementById("btn-reset-surplus-filter");
      if (btnReset) {
        btnReset.addEventListener("click", function () {
          runtime.surplusSearch = "";
          runtime.surplusCategory = "Semua";
          runtime.priceType = "all";
          runtime.availableOnly = false;
          var searchInput = document.getElementById("surplus-search");
          var availToggle = document.getElementById("filter-available-only");
          if (searchInput) searchInput.value = "";
          if (availToggle) availToggle.checked = false;
          syncFilterChips("#surplus-category-chips", "data-category", "Semua");
          syncFilterChips("#surplus-price-chips", "data-price", "all");
          renderSurplusList();
        });
      }
      return;
    }

    container.innerHTML = posts
      .map(function (post) {
        var soldOut = Number(post.portionsLeft) <= 0;
        var isGratis = post.priceType === "gratis";
        var priceClass = isGratis ? "is-gratis" : "is-tebus";
        var amountText = isGratis ? "Gratis" : formatRupiah(post.priceAmount);
        var schemeText = isGratis ? "Rp 0 • Bebas Biaya" : "Tebus Murah";
        var retailValue = Number(post.estimatedRetailValueRp || 18000);
        var savings =
          typeof post.savingsPerPortionRp === "number"
            ? post.savingsPerPortionRp
            : Math.max(
                0,
                retailValue - (!isGratis ? Number(post.priceAmount || 0) : 0)
              );
        var shareUrl = post.shareWhatsappUrl || buildSurplusShareUrl(post);
        var verifiedBadgeHtml = post.isCampusEvent
          ? '<span class="verified-event-badge" title="Event Kampus ITB Terverifikasi">' +
            ICONS.verified +
            "<span>Event Kampus</span></span>"
          : "";
        var uploadedText = formatUploadedAgo(post.createdAt);
        var photoHtml = post.photoUrl
          ? '<div class="surplus-photo-wrap"><img class="surplus-photo" src="' +
            escapeHtml(post.photoUrl) +
            '" alt="' +
            escapeHtml(post.title) +
            '" loading="lazy" /></div>'
          : "";

        return (
          '<article class="surplus-card ' +
          (soldOut ? "is-soldout" : "") +
          '">' +
          "<div>" +
          '<div class="card-top-meta">' +
          '<span class="category-tag"><span class="status-dot" aria-hidden="true"></span><span>' +
          escapeHtml(post.category) +
          "</span></span>" +
          verifiedBadgeHtml +
          "</div>" +
          '<div class="card-uploaded-meta">' +
          ICONS.clock +
          "<span>" +
          escapeHtml(uploadedText) +
          "</span>" +
          "</div>" +
          photoHtml +
          '<div class="price-callout ' +
          priceClass +
          '">' +
          '<div class="price-callout-main">' +
          '<span class="price-callout-amount">' +
          escapeHtml(amountText) +
          "</span>" +
          '<span class="price-callout-scheme">' +
          escapeHtml(schemeText) +
          "</span>" +
          "</div>" +
          '<div class="price-callout-compare">' +
          '<span class="price-callout-retail">' +
          escapeHtml(formatRupiah(retailValue)) +
          "</span>" +
          '<span class="price-callout-save">Hemat ' +
          escapeHtml(formatRupiah(savings)) +
          "</span>" +
          "</div>" +
          "</div>" +
          '<h3 class="card-title">' +
          escapeHtml(post.title) +
          "</h3>" +
          '<p class="card-vendor">' +
          escapeHtml(post.vendor) +
          "</p>" +
          '<p class="card-desc">' +
          escapeHtml(post.description) +
          "</p>" +
          "</div>" +
          '<div class="section-stack gap-12">' +
          '<div class="detail-list">' +
          '<div class="detail-row"><span class="detail-icon">' +
          ICONS.clock +
          "</span><span>Ambil: " +
          escapeHtml(post.pickupWindow) +
          "</span></div>" +
          '<div class="detail-row"><span class="detail-icon">' +
          ICONS.pin +
          "</span><span>" +
          escapeHtml(post.location) +
          "</span></div>" +
          "</div>" +
          '<div class="card-footer">' +
          '<div class="portions-meta">' +
          '<span class="portions-count">' +
          (soldOut ? "Habis" : post.portionsLeft + " dari " + post.totalPortions + " porsi") +
          "</span>" +
          '<span class="portions-sub">' +
          (isGratis ? "Ambil gratis di lokasi" : "Bayar langsung saat ambil") +
          "</span>" +
          "</div>" +
          '<div class="card-actions">' +
          '<a href="' +
          escapeHtml(shareUrl) +
          '" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-icon" title="Bagikan ke WhatsApp" aria-label="Bagikan ' +
          escapeHtml(post.title) +
          ' ke WhatsApp">' +
          ICONS.share +
          "</a>" +
          '<button type="button" class="btn btn-primary btn-claim-post" data-post-id="' +
          escapeHtml(post.id) +
          '" ' +
          (soldOut ? "disabled" : "") +
          ">" +
          (soldOut ? "Habis" : "Klaim Porsi") +
          "</button>" +
          "</div>" +
          "</div>" +
          "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  function renderClaims() {
    var section = document.getElementById("claimed-history-section");
    var listEl = document.getElementById("claimed-history-list");
    var countEl = document.getElementById("claims-count-label");
    if (!section || !listEl || !countEl) return;

    if (runtime.claims.length === 0) {
      section.classList.add("is-hidden");
      listEl.innerHTML = "";
      return;
    }

    section.classList.remove("is-hidden");
    countEl.textContent = runtime.claims.length + " catatan";

    var statusLabels = {
      active: "Menunggu diambil",
      picked_up: "Sudah diambil",
      cancelled: "Dibatalkan"
    };

    listEl.innerHTML = runtime.claims
      .map(function (claim) {
        var checklist = claim.pickupChecklist || runtime.config.pickupChecklist || [];
        var waUrl =
          claim.whatsappUrl ||
          buildClaimWhatsappUrl({
            whatsapp: claim.whatsapp,
            code: claim.code,
            title: claim.title,
            portions: claim.portions,
            pickupWindow: claim.pickupWindow,
            userName: claim.userName,
            note: claim.note
          });
        var statusText = statusLabels[claim.status] || "Menunggu diambil";

        var actionsHtml =
          claim.status === "active"
            ? '<div class="card-actions">' +
              '<button type="button" class="btn btn-ghost btn-claim-status" data-code="' +
              escapeHtml(claim.code) +
              '" data-next="cancelled">' +
              ICONS.x +
              "<span>Batal</span></button>" +
              "</div>"
            : "";

        var swipeHtml = renderSwipeConfirmHtml(claim);

        var claimPost = runtime.posts.find(function (p) {
          return p.id === claim.postId;
        });
        var mapsUrl = buildGoogleMapsUrl({
          mapsUrl: claim.mapsUrl || (claimPost && claimPost.mapsUrl),
          latitude: claim.latitude != null ? claim.latitude : claimPost && claimPost.latitude,
          longitude: claim.longitude != null ? claim.longitude : claimPost && claimPost.longitude,
          location: claim.location
        });

        return (
          '<article class="claim-slip">' +
          '<div class="claim-slip-top">' +
          '<span class="claim-code-pill">' +
          escapeHtml(claim.code) +
          "</span>" +
          '<span class="claim-status-label is-' +
          escapeHtml(claim.status || "active") +
          '">' +
          escapeHtml(statusText) +
          "</span>" +
          "</div>" +
          "<div>" +
          '<h3 style="font-size:16px;font-weight:600">' +
          escapeHtml(claim.title) +
          "</h3>" +
          '<p style="font-size:13px;color:var(--text-secondary)">' +
          escapeHtml(claim.vendor) +
          " • " +
          claim.portions +
          " porsi • " +
          escapeHtml(claim.userName) +
          " • " +
          escapeHtml(formatShortTime(claim.createdAt)) +
          "</p>" +
          "</div>" +
          '<div class="detail-list">' +
          '<div class="detail-row"><span class="detail-icon">' +
          ICONS.pin +
          "</span><span>" +
          escapeHtml(claim.location) +
          "</span></div>" +
          '<div class="detail-row"><span class="detail-icon">' +
          ICONS.clock +
          "</span><span>" +
          escapeHtml(claim.pickupWindow) +
          "</span></div>" +
          "</div>" +
          '<hr class="claim-divider" />' +
          '<ul class="checklist-mini">' +
          checklist
            .map(function (c) {
              return "<li>" + escapeHtml(c) + "</li>";
            })
            .join("") +
          "</ul>" +
          swipeHtml +
          '<div class="toolbar-row toolbar-between">' +
          '<div class="card-actions">' +
          '<a href="' +
          escapeHtml(waUrl) +
          '" target="_blank" rel="noopener noreferrer" class="btn btn-yuzu">' +
          ICONS.message +
          "<span>Konfirmasi WhatsApp</span>" +
          "</a>" +
          '<a href="' +
          escapeHtml(mapsUrl) +
          '" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">' +
          ICONS.pin +
          "<span>Google Maps</span>" +
          "</a>" +
          "</div>" +
          actionsHtml +
          "</div>" +
          "</article>"
        );
      })
      .join("");

    initSwipeConfirmHandlers(listEl);
  }

  function loadLocalNotifications() {
    try {
      var raw = localStorage.getItem(NOTIF_STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_e) {
      return [];
    }
  }

  function saveLocalNotifications() {
    try {
      localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(runtime.notifications.slice(0, 40)));
    } catch (_e) {
      // Ignore
    }
  }

  function loadSeenNotificationIds() {
    try {
      var raw = localStorage.getItem(NOTIF_SEEN_KEY);
      var parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (_e) {
      return {};
    }
  }

  function saveSeenNotificationIds() {
    try {
      localStorage.setItem(NOTIF_SEEN_KEY, JSON.stringify(runtime.seenNotificationIds));
    } catch (_e) {
      // Ignore
    }
  }

  function mergeNotifications(incoming) {
    if (!Array.isArray(incoming) || incoming.length === 0) return [];
    var existingMap = {};
    runtime.notifications.forEach(function (n) {
      existingMap[n.id || n.code] = true;
    });
    var added = [];
    incoming.forEach(function (item) {
      if (!item || !item.code) return;
      var k = item.id || item.code;
      if (!existingMap[k]) {
        existingMap[k] = true;
        runtime.notifications.push(item);
        added.push(item);
      }
    });
    if (added.length > 0) {
      runtime.notifications.sort(function (a, b) {
        return new Date(b.pickedUpAt || 0).getTime() - new Date(a.pickedUpAt || 0).getTime();
      });
      runtime.notifications = runtime.notifications.slice(0, 40);
      saveLocalNotifications();
    }
    return added;
  }

  function renderProviderNotifications() {
    var badge = document.getElementById("provider-notif-badge");
    var listEl = document.getElementById("provider-notif-list");
    var modeEl = document.getElementById("notif-mode-label");

    var unreadCount = 0;
    runtime.notifications.forEach(function (n) {
      if (!runtime.seenNotificationIds[n.id || n.code]) {
        unreadCount += 1;
      }
    });

    if (badge) {
      if (unreadCount > 0) {
        badge.textContent = unreadCount > 9 ? "9+" : String(unreadCount);
        badge.classList.remove("is-hidden");
      } else {
        badge.classList.add("is-hidden");
      }
    }

    if (modeEl) {
      modeEl.textContent =
        window.location.protocol === "http:" || window.location.protocol === "https:"
          ? "Notifikasi konfirmasi hanya dikirim eksklusif ke perangkat pengunggah penawaran"
          : "Notifikasi tersimpan lokal untuk penawaran yang dibagikan dari perangkat ini";
    }

    if (!listEl) return;
    if (runtime.notifications.length === 0) {
      listEl.innerHTML =
        '<div class="empty-state">' +
        "<p>Belum ada konfirmasi pengambilan untuk penawaran yang Anda bagikan dari perangkat ini.</p>" +
        "</div>";
      return;
    }

    listEl.innerHTML = runtime.notifications
      .map(function (n) {
        var unread = !runtime.seenNotificationIds[n.id || n.code];
        return (
          '<article class="notif-item ' +
          (unread ? "is-unread" : "") +
          '">' +
          '<div class="notif-item-head">' +
          '<span class="claim-code-pill">' +
          escapeHtml(n.code) +
          "</span>" +
          '<span class="mono-count">' +
          escapeHtml(formatUploadedAgo(n.pickedUpAt)) +
          "</span>" +
          "</div>" +
          '<div class="notif-item-title">' +
          escapeHtml(n.userName || "Mahasiswa / Warga") +
          " mengonfirmasi pengambilan " +
          Number(n.portions || 1) +
          " porsi</div>" +
          '<div class="notif-item-meta">' +
          escapeHtml(n.title) +
          " • " +
          escapeHtml(n.vendor || "Penyedia ReloITB") +
          "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  function markAllNotificationsRead() {
    runtime.notifications.forEach(function (n) {
      runtime.seenNotificationIds[n.id || n.code] = true;
    });
    saveSeenNotificationIds();
    renderProviderNotifications();
  }

  function netlifyBoardRequest(method, bodyObj) {
    var devId = getOrCreateDeviceId();
    var url = "/.netlify/functions/surplus-board?deviceId=" + encodeURIComponent(devId);
    var opts = {
      method: method || "GET",
      cache: "no-store",
      headers: {}
    };
    if (bodyObj) {
      opts.headers["Content-Type"] = "application/json";
      opts.body = JSON.stringify(Object.assign({}, bodyObj, { deviceId: devId }));
    }
    return fetch(url, opts).then(function (resp) {
      return resp
        .json()
        .catch(function () {
          return null;
        })
        .then(function (payload) {
          if (!resp.ok || !payload || !payload.ok) {
            var msg = (payload && payload.error) || "Permintaan cloud gagal (" + resp.status + ")";
            throw new Error(msg);
          }
          return payload;
        });
    });
  }

  function applyNetlifyCloudState(payload) {
    if (!payload) return;
    if (Array.isArray(payload.posts)) {
      runtime.posts = payload.posts;
    }
    if (payload.impact) {
      runtime.cloudImpact = payload.impact;
      runtime.impact = computeLocalImpact();
    }
  }

  function syncNetlifyBoardFromCloud() {
    if (!runtime.netlifyCloud) return Promise.resolve();
    return netlifyBoardRequest("GET")
      .then(function (payload) {
        applyNetlifyCloudState(payload);
        renderImpact();
        renderSurplusList();
      })
      .catch(function () {});
  }

  function syncProviderNotificationsFromCloud(silent) {
    if (window.location.protocol !== "http:" && window.location.protocol !== "https:") {
      return Promise.resolve();
    }
    var devId = getOrCreateDeviceId();
    return fetch("/.netlify/functions/pickup-notifications?deviceId=" + encodeURIComponent(devId), {
      method: "GET",
      cache: "no-store"
    })
      .then(function (resp) {
        if (!resp.ok) return null;
        return resp.json().catch(function () {
          return null;
        });
      })
      .then(function (payload) {
        if (!payload || !payload.ok || !Array.isArray(payload.notifications)) return;
        var added = mergeNotifications(payload.notifications);
        if (added.length > 0) {
          renderProviderNotifications();
          if (!silent) {
            var newest = added[0];
            if (!runtime.seenNotificationIds[newest.id || newest.code]) {
              showToast(
                "Notifikasi Penyedia: " +
                  (newest.userName || "Pembeli") +
                  " konfirmasi ambil " +
                  newest.code
              );
            }
          }
        }
      })
      .catch(function () {});
  }

  function emitProviderNotification(claim) {
    if (!claim || !claim.code) return;
    var post = runtime.posts.find(function (p) {
      return p.id === claim.postId;
    });
    var myDeviceId = getOrCreateDeviceId();
    var isUploaderHere =
      post && (post.isMine === true || (post.createdByDeviceId && post.createdByDeviceId === myDeviceId));

    if (!isUploaderHere) {
      return;
    }

    var event = {
      id: "notif-" + claim.code + "-" + Date.now().toString(36),
      code: claim.code,
      postId: claim.postId || null,
      recipientDeviceId: myDeviceId,
      title: claim.title || "Paket Pangan ReloITB",
      vendor: claim.vendor || "Penyedia ReloITB",
      portions: Number(claim.portions || 1),
      userName: claim.userName || "Mahasiswa / Warga",
      pickedUpAt: new Date().toISOString()
    };

    mergeNotifications([event]);
    renderProviderNotifications();

    if (runtime.notifChannel) {
      try {
        runtime.notifChannel.postMessage(event);
      } catch (_e) {
        // Ignore
      }
    }

    if (
      !runtime.netlifyCloud &&
      (window.location.protocol === "http:" || window.location.protocol === "https:")
    ) {
      fetch("/.netlify/functions/pickup-notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(event)
      }).catch(function () {});
    }
  }

  function renderSwipeConfirmHtml(claim) {
    if (!claim) return "";
    if (claim.status === "picked_up") {
      return (
        '<div class="swipe-confirm-done">' +
        ICONS.check +
        "<span>Pengambilan Terkonfirmasi (" +
        escapeHtml(claim.code) +
        ")</span>" +
        "</div>"
      );
    }
    if (claim.status === "cancelled") {
      return "";
    }
    return (
      '<div class="swipe-confirm-track" role="button" tabindex="0" data-swipe-code="' +
      escapeHtml(claim.code) +
      '" aria-label="Geser ke kanan untuk mengonfirmasi pengambilan kode ' +
      escapeHtml(claim.code) +
      '">' +
      '<div class="swipe-confirm-fill"></div>' +
      '<span class="swipe-confirm-label">Geser untuk Konfirmasi Pengambilan</span>' +
      '<div class="swipe-confirm-thumb">' +
      ICONS.chevronsRight +
      "</div>" +
      "</div>"
    );
  }

  function initSwipeConfirmHandlers(rootEl) {
    if (!rootEl) return;
    rootEl.querySelectorAll(".swipe-confirm-track").forEach(function (track) {
      if (track.getAttribute("data-bound") === "1") return;
      track.setAttribute("data-bound", "1");

      var thumb = track.querySelector(".swipe-confirm-thumb");
      var fill = track.querySelector(".swipe-confirm-fill");
      var code = track.getAttribute("data-swipe-code");
      if (!thumb || !fill || !code) return;

      var activePointerId = null;
      var startX = 0;
      var maxTravel = 1;
      var currentDx = 0;
      var triggered = false;

      function completeSwipe() {
        if (triggered) return;
        triggered = true;
        thumb.style.transform = "translate3d(" + maxTravel + "px, -50%, 0)";
        fill.style.width = "100%";
        if (navigator.vibrate) {
          try {
            navigator.vibrate(35);
          } catch (_e) {
            // Ignore
          }
        }
        handleUpdateClaimStatus(code, "picked_up");
      }

      function resetSwipe() {
        track.classList.remove("is-dragging");
        thumb.style.transform = "translate3d(0, -50%, 0)";
        fill.style.width = "0";
        activePointerId = null;
      }

      track.addEventListener("pointerdown", function (e) {
        if (triggered || e.button > 0) return;
        activePointerId = e.pointerId;
        startX = e.clientX;
        maxTravel = Math.max(40, track.clientWidth - thumb.offsetWidth - 6);
        currentDx = 0;
        track.classList.add("is-dragging");
        if (track.setPointerCapture) {
          try {
            track.setPointerCapture(e.pointerId);
          } catch (_e) {
            // Ignore
          }
        }
      });

      track.addEventListener("pointermove", function (e) {
        if (activePointerId !== e.pointerId || triggered) return;
        currentDx = Math.max(0, Math.min(maxTravel, e.clientX - startX));
        thumb.style.transform = "translate3d(" + currentDx + "px, -50%, 0)";
        fill.style.width = Math.round(((currentDx + thumb.offsetWidth) / track.clientWidth) * 100) + "%";
        if (currentDx >= maxTravel * 0.82) {
          completeSwipe();
        }
      });

      track.addEventListener("pointerup", function (e) {
        if (activePointerId !== e.pointerId || triggered) return;
        if (currentDx >= maxTravel * 0.8) {
          completeSwipe();
        } else {
          resetSwipe();
        }
      });

      track.addEventListener("pointercancel", function (e) {
        if (activePointerId !== e.pointerId || triggered) return;
        resetSwipe();
      });

      track.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          maxTravel = Math.max(40, track.clientWidth - thumb.offsetWidth - 6);
          completeSwipe();
        }
      });
    });
  }

  var QUICK_INGREDIENT_IDS = ["nasi", "telur", "tempe", "tahu", "bayam", "wortel", "roti", "pisang"];

  function toggleIngredientSelection(id) {
    if (!id) return;
    var idx = runtime.selectedIngredients.indexOf(id);
    if (idx === -1) {
      runtime.selectedIngredients.push(id);
    } else {
      runtime.selectedIngredients.splice(idx, 1);
    }
    if (!runtime.backendBase) saveLocalState();
    renderIngredients();
    renderRecipesList();
  }

  function renderIngredientDropdown() {
    var dropdown = document.getElementById("ingredient-dropdown");
    if (!dropdown) return;
    if (!runtime.ingredientDropdownOpen) {
      dropdown.classList.add("is-hidden");
      return;
    }

    var q = runtime.ingredientQuery.trim().toLowerCase();
    var filtered = runtime.ingredients.filter(function (ing) {
      if (!q) return true;
      return (
        ing.name.toLowerCase().indexOf(q) !== -1 ||
        ing.id.toLowerCase().indexOf(q) !== -1 ||
        ing.group.toLowerCase().indexOf(q) !== -1
      );
    });

    if (filtered.length === 0) {
      dropdown.innerHTML = '<div class="ing-dropdown-empty">Bahan "' + escapeHtml(runtime.ingredientQuery.trim()) + '" belum ada dalam daftar</div>';
      dropdown.classList.remove("is-hidden");
      return;
    }

    var groups =
      runtime.config.ingredientGroups ||
      DATA.CONFIG.ingredientGroups ||
      ["Karbohidrat", "Protein", "Sayur & Buah", "Bumbu & Pelengkap"];

    dropdown.innerHTML = groups
      .map(function (group) {
        var items = filtered.filter(function (ing) {
          return ing.group === group;
        });
        if (items.length === 0) return "";
        return (
          '<div class="ing-dropdown-section">' +
          '<div class="ing-dropdown-group">' +
          escapeHtml(group) +
          "</div>" +
          items
            .map(function (ing) {
              var selected = runtime.selectedIngredients.indexOf(ing.id) !== -1;
              return (
                '<button type="button" class="ing-option ' +
                (selected ? "is-selected" : "") +
                '" role="option" aria-selected="' +
                (selected ? "true" : "false") +
                '" data-ing-id="' +
                escapeHtml(ing.id) +
                '">' +
                "<span>" +
                escapeHtml(ing.name) +
                "</span>" +
                '<span class="ing-option-meta">' +
                (selected ? ICONS.check + "<span>Dipilih</span>" : "<span>+ Tambah</span>") +
                "</span>" +
                "</button>"
              );
            })
            .join("") +
          "</div>"
        );
      })
      .join("");

    dropdown.classList.remove("is-hidden");
  }

  function renderIngredients() {
    var pillsEl = document.getElementById("selected-ingredients-pills");
    var quickEl = document.getElementById("ingredient-quick-picks");
    var countEl = document.getElementById("selected-ingredients-count");
    var resetBtn = document.getElementById("btn-clear-ingredients");
    if (!pillsEl || !quickEl || !countEl || !resetBtn) return;

    var ingMap = {};
    runtime.ingredients.forEach(function (ing) {
      ingMap[ing.id] = ing;
    });

    if (runtime.selectedIngredients.length > 0) {
      pillsEl.innerHTML = runtime.selectedIngredients
        .map(function (id) {
          var ing = ingMap[id];
          var label = ing ? ing.name : id;
          return (
            '<button type="button" class="selected-ing-pill" data-ing-id="' +
            escapeHtml(id) +
            '" aria-label="Hapus ' +
            escapeHtml(label) +
            '">' +
            "<span>" +
            escapeHtml(label) +
            "</span>" +
            ICONS.x +
            "</button>"
          );
        })
        .join("");
      pillsEl.classList.remove("is-hidden");
    } else {
      pillsEl.innerHTML = "";
      pillsEl.classList.add("is-hidden");
    }

    var quickItems = QUICK_INGREDIENT_IDS.map(function (id) {
      return ingMap[id];
    }).filter(Boolean);
    quickEl.innerHTML = quickItems
      .map(function (ing) {
        var active = runtime.selectedIngredients.indexOf(ing.id) !== -1;
        return (
          '<button type="button" class="chip ing-chip ' +
          (active ? "is-active" : "") +
          '" data-ing-id="' +
          escapeHtml(ing.id) +
          '" aria-pressed="' +
          (active ? "true" : "false") +
          '"><span>' +
          escapeHtml(ing.name) +
          "</span></button>"
        );
      })
      .join("");

    var n = runtime.selectedIngredients.length;
    if (n > 0) {
      countEl.textContent = n + " bahan dipilih — resep diurutkan dari kecocokan tertinggi";
      resetBtn.classList.remove("is-hidden");
    } else {
      countEl.textContent = "Pilih bahan sisa untuk mengurutkan resep paling sesuai";
      resetBtn.classList.add("is-hidden");
    }

    renderIngredientDropdown();
  }

  function getScoredRecipes() {
    var ingMap = {};
    runtime.ingredients.forEach(function (ing) {
      ingMap[ing.id] = ing.name;
    });

    var selected = runtime.selectedIngredients;
    var method = runtime.recipeMethod;
    var cookbook = runtime.recipeCookbook;
    var q = runtime.recipeSearch.trim().toLowerCase();

    var scored = runtime.recipes
      .filter(function (rec) {
        if (method !== "Semua Alat" && rec.method !== method) return false;
        if (cookbook !== "all" && (rec.cookbookId || "mustika-rasa") !== cookbook) return false;
        if (q) {
          var ingNames = rec.ingredients
            .map(function (id) {
              return ingMap[id] || id;
            })
            .join(" ");
          var hay = [rec.title, rec.method, rec.cookbookTitle || "", ingNames]
            .concat(rec.nutritionTags || [])
            .join(" ")
            .toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      })
      .map(function (rec) {
        var matched = [];
        var missing = [];
        rec.ingredients.forEach(function (id) {
          var ref = { id: id, name: ingMap[id] || id };
          if (selected.indexOf(id) !== -1) {
            matched.push(ref);
          } else {
            missing.push(ref);
          }
        });
        var total = rec.ingredients.length;
        var pct = total > 0 ? Math.round((matched.length / total) * 100) : 0;
        return Object.assign({}, rec, {
          matchPercent: pct,
          matchedCount: matched.length,
          totalRequired: total,
          matchedIngredients: matched,
          missingIngredients: missing
        });
      });

    if (selected.length > 0) {
      scored.sort(function (a, b) {
        if (b.matchPercent !== a.matchPercent) return b.matchPercent - a.matchPercent;
        if (b.matchedCount !== a.matchedCount) return b.matchedCount - a.matchedCount;
        if (a.missingIngredients.length !== b.missingIngredients.length) {
          return a.missingIngredients.length - b.missingIngredients.length;
        }
        return b.wasteSavedGrams - a.wasteSavedGrams;
      });
    }

    return scored;
  }

  function renderRecipesList() {
    var container = document.getElementById("recipes-list");
    var countEl = document.getElementById("recipes-count-label");
    if (!container || !countEl) return;

    var list = getScoredRecipes();
    countEl.textContent = list.length + " resep";

    if (list.length === 0) {
      container.innerHTML =
        '<div class="empty-state">' +
        "<p>Tidak ada resep yang sesuai dengan pencarian, buku resep, dan alat masak ini</p>" +
        '<button type="button" class="btn btn-secondary" id="btn-reset-recipe-filter">Reset filter resep</button>' +
        "</div>";
      var btn = document.getElementById("btn-reset-recipe-filter");
      if (btn) {
        btn.addEventListener("click", function () {
          runtime.recipeSearch = "";
          runtime.recipeMethod = "Semua Alat";
          runtime.recipeCookbook = "all";
          var input = document.getElementById("recipe-search");
          if (input) input.value = "";
          syncFilterChips("#recipe-method-chips", "data-method", "Semua Alat");
          syncFilterChips("#recipe-cookbook-chips", "data-cookbook", "all");
          renderRecipesList();
        });
      }
      return;
    }

    var hasSelection = runtime.selectedIngredients.length > 0;
    container.innerHTML = list
      .map(function (rec) {
        var matchBarHtml = hasSelection
          ? '<div class="match-bar-wrap">' +
            '<div class="match-track" aria-hidden="true"><div class="match-fill" style="transform:scaleX(' +
            Math.max(0.04, rec.matchPercent / 100) +
            ')"></div></div>' +
            '<span class="mono-count">' +
            rec.matchPercent +
            "% (" +
            rec.matchedCount +
            "/" +
            rec.totalRequired +
            ")</span>" +
            "</div>"
          : "";

        var ingTagsHtml =
          rec.matchedIngredients
            .map(function (i) {
              return '<span class="tag-quiet tag-matched">' + escapeHtml(i.name) + "</span>";
            })
            .join("") +
          rec.missingIngredients
            .map(function (i) {
              return '<span class="tag-quiet tag-missing">' + escapeHtml(i.name) + "</span>";
            })
            .join("");

        var nutTagsHtml = (rec.nutritionTags || [])
          .slice(0, 2)
          .map(function (t) {
            return '<span class="tag-quiet">' + escapeHtml(t) + "</span>";
          })
          .join("");

        var shareUrl = rec.shareWhatsappUrl || buildRecipeShareUrl(rec);
        var cbId = rec.cookbookId || "mustika-rasa";
        var cbTitle = rec.cookbookTitle || (cbId === "isi-piringku" ? "Panduan Isi Piringku" : "Mustika Rasa (1967)");
        var cbClass = cbId === "isi-piringku" ? "is-piringku" : "is-mustika";

        return (
          '<article class="surplus-card">' +
          "<div>" +
          '<div class="card-top-meta">' +
          '<span class="category-tag">' +
          ICONS.utensils +
          "<span>" +
          escapeHtml(rec.method) +
          " • " +
          escapeHtml(rec.prepTime) +
          "</span></span>" +
          '<span class="cookbook-badge ' +
          cbClass +
          '">' +
          ICONS.book +
          "<span>" +
          escapeHtml(cbTitle) +
          "</span></span>" +
          "</div>" +
          '<h3 class="card-title">' +
          escapeHtml(rec.title) +
          "</h3>" +
          matchBarHtml +
          '<div class="badge-row" style="margin-top:12px">' +
          ingTagsHtml +
          "</div>" +
          "</div>" +
          '<div class="section-stack gap-12">' +
          '<div class="detail-list"><div class="detail-row"><span class="detail-icon">' +
          ICONS.clock +
          "</span><span>" +
          (rec.servings || 1) +
          " porsi • " +
          rec.kcal +
          " kcal • Hemat " +
          formatRupiah(rec.moneySavedRp) +
          " • " +
          rec.wasteSavedGrams +
          " g terselamatkan</span></div></div>" +
          '<div class="card-footer">' +
          '<div class="badge-row">' +
          nutTagsHtml +
          "</div>" +
          '<div class="card-actions">' +
          '<a href="' +
          escapeHtml(shareUrl) +
          '" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-icon" title="Bagikan resep ke WhatsApp" aria-label="Bagikan resep ' +
          escapeHtml(rec.title) +
          ' ke WhatsApp">' +
          ICONS.share +
          "</a>" +
          '<button type="button" class="btn btn-primary btn-open-recipe" data-recipe-id="' +
          escapeHtml(rec.id) +
          '">Lihat Resep</button>' +
          "</div>" +
          "</div>" +
          "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  function renderCookHistory() {
    var section = document.getElementById("cook-history-section");
    var listEl = document.getElementById("cook-history-list");
    var countEl = document.getElementById("cook-history-count");
    if (!section || !listEl || !countEl) return;

    if (runtime.cookLogs.length === 0) {
      section.classList.add("is-hidden");
      listEl.innerHTML = "";
      return;
    }

    section.classList.remove("is-hidden");
    countEl.textContent = runtime.cookLogs.length + " catatan";

    listEl.innerHTML = runtime.cookLogs
      .slice(0, 5)
      .map(function (log) {
        return (
          '<div class="detail-row detail-row-between">' +
          "<span>" +
          escapeHtml(log.recipeTitle) +
          " (" +
          log.servings +
          " porsi)</span>" +
          '<span class="mono-count">' +
          log.gramsSaved +
          " g • " +
          formatRupiah(log.moneySavedRp) +
          " • " +
          escapeHtml(formatShortTime(log.createdAt)) +
          "</span>" +
          "</div>"
        );
      })
      .join("");
  }

  function renderStorageTips() {
    var container = document.getElementById("storage-list");
    if (!container) return;

    var q = runtime.storageQuery.trim().toLowerCase();
    var tips = runtime.storageTips.filter(function (tip) {
      if (!q) return true;
      var hay = [tip.item, tip.storagePlace, tip.tip, tip.shelfLife]
        .concat(tip.spoilageWarningSigns || [])
        .join(" ")
        .toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    if (tips.length === 0) {
      container.innerHTML =
        '<div class="empty-state"><p>Tidak ditemukan panduan penyimpanan untuk kata kunci tersebut</p></div>';
      return;
    }

    container.innerHTML = tips
      .map(function (tip) {
        var signsHtml = (tip.spoilageWarningSigns || [])
          .map(function (s) {
            return "<li>" + escapeHtml(s) + "</li>";
          })
          .join("");
        return (
          '<article class="panel section-stack gap-12">' +
          '<div class="card-top-meta">' +
          '<h3 style="font-size:16px;font-weight:600">' +
          escapeHtml(tip.item) +
          "</h3>" +
          '<span class="tag-quiet">' +
          escapeHtml(tip.shelfLife) +
          "</span>" +
          "</div>" +
          '<p class="storage-place">Lokasi ideal: ' +
          escapeHtml(tip.storagePlace) +
          "</p>" +
          '<p style="font-size:14px;color:var(--text-secondary)">' +
          escapeHtml(tip.tip) +
          "</p>" +
          '<div class="spoilage-box">' +
          '<p class="spoilage-title">Tanda sudah tidak layak konsumsi</p>' +
          '<ul class="spoilage-list">' +
          signsHtml +
          "</ul>" +
          "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  function renderIslamicValues() {
    var container = document.getElementById("islamic-values-list");
    if (!container) return;

    container.innerHTML = runtime.islamicValues
      .map(function (item) {
        return (
          '<article class="islamic-card">' +
          '<span class="islamic-ref">' +
          escapeHtml(item.reference) +
          "</span>" +
          '<h3 style="font-size:16px;font-weight:600">' +
          escapeHtml(item.title) +
          "</h3>" +
          '<blockquote class="islamic-quote">' +
          escapeHtml(item.quote) +
          "</blockquote>" +
          '<p style="font-size:13px;color:var(--text-secondary)">' +
          escapeHtml(item.campusTakeaway) +
          "</p>" +
          "</article>"
        );
      })
      .join("");
  }

  function renderPolls() {
    var container = document.getElementById("quick-poll-container");
    if (!container) return;

    var polls = runtime.polls.length > 0 ? runtime.polls : computeLocalPolls();

    container.innerHTML = polls
      .map(function (poll) {
        var optsHtml = poll.options
          .map(function (opt) {
            var selected = poll.userVoteOptionId === opt.id;
            return (
              '<button type="button" class="poll-option-btn ' +
              (selected ? "is-selected" : "") +
              '" data-poll-id="' +
              escapeHtml(poll.id) +
              '" data-option-id="' +
              escapeHtml(opt.id) +
              '">' +
              '<span class="poll-bar-bg" style="transform:scaleX(' +
              opt.percentage / 100 +
              ')" aria-hidden="true"></span>' +
              '<span class="poll-option-text">' +
              escapeHtml(opt.label) +
              "</span>" +
              '<span class="poll-option-pct">' +
              opt.percentage +
              "%</span>" +
              "</button>"
            );
          })
          .join("");

        return (
          '<div class="poll-item">' +
          '<p style="font-size:14px;font-weight:500">' +
          escapeHtml(poll.question) +
          "</p>" +
          '<div class="poll-options">' +
          optsHtml +
          "</div>" +
          '<span class="mono-count" style="color:var(--text-muted)">Total ' +
          poll.totalVotes +
          " responden</span>" +
          "</div>"
        );
      })
      .join("");
  }

  function renderSurveyLinks() {
    var btn = document.getElementById("btn-google-form");
    var titleEl = document.getElementById("survey-card-title");
    var descEl = document.getElementById("survey-card-desc");
    var labelEl = document.getElementById("btn-google-form-label");
    var prompt = runtime.config.surveyPrompt || DATA.CONFIG.surveyPrompt;

    if (btn) btn.href = runtime.config.googleFormUrl || DATA.CONFIG.googleFormUrl;
    if (titleEl && prompt) titleEl.textContent = prompt.title;
    if (descEl && prompt) descEl.textContent = prompt.description;
    if (labelEl && prompt) labelEl.textContent = prompt.ctaLabel;
  }

  function renderAll() {
    renderIntro();
    renderImpact();
    renderSurplusList();
    renderClaims();
    renderIngredients();
    renderRecipesList();
    renderCookHistory();
    renderStorageTips();
    renderIslamicValues();
    renderPolls();
    renderSurveyLinks();
    renderProviderNotifications();
  }

  // --- Navigation & Chips ---
  function switchTab(tabId) {
    runtime.activeTab = tabId;
    document.querySelectorAll(".nav-tab, .bottom-nav-btn").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-tab") === tabId);
    });
    document.querySelectorAll(".tab-panel").forEach(function (panel) {
      panel.classList.toggle("is-active", panel.id === "tab-" + tabId);
    });
    renderIntro();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function syncFilterChips(containerSelector, attr, activeValue) {
    var wrap = document.querySelector(containerSelector);
    if (!wrap) return;
    wrap.querySelectorAll(".chip").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute(attr) === activeValue);
    });
  }

  // --- Modals ---
  function openModal(id) {
    var modal = document.getElementById(id);
    if (modal) modal.classList.remove("is-hidden");
  }

  function closeAllModals() {
    ["claim-modal", "post-modal", "recipe-modal", "qr-modal", "notif-modal"].forEach(
      function (id) {
        var el = document.getElementById(id);
        if (el) el.classList.add("is-hidden");
      }
    );
    runtime.activeClaimPostId = null;
    runtime.activeRecipeId = null;
    runtime.activeRecipeCooked = false;
  }

  function openClaimModal(postId) {
    var post = runtime.posts.find(function (p) {
      return p.id === postId;
    });
    if (!post || Number(post.portionsLeft) <= 0) return;

    runtime.activeClaimPostId = postId;

    var formView = document.getElementById("claim-form-view");
    var successView = document.getElementById("claim-success-view");
    var summary = document.getElementById("claim-item-summary");
    var portionSelect = document.getElementById("claim-portion-select");
    var confirmLabel = document.getElementById("claim-confirm-label");
    var errorBox = document.getElementById("claim-error");
    var nameInput = document.getElementById("claim-user-name");
    var noteInput = document.getElementById("claim-note");
    var confirmBox = document.getElementById("claim-confirm-window");

    if (formView) formView.classList.remove("is-hidden");
    if (successView) successView.classList.add("is-hidden");
    if (errorBox) errorBox.classList.add("is-hidden");
    if (nameInput) nameInput.value = "";
    if (noteInput) noteInput.value = "";
    if (confirmBox) confirmBox.checked = true;

    if (summary) {
      var priceText =
        post.priceType === "gratis"
          ? "Gratis"
          : "Tebus " + formatRupiah(post.priceAmount) + " / porsi";
      summary.innerHTML =
        '<strong style="font-size:15px;font-weight:600">' +
        escapeHtml(post.title) +
        "</strong>" +
        '<span style="font-size:13px;color:var(--text-secondary)">' +
        escapeHtml(post.vendor) +
        " • " +
        escapeHtml(priceText) +
        "</span>" +
        '<span style="font-size:13px;color:var(--text-secondary)">Lokasi: ' +
        escapeHtml(post.location) +
        "</span>" +
        '<span style="font-size:13px;color:var(--text-secondary)">Jam ambil: ' +
        escapeHtml(post.pickupWindow) +
        " • Tersisa " +
        post.portionsLeft +
        " porsi</span>" +
        renderMapPinCardHtml(post, false);
    }

    if (portionSelect) {
      var max = Math.min(2, Number(post.portionsLeft));
      portionSelect.innerHTML = '<option value="1">1 porsi</option>';
      if (max >= 2) {
        portionSelect.innerHTML += '<option value="2">2 porsi</option>';
      }
    }

    if (confirmLabel) {
      confirmLabel.textContent =
        "Saya siap mengambil tepat waktu dalam rentang " +
        post.pickupWindow +
        " dan menghabiskan makanan yang diklaim";
    }

    openModal("claim-modal");
  }

  function showClaimReceipt(claim, surveyPrompt) {
    var formView = document.getElementById("claim-form-view");
    var successView = document.getElementById("claim-success-view");
    var receiptBox = document.getElementById("claim-receipt-box");
    var surveyBox = document.getElementById("claim-survey-box");
    var waLink = document.getElementById("claim-wa-link");

    if (formView) formView.classList.add("is-hidden");
    if (successView) successView.classList.remove("is-hidden");

    var checklist = claim.pickupChecklist || runtime.config.pickupChecklist || [];
    var claimPost = runtime.posts.find(function (p) {
      return p.id === claim.postId;
    });
    var receiptMapsTarget = {
      mapsUrl: claim.mapsUrl || (claimPost && claimPost.mapsUrl),
      latitude: claim.latitude != null ? claim.latitude : claimPost && claimPost.latitude,
      longitude: claim.longitude != null ? claim.longitude : claimPost && claimPost.longitude,
      location: claim.location
    };
    if (receiptBox) {
      receiptBox.innerHTML =
        '<div class="claim-slip-top">' +
        '<span class="claim-code-pill">' +
        escapeHtml(claim.code) +
        "</span>" +
        '<span class="claim-status-label is-active">' +
        ICONS.check +
        "<span>Tercatat</span></span>" +
        "</div>" +
        '<p style="font-size:15px;font-weight:600">' +
        escapeHtml(claim.title) +
        "</p>" +
        '<p style="font-size:13px;color:var(--text-secondary)">' +
        claim.portions +
        " porsi • " +
        escapeHtml(claim.location) +
        "</p>" +
        '<p style="font-size:13px;color:var(--text-secondary)">Jam ambil: ' +
        escapeHtml(claim.pickupWindow) +
        "</p>" +
        renderMapPinCardHtml(receiptMapsTarget, false) +
        renderSwipeConfirmHtml(claim) +
        '<hr class="claim-divider" />' +
        '<ul class="checklist-mini">' +
        checklist
          .map(function (c) {
            return "<li>" + escapeHtml(c) + "</li>";
          })
          .join("") +
        "</ul>";
      initSwipeConfirmHandlers(receiptBox);
    }

    var prompt = surveyPrompt || runtime.config.surveyPrompt || DATA.CONFIG.surveyPrompt;
    var formUrl = (prompt && prompt.googleFormUrl) || runtime.config.googleFormUrl;
    if (surveyBox) {
      surveyBox.innerHTML =
        '<strong style="font-size:14px;font-weight:600">' +
        escapeHtml(prompt.title) +
        "</strong>" +
        '<p style="font-size:13px;color:var(--text-secondary)">' +
        escapeHtml(prompt.description) +
        "</p>" +
        '<a href="' +
        escapeHtml(formUrl) +
        '" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">' +
        "<span>" +
        escapeHtml(prompt.ctaLabel || "Isi Google Form Survei") +
        "</span>" +
        ICONS.external +
        "</a>";
    }

    if (waLink) {
      waLink.href =
        claim.whatsappUrl ||
        buildClaimWhatsappUrl({
          whatsapp: claim.whatsapp,
          code: claim.code,
          title: claim.title,
          portions: claim.portions,
          pickupWindow: claim.pickupWindow,
          userName: claim.userName,
          note: claim.note
        });
    }
  }

  function openRecipeModal(recipeId) {
    var recipe = getScoredRecipes().find(function (r) {
      return r.id === recipeId;
    });
    if (!recipe) return;

    runtime.activeRecipeId = recipeId;
    runtime.activeRecipeCooked = false;

    var titleEl = document.getElementById("recipe-modal-title");
    var bodyEl = document.getElementById("recipe-modal-body");
    var shareEl = document.getElementById("recipe-share-link");
    var cookBtn = document.getElementById("btn-cook-recipe");

    if (titleEl) titleEl.textContent = recipe.title;
    if (shareEl) shareEl.href = recipe.shareWhatsappUrl || buildRecipeShareUrl(recipe);
    if (cookBtn) {
      cookBtn.disabled = false;
      cookBtn.textContent = "Saya Masak Ini (Catat Dampak)";
    }

    var isi = recipe.isiPiringku || {
      karbohidrat: "Sumber karbohidrat kos",
      protein: "Lauk protein seimbang",
      seratVitamin: "Sayur atau buah segar"
    };

    if (bodyEl) {
      var cbBanner = recipe.cookbookTitle
        ? '<div class="cookbook-modal-banner">' +
          '<span class="cookbook-modal-title">' +
          ICONS.book +
          "<span>Sumber: " +
          escapeHtml(recipe.cookbookTitle) +
          "</span></span>" +
          (recipe.cookbookNote
            ? '<span class="cookbook-modal-note">' + escapeHtml(recipe.cookbookNote) + "</span>"
            : "") +
          "</div>"
        : "";
      bodyEl.innerHTML =
        '<div class="list-meta">' +
        "<span>" +
        escapeHtml(recipe.method) +
        " • " +
        escapeHtml(recipe.prepTime) +
        " • " +
        (recipe.servings || 1) +
        " porsi</span>" +
        '<span class="mono-count">' +
        recipe.kcal +
        " kcal</span>" +
        "</div>" +
        cbBanner +
        '<div class="isi-piringku-box">' +
        '<div class="list-meta">' +
        '<strong style="font-size:14px;font-weight:600">Komposisi Isi Piringku</strong>' +
        '<span class="mono-count">' +
        recipe.wasteSavedGrams +
        " g • Hemat " +
        formatRupiah(recipe.moneySavedRp) +
        "</span>" +
        "</div>" +
        '<div class="isi-piringku-bar" aria-hidden="true"><span></span><span></span><span></span></div>' +
        '<div class="isi-piringku-grid">' +
        '<div class="isi-item"><strong>Karbohidrat</strong><span>' +
        escapeHtml(isi.karbohidrat) +
        "</span></div>" +
        '<div class="isi-item"><strong>Protein</strong><span>' +
        escapeHtml(isi.protein) +
        "</span></div>" +
        '<div class="isi-item"><strong>Serat dan Vitamin</strong><span>' +
        escapeHtml(isi.seratVitamin) +
        "</span></div>" +
        "</div>" +
        "</div>" +
        '<div class="section-stack gap-12">' +
        '<h3 style="font-size:15px;font-weight:600">Langkah Memasak</h3>' +
        '<ol class="steps-list">' +
        recipe.steps
          .map(function (s) {
            return "<li>" + escapeHtml(s) + "</li>";
          })
          .join("") +
        "</ol>" +
        "</div>" +
        '<div id="recipe-cook-feedback"></div>';
    }

    openModal("recipe-modal");
  }

  function renderQrModalContent() {
    var frame = document.getElementById("qr-frame");
    var label = document.getElementById("qr-url-label");
    var customInput = document.getElementById("qr-custom-url");
    if (!frame || !label) return;

    var target = (customInput && customInput.value.trim()) || getShareTargetUrl();
    label.textContent = target;

    if (runtime.backendBase) {
      frame.innerHTML = '<span class="mono-count">Membuat kode QR...</span>';
      apiFetch("/qr?format=json&url=" + encodeURIComponent(target))
        .then(function (data) {
          frame.innerHTML = data.svg;
          label.textContent = data.url;
        })
        .catch(function () {
          renderOfflineQrFallback(frame, target);
        });
    } else {
      renderOfflineQrFallback(frame, target);
    }
  }

  function renderOfflineQrFallback(frame, targetUrl) {
    var qrApi =
      "https://api.qrserver.com/v1/create-qr-code/?size=220x220&color=495c3a&bgcolor=ffffff&data=" +
      encodeURIComponent(targetUrl);
    frame.innerHTML =
      '<img src="' +
      escapeHtml(qrApi) +
      '" alt="QR code menuju ' +
      escapeHtml(targetUrl) +
      '" />' +
      '<span style="font-size:12px;color:var(--text-muted)">Bagikan tautan di bawah bila perangkat tidak tersambung internet</span>';
  }


  // --- Actions ---
  function handleClaimSubmit(e) {
    e.preventDefault();
    var postId = runtime.activeClaimPostId;
    if (!postId) return;

    var portions = Number(document.getElementById("claim-portion-select").value) === 2 ? 2 : 1;
    var userName = document.getElementById("claim-user-name").value.trim();
    var note = document.getElementById("claim-note").value.trim();
    var confirmChecked = document.getElementById("claim-confirm-window").checked;
    var errEl = document.getElementById("claim-error");
    var submitBtn = document.getElementById("claim-submit-btn");

    if (!confirmChecked) {
      if (errEl) {
        errEl.textContent = "Wajib menyetujui pengambilan sesuai rentang jam ambil";
        errEl.classList.remove("is-hidden");
      }
      return;
    }

    if (errEl) errEl.classList.add("is-hidden");
    if (submitBtn) submitBtn.disabled = true;

    if (runtime.backendBase) {
      apiFetch("/surplus/" + encodeURIComponent(postId) + "/claims", {
        method: "POST",
        body: JSON.stringify({
          portions: portions,
          userName: userName || undefined,
          note: note || undefined,
          confirmPickupWindow: true
        })
      })
        .then(function (result) {
          runtime.impact = result.impact;
          runtime.claims.unshift(result.claim);
          runtime.posts = runtime.posts.map(function (p) {
            return p.id === result.post.id ? result.post : p;
          });
          renderImpact();
          renderSurplusList();
          renderClaims();
          showClaimReceipt(result.claim, result.surveyPrompt);
          showToast("Klaim " + result.claim.code + " berhasil dicatat");
        })
        .catch(function (err) {
          if (errEl) {
            errEl.textContent = err.message || "Gagal mencatat klaim";
            errEl.classList.remove("is-hidden");
          }
        })
        .finally(function () {
          if (submitBtn) submitBtn.disabled = false;
        });
      return;
    }

    if (runtime.netlifyCloud) {
      netlifyBoardRequest("POST", {
        action: "claim",
        postId: postId,
        portions: portions,
        userName: userName || undefined,
        note: note || undefined
      })
        .then(function (data) {
          applyNetlifyCloudState(data);
          var rawClaim = data.claim;
          var cloudPost = data.post || {};
          var cleanName = rawClaim.userName || userName || "Mahasiswa / Warga";
          var enrichedClaim = Object.assign({}, rawClaim, {
            mapsUrl: rawClaim.mapsUrl || buildGoogleMapsUrl(cloudPost),
            pickupChecklist: clone(runtime.config.pickupChecklist || DATA.CONFIG.pickupChecklist),
            whatsappUrl: buildClaimWhatsappUrl({
              whatsapp: rawClaim.whatsapp,
              code: rawClaim.code,
              title: rawClaim.title,
              portions: rawClaim.portions,
              pickupWindow: rawClaim.pickupWindow,
              userName: cleanName,
              note: rawClaim.note
            })
          });
          runtime.claims.unshift(enrichedClaim);
          saveLocalState();
          renderImpact();
          renderSurplusList();
          renderClaims();
          showClaimReceipt(enrichedClaim);
          showToast("Klaim " + enrichedClaim.code + " berhasil dicatat");
        })
        .catch(function (err) {
          if (errEl) {
            errEl.textContent = err.message || "Gagal mencatat klaim";
            errEl.classList.remove("is-hidden");
          }
          syncNetlifyBoardFromCloud();
        })
        .finally(function () {
          if (submitBtn) submitBtn.disabled = false;
        });
      return;
    }

    // Local mode
    var post = runtime.posts.find(function (p) {
      return p.id === postId;
    });
    if (!post || Number(post.portionsLeft) < portions) {
      if (errEl) {
        errEl.textContent = "Maaf, sisa porsi tidak mencukupi";
        errEl.classList.remove("is-hidden");
      }
      if (submitBtn) submitBtn.disabled = false;
      return;
    }

    post.portionsLeft = Number(post.portionsLeft) - portions;
    var existingCodes = {};
    runtime.claims.forEach(function (c) {
      existingCodes[c.code] = true;
    });
    var code = "";
    var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    for (var attempt = 0; attempt < 25; attempt++) {
      var body = "";
      for (var i = 0; i < 4; i++) {
        body += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      var candidate = "RLO-" + body;
      if (!existingCodes[candidate]) {
        code = candidate;
        break;
      }
    }
    if (!code) code = "RLO-" + Date.now().toString(36).toUpperCase().slice(-4);

    var cleanName = userName || "Mahasiswa / Warga";
    var savingsPerPortion = Math.max(
      0,
      Number(post.estimatedRetailValueRp || 18000) -
        (post.priceType === "tebus" ? Number(post.priceAmount || 0) : 0)
    );
    var claim = {
      id: "clm-" + Date.now().toString(36),
      code: code,
      postId: post.id,
      title: post.title,
      vendor: post.vendor,
      location: post.location,
      latitude: post.latitude != null ? post.latitude : null,
      longitude: post.longitude != null ? post.longitude : null,
      mapsUrl: buildGoogleMapsUrl(post),
      pickupWindow: post.pickupWindow,
      whatsapp: post.whatsapp,
      priceType: post.priceType,
      priceAmount: post.priceAmount,
      portions: portions,
      gramsSaved: portions * Number(post.gramsPerPortion || 320),
      moneySavedRp: portions * savingsPerPortion,
      userName: cleanName,
      note: note || null,
      status: "active",
      pickupChecklist: clone(runtime.config.pickupChecklist || DATA.CONFIG.pickupChecklist),
      whatsappUrl: buildClaimWhatsappUrl({
        whatsapp: post.whatsapp,
        code: code,
        title: post.title,
        portions: portions,
        pickupWindow: post.pickupWindow,
        userName: cleanName,
        note: note
      }),
      createdAt: new Date().toISOString()
    };

    runtime.claims.unshift(claim);
    saveLocalState();
    renderImpact();
    renderSurplusList();
    renderClaims();
    showClaimReceipt(claim);
    showToast("Klaim " + claim.code + " berhasil dicatat");
    if (submitBtn) submitBtn.disabled = false;
  }

  function handleUpdateClaimStatus(code, nextStatus) {
    if (runtime.backendBase) {
      apiFetch("/claims/" + encodeURIComponent(code) + "/status", {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus })
      })
        .then(function (result) {
          runtime.impact = result.impact;
          runtime.claims = runtime.claims.map(function (c) {
            return c.code === code ? result.claim : c;
          });
          if (result.post) {
            runtime.posts = runtime.posts.map(function (p) {
              return p.id === result.post.id ? result.post : p;
            });
          }
          renderImpact();
          renderSurplusList();
          renderClaims();
          if (nextStatus === "picked_up") {
            emitProviderNotification(result.claim);
            if (!document.getElementById("claim-success-view").classList.contains("is-hidden")) {
              showClaimReceipt(result.claim);
            }
          }
          showToast(
            nextStatus === "picked_up"
              ? "Pengambilan " + code + " terkonfirmasi dan penyedia diberitahu"
              : "Klaim " + code + " dibatalkan dan porsi dikembalikan"
          );
        })
        .finally(function () {
          if (submitBtn) submitBtn.disabled = false;
        });
      return;
    }

    if (runtime.netlifyCloud) {
      netlifyBoardRequest("POST", {
        action: "update_claim_status",
        code: code,
        status: nextStatus
      })
        .then(function (data) {
          applyNetlifyCloudState(data);
          runtime.claims = runtime.claims.map(function (c) {
            if (c.code !== code) return c;
            return Object.assign({}, c, data.claim, {
              pickupChecklist: c.pickupChecklist || clone(runtime.config.pickupChecklist || DATA.CONFIG.pickupChecklist),
              whatsappUrl: c.whatsappUrl
            });
          });
          saveLocalState();
          renderImpact();
          renderSurplusList();
          renderClaims();
          var updated = runtime.claims.find(function (c) {
            return c.code === code;
          });
          if (nextStatus === "picked_up") {
            syncProviderNotificationsFromCloud(false);
            if (updated && !document.getElementById("claim-success-view").classList.contains("is-hidden")) {
              showClaimReceipt(updated);
            }
          }
          showToast(
            nextStatus === "picked_up"
              ? "Pengambilan " + code + " terkonfirmasi"
              : "Klaim " + code + " dibatalkan dan porsi dikembalikan"
          );
        })
        .catch(function (err) {
          showToast(err.message || "Gagal memperbarui status klaim");
          syncNetlifyBoardFromCloud();
        });
      return;
    }

    var claim = runtime.claims.find(function (c) {
      return c.code === code;
    });
    if (!claim || claim.status !== "active") return;
    claim.status = nextStatus;

    if (nextStatus === "cancelled") {
      var post = runtime.posts.find(function (p) {
        return p.id === claim.postId;
      });
      if (post) {
        post.portionsLeft = Math.min(
          Number(post.totalPortions),
          Number(post.portionsLeft) + Number(claim.portions)
        );
      }
    } else if (nextStatus === "picked_up") {
      emitProviderNotification(claim);
    }

    saveLocalState();
    renderImpact();
    renderSurplusList();
    renderClaims();
    if (nextStatus === "picked_up" && !document.getElementById("claim-success-view").classList.contains("is-hidden")) {
      showClaimReceipt(claim);
    }
    showToast(
      nextStatus === "picked_up"
        ? "Pengambilan " + code + " terkonfirmasi"
        : "Klaim " + code + " dibatalkan dan porsi dikembalikan"
    );
  }

  function getPickupTimeBoxes() {
    var ids = [
      "post-start-h1",
      "post-start-h2",
      "post-start-m1",
      "post-start-m2",
      "post-end-h1",
      "post-end-h2",
      "post-end-m1",
      "post-end-m2"
    ];
    return ids
      .map(function (id) {
        return document.getElementById(id);
      })
      .filter(Boolean);
  }

  function clearPickupTimeInvalidState() {
    getPickupTimeBoxes().forEach(function (box) {
      box.classList.remove("is-invalid");
    });
  }

  function readSingleTimeGroup(prefix, label) {
    var boxes = ["h1", "h2", "m1", "m2"].map(function (suffix) {
      return document.getElementById(prefix + "-" + suffix);
    });
    var missing = boxes.find(function (b) {
      return !b || !/^[0-9]$/.test(String(b.value || "").trim());
    });
    if (missing) {
      missing.classList.add("is-invalid");
      return {
        ok: false,
        focusEl: missing,
        error: "Lengkapi 4 digit " + label.toLowerCase() + " (format 24 jam, mis. 17:00)"
      };
    }
    var hhStr = boxes[0].value.trim() + boxes[1].value.trim();
    var mmStr = boxes[2].value.trim() + boxes[3].value.trim();
    var hh = Number(hhStr);
    var mm = Number(mmStr);
    if (hh < 0 || hh > 23 || mm < 0 || mm > 59) {
      if (hh > 23) {
        boxes[0].classList.add("is-invalid");
        boxes[1].classList.add("is-invalid");
      }
      if (mm > 59) {
        boxes[2].classList.add("is-invalid");
        boxes[3].classList.add("is-invalid");
      }
      return {
        ok: false,
        focusEl: hh > 23 ? boxes[0] : boxes[2],
        error: label + " tidak valid (gunakan jam 00-23 dan menit 00-59)"
      };
    }
    return {
      ok: true,
      formatted: hhStr + "." + mmStr
    };
  }

  function readPickupTimeRange() {
    clearPickupTimeInvalidState();
    var start = readSingleTimeGroup("post-start", "Waktu mulai pengambilan");
    if (!start.ok) return start;
    var end = readSingleTimeGroup("post-end", "Waktu selesai pengambilan");
    if (!end.ok) return end;
    return {
      ok: true,
      value: start.formatted + " - " + end.formatted + " WIB"
    };
  }

  function bindPickupTimeInputs() {
    var boxes = getPickupTimeBoxes();
    boxes.forEach(function (box, idx) {
      box.addEventListener("focus", function () {
        setTimeout(function () {
          try {
            box.select();
          } catch (_e) {
            // ignore on non-selectable state
          }
        }, 0);
      });

      box.addEventListener("keydown", function (e) {
        if (e.key === "Backspace") {
          e.preventDefault();
          clearPickupTimeInvalidState();
          if (box.value) {
            box.value = "";
            return;
          }
          if (boxes[idx - 1]) {
            boxes[idx - 1].value = "";
            boxes[idx - 1].focus();
          }
          return;
        }
        if (e.key === "ArrowLeft") {
          if (boxes[idx - 1]) {
            e.preventDefault();
            boxes[idx - 1].focus();
          }
          return;
        }
        if (e.key === "ArrowRight") {
          if (boxes[idx + 1]) {
            e.preventDefault();
            boxes[idx + 1].focus();
          }
          return;
        }
        if (/^[0-9]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault();
          clearPickupTimeInvalidState();
          box.value = e.key;
          if (boxes[idx + 1]) {
            boxes[idx + 1].focus();
          }
        }
      });

      box.addEventListener("input", function () {
        clearPickupTimeInvalidState();
        var digits = String(box.value || "").replace(/\D/g, "");
        if (!digits) {
          box.value = "";
          return;
        }
        box.value = digits.slice(-1);
        if (boxes[idx + 1]) {
          boxes[idx + 1].focus();
        }
      });

      box.addEventListener("paste", function (e) {
        var clip = e.clipboardData || window.clipboardData;
        var text = clip ? clip.getData("text") : "";
        var digits = String(text || "").replace(/\D/g, "");
        e.preventDefault();
        if (!digits) return;
        clearPickupTimeInvalidState();
        var writeIdx = idx;
        for (var j = 0; j < digits.length && writeIdx < boxes.length; j += 1, writeIdx += 1) {
          boxes[writeIdx].value = digits.charAt(j);
        }
        var focusTarget = boxes[Math.min(writeIdx, boxes.length - 1)];
        if (focusTarget) focusTarget.focus();
      });
    });
  }

  function resetPostModalExtras() {
    runtime.pendingPostPhotoUrl = null;
    runtime.pendingPostCoords = { lat: null, lng: null };
    var latInput = document.getElementById("post-lat");
    var lngInput = document.getElementById("post-lng");
    var mapsInput = document.getElementById("post-maps-url");
    var locStatus = document.getElementById("post-location-status");
    var locPreview = document.getElementById("post-location-preview-link");
    var photoInput = document.getElementById("post-photo-input");
    var photoWrap = document.getElementById("post-photo-preview-wrap");
    var photoImg = document.getElementById("post-photo-preview");
    var campusCheckbox = document.getElementById("post-campus-event");

    if (latInput) latInput.value = "";
    if (lngInput) lngInput.value = "";
    if (mapsInput) mapsInput.value = "";
    if (locStatus) {
      locStatus.textContent = "";
      locStatus.classList.add("is-hidden");
    }
    if (locPreview) {
      locPreview.href = "#";
      locPreview.classList.add("is-hidden");
    }
    if (photoInput) photoInput.value = "";
    if (photoWrap) photoWrap.classList.add("is-hidden");
    if (photoImg) photoImg.src = "";
    if (campusCheckbox) campusCheckbox.checked = false;
    getPickupTimeBoxes().forEach(function (box) {
      box.value = "";
      box.classList.remove("is-invalid");
    });
  }

  function openPostModal() {
    var form = document.getElementById("post-form");
    var errEl = document.getElementById("post-error");
    var priceWrap = document.getElementById("post-price-amount-wrap");
    if (form) form.reset();
    if (errEl) errEl.classList.add("is-hidden");
    if (priceWrap) priceWrap.classList.add("is-hidden");
    resetPostModalExtras();
    openModal("post-modal");
  }

  function updatePostLocationPreview(mapsRaw) {
    var parsed = parseLatLngFromString(mapsRaw);
    var latInput = document.getElementById("post-lat");
    var lngInput = document.getElementById("post-lng");
    var locPreview = document.getElementById("post-location-preview-link");

    if (parsed) {
      runtime.pendingPostCoords = parsed;
      if (latInput) latInput.value = String(parsed.lat);
      if (lngInput) lngInput.value = String(parsed.lng);
    }

    var resolvedUrl = "";
    var trimmed = String(mapsRaw || "").trim();
    if (/^https?:\/\//i.test(trimmed)) {
      resolvedUrl = trimmed;
    } else if (parsed) {
      resolvedUrl = "https://www.google.com/maps/search/?api=1&query=" + parsed.lat + "," + parsed.lng;
    }

    if (locPreview) {
      if (resolvedUrl) {
        locPreview.href = resolvedUrl;
        locPreview.classList.remove("is-hidden");
      } else {
        locPreview.href = "#";
        locPreview.classList.add("is-hidden");
      }
    }
  }

  function resizeImageToDataUrl(file, callback) {
    var reader = new FileReader();
    reader.onload = function (ev) {
      var dataUrl = ev.target && ev.target.result;
      if (!dataUrl) {
        callback(null);
        return;
      }
      var img = new Image();
      img.onload = function () {
        var maxWidth = 800;
        var scale = img.width > maxWidth ? maxWidth / img.width : 1;
        var w = Math.max(1, Math.round(img.width * scale));
        var h = Math.max(1, Math.round(img.height * scale));
        var canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        var ctx = canvas.getContext("2d");
        if (!ctx) {
          callback(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        try {
          callback(canvas.toDataURL("image/jpeg", 0.78));
        } catch (_e) {
          callback(dataUrl);
        }
      };
      img.onerror = function () {
        callback(null);
      };
      img.src = dataUrl;
    };
    reader.onerror = function () {
      callback(null);
    };
    reader.readAsDataURL(file);
  }

  function handlePostSubmit(e) {
    e.preventDefault();
    var errEl = document.getElementById("post-error");
    var submitBtn = document.getElementById("post-submit-btn");
    if (errEl) errEl.classList.add("is-hidden");

    var title = document.getElementById("post-title").value.trim();
    var vendor = document.getElementById("post-vendor").value.trim();
    var category = document.getElementById("post-category").value;
    var priceType = document.getElementById("post-price-type").value;
    var priceAmount =
      priceType === "tebus" ? Number(document.getElementById("post-price-amount").value || 12000) : 0;
    var portions = Number(document.getElementById("post-portions").value || 1);
    var timeRange = readPickupTimeRange();
    if (!timeRange.ok) {
      if (errEl) {
        errEl.textContent = timeRange.error;
        errEl.classList.remove("is-hidden");
      }
      if (timeRange.focusEl) timeRange.focusEl.focus();
      return;
    }
    var pickupWindow = timeRange.value;
    var location = document.getElementById("post-location").value.trim();
    var whatsappRaw = document.getElementById("post-whatsapp").value.trim();
    var description = document.getElementById("post-description").value.trim();
    var isCampusEvent = Boolean(document.getElementById("post-campus-event").checked);
    var rawMapsInput = document.getElementById("post-maps-url").value.trim();
    var parsedCoords = parseLatLngFromString(rawMapsInput);
    var latRaw = document.getElementById("post-lat").value;
    var lngRaw = document.getElementById("post-lng").value;
    var latitude = parsedCoords
      ? parsedCoords.lat
      : latRaw
      ? Number(latRaw)
      : runtime.pendingPostCoords.lat;
    var longitude = parsedCoords
      ? parsedCoords.lng
      : lngRaw
      ? Number(lngRaw)
      : runtime.pendingPostCoords.lng;
    var mapsUrl = null;
    if (/^https?:\/\//i.test(rawMapsInput)) {
      mapsUrl = rawMapsInput;
    } else if (isFinite(Number(latitude)) && isFinite(Number(longitude)) && latitude !== null && longitude !== null) {
      mapsUrl = "https://www.google.com/maps/search/?api=1&query=" + latitude + "," + longitude;
    }
    var photoUrl = runtime.pendingPostPhotoUrl || null;

    if (runtime.backendBase) {
      if (submitBtn) submitBtn.disabled = true;
      apiFetch("/surplus", {
        method: "POST",
        body: JSON.stringify({
          title: title,
          vendor: vendor,
          category: category,
          priceType: priceType,
          priceAmount: priceAmount,
          portions: portions,
          pickupWindow: pickupWindow,
          location: location,
          latitude: latitude != null && isFinite(latitude) ? latitude : null,
          longitude: longitude != null && isFinite(longitude) ? longitude : null,
          mapsUrl: mapsUrl,
          whatsapp: whatsappRaw,
          description: description,
          photoUrl: photoUrl,
          isCampusEvent: isCampusEvent
        })
      })
        .then(function (created) {
          runtime.posts.unshift(created);
          document.getElementById("post-form").reset();
          document.getElementById("post-price-amount-wrap").classList.add("is-hidden");
          resetPostModalExtras();
          renderSurplusList();
          closeAllModals();
          showToast('Penawaran "' + created.title + '" berhasil diterbitkan');
        })
        .catch(function (err) {
          if (errEl) {
            errEl.textContent = err.message || "Gagal menerbitkan penawaran";
            errEl.classList.remove("is-hidden");
          }
        })
        .finally(function () {
          if (submitBtn) submitBtn.disabled = false;
        });
      return;
    }

    if (runtime.netlifyCloud) {
      if (submitBtn) submitBtn.disabled = true;
      netlifyBoardRequest("POST", {
        action: "create_post",
        title: title,
        vendor: vendor,
        category: category,
        priceType: priceType,
        priceAmount: priceAmount,
        portions: portions,
        pickupWindow: pickupWindow,
        location: location,
        latitude: latitude != null && isFinite(latitude) ? latitude : null,
        longitude: longitude != null && isFinite(longitude) ? longitude : null,
        mapsUrl: mapsUrl,
        whatsapp: whatsappRaw,
        description: description,
        photoUrl: photoUrl,
        isCampusEvent: isCampusEvent
      })
        .then(function (data) {
          applyNetlifyCloudState(data);
          document.getElementById("post-form").reset();
          document.getElementById("post-price-amount-wrap").classList.add("is-hidden");
          resetPostModalExtras();
          renderSurplusList();
          closeAllModals();
          showToast('Penawaran "' + data.post.title + '" berhasil diterbitkan');
        })
        .catch(function (err) {
          if (errEl) {
            errEl.textContent = err.message || "Gagal menerbitkan penawaran";
            errEl.classList.remove("is-hidden");
          }
        })
        .finally(function () {
          if (submitBtn) submitBtn.disabled = false;
        });
      return;
    }

    // Local mode
    var normalizedWa = normalizeIndonesianPhone(whatsappRaw);
    if (!normalizedWa) {
      if (errEl) {
        errEl.textContent = "Nomor WhatsApp tidak valid (gunakan awalan 08 atau 628)";
        errEl.classList.remove("is-hidden");
      }
      return;
    }

    var gramsPerPortion = DEFAULT_GRAMS_BY_CATEGORY[category] || 320;
    var estimatedRetail =
      priceType === "tebus" ? Math.round(priceAmount / 0.75 / 500) * 500 : 20000;

    var createdLocal = {
      id: "sp-" + Date.now().toString(36),
      title: title,
      vendor: vendor,
      category: category,
      priceType: priceType,
      priceAmount: priceAmount,
      portionsLeft: portions,
      totalPortions: portions,
      gramsPerPortion: gramsPerPortion,
      estimatedRetailValueRp: estimatedRetail,
      savingsPerPortionRp: Math.max(0, estimatedRetail - priceAmount),
      pickupWindow: pickupWindow,
      location: location,
      latitude: latitude != null && isFinite(latitude) ? latitude : null,
      longitude: longitude != null && isFinite(longitude) ? longitude : null,
      mapsUrl:
        mapsUrl ||
        buildGoogleMapsUrl({
          location: location,
          latitude: latitude,
          longitude: longitude
        }),
      whatsapp: normalizedWa,
      description: description,
      photoUrl: photoUrl,
      isCampusEvent: isCampusEvent,
      createdByDeviceId: getOrCreateDeviceId(),
      isMine: true,
      createdAt: new Date().toISOString(),
      status: "active",
      isSeed: false
    };

    runtime.posts.unshift(createdLocal);
    saveLocalState();
    document.getElementById("post-form").reset();
    document.getElementById("post-price-amount-wrap").classList.add("is-hidden");
    resetPostModalExtras();
    renderSurplusList();
    closeAllModals();
    showToast('Penawaran "' + createdLocal.title + '" berhasil diterbitkan');
  }

  function handleCookRecipe() {
    var recipeId = runtime.activeRecipeId;
    if (!recipeId || runtime.activeRecipeCooked) return;

    var cookBtn = document.getElementById("btn-cook-recipe");
    var feedbackBox = document.getElementById("recipe-cook-feedback");

    function showCookPrompt(prompt) {
      runtime.activeRecipeCooked = true;
      if (cookBtn) {
        cookBtn.disabled = true;
        cookBtn.textContent = "Tercatat";
      }
      var p = prompt || runtime.config.surveyPrompt || DATA.CONFIG.surveyPrompt;
      var formUrl = (p && p.googleFormUrl) || runtime.config.googleFormUrl;
      if (feedbackBox) {
        feedbackBox.innerHTML =
          '<div class="survey-cta-box">' +
          '<strong style="font-size:14px;font-weight:600">Dampak memasak sudah ditambahkan ke catatan kumulatif</strong>' +
          '<p style="font-size:13px;color:var(--text-secondary)">' +
          escapeHtml(p.description) +
          "</p>" +
          '<a href="' +
          escapeHtml(formUrl) +
          '" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">' +
          "<span>" +
          escapeHtml(p.ctaLabel || "Isi Google Form Survei") +
          "</span>" +
          ICONS.external +
          "</a>" +
          "</div>";
      }
    }

    if (runtime.backendBase) {
      if (cookBtn) cookBtn.disabled = true;
      apiFetch("/recipes/" + encodeURIComponent(recipeId) + "/cook", {
        method: "POST",
        body: JSON.stringify({})
      })
        .then(function (result) {
          runtime.impact = result.impact;
          runtime.cookLogs.unshift(result.cookLog);
          renderImpact();
          renderCookHistory();
          showCookPrompt(result.surveyPrompt);
          showToast("Dampak memasak " + result.cookLog.recipeTitle + " tercatat");
        })
        .catch(function (err) {
          if (cookBtn) cookBtn.disabled = false;
          showToast(err.message || "Gagal mencatat aktivitas memasak");
        });
      return;
    }

    // Local mode with 15s cooldown
    var lastSame = runtime.cookLogs.find(function (l) {
      return l.recipeId === recipeId;
    });
    if (lastSame && Date.now() - new Date(lastSame.createdAt).getTime() < COOK_COOLDOWN_MS) {
      showToast("Resep ini baru saja dicatat, tunggu beberapa detik");
      return;
    }

    var recipe = runtime.recipes.find(function (r) {
      return r.id === recipeId;
    });
    if (!recipe) return;

    runtime.cookLogs.unshift({
      id: "cook-" + Date.now().toString(36),
      recipeId: recipe.id,
      recipeTitle: recipe.title,
      servings: recipe.servings || 1,
      gramsSaved: recipe.wasteSavedGrams,
      moneySavedRp: recipe.moneySavedRp,
      createdAt: new Date().toISOString()
    });
    saveLocalState();
    renderImpact();
    renderCookHistory();
    showCookPrompt();
    showToast("Dampak memasak " + recipe.title + " tercatat");
  }

  function handleVotePoll(pollId, optionId) {
    if (runtime.backendBase) {
      apiFetch("/polls/" + encodeURIComponent(pollId) + "/vote", {
        method: "POST",
        body: JSON.stringify({ optionId: optionId })
      })
        .then(function (result) {
          runtime.polls = runtime.polls.map(function (p) {
            return p.id === pollId ? result.poll : p;
          });
          renderPolls();
          showToast("Suara jajak pendapat tersimpan");
        })
        .catch(function (err) {
          showToast(err.message || "Gagal mengirim suara");
        });
      return;
    }

    runtime.pollVotesLocal[pollId] = optionId;
    runtime.polls = computeLocalPolls();
    saveLocalState();
    renderPolls();
    showToast("Suara jajak pendapat tersimpan");
  }


  // --- Event Wiring ---
  function bindEvents() {
    // Tab switching
    document.querySelectorAll(".nav-tab, .bottom-nav-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchTab(btn.getAttribute("data-tab"));
      });
    });

    // Hero contextual actions
    document.getElementById("btn-hero-primary").addEventListener("click", function () {
      if (runtime.activeTab === "surplus") {
        openPostModal();
      } else {
        switchTab("surplus");
      }
    });

    document.getElementById("btn-hero-secondary").addEventListener("click", function () {
      if (runtime.activeTab === "surplus") {
        openModal("qr-modal");
        renderQrModalContent();
      } else if (runtime.activeTab === "recipes") {
        switchTab("education");
      } else {
        switchTab("recipes");
      }
    });

    // Header & footer actions
    document.getElementById("btn-open-qr").addEventListener("click", function () {
      openModal("qr-modal");
      renderQrModalContent();
    });

    // Surplus filters
    document.getElementById("surplus-search").addEventListener("input", function (e) {
      runtime.surplusSearch = e.target.value;
      renderSurplusList();
    });

    document.getElementById("filter-available-only").addEventListener("change", function (e) {
      runtime.availableOnly = e.target.checked;
      renderSurplusList();
    });

    document.getElementById("surplus-category-chips").addEventListener("click", function (e) {
      var btn = e.target.closest(".chip");
      if (!btn) return;
      runtime.surplusCategory = btn.getAttribute("data-category");
      syncFilterChips("#surplus-category-chips", "data-category", runtime.surplusCategory);
      renderSurplusList();
    });

    document.getElementById("surplus-price-chips").addEventListener("click", function (e) {
      var btn = e.target.closest(".chip");
      if (!btn) return;
      runtime.priceType = btn.getAttribute("data-price");
      syncFilterChips("#surplus-price-chips", "data-price", runtime.priceType);
      renderSurplusList();
    });

    // Delegated surplus card claim & active claim status
    document.getElementById("surplus-list").addEventListener("click", function (e) {
      var btn = e.target.closest(".btn-claim-post");
      if (!btn) return;
      openClaimModal(btn.getAttribute("data-post-id"));
    });

    document.getElementById("claimed-history-list").addEventListener("click", function (e) {
      var btn = e.target.closest(".btn-claim-status");
      if (!btn) return;
      handleUpdateClaimStatus(btn.getAttribute("data-code"), btn.getAttribute("data-next"));
    });

    // Recipes filters & searchbar ingredient picker
    var ingSearchInput = document.getElementById("ingredient-search-input");
    var ingDropdown = document.getElementById("ingredient-dropdown");
    var ingCombobox = document.getElementById("ingredient-combobox");

    ingSearchInput.addEventListener("focus", function () {
      runtime.ingredientDropdownOpen = true;
      renderIngredientDropdown();
    });

    ingSearchInput.addEventListener("input", function (e) {
      runtime.ingredientQuery = e.target.value;
      runtime.ingredientDropdownOpen = true;
      renderIngredientDropdown();
    });

    ingSearchInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        var firstOpt = ingDropdown.querySelector(".ing-option");
        if (firstOpt) {
          toggleIngredientSelection(firstOpt.getAttribute("data-ing-id"));
          runtime.ingredientQuery = "";
          ingSearchInput.value = "";
          runtime.ingredientDropdownOpen = true;
          renderIngredientDropdown();
        }
      } else if (e.key === "Escape") {
        runtime.ingredientDropdownOpen = false;
        renderIngredientDropdown();
        ingSearchInput.blur();
      }
    });

    ingDropdown.addEventListener("click", function (e) {
      var btn = e.target.closest(".ing-option");
      if (!btn) return;
      toggleIngredientSelection(btn.getAttribute("data-ing-id"));
      runtime.ingredientQuery = "";
      ingSearchInput.value = "";
      runtime.ingredientDropdownOpen = true;
      renderIngredientDropdown();
      ingSearchInput.focus();
    });

    document.getElementById("selected-ingredients-pills").addEventListener("click", function (e) {
      var btn = e.target.closest(".selected-ing-pill");
      if (!btn) return;
      toggleIngredientSelection(btn.getAttribute("data-ing-id"));
    });

    document.getElementById("ingredient-quick-picks").addEventListener("click", function (e) {
      var btn = e.target.closest(".ing-chip");
      if (!btn) return;
      toggleIngredientSelection(btn.getAttribute("data-ing-id"));
    });

    document.addEventListener("click", function (e) {
      if (!runtime.ingredientDropdownOpen) return;
      if (ingCombobox && !ingCombobox.contains(e.target)) {
        runtime.ingredientDropdownOpen = false;
        renderIngredientDropdown();
      }
    });

    document.getElementById("btn-clear-ingredients").addEventListener("click", function () {
      runtime.selectedIngredients = [];
      runtime.ingredientQuery = "";
      if (ingSearchInput) ingSearchInput.value = "";
      if (!runtime.backendBase) saveLocalState();
      renderIngredients();
      renderRecipesList();
    });

    document.getElementById("recipe-method-chips").addEventListener("click", function (e) {
      var btn = e.target.closest(".chip");
      if (!btn) return;
      runtime.recipeMethod = btn.getAttribute("data-method");
      syncFilterChips("#recipe-method-chips", "data-method", runtime.recipeMethod);
      renderRecipesList();
    });

    document.getElementById("recipe-cookbook-chips").addEventListener("click", function (e) {
      var btn = e.target.closest(".chip");
      if (!btn) return;
      runtime.recipeCookbook = btn.getAttribute("data-cookbook");
      syncFilterChips("#recipe-cookbook-chips", "data-cookbook", runtime.recipeCookbook);
      renderRecipesList();
    });

    document.getElementById("recipe-search").addEventListener("input", function (e) {
      runtime.recipeSearch = e.target.value;
      renderRecipesList();
    });

    document.getElementById("recipes-list").addEventListener("click", function (e) {
      var btn = e.target.closest(".btn-open-recipe");
      if (!btn) return;
      openRecipeModal(btn.getAttribute("data-recipe-id"));
    });

    // Education & polls
    document.getElementById("storage-search").addEventListener("input", function (e) {
      runtime.storageQuery = e.target.value;
      renderStorageTips();
    });

    document.getElementById("quick-poll-container").addEventListener("click", function (e) {
      var btn = e.target.closest(".poll-option-btn");
      if (!btn) return;
      handleVotePoll(btn.getAttribute("data-poll-id"), btn.getAttribute("data-option-id"));
    });

    // Modal forms & close buttons
    document.getElementById("claim-form").addEventListener("submit", handleClaimSubmit);
    document.getElementById("post-form").addEventListener("submit", handlePostSubmit);
    bindPickupTimeInputs();
    document.getElementById("btn-cook-recipe").addEventListener("click", handleCookRecipe);

    document.getElementById("post-price-type").addEventListener("change", function (e) {
      var wrap = document.getElementById("post-price-amount-wrap");
      if (wrap) wrap.classList.toggle("is-hidden", e.target.value !== "tebus");
    });

    document.getElementById("post-maps-url").addEventListener("input", function (e) {
      updatePostLocationPreview(e.target.value);
    });

    document.getElementById("btn-use-my-location").addEventListener("click", function () {
      var btn = document.getElementById("btn-use-my-location");
      var statusEl = document.getElementById("post-location-status");
      var mapsInput = document.getElementById("post-maps-url");
      if (!navigator.geolocation) {
        if (statusEl) {
          statusEl.textContent = "Perangkat ini tidak mendukung geolokasi; tempel tautan Google Maps secara manual";
          statusEl.classList.remove("is-hidden");
        }
        return;
      }
      if (btn) {
        btn.disabled = true;
        btn.textContent = "Mengambil lokasi...";
      }
      navigator.geolocation.getCurrentPosition(
        function (pos) {
          var lat = Number(pos.coords.latitude.toFixed(6));
          var lng = Number(pos.coords.longitude.toFixed(6));
          var url = "https://www.google.com/maps/search/?api=1&query=" + lat + "," + lng;
          runtime.pendingPostCoords = { lat: lat, lng: lng };
          if (mapsInput) mapsInput.value = url;
          updatePostLocationPreview(url);
          if (statusEl) {
            statusEl.textContent = "Titik koordinat berhasil diambil (" + lat + ", " + lng + ")";
            statusEl.classList.remove("is-hidden");
          }
          if (btn) {
            btn.disabled = false;
            btn.textContent = "Gunakan Lokasi Saya";
          }
        },
        function () {
          if (statusEl) {
            statusEl.textContent = "Izin lokasi ditolak atau tidak tersedia; silakan tempel tautan Google Maps manual";
            statusEl.classList.remove("is-hidden");
          }
          if (btn) {
            btn.disabled = false;
            btn.textContent = "Gunakan Lokasi Saya";
          }
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    });

    document.getElementById("post-photo-input").addEventListener("change", function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      resizeImageToDataUrl(file, function (dataUrl) {
        var wrap = document.getElementById("post-photo-preview-wrap");
        var img = document.getElementById("post-photo-preview");
        if (!dataUrl) {
          showToast("Gagal membaca berkas foto yang dipilih");
          return;
        }
        runtime.pendingPostPhotoUrl = dataUrl;
        if (img) img.src = dataUrl;
        if (wrap) wrap.classList.remove("is-hidden");
      });
    });

    document.getElementById("btn-clear-post-photo").addEventListener("click", function () {
      runtime.pendingPostPhotoUrl = null;
      var input = document.getElementById("post-photo-input");
      var wrap = document.getElementById("post-photo-preview-wrap");
      var img = document.getElementById("post-photo-preview");
      if (input) input.value = "";
      if (img) img.src = "";
      if (wrap) wrap.classList.add("is-hidden");
    });

    document.getElementById("qr-custom-url").addEventListener("input", renderQrModalContent);

    document.getElementById("btn-provider-notif").addEventListener("click", function () {
      openModal("notif-modal");
      renderProviderNotifications();
      syncProviderNotificationsFromCloud(true);
      markAllNotificationsRead();
    });

    document.getElementById("btn-mark-notifs-read").addEventListener("click", function () {
      markAllNotificationsRead();
      showToast("Semua notifikasi ditandai sudah dibaca");
    });

    // Close modal handlers
    [
      "claim-modal-close",
      "btn-claim-done",
      "post-modal-close",
      "recipe-modal-close",
      "qr-modal-close",
      "notif-modal-close"
    ].forEach(function (id) {
      var btn = document.getElementById(id);
      if (btn) btn.addEventListener("click", closeAllModals);
    });

    document.querySelectorAll(".modal-backdrop").forEach(function (backdrop) {
      backdrop.addEventListener("click", function (e) {
        if (e.target === backdrop) closeAllModals();
      });
    });

    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeAllModals();
    });
  }

  // --- Boot ---
  function init() {
    var local = loadLocalState();
    runtime.posts = local.posts;
    runtime.claims = local.claims;
    runtime.cookLogs = local.cookLogs;
    runtime.selectedIngredients = local.selectedIngredients;
    runtime.pollVotesLocal = local.pollVotes;
    runtime.config.googleFormUrl = local.googleFormUrl;
    runtime.polls = computeLocalPolls();
    runtime.impact = computeLocalImpact();
    runtime.notifications = loadLocalNotifications();
    runtime.seenNotificationIds = loadSeenNotificationIds();

    if (typeof BroadcastChannel !== "undefined") {
      try {
        runtime.notifChannel = new BroadcastChannel("reloitb_provider_notifs");
        runtime.notifChannel.onmessage = function (ev) {
          if (!ev || !ev.data) return;
          if (ev.data.recipientDeviceId && ev.data.recipientDeviceId !== getOrCreateDeviceId()) {
            return;
          }
          var added = mergeNotifications([ev.data]);
          if (added.length > 0) {
            renderProviderNotifications();
            showToast("Notifikasi Penyedia: " + (ev.data.userName || "Pembeli") + " konfirmasi ambil " + ev.data.code);
          }
        };
      } catch (_e) {
        // Ignore
      }
    }

    window.addEventListener("storage", function (e) {
      if (e.key === NOTIF_STORAGE_KEY) {
        var added = mergeNotifications(loadLocalNotifications());
        if (added.length > 0) renderProviderNotifications();
      }
    });

    if (window.location.protocol === "http:" || window.location.protocol === "https:") {
      syncProviderNotificationsFromCloud(true);
      runtime.notifPollTimer = setInterval(function () {
        if (!document.hidden) {
          syncProviderNotificationsFromCloud(false);
          if (runtime.netlifyCloud) syncNetlifyBoardFromCloud();
        }
      }, 4000);
      document.addEventListener("visibilitychange", function () {
        if (!document.hidden) {
          syncProviderNotificationsFromCloud(false);
          if (runtime.netlifyCloud) syncNetlifyBoardFromCloud();
        }
      });
    }

    bindEvents();
    renderAll();

    // Upgrade to live Express backend automatically if running, otherwise Netlify Blobs cloud
    detectBackend().then(function (base) {
      if (!base) {
        updateSyncUi(false);
        if (window.location.protocol === "http:" || window.location.protocol === "https:") {
          netlifyBoardRequest("GET")
            .then(function (payload) {
              runtime.netlifyCloud = true;
              applyNetlifyCloudState(payload);
              updateSyncUi(true);
              renderImpact();
              renderSurplusList();
            })
            .catch(function () {});
        }
        return;
      }
      runtime.backendBase = base;
      bootstrapFromBackend()
        .then(function () {
          connectSse();
        })
        .catch(function () {
          runtime.backendBase = null;
          updateSyncUi(false);
        });
    });
  }

  init();
})();
