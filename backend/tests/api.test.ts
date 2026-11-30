import http from "node:http";
import type { AddressInfo } from "node:net";
import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp, type AppInstance } from "../src/app.js";
import { loadEnv } from "../src/config/env.js";
import { resetDemoData } from "../src/db/seed.js";
import { SseHub } from "../src/realtime/sseHub.js";

function createTestInstance(): AppInstance {
  const env = loadEnv({
    DB_PATH: ":memory:",
    PRESENTER_PIN: "2011",
    GOOGLE_FORM_URL: "https://forms.gle/test-wi2011-survey",
    PUBLIC_APP_URL: "https://reloitb.example.com"
  });
  const sseHub = new SseHub(0);
  return createApp({ env, sseHub });
}

describe("ReloITB Backend API", () => {
  const instance = createTestInstance();
  const { app, db, env, sseHub } = instance;

  beforeEach(() => {
    resetDemoData(db, env, { resetConfig: true });
  });

  afterAll(() => {
    sseHub.closeAll();
    db.close();
  });

  describe("1. Health, Config & Device Session", () => {
    it("returns healthy status and generates X-Device-Id session header", async () => {
      const res = await request(app).get("/api/v1/health");
      expect(res.status).toBe(200);
      expect(res.body.ok).toBe(true);
      expect(res.body.data.status).toBe("ok");
      expect(res.body.data.db).toBe("connected");
      expect(res.headers["x-device-id"]).toMatch(/^dev-/);
    });

    it("returns config with 3 food safety checklists and no internal dev notes", async () => {
      const res = await request(app).get("/api/v1/config");
      expect(res.status).toBe(200);
      expect(res.body.ok).toBe(true);
      expect(res.body.data.googleFormUrl).toBe("https://forms.gle/test-wi2011-survey");
      expect(res.body.data.foodSafetyChecklist).toHaveLength(3);
      expect(res.body.data.baselineImpact).toEqual({
        portionsSaved: 0,
        gramsSaved: 0,
        moneySavedRp: 0
      });
      expect(JSON.stringify(res.body.data)).not.toContain("Catatan tim:");
    });

    it("returns 404 JSON envelope on unknown route", async () => {
      const res = await request(app).get("/api/v1/unknown-endpoint");
      expect(res.status).toBe(404);
      expect(res.body.ok).toBe(false);
      expect(res.body.error.code).toBe("NOT_FOUND");
    });
  });

  describe("2. Surplus Board (Berbagi Pangan)", () => {
    it("lists seeded surplus posts and supports search, category, priceType, and availability filters", async () => {
      const allRes = await request(app).get("/api/v1/surplus");
      expect(allRes.status).toBe(200);
      expect(allRes.body.data).toHaveLength(1);
      expect(allRes.body.data[0].shareWhatsappUrl).toContain("https://wa.me/?text=");

      const catRes = await request(app)
        .get("/api/v1/surplus")
        .query({ category: "Makanan Matang" });
      expect(catRes.status).toBe(200);
      expect(catRes.body.data).toHaveLength(1);

      const sp2 = allRes.body.data.find((p: any) => p.id === "sp-2");
      expect(sp2).toBeDefined();
      expect(sp2.title).toContain("[CONTOH]");
      expect(sp2.isCampusEvent).toBe(true);
      expect(sp2.photoUrl).toBe("assets/sample-ricebox.jpg");
      expect(sp2.mapsUrl).toContain("google.com/maps");

      const searchRes = await request(app)
        .get("/api/v1/surplus")
        .query({ q: "STEI" });
      expect(searchRes.status).toBe(200);
      expect(searchRes.body.data).toHaveLength(1);
      expect(searchRes.body.data[0].id).toBe("sp-2");

      const freeRes = await request(app)
        .get("/api/v1/surplus")
        .query({ priceType: "gratis" });
      expect(freeRes.status).toBe(200);
      expect(freeRes.body.data.every((p: any) => p.priceType === "gratis")).toBe(true);
    });

    it("rejects surplus creation if any of the 3 food safety checkboxes is false", async () => {
      const res = await request(app)
        .post("/api/v1/surplus")
        .send({
          title: "Nasi Uduk Pagi",
          vendor: "Warung Cisitu",
          category: "Makanan Matang",
          priceType: "tebus",
          priceAmount: 5000,
          portions: 4,
          pickupWindow: "10.00 - 11.30 WIB",
          location: "Jl. Cisitu Indah No. 10",
          whatsapp: "081234567890",
          description: "Sisa sarapan pagi yang masih hangat.",
          safetyChecks: {
            untouchedExcess: true,
            hygienicAndSafe: false,
            halalAndWithinWindow: true
          }
        });

      expect(res.status).toBe(400);
      expect(res.body.ok).toBe(false);
      expect(res.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("creates surplus post, normalizes Indonesian phone, and ensures positive retail savings", async () => {
      const res = await request(app)
        .post("/api/v1/surplus")
        .set("X-Device-Id", "device-poster-01")
        .send({
          title: "Kue Bolu & Risoles Rapat",
          vendor: "Panitia Labtek V",
          category: "Snack",
          priceType: "tebus",
          priceAmount: 20000,
          portions: 5,
          pickupWindow: "16.30 - 18.00 WIB",
          location: "Labtek V Lt. 2 ITB",
          latitude: -6.8902,
          longitude: 107.6101,
          mapsUrl: "https://www.google.com/maps/search/?api=1&query=-6.8902,107.6101",
          photoUrl: "assets/sample-ricebox.jpg",
          isCampusEvent: true,
          whatsapp: "0812-3456-7890",
          description: "Sisa konsumsi rapat lab, kotak masih tersegel rapi."
        });

      expect(res.status).toBe(201);
      expect(res.body.ok).toBe(true);
      expect(res.body.data.category).toBe("Snack");
      expect(res.body.data.isCampusEvent).toBe(true);
      expect(res.body.data.photoUrl).toBe("assets/sample-ricebox.jpg");
      expect(res.body.data.latitude).toBe(-6.8902);
      expect(res.body.data.longitude).toBe(107.6101);
      expect(res.body.data.mapsUrl).toBe(
        "https://www.google.com/maps/search/?api=1&query=-6.8902,107.6101"
      );
      expect(res.body.data.whatsapp).toBe("6281234567890");
      expect(res.body.data.portionsLeft).toBe(5);
      expect(res.body.data.estimatedRetailValueRp).toBe(26500);
      expect(res.body.data.savingsPerPortionRp).toBe(6500);

      const claimNewRes = await request(app)
        .post(`/api/v1/surplus/${res.body.data.id}/claims`)
        .set("X-Device-Id", "device-claimer-new")
        .send({
          portions: 1,
          userName: "Dina",
          confirmPickupWindow: true
        });
      expect(claimNewRes.status).toBe(201);
      expect(claimNewRes.body.data.claim.code).toMatch(/^RLO-[A-Z2-9]{4,}$/);
      expect(claimNewRes.body.data.claim.latitude).toBe(-6.8902);
      expect(claimNewRes.body.data.claim.longitude).toBe(107.6101);
      expect(claimNewRes.body.data.claim.mapsUrl).toBe(
        "https://www.google.com/maps/search/?api=1&query=-6.8902,107.6101"
      );
    });
  });

  describe("3. Claim Flow & Active Claims", () => {
    it("claims portions atomically, generates RLO-XXXX, updates impact, and prevents overselling", async () => {
      const postRes = await request(app)
        .post("/api/v1/surplus")
        .set("X-Device-Id", "device-poster-flow")
        .send({
          title: "Nasi Ayam Geprek Tamansari",
          vendor: "Warung Tamansari",
          category: "Makanan Matang",
          priceType: "tebus",
          priceAmount: 12000,
          portions: 4,
          pickupWindow: "20.00 - 21.15 WIB",
          location: "Jl. Tamansari No. 42",
          whatsapp: "081234567005",
          description: "Porsi nasi ayam geprek sisa malam."
        });
      expect(postRes.status).toBe(201);
      const targetId = postRes.body.data.id as string;

      const claimRes = await request(app)
        .post(`/api/v1/surplus/${targetId}/claims`)
        .set("X-Device-Id", "device-claimer-1")
        .send({
          portions: 2,
          userName: "Raka STEI",
          note: "Ambil jam 20.15 ya",
          confirmPickupWindow: true
        });

      expect(claimRes.status).toBe(201);
      expect(claimRes.body.ok).toBe(true);
      expect(claimRes.body.data.claim.code).toMatch(/^RLO-[A-Z2-9]{4,}$/);
      expect(claimRes.body.data.claim.location).toContain("Tamansari");
      expect(claimRes.body.data.claim.mapsUrl).toContain("google.com/maps");
      expect(claimRes.body.data.claim.pickupChecklist).toHaveLength(3);
      expect(claimRes.body.data.claim.whatsappUrl).toContain("https://wa.me/6281234567005");
      expect(claimRes.body.data.surveyPrompt.googleFormUrl).toBe(
        "https://forms.gle/test-wi2011-survey"
      );
      expect(claimRes.body.data.post.portionsLeft).toBe(2);
      expect(claimRes.body.data.impact.portionsSaved).toBe(2);
      expect(claimRes.body.data.impact.gramsSaved).toBe(2 * 350);

      // Oversell check (only 2 left, requesting 2 succeeds, then requesting 1 fails)
      const secondClaim = await request(app)
        .post(`/api/v1/surplus/${targetId}/claims`)
        .set("X-Device-Id", "device-claimer-2")
        .send({
          portions: 2,
          confirmPickupWindow: true
        });
      expect(secondClaim.status).toBe(201);
      expect(secondClaim.body.data.post.portionsLeft).toBe(0);
      expect(secondClaim.body.data.post.isAvailable).toBe(false);

      const thirdClaim = await request(app)
        .post(`/api/v1/surplus/${targetId}/claims`)
        .set("X-Device-Id", "device-claimer-3")
        .send({
          portions: 1,
          confirmPickupWindow: true
        });
      expect(thirdClaim.status).toBe(409);
      expect(thirdClaim.body.error.code).toBe("INSUFFICIENT_PORTIONS");

      // availableOnly=true hides targetId now
      const availRes = await request(app)
        .get("/api/v1/surplus")
        .query({ availableOnly: "true" });
      expect(availRes.body.data.some((p: any) => p.id === targetId)).toBe(false);

      // Device-scoped GET /claims returns claim with full location & WhatsApp URL
      const myClaims = await request(app)
        .get("/api/v1/claims")
        .set("X-Device-Id", "device-claimer-1");
      expect(myClaims.status).toBe(200);
      expect(myClaims.body.data).toHaveLength(1);
      expect(myClaims.body.data[0].code).toBe(claimRes.body.data.claim.code);
      expect(myClaims.body.data[0].whatsappUrl).toContain("wa.me");
    });

    it("allows owner to cancel claim and restores portions & impact, while blocking other devices", async () => {
      const created = await request(app)
        .post("/api/v1/surplus/sp-2/claims")
        .set("X-Device-Id", "device-owner-a")
        .send({ portions: 2, confirmPickupWindow: true });
      const code = created.body.data.claim.code as string;

      const forbiddenCancel = await request(app)
        .patch(`/api/v1/claims/${code}/status`)
        .set("X-Device-Id", "device-other-b")
        .send({ status: "cancelled" });
      expect(forbiddenCancel.status).toBe(403);

      const okCancel = await request(app)
        .patch(`/api/v1/claims/${code}/status`)
        .set("X-Device-Id", "device-owner-a")
        .send({ status: "cancelled" });
      expect(okCancel.status).toBe(200);
      expect(okCancel.body.data.claim.status).toBe("cancelled");
      expect(okCancel.body.data.post.portionsLeft).toBe(12);
      expect(okCancel.body.data.impact.portionsSaved).toBe(0);
    });
  });

  describe("4. Recipes & Ingredients (Olahan Sisa & Gizi)", () => {
    it("returns grouped ingredients and ranks recipes accurately by match %, method, and cookbook", async () => {
      const ingRes = await request(app).get("/api/v1/ingredients");
      expect(ingRes.status).toBe(200);
      expect(ingRes.body.data.items).toHaveLength(34);
      expect(Object.keys(ingRes.body.data.grouped)).toEqual([
        "Karbohidrat",
        "Protein",
        "Sayur & Buah",
        "Bumbu & Pelengkap"
      ]);

      const ingSearchRes = await request(app)
        .get("/api/v1/ingredients")
        .query({ q: "kangkung" });
      expect(ingSearchRes.status).toBe(200);
      expect(ingSearchRes.body.data.items).toHaveLength(1);
      expect(ingSearchRes.body.data.items[0].id).toBe("kangkung");

      // rc-5 (Roti Panggang Pisang Keju) needs exactly ["roti", "pisang", "keju"]
      const matchRes = await request(app)
        .get("/api/v1/recipes")
        .query({ ingredients: "roti,pisang,keju" });
      expect(matchRes.status).toBe(200);
      expect(matchRes.body.data[0].id).toBe("rc-5");
      expect(matchRes.body.data[0].matchPercent).toBe(100);
      expect(matchRes.body.data[0].isiPiringku).toHaveProperty("karbohidrat");
      expect(matchRes.body.data[0].servings).toBeGreaterThanOrEqual(1);

      const rcRes = await request(app)
        .get("/api/v1/recipes")
        .query({ method: "Rice Cooker" });
      expect(rcRes.status).toBe(200);
      expect(rcRes.body.data).toHaveLength(6);
      expect(rcRes.body.data.every((r: any) => r.method === "Rice Cooker")).toBe(true);

      const mustikaRes = await request(app)
        .get("/api/v1/recipes")
        .query({ cookbook: "mustika-rasa" });
      expect(mustikaRes.status).toBe(200);
      expect(mustikaRes.body.data).toHaveLength(7);
      expect(
        mustikaRes.body.data.every((r: any) => r.cookbookId === "mustika-rasa")
      ).toBe(true);

      const piringRes = await request(app)
        .get("/api/v1/recipes")
        .query({ cookbook: "isi-piringku" });
      expect(piringRes.status).toBe(200);
      expect(piringRes.body.data).toHaveLength(7);
      expect(
        piringRes.body.data.every((r: any) => r.cookbookId === "isi-piringku")
      ).toBe(true);
    });

    it("logs cooked recipe, updates impact, enforces duplicate cooldown, and lists cook logs", async () => {
      const cookRes = await request(app)
        .post("/api/v1/recipes/rc-1/cook")
        .set("X-Device-Id", "device-cook-1")
        .send({});
      expect(cookRes.status).toBe(201);
      expect(cookRes.body.data.impact.portionsSaved).toBe(1);
      expect(cookRes.body.data.impact.gramsSaved).toBe(320);
      expect(cookRes.body.data.surveyPrompt.googleFormUrl).toBe(
        "https://forms.gle/test-wi2011-survey"
      );

      const dupRes = await request(app)
        .post("/api/v1/recipes/rc-1/cook")
        .set("X-Device-Id", "device-cook-1")
        .send({});
      expect(dupRes.status).toBe(409);
      expect(dupRes.body.error.code).toBe("DUPLICATE_COOK_LOG");

      const logsRes = await request(app)
        .get("/api/v1/recipes/cook-logs")
        .set("X-Device-Id", "device-cook-1");
      expect(logsRes.status).toBe(200);
      expect(logsRes.body.data).toHaveLength(1);
      expect(logsRes.body.data[0].recipeId).toBe("rc-1");
    });
  });

  describe("5. Education, Storage Guide & Quick Poll", () => {
    it("filters storage tips with spoilage warning signs and returns Islamic values including Abu Dzar", async () => {
      const tipsRes = await request(app)
        .get("/api/v1/storage-tips")
        .query({ q: "Best Before" });
      expect(tipsRes.status).toBe(200);
      expect(tipsRes.body.data).toHaveLength(1);
      expect(tipsRes.body.data[0].spoilageWarningSigns.length).toBeGreaterThanOrEqual(2);

      const islamicRes = await request(app).get("/api/v1/islamic-values");
      expect(islamicRes.status).toBe(200);
      expect(islamicRes.body.data).toHaveLength(6);
      expect(
        islamicRes.body.data.some((v: any) => v.reference.includes("Abu Dzar"))
      ).toBe(true);
    });

    it("supports Quick Poll voting and vote-switching without double-counting per device", async () => {
      const vote1 = await request(app)
        .post("/api/v1/polls/poll-1/vote")
        .set("X-Device-Id", "device-voter-1")
        .send({ optionId: "a" });
      expect(vote1.status).toBe(200);
      expect(vote1.body.data.poll.totalVotes).toBe(49);
      expect(vote1.body.data.poll.userVoteOptionId).toBe("a");

      // Switch same device vote to option b -> totalVotes must stay 49
      const vote2 = await request(app)
        .post("/api/v1/polls/poll-1/vote")
        .set("X-Device-Id", "device-voter-1")
        .send({ optionId: "b" });
      expect(vote2.status).toBe(200);
      expect(vote2.body.data.poll.totalVotes).toBe(49);
      expect(vote2.body.data.poll.userVoteOptionId).toBe("b");
      const optA = vote2.body.data.poll.options.find((o: any) => o.id === "a");
      const optB = vote2.body.data.poll.options.find((o: any) => o.id === "b");
      expect(optA.liveVotes).toBe(0);
      expect(optB.liveVotes).toBe(1);
    });
  });

  describe("6. QR, Analytics & Presenter Admin Tools", () => {
    it("generates QR JSON and SVG and exposes WI2011 analytics summary", async () => {
      const qrJson = await request(app).get("/api/v1/qr");
      expect(qrJson.status).toBe(200);
      expect(qrJson.body.data.url).toBe("https://reloitb.example.com/");
      expect(qrJson.body.data.dataUrl).toMatch(/^data:image\/png;base64,/);

      const qrSvg = await request(app)
        .get("/api/v1/qr")
        .query({ format: "svg", url: "https://itb.ac.id" });
      expect(qrSvg.status).toBe(200);
      expect(qrSvg.headers["content-type"]).toContain("image/svg+xml");
      const svgText =
        typeof qrSvg.text === "string"
          ? qrSvg.text
          : Buffer.isBuffer(qrSvg.body)
            ? qrSvg.body.toString("utf8")
            : String(qrSvg.body);
      expect(svgText).toContain("<svg");

      const analytics = await request(app).get("/api/v1/analytics/summary");
      expect(analytics.status).toBe(200);
      expect(analytics.body.data.communityParticipation.targetParticipants).toBe(50);
    });

    it("protects admin endpoints with Presenter PIN and resets demo deterministically", async () => {
      const unauth = await request(app).post("/api/v1/admin/demo-reset").send({});
      expect(unauth.status).toBe(401);

      // Mutate state first
      await request(app)
        .post("/api/v1/surplus/sp-2/claims")
        .set("X-Device-Id", "device-demo-tester")
        .send({ portions: 2, confirmPickupWindow: true });

      // Update config with PIN
      const cfgPatch = await request(app)
        .patch("/api/v1/admin/config")
        .set("X-Presenter-Pin", "2011")
        .send({ googleFormUrl: "https://forms.gle/updated-real-form" });
      expect(cfgPatch.status).toBe(200);
      expect(cfgPatch.body.data.googleFormUrl).toBe("https://forms.gle/updated-real-form");

      // Export CSV
      const exportCsv = await request(app)
        .get("/api/v1/admin/export")
        .query({ format: "csv" })
        .set("X-Presenter-Pin", "2011");
      expect(exportCsv.status).toBe(200);
      expect(exportCsv.headers["content-type"]).toContain("text/csv");
      expect(exportCsv.text).toContain("RLO-");

      // Hide and delete surplus post
      const hideRes = await request(app)
        .patch("/api/v1/admin/surplus/sp-2")
        .set("X-Presenter-Pin", "2011")
        .send({ status: "hidden" });
      expect(hideRes.status).toBe(200);
      expect(hideRes.body.data.status).toBe("hidden");

      // Demo reset restores clean seed state while preserving updated config
      const resetRes = await request(app)
        .post("/api/v1/admin/demo-reset")
        .set("X-Presenter-Pin", "2011")
        .send({});
      expect(resetRes.status).toBe(200);
      expect(resetRes.body.data.impact.portionsSaved).toBe(0);
      expect(resetRes.body.data.postsCount).toBe(1);

      const cfgAfter = await request(app).get("/api/v1/config");
      expect(cfgAfter.body.data.googleFormUrl).toBe("https://forms.gle/updated-real-form");
    });
  });

  describe("7. Real-Time SSE Stream", () => {
    it("streams connected event and live broadcasts on surplus claim", async () => {
      const server = app.listen(0, "127.0.0.1");
      await new Promise<void>((resolve) => server.once("listening", resolve));
      const { port } = server.address() as AddressInfo;

      const receivedChunks: string[] = [];

      await new Promise<void>((resolve, reject) => {
        const req = http.get(
          `http://127.0.0.1:${port}/api/v1/events`,
          (res) => {
            res.setEncoding("utf8");
            res.on("data", (chunk: string) => {
              receivedChunks.push(chunk);
              const combined = receivedChunks.join("");
              if (combined.includes("event: connected") && !combined.includes("triggered")) {
                receivedChunks.push("<!-- triggered -->");
                void request(app)
                  .post("/api/v1/surplus/sp-2/claims")
                  .set("X-Device-Id", "device-sse-tester")
                  .send({ portions: 1, confirmPickupWindow: true })
                  .catch(reject);
              }
              if (combined.includes("event: claim.created") && combined.includes("event: impact.updated")) {
                req.destroy();
                resolve();
              }
            });
          }
        );
        req.on("error", (err) => {
          if ((err as NodeJS.ErrnoException).code !== "ECONNRESET") {
            reject(err);
          }
        });
      });

      const fullStream = receivedChunks.join("");
      expect(fullStream).toContain("event: connected");
      expect(fullStream).toContain("event: claim.created");
      expect(fullStream).toContain("event: impact.updated");

      sseHub.closeAll();
      await new Promise<void>((resolve) => server.close(() => resolve()));
    });
  });
});
