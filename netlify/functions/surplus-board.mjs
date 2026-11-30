import { getDeployStore } from "@netlify/blobs";

const BOARD_STORE = "reloitb-surplus-board";
const NOTIF_STORE = "reloitb-pickup-notifs";
const POST_PREFIX = "posts/";
const CLAIM_PREFIX = "claims/";

const DEFAULT_GRAMS = {
  "Makanan Matang": 350,
  Snack: 220,
  "Bahan Segar": 500
};

const SEED_POST = {
  id: "sp-2",
  title: "[CONTOH] Nasi Box Seminar Nasional STEI",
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
  createdAt: "2026-11-30T05:00:00.000Z",
  status: "active",
  isSeed: true,
  createdByDeviceId: null
};

function noStoreHeaders(extra = {}) {
  return {
    "Cache-Control": "no-store",
    ...extra
  };
}

function normalizePhone(raw) {
  let digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("0")) digits = "62" + digits.slice(1);
  else if (digits.startsWith("8")) digits = "62" + digits;
  return /^62[0-9]{8,13}$/.test(digits) ? digits : null;
}

function generateCode(prefix = "RLO-") {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let body = "";
  for (let i = 0; i < 4; i += 1) {
    body += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return prefix + body;
}

async function writeJsonSafe(store, key, value, options) {
  try {
    const res = await store.setJSON(key, value, options);
    if (res && typeof res.modified === "boolean") {
      return res.modified;
    }
    return true;
  } catch (err) {
    const status = err && (err.status || err.statusCode);
    const msg = String((err && err.message) || "");
    if (status === 412 || status === 409 || /precondition|match|exist/i.test(msg)) {
      return false;
    }
    throw err;
  }
}

async function ensureSeeded(store) {
  const marker = await store.get("meta/seeded", { type: "text", consistency: "strong" });
  if (marker === null) {
    await writeJsonSafe(store, `${POST_PREFIX}sp-2`, SEED_POST, { onlyIfNew: true });
    await store.set("meta/seeded", "1", { onlyIfNew: true }).catch(() => {});
  }
}

function sanitizePostForClient(post, requesterDeviceId) {
  if (!post) return null;
  const { createdByDeviceId, ...rest } = post;
  return {
    ...rest,
    isMine: Boolean(requesterDeviceId && createdByDeviceId && createdByDeviceId === requesterDeviceId)
  };
}

async function readState(store, requesterDeviceId) {
  await ensureSeeded(store);

  const [postList, claimList] = await Promise.all([
    store.list({ prefix: POST_PREFIX }),
    store.list({ prefix: CLAIM_PREFIX })
  ]);

  const rawPosts = (
    await Promise.all(
      postList.blobs.map((b) =>
        store.get(b.key, { type: "json", consistency: "strong" }).catch(() => null)
      )
    )
  ).filter((p) => p && p.id && p.status !== "hidden");

  rawPosts.sort((a, b) => {
    const aAvail = Number(a.portionsLeft) > 0 ? 0 : 1;
    const bAvail = Number(b.portionsLeft) > 0 ? 0 : 1;
    if (aAvail !== bAvail) return aAvail - bAvail;
    return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
  });

  const claims = (
    await Promise.all(
      claimList.blobs.map((b) =>
        store.get(b.key, { type: "json", consistency: "strong" }).catch(() => null)
      )
    )
  ).filter((c) => c && c.code);

  let portionsSaved = 0;
  let gramsSaved = 0;
  let moneySavedRp = 0;

  for (const c of claims) {
    if (c.status !== "cancelled") {
      portionsSaved += Number(c.portions || 0);
      gramsSaved += Number(c.gramsSaved || 0);
      moneySavedRp += Number(c.moneySavedRp || 0);
    }
  }

  return {
    posts: rawPosts.map((p) => sanitizePostForClient(p, requesterDeviceId)),
    impact: {
      portionsSaved,
      gramsSaved,
      kgSaved: Number((gramsSaved / 1000).toFixed(2)),
      moneySavedRp,
      breakdown: {
        baseline: { portionsSaved: 0, gramsSaved: 0, moneySavedRp: 0 },
        liveClaims: { portionsSaved, gramsSaved, moneySavedRp },
        liveCooking: { portionsSaved: 0, gramsSaved: 0, moneySavedRp: 0 }
      }
    }
  };
}

async function emitExclusiveNotification(post, claim) {
  const recipientId = String((post && post.createdByDeviceId) || "").replace(/[^a-zA-Z0-9_-]/g, "");
  if (!recipientId) return false;

  const notifStore = getDeployStore({ name: NOTIF_STORE, consistency: "strong" });
  const event = {
    id: `notif-${claim.code}-${Date.now().toString(36)}`,
    code: claim.code,
    postId: claim.postId,
    title: claim.title,
    vendor: claim.vendor,
    portions: Number(claim.portions || 1),
    userName: claim.userName || "Mahasiswa / Warga",
    pickedUpAt: claim.pickedUpAt || new Date().toISOString()
  };

  const invertedTs = String(Math.max(0, 9999999999999 - Date.now())).padStart(13, "0");
  const safeCode = String(claim.code).replace(/[^a-zA-Z0-9_-]/g, "");
  const rand = Math.random().toString(36).slice(2, 8);
  const key = `notif/${recipientId}/${invertedTs}-${safeCode}-${rand}`;

  await notifStore.setJSON(key, event);
  return true;
}

export default async (req) => {
  const store = getDeployStore({ name: BOARD_STORE, consistency: "strong" });
  const url = new URL(req.url);
  const queryDeviceId = url.searchParams.get("deviceId") || "";

  if (req.method === "GET") {
    try {
      const state = await readState(store, queryDeviceId);
      return Response.json({ ok: true, ...state }, { status: 200, headers: noStoreHeaders() });
    } catch (err) {
      return Response.json(
        { ok: false, error: err && err.message ? err.message : "Gagal memuat data pangan" },
        { status: 500, headers: noStoreHeaders() }
      );
    }
  }

  if (req.method === "POST") {
    try {
      let body = null;
      try {
        body = await req.json();
      } catch {
        return Response.json(
          { ok: false, error: "Payload JSON tidak valid" },
          { status: 400, headers: noStoreHeaders() }
        );
      }

      const action = body && body.action;
      const deviceId = String((body && body.deviceId) || "").trim().slice(0, 64);

      if (action === "create_post") {
      const title = String(body.title || "").trim().slice(0, 120);
      const vendor = String(body.vendor || "").trim().slice(0, 100);
      const category = ["Makanan Matang", "Snack", "Bahan Segar"].includes(body.category)
        ? body.category
        : "Makanan Matang";
      const priceType = body.priceType === "tebus" ? "tebus" : "gratis";
      const priceAmount =
        priceType === "tebus" ? Math.max(1000, Math.min(50000, Number(body.priceAmount || 12000))) : 0;
      const portions = Math.max(1, Math.min(200, Number(body.portions || 1) || 1));
      const pickupWindow = String(body.pickupWindow || "").trim().slice(0, 80);
      const location = String(body.location || "").trim().slice(0, 200);
      const whatsapp = normalizePhone(body.whatsapp);
      const description = String(body.description || "").trim().slice(0, 600);

      if (!title || !vendor || !pickupWindow || !location || !whatsapp || !description) {
        return Response.json(
          { ok: false, error: "Data penawaran belum lengkap atau nomor WhatsApp tidak valid" },
          { status: 400, headers: noStoreHeaders() }
        );
      }

      const id = `sp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const gramsPerPortion = DEFAULT_GRAMS[category] || 320;
      const estimatedRetailValueRp =
        priceType === "tebus" ? Math.round(priceAmount / 0.75 / 500) * 500 : 20000;
      const lat = body.latitude != null && Number.isFinite(Number(body.latitude)) ? Number(body.latitude) : null;
      const lng = body.longitude != null && Number.isFinite(Number(body.longitude)) ? Number(body.longitude) : null;
      const mapsUrl =
        body.mapsUrl && /^https?:\/\//i.test(String(body.mapsUrl).trim())
          ? String(body.mapsUrl).trim().slice(0, 500)
          : lat !== null && lng !== null
            ? `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
            : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location + ", Bandung")}`;

      const photoUrl =
        body.photoUrl && typeof body.photoUrl === "string" && body.photoUrl.length <= 2_000_000
          ? body.photoUrl
          : null;

      const post = {
        id,
        title,
        vendor,
        category,
        priceType,
        priceAmount,
        portionsLeft: portions,
        totalPortions: portions,
        gramsPerPortion,
        estimatedRetailValueRp,
        savingsPerPortionRp: Math.max(0, estimatedRetailValueRp - priceAmount),
        pickupWindow,
        location,
        latitude: lat,
        longitude: lng,
        mapsUrl,
        whatsapp,
        description,
        photoUrl,
        isCampusEvent: Boolean(body.isCampusEvent),
        createdAt: new Date().toISOString(),
        status: "active",
        isSeed: false,
        createdByDeviceId: deviceId || null
      };

      await store.setJSON(`${POST_PREFIX}${id}`, post);
      const state = await readState(store, deviceId);
      return Response.json(
        { ok: true, post: sanitizePostForClient(post, deviceId), ...state },
        { status: 201, headers: noStoreHeaders() }
      );
    }

    if (action === "claim") {
      await ensureSeeded(store);
      const postId = String(body.postId || "").replace(/[^a-zA-Z0-9_-]/g, "");
      const portions = Number(body.portions) === 2 ? 2 : 1;
      const userName = String(body.userName || "Mahasiswa / Warga").trim().slice(0, 80) || "Mahasiswa / Warga";
      const note = body.note ? String(body.note).trim().slice(0, 200) : null;

      if (!postId) {
        return Response.json({ ok: false, error: "Post tidak valid" }, { status: 400, headers: noStoreHeaders() });
      }

      const postKey = `${POST_PREFIX}${postId}`;
      let updatedPost = null;

      for (let attempt = 0; attempt < 5; attempt += 1) {
        const entry = await store.getWithMetadata(postKey, { type: "json", consistency: "strong" });
        if (!entry || !entry.data) {
          return Response.json(
            { ok: false, error: "Penawaran makanan tidak ditemukan" },
            { status: 404, headers: noStoreHeaders() }
          );
        }
        const post = entry.data;
        if (Number(post.portionsLeft) < portions) {
          return Response.json(
            { ok: false, error: "Maaf, sisa porsi sudah habis atau tidak mencukupi" },
            { status: 409, headers: noStoreHeaders() }
          );
        }

        const candidate = {
          ...post,
          portionsLeft: Number(post.portionsLeft) - portions
        };
        const saved = await writeJsonSafe(store, postKey, candidate, { onlyIfMatch: entry.etag });
        if (saved) {
          updatedPost = candidate;
          break;
        }
      }

      if (!updatedPost) {
        return Response.json(
          { ok: false, error: "Banyak permintaan bersamaan, silakan coba klaim ulang" },
          { status: 409, headers: noStoreHeaders() }
        );
      }

      let code = generateCode("RLO-");
      const savingsPerPortion = Math.max(
        0,
        Number(updatedPost.estimatedRetailValueRp || 20000) -
          (updatedPost.priceType === "tebus" ? Number(updatedPost.priceAmount || 0) : 0)
      );

      const claim = {
        id: `clm-${Date.now().toString(36)}`,
        code,
        postId: updatedPost.id,
        title: updatedPost.title,
        vendor: updatedPost.vendor,
        location: updatedPost.location,
        latitude: updatedPost.latitude != null ? updatedPost.latitude : null,
        longitude: updatedPost.longitude != null ? updatedPost.longitude : null,
        mapsUrl: updatedPost.mapsUrl || null,
        pickupWindow: updatedPost.pickupWindow,
        whatsapp: updatedPost.whatsapp,
        priceType: updatedPost.priceType,
        priceAmount: updatedPost.priceAmount,
        portions,
        gramsSaved: portions * Number(updatedPost.gramsPerPortion || 320),
        moneySavedRp: portions * savingsPerPortion,
        userName,
        note,
        status: "active",
        claimerDeviceId: deviceId || null,
        createdAt: new Date().toISOString()
      };

      const savedClaim = await writeJsonSafe(store, `${CLAIM_PREFIX}${code}`, claim, { onlyIfNew: true });
      if (!savedClaim) {
        code = `RLO-${Date.now().toString(36).toUpperCase().slice(-4)}`;
        claim.code = code;
        await store.setJSON(`${CLAIM_PREFIX}${code}`, claim);
      }

      const state = await readState(store, deviceId);
      return Response.json(
        { ok: true, claim, post: sanitizePostForClient(updatedPost, deviceId), ...state },
        { status: 201, headers: noStoreHeaders() }
      );
    }

    if (action === "update_claim_status") {
      const code = String(body.code || "").replace(/[^a-zA-Z0-9_-]/g, "");
      const nextStatus = body.status === "cancelled" ? "cancelled" : body.status === "picked_up" ? "picked_up" : null;

      if (!code || !nextStatus) {
        return Response.json({ ok: false, error: "Kode atau status tidak valid" }, { status: 400, headers: noStoreHeaders() });
      }

      const claimKey = `${CLAIM_PREFIX}${code}`;
      const claim = await store.get(claimKey, { type: "json", consistency: "strong" });
      if (!claim) {
        return Response.json({ ok: false, error: "Klaim tidak ditemukan" }, { status: 404, headers: noStoreHeaders() });
      }
      if (claim.claimerDeviceId && deviceId && claim.claimerDeviceId !== deviceId) {
        return Response.json({ ok: false, error: "Akses ditolak untuk perangkat lain" }, { status: 403, headers: noStoreHeaders() });
      }
      if (claim.status !== "active") {
        const state = await readState(store, deviceId);
        return Response.json({ ok: true, claim, ...state }, { status: 200, headers: noStoreHeaders() });
      }

      const updatedClaim = {
        ...claim,
        status: nextStatus,
        ...(nextStatus === "picked_up" ? { pickedUpAt: new Date().toISOString() } : {})
      };
      await store.setJSON(claimKey, updatedClaim);

      const postKey = `${POST_PREFIX}${claim.postId}`;
      let updatedPost = await store.get(postKey, { type: "json", consistency: "strong" });

      if (nextStatus === "cancelled" && updatedPost) {
        for (let attempt = 0; attempt < 5; attempt += 1) {
          const entry = await store.getWithMetadata(postKey, { type: "json", consistency: "strong" });
          if (!entry || !entry.data) break;
          const nextLeft = Math.min(
            Number(entry.data.totalPortions),
            Number(entry.data.portionsLeft) + Number(claim.portions)
          );
          const candidate = { ...entry.data, portionsLeft: nextLeft };
          const savedCancel = await writeJsonSafe(store, postKey, candidate, { onlyIfMatch: entry.etag });
          if (savedCancel) {
            updatedPost = candidate;
            break;
          }
        }
      } else if (nextStatus === "picked_up" && updatedPost) {
        await emitExclusiveNotification(updatedPost, updatedClaim);
      }

      const state = await readState(store, deviceId);
      return Response.json(
        {
          ok: true,
          claim: updatedClaim,
          post: updatedPost ? sanitizePostForClient(updatedPost, deviceId) : null,
          ...state
        },
        { status: 200, headers: noStoreHeaders() }
      );
    }

      return Response.json({ ok: false, error: "Aksi tidak dikenal" }, { status: 400, headers: noStoreHeaders() });
    } catch (err) {
      return Response.json(
        { ok: false, error: err && err.message ? err.message : "Kesalahan internal server" },
        { status: 500, headers: noStoreHeaders() }
      );
    }
  }

  return Response.json(
    { ok: false, error: "Method not allowed" },
    { status: 405, headers: noStoreHeaders({ Allow: "GET, POST" }) }
  );
};
