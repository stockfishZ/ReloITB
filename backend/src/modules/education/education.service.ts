import type { DatabaseSync } from "node:sqlite";
import { AppError } from "../../middleware/errorHandler.js";
import type {
  IslamicValueDTO,
  PollOptionResultDTO,
  PollQuestionDTO,
  StorageTipDTO
} from "../../types/api.js";

interface StorageTipRow {
  id: string;
  item: string;
  category: "bahan" | "label";
  shelf_life: string;
  storage_place: string;
  tip: string;
  spoilage_signs_json: string;
}

interface IslamicValueRow {
  id: string;
  reference: string;
  title: string;
  quote: string;
  campus_takeaway: string;
}

export function listStorageTips(
  db: DatabaseSync,
  filters: { q?: string; category?: "bahan" | "label" }
): StorageTipDTO[] {
  const rows = db
    .prepare(
      `SELECT id, item, category, shelf_life, storage_place, tip, spoilage_signs_json
       FROM storage_tips
       ORDER BY sort_order ASC`
    )
    .all() as unknown as StorageTipRow[];

  const mapped: StorageTipDTO[] = rows.map((row) => ({
    id: String(row.id),
    item: String(row.item),
    category: row.category === "label" ? "label" : "bahan",
    shelfLife: String(row.shelf_life),
    storagePlace: String(row.storage_place),
    tip: String(row.tip),
    spoilageWarningSigns: JSON.parse(String(row.spoilage_signs_json)) as string[]
  }));

  const q = filters.q?.trim().toLowerCase();
  return mapped.filter((entry) => {
    if (filters.category && entry.category !== filters.category) {
      return false;
    }
    if (q) {
      const haystack = [
        entry.item,
        entry.storagePlace,
        entry.tip,
        entry.shelfLife,
        ...entry.spoilageWarningSigns
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) {
        return false;
      }
    }
    return true;
  });
}

export function listIslamicValues(db: DatabaseSync): IslamicValueDTO[] {
  const rows = db
    .prepare(
      `SELECT id, reference, title, quote, campus_takeaway
       FROM islamic_values
       ORDER BY sort_order ASC`
    )
    .all() as unknown as IslamicValueRow[];

  return rows.map((row) => ({
    id: String(row.id),
    reference: String(row.reference),
    title: String(row.title),
    quote: String(row.quote),
    campusTakeaway: String(row.campus_takeaway)
  }));
}

export function listPolls(db: DatabaseSync, deviceId: string | null): PollQuestionDTO[] {
  const questions = db
    .prepare(`SELECT id, question FROM poll_questions ORDER BY sort_order ASC`)
    .all() as unknown as Array<{ id: string; question: string }>;

  const optionsRows = db
    .prepare(
      `SELECT
        o.poll_id,
        o.option_id,
        o.label,
        o.base_votes,
        COALESCE(v.live_count, 0) AS live_votes
      FROM poll_options o
      LEFT JOIN (
        SELECT poll_id, option_id, COUNT(*) AS live_count
        FROM poll_votes
        GROUP BY poll_id, option_id
      ) v ON v.poll_id = o.poll_id AND v.option_id = o.option_id
      ORDER BY o.sort_order ASC`
    )
    .all() as unknown as Array<{
      poll_id: string;
      option_id: string;
      label: string;
      base_votes: number;
      live_votes: number;
    }>;

  const userVotes = new Map<string, string>();
  if (deviceId) {
    const voteRows = db
      .prepare(`SELECT poll_id, option_id FROM poll_votes WHERE device_id = ?`)
      .all(deviceId) as unknown as Array<{ poll_id: string; option_id: string }>;
    for (const vr of voteRows) {
      userVotes.set(String(vr.poll_id), String(vr.option_id));
    }
  }

  return questions.map((q) => {
    const qId = String(q.id);
    const matchingOpts = optionsRows.filter((o) => String(o.poll_id) === qId);
    const totalVotes = matchingOpts.reduce(
      (sum, o) => sum + Number(o.base_votes) + Number(o.live_votes),
      0
    );

    const options: PollOptionResultDTO[] = matchingOpts.map((o) => {
      const baseVotes = Number(o.base_votes);
      const liveVotes = Number(o.live_votes);
      const optTotal = baseVotes + liveVotes;
      return {
        id: String(o.option_id),
        label: String(o.label),
        baseVotes,
        liveVotes,
        totalVotes: optTotal,
        percentage: totalVotes > 0 ? Math.round((optTotal / totalVotes) * 100) : 0
      };
    });

    return {
      id: qId,
      question: String(q.question),
      totalVotes,
      userVoteOptionId: userVotes.get(qId) ?? null,
      options
    };
  });
}

export function votePoll(
  db: DatabaseSync,
  pollId: string,
  optionId: string,
  deviceId: string
): PollQuestionDTO {
  const optionExists = db
    .prepare(`SELECT 1 FROM poll_options WHERE poll_id = ? AND option_id = ? LIMIT 1`)
    .get(pollId, optionId);

  if (!optionExists) {
    const pollExists = db
      .prepare(`SELECT 1 FROM poll_questions WHERE id = ? LIMIT 1`)
      .get(pollId);
    if (!pollExists) {
      throw new AppError(404, "POLL_NOT_FOUND", "Pertanyaan polling tidak ditemukan.");
    }
    throw new AppError(404, "POLL_OPTION_NOT_FOUND", "Pilihan polling tidak ditemukan.");
  }

  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO poll_votes (poll_id, device_id, option_id, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(poll_id, device_id) DO UPDATE SET
       option_id = excluded.option_id,
       updated_at = excluded.updated_at`
  ).run(pollId, deviceId, optionId, now, now);

  const updated = listPolls(db, deviceId).find((p) => p.id === pollId);
  if (!updated) {
    throw new AppError(404, "POLL_NOT_FOUND", "Pertanyaan polling tidak ditemukan.");
  }
  return updated;
}
