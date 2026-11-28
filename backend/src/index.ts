import { createApp } from "./app.js";

const { app, db, sseHub, env } = createApp();

const server = app.listen(env.PORT, env.HOST, (err) => {
  if (err) {
    console.error("[ReloITB] Failed to start server:", err);
    process.exit(1);
  }
  console.log(
    `[ReloITB Backend] Listening on http://${env.HOST}:${env.PORT} (DB: ${env.DB_PATH})`
  );
  console.log(
    `[ReloITB Backend] Health: http://localhost:${env.PORT}/api/v1/health | SSE: http://localhost:${env.PORT}/api/v1/events`
  );
});

let shuttingDown = false;

function shutdown(signal: string): void {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`[ReloITB Backend] Received ${signal}, shutting down...`);

  sseHub.closeAll();
  server.close((closeErr) => {
    if (closeErr) {
      console.error("[ReloITB Backend] Error closing HTTP server:", closeErr);
    }
    try {
      db.close();
    } catch {
      // Ignore already-closed DB
    }
    process.exit(closeErr ? 1 : 0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
