import { useEffect, useRef, useState } from "react";
import { getSseEndpointUrl } from "../lib/api";
import type { ImpactSummaryDTO, PollQuestionDTO, SurplusPostDTO } from "../types/api";

export interface SseHandlers {
  onImpactUpdated?: (impact: ImpactSummaryDTO) => void;
  onSurplusCreated?: (post: SurplusPostDTO) => void;
  onSurplusUpdated?: (post: SurplusPostDTO) => void;
  onSurplusDeleted?: (id: string) => void;
  onPollVoted?: (polls: PollQuestionDTO[]) => void;
  onConfigUpdated?: () => void;
  onDemoReset?: (impact: ImpactSummaryDTO) => void;
}

export function useSse(handlers: SseHandlers): { isLive: boolean } {
  const [isLive, setIsLive] = useState(false);
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    if (typeof EventSource === "undefined") {
      return undefined;
    }

    const source = new EventSource(getSseEndpointUrl(), { withCredentials: true });

    const parseJson = <T,>(ev: MessageEvent): T | null => {
      try {
        return JSON.parse(ev.data) as T;
      } catch {
        return null;
      }
    };

    source.addEventListener("connected", (ev) => {
      setIsLive(true);
      const data = parseJson<{ impact?: ImpactSummaryDTO }>(ev as MessageEvent);
      if (data?.impact) {
        handlersRef.current.onImpactUpdated?.(data.impact);
      }
    });

    source.addEventListener("impact.updated", (ev) => {
      const data = parseJson<{ impact?: ImpactSummaryDTO }>(ev as MessageEvent);
      if (data?.impact) {
        handlersRef.current.onImpactUpdated?.(data.impact);
      }
    });

    source.addEventListener("surplus.created", (ev) => {
      const data = parseJson<{ post?: SurplusPostDTO }>(ev as MessageEvent);
      if (data?.post) {
        handlersRef.current.onSurplusCreated?.(data.post);
      }
    });

    source.addEventListener("surplus.updated", (ev) => {
      const data = parseJson<{ post?: SurplusPostDTO }>(ev as MessageEvent);
      if (data?.post) {
        handlersRef.current.onSurplusUpdated?.(data.post);
      }
    });

    source.addEventListener("surplus.deleted", (ev) => {
      const data = parseJson<{ id?: string }>(ev as MessageEvent);
      if (data?.id) {
        handlersRef.current.onSurplusDeleted?.(data.id);
      }
    });

    source.addEventListener("poll.voted", (ev) => {
      const data = parseJson<{ polls?: PollQuestionDTO[] }>(ev as MessageEvent);
      if (data?.polls) {
        handlersRef.current.onPollVoted?.(data.polls);
      }
    });

    source.addEventListener("config.updated", () => {
      handlersRef.current.onConfigUpdated?.();
    });

    source.addEventListener("demo.reset", (ev) => {
      const data = parseJson<{ impact?: ImpactSummaryDTO }>(ev as MessageEvent);
      if (data?.impact) {
        handlersRef.current.onDemoReset?.(data.impact);
      }
    });

    source.onerror = () => {
      setIsLive(false);
    };

    return () => {
      source.close();
      setIsLive(false);
    };
  }, []);

  return { isLive };
}
