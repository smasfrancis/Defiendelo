import {
  segmentWork,
  verifyEvidence,
  type EvidenceCheck,
  type Fragment,
  type ReviewedQuestion,
  type SemanticCheck,
} from "@/domain/evidence-review";
import type { EvidenceReviewAI } from "@/ports/EvidenceReviewAI";

export interface BuildReviewInput {
  text: string;
  competencies?: string[];
  count?: number;
}

/** Pipeline: segmentar → generar → verificar (código) → verificar (modelo) → evaluar calidad. */
export async function buildReview(ai: EvidenceReviewAI, input: BuildReviewInput) {
  const fragments = segmentWork(input.text);
  const byId = new Map(fragments.map((f) => [f.id, f]));

  const generated = await ai.generateQuestions({
    fragments,
    competencies: input.competencies ?? [],
    count: input.count ?? 5,
  });

  const questions = await Promise.all(
    generated.map(async (q): Promise<ReviewedQuestion> => {
      // Nivel técnico: lo decide el código, nunca el modelo.
      const technical = q.evidence.map((ref) => verifyEvidence(ref, byId));

      // Nivel semántico: solo para fragmentos que existen.
      const existing = technical
        .map((t, i) => ({ t, ref: q.evidence[i] }))
        .filter(({ t }) => t.exists)
        .map(({ ref }) => ({ question: q.text, fragment: byId.get(ref.fragmentId) as Fragment }));
      const judged = await ai.judgeSemantic(existing);

      let k = 0;
      const checks: EvidenceCheck[] = technical.map((t) => ({
        ...t,
        semantic: (t.exists ? judged[k++] : "no_respalda") as SemanticCheck,
      }));

      const cited = checks.filter((c) => c.exists).map((c) => byId.get(c.fragmentId) as Fragment);
      const quality = await ai.evaluateQuality({
        question: q,
        fragments: cited,
        semantic: checks.map((c) => c.semantic),
      });

      return { ...q, checks, quality, status: "pendiente" };
    }),
  );

  return { fragments, questions };
}
