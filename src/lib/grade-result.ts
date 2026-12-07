export type GradeQuestion = {
  questionId: string;
  topic: string;
  prompt: string;
  points: number;
  earned: number;
  status: "scored" | "pending";
  criticalFail: boolean;
  criticalFailReasons: string[];
  summary: string;
  expected: string;
  answer: string;
  extra?: {
    listedItems?: string[];
    submittedOrder?: { id: string; label: string; correct: boolean }[];
    expectedOrder?: { id: string; label: string }[];
  };
};

export type GradeResult = {
  ok: true;
  name: string;
  email: string;
  createdAt: string;
  aprobado: boolean;
  verdict: "listo" | "reforzar";
  verdictLabel: string;
  percentage: number;
  earned: number;
  possible: number;
  criticalFail: boolean;
  topicsToReview: string[];
  pendingTopics: string[];
  umbral: number;
  questions: GradeQuestion[];
};

export function isGradeResult(value: unknown): value is GradeResult {
  if (!value || typeof value !== "object") return false;
  const record = value as { ok?: unknown; questions?: unknown; verdictLabel?: unknown };
  return record.ok === true && Array.isArray(record.questions) && typeof record.verdictLabel === "string";
}
