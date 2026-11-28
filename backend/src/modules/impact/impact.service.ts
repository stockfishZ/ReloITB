import type { DatabaseSync } from "node:sqlite";
import { BASELINE_IMPACT } from "../../db/seed.js";
import type { AnalyticsSummaryDTO, ImpactSummaryDTO } from "../../types/api.js";
import { listPolls } from "../education/education.service.js";

export function getImpactSummary(db: DatabaseSync): ImpactSummaryDTO {
  const claimAgg = db
    .prepare(
      `SELECT
        COALESCE(SUM(portions), 0) AS portions,
        COALESCE(SUM(grams_saved), 0) AS grams,
        COALESCE(SUM(money_saved_rp), 0) AS money
       FROM claims
       WHERE status != 'cancelled'`
    )
    .get() as { portions: number; grams: number; money: number };

  const cookAgg = db
    .prepare(
      `SELECT
        COALESCE(SUM(servings), 0) AS portions,
        COALESCE(SUM(grams_saved), 0) AS grams,
        COALESCE(SUM(money_saved_rp), 0) AS money
       FROM cook_logs`
    )
    .get() as { portions: number; grams: number; money: number };

  const portionsSaved =
    BASELINE_IMPACT.portionsSaved + Number(claimAgg.portions) + Number(cookAgg.portions);
  const gramsSaved =
    BASELINE_IMPACT.gramsSaved + Number(claimAgg.grams) + Number(cookAgg.grams);
  const moneySavedRp =
    BASELINE_IMPACT.moneySavedRp + Number(claimAgg.money) + Number(cookAgg.money);

  return {
    portionsSaved,
    gramsSaved,
    kgSaved: Number((gramsSaved / 1000).toFixed(2)),
    moneySavedRp,
    breakdown: {
      baseline: {
        portionsSaved: BASELINE_IMPACT.portionsSaved,
        gramsSaved: BASELINE_IMPACT.gramsSaved,
        moneySavedRp: BASELINE_IMPACT.moneySavedRp
      },
      liveClaims: {
        portionsSaved: Number(claimAgg.portions),
        gramsSaved: Number(claimAgg.grams),
        moneySavedRp: Number(claimAgg.money)
      },
      liveCooking: {
        portionsSaved: Number(cookAgg.portions),
        gramsSaved: Number(cookAgg.grams),
        moneySavedRp: Number(cookAgg.money)
      }
    },
    labels: {
      portionsSaved: "Porsi Terselamatkan",
      foodWastePrevented: "Food Waste Dicegah",
      estimatedSavings: "Estimasi Hemat"
    }
  };
}

export function getAnalyticsSummary(db: DatabaseSync): AnalyticsSummaryDTO {
  const impact = getImpactSummary(db);

  const counts = db
    .prepare(
      `SELECT
        (SELECT COUNT(*) FROM claims WHERE status != 'cancelled') AS total_claims,
        (SELECT COUNT(*) FROM cook_logs) AS total_cook_logs,
        (SELECT COUNT(DISTINCT device_id) FROM poll_votes) AS total_poll_respondents,
        (SELECT COUNT(*) FROM surplus_posts WHERE is_seed = 0) AS total_user_posts`
    )
    .get() as {
      total_claims: number;
      total_cook_logs: number;
      total_poll_respondents: number;
      total_user_posts: number;
    };

  const uniqueDeviceRow = db
    .prepare(
      `SELECT COUNT(*) AS cnt FROM (
        SELECT device_id FROM claims
        UNION
        SELECT device_id FROM cook_logs
        UNION
        SELECT device_id FROM poll_votes
        UNION
        SELECT created_by_device AS device_id FROM surplus_posts WHERE created_by_device IS NOT NULL
      )`
    )
    .get() as { cnt: number };

  const surplusRow = db
    .prepare(
      `SELECT
        COUNT(*) AS active_posts,
        COALESCE(SUM(CASE WHEN portions_left > 0 THEN 1 ELSE 0 END), 0) AS available_posts,
        COALESCE(SUM(CASE WHEN portions_left = 0 THEN 1 ELSE 0 END), 0) AS sold_out_posts,
        COALESCE(SUM(portions_left), 0) AS available_portions,
        COALESCE(SUM(total_portions), 0) AS total_portions_offered
      FROM surplus_posts
      WHERE status = 'active'`
    )
    .get() as {
      active_posts: number;
      available_posts: number;
      sold_out_posts: number;
      available_portions: number;
      total_portions_offered: number;
    };

  const pollSummary = listPolls(db, null);

  return {
    impact,
    communityParticipation: {
      uniqueDevices: Number(uniqueDeviceRow.cnt),
      totalClaims: Number(counts.total_claims),
      totalCookLogs: Number(counts.total_cook_logs),
      totalPollRespondents: Number(counts.total_poll_respondents),
      totalUserPosts: Number(counts.total_user_posts),
      estimatedLiveParticipants: Number(uniqueDeviceRow.cnt),
      targetParticipants: 50
    },
    surplusStats: {
      activePosts: Number(surplusRow.active_posts),
      availablePosts: Number(surplusRow.available_posts),
      soldOutPosts: Number(surplusRow.sold_out_posts),
      availablePortions: Number(surplusRow.available_portions),
      totalPortionsOffered: Number(surplusRow.total_portions_offered)
    },
    pollSummary
  };
}
