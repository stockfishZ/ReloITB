import { getDeployStore } from "@netlify/blobs";

const NOTIF_STORE = "reloitb-pickup-notifs";
const BOARD_STORE = "reloitb-surplus-board";
const MAX_ITEMS = 25;

function noStoreHeaders(extra = {}) {
  return {
    "Cache-Control": "no-store",
    ...extra
  };
}

function sanitizeId(raw) {
  return String(raw || "")
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "")
    .slice(0, 64);
}

export default async (req) => {
  const store = getDeployStore({ name: NOTIF_STORE, consistency: "strong" });
  const url = new URL(req.url);

  if (req.method === "GET") {
    const deviceId = sanitizeId(url.searchParams.get("deviceId"));
    if (!deviceId) {
      return Response.json(
        { ok: true, notifications: [] },
        { status: 200, headers: noStoreHeaders() }
      );
    }

    try {
      const prefix = `notif/${deviceId}/`;
      const { blobs } = await store.list({ prefix });
      const keys = blobs
        .map((b) => b.key)
        .sort()
        .slice(0, MAX_ITEMS);
      const items = await Promise.all(
        keys.map((key) => store.get(key, { type: "json", consistency: "strong" }).catch(() => null))
      );
      const notifications = items.filter((item) => item && item.code && item.title);
      return Response.json(
        { ok: true, notifications },
        { status: 200, headers: noStoreHeaders() }
      );
    } catch (err) {
      return Response.json(
        { ok: false, error: err && err.message ? err.message : "Failed to load notifications" },
        { status: 500, headers: noStoreHeaders() }
      );
    }
  }

  if (req.method === "POST") {
    let body = null;
    try {
      body = await req.json();
    } catch {
      return Response.json(
        { ok: false, error: "Invalid JSON body" },
        { status: 400, headers: noStoreHeaders() }
      );
    }

    const code = String((body && body.code) || "").trim().slice(0, 32);
    const title = String((body && body.title) || "").trim().slice(0, 140);
    const postId = sanitizeId(body && body.postId);
    if (!code || !title) {
      return Response.json(
        { ok: false, error: "Missing code or title" },
        { status: 400, headers: noStoreHeaders() }
      );
    }

    let recipientId = "";
    if (postId) {
      const boardStore = getDeployStore({ name: BOARD_STORE, consistency: "strong" });
      const post = await boardStore.get(`posts/${postId}`, { type: "json", consistency: "strong" }).catch(() => null);
      recipientId = sanitizeId(post && post.createdByDeviceId);
    }

    if (!recipientId) {
      return Response.json(
        { ok: true, skipped: true, reason: "NO_UPLOADER" },
        { status: 200, headers: noStoreHeaders() }
      );
    }

    const pickedUpAt =
      body && body.pickedUpAt && !Number.isNaN(Date.parse(String(body.pickedUpAt)))
        ? new Date(String(body.pickedUpAt)).toISOString()
        : new Date().toISOString();

    const event = {
      id: `notif-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      code,
      postId: postId || null,
      title,
      vendor: String((body && body.vendor) || "Penyedia ReloITB").trim().slice(0, 120),
      portions: Math.max(1, Math.min(200, Number((body && body.portions) || 1) || 1)),
      userName: String((body && body.userName) || "Mahasiswa / Warga").trim().slice(0, 80),
      pickedUpAt
    };

    const invertedTs = String(Math.max(0, 9999999999999 - Date.now())).padStart(13, "0");
    const safeCode = code.replace(/[^a-zA-Z0-9_-]/g, "");
    const rand = Math.random().toString(36).slice(2, 8);
    const key = `notif/${recipientId}/${invertedTs}-${safeCode}-${rand}`;

    await store.setJSON(key, event);
    return Response.json(
      { ok: true, notification: event },
      { status: 201, headers: noStoreHeaders() }
    );
  }

  return Response.json(
    { ok: false, error: "Method not allowed" },
    { status: 405, headers: noStoreHeaders({ Allow: "GET, POST" }) }
  );
};
