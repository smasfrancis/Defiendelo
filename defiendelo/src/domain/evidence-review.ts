// Dominio de Evidence Review: tipos y lógica pura (sin IA, sin red).

export const CRITERIA = [
  "relevancia",
  "fundamentacion",
  "claridad",
  "profundidad",
  "verificabilidad",
] as const;
export type Criterion = (typeof CRITERIA)[number];

export const CRITERIA_LABEL: Record<Criterion, string> = {
  relevancia: "Relevancia",
  fundamentacion: "Fundamentación",
  claridad: "Claridad",
  profundidad: "Profundidad",
  verificabilidad: "Verificabilidad",
};

export const CRITERIA_QUESTION: Record<Criterion, string> = {
  relevancia: "¿Evalúa la competencia propuesta?",
  fundamentacion: "¿Está respaldada por el contenido del trabajo?",
  claridad: "¿Es comprensible para el alumno?",
  profundidad: "¿Exige explicar, analizar o justificar?",
  verificabilidad: "¿Evita asumir hechos que no están en el trabajo?",
};

export type ReviewStatus = "pendiente" | "aprobada" | "editada" | "rechazada";
export type SemanticCheck = "respalda" | "parcial" | "no_respalda";
export type MatchKind = "exacta" | "aproximada" | "ninguna";
export type Score = 1 | 2 | 3 | 4;

export interface Fragment {
  id: string; // F01, F02...
  index: number;
  text: string;
}

export interface EvidenceRef {
  fragmentId: string;
  quote: string; // cita textual que la IA dice haber usado
  note: string; // qué demuestra este fragmento
}

export interface GeneratedQuestion {
  id: string;
  text: string;
  competency: string;
  expectedReasoning: string;
  evidence: EvidenceRef[];
}

export interface EvidenceCheck {
  fragmentId: string;
  exists: boolean; // nivel técnico (código)
  match: MatchKind; // nivel técnico (código)
  semantic: SemanticCheck; // nivel semántico (modelo)
}

export interface QualityScore {
  scores: Record<Criterion, Score>;
  rationale: Record<Criterion, string>;
  source: "ia" | "docente";
}

export interface ReviewedQuestion extends GeneratedQuestion {
  checks: EvidenceCheck[];
  quality: QualityScore; // evaluación preliminar de la IA
  teacherQuality?: QualityScore; // corrección humana (alimenta la fiabilidad)
  status: ReviewStatus;
  editedText?: string;
}

// ---------- Segmentación ----------

const MAX_FRAGMENT = 420;

export function segmentWork(text: string): Fragment[] {
  const chunks: string[] = [];
  for (const raw of text.split(/\n\s*\n/)) {
    const para = raw.replace(/\s+/g, " ").trim();
    if (!para) continue;
    if (para.length <= MAX_FRAGMENT) {
      chunks.push(para);
      continue;
    }
    let current = "";
    for (const sentence of para.split(/(?<=[.!?])\s+/)) {
      if (current && (current + " " + sentence).length > MAX_FRAGMENT) {
        chunks.push(current);
        current = sentence;
      } else {
        current = current ? current + " " + sentence : sentence;
      }
    }
    if (current) chunks.push(current);
  }
  return chunks.map((t, i) => ({
    id: `F${String(i + 1).padStart(2, "0")}`,
    index: i,
    text: t,
  }));
}

// ---------- Verificación técnica (código, no modelo) ----------

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokens(s: string): string[] {
  return normalize(s)
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2);
}

export function verifyEvidence(
  ref: EvidenceRef,
  byId: Map<string, Fragment>,
): { fragmentId: string; exists: boolean; match: MatchKind } {
  const fragment = byId.get(ref.fragmentId);
  if (!fragment) return { fragmentId: ref.fragmentId, exists: false, match: "ninguna" };

  const quote = normalize(ref.quote);
  if (quote && normalize(fragment.text).includes(quote)) {
    return { fragmentId: ref.fragmentId, exists: true, match: "exacta" };
  }
  const q = new Set(tokens(ref.quote));
  const f = new Set(tokens(fragment.text));
  const covered = [...q].filter((w) => f.has(w)).length;
  const coverage = q.size ? covered / q.size : 0;
  return {
    fragmentId: ref.fragmentId,
    exists: true,
    match: coverage >= 0.7 ? "aproximada" : "ninguna",
  };
}

// ---------- Reglas de revisión ----------

export function overallQuality(q: QualityScore): number {
  const v = CRITERIA.map((c) => q.scores[c]);
  return v.reduce<number>((a, b) => a + b, 0) / v.length;
}

/** Pregunta que el docente debería mirar con más cuidado. */
export function needsAttention(q: ReviewedQuestion): boolean {
  const quality = q.teacherQuality ?? q.quality;
  return (
    q.checks.length === 0 ||
    q.checks.some((c) => !c.exists || c.match === "ninguna" || c.semantic === "no_respalda") ||
    overallQuality(quality) < 3
  );
}

export function isPublishable(q: ReviewedQuestion): boolean {
  return q.status === "aprobada" || q.status === "editada";
}

export function finalText(q: ReviewedQuestion): string {
  return q.editedText?.trim() || q.text;
}

// ---------- Fiabilidad del evaluador (IA vs docente) ----------

export function evaluatorAgreement(questions: ReviewedQuestion[]) {
  let n = 0;
  let exact = 0;
  let within1 = 0;
  let abs = 0;
  for (const q of questions) {
    if (!q.teacherQuality) continue;
    for (const c of CRITERIA) {
      const d = Math.abs(q.quality.scores[c] - q.teacherQuality.scores[c]);
      n++;
      if (d === 0) exact++;
      if (d <= 1) within1++;
      abs += d;
    }
  }
  return n
    ? { comparisons: n, exact: exact / n, within1: within1 / n, meanAbsError: abs / n }
    : { comparisons: 0, exact: 0, within1: 0, meanAbsError: 0 };
}
