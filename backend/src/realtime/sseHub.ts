import type { Request, Response } from "express";

export type SseEventName =
  | "connected"
  | "surplus.created"
  | "surplus.updated"
  | "surplus.deleted"
  | "claim.created"
  | "claim.status_changed"
  | "recipe.cooked"
  | "poll.voted"
  | "impact.updated"
  | "config.updated"
  | "demo.reset";

export class SseHub {
  private readonly clients = new Set<Response>();
  private heartbeatTimer: NodeJS.Timeout | null = null;

  constructor(heartbeatIntervalMs = 25_000) {
    if (heartbeatIntervalMs > 0) {
      this.heartbeatTimer = setInterval(() => {
        for (const res of this.clients) {
          if (res.writableEnded) {
            this.clients.delete(res);
            continue;
          }
          res.write(": ping\n\n");
        }
      }, heartbeatIntervalMs);
      this.heartbeatTimer.unref();
    }
  }

  subscribe(req: Request, res: Response, initialPayload?: unknown): void {
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders?.();

    this.clients.add(res);

    const cleanup = (): void => {
      this.clients.delete(res);
    };

    req.on("close", cleanup);
    res.on("close", cleanup);

    if (initialPayload !== undefined) {
      this.sendToClient(res, "connected", initialPayload);
    }
  }

  broadcast(event: SseEventName, payload: unknown): void {
    for (const res of this.clients) {
      if (res.writableEnded) {
        this.clients.delete(res);
        continue;
      }
      this.sendToClient(res, event, payload);
    }
  }

  getClientCount(): number {
    return this.clients.size;
  }

  closeAll(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    for (const res of this.clients) {
      try {
        res.end();
      } catch {
        // Ignore already-closed streams
      }
    }
    this.clients.clear();
  }

  private sendToClient(res: Response, event: SseEventName, payload: unknown): void {
    const serialized = JSON.stringify(payload);
    res.write(`event: ${event}\ndata: ${serialized}\n\n`);
  }
}
