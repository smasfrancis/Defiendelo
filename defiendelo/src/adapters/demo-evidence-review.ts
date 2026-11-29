import {
  tokens,
  type Fragment,
  type GeneratedQuestion,
  type QualityScore,
  type Score,
  type SemanticCheck,
} from "@/domain/evidence-review";
import type { EvidenceReviewAI } from "@/ports/EvidenceReviewAI";

const snippet = (t: string, words: number) => t.split(/\s+/).slice(0, words).join(" ");

/** Modo demo: determinista, sin clave de IA ni costo. */
export class DemoEvidenceReviewAI implements EvidenceReviewAI {
  async generateQuestions({
    fragments,
    competencies,
    count,
  }: {
    fragments: Fragment[];
    competencies: string[];
    count: number;
  }): Promise<GeneratedQuestion[]> {
    const comps = competencies.length
      ? competencies
      : ["Pensamiento crítico", "Argumentación", "Uso responsable de la IA"];
    const picks = [...fragments]
      .sort((a, b) => b.text.length - a.text.length)
      .slice(0, count)
      .sort((a, b) => a.index - b.index);

    return picks.map((f, i) => {
      const s = snippet(f.text, 14);
      const text =
        i % 3 === 0
          ? `¿Por qué tomaste esta decisión en tu trabajo: «${s}…»? Justifícala con lo que investigaste.`
          : i % 3 === 1
            ? `En tu trabajo afirmas: «${s}…». ¿Qué razón o evidencia lo respalda?`
            : `En este pasaje («${s}…»), ¿qué te sugirió la IA y qué cambiaste tú? ¿Por qué?`;
      const prev = fragments[f.index - 1];
      return {
        id: `Q${i + 1}`,
        text,
        competency: comps[i % comps.length],
        expectedReasoning: "Justificar una decisión usando información de su propio trabajo.",
        evidence: [
          { fragmentId: f.id, quote: snippet(f.text, 12), note: "Contiene la idea que la pregunta pide explicar." },
          ...(prev ? [{ fragmentId: prev.id, quote: snippet(prev.text, 10), note: "Contexto previo." }] : []),
        ],
      };
    });
  }

  async judgeSemantic(items: { question: string; fragment: Fragment }[]): Promise<SemanticCheck[]> {
    return items.map(({ question, fragment }) => {
      const q = new Set(tokens(question));
      const f = new Set(tokens(fragment.text));
      const shared = [...q].filter((w) => f.has(w)).length;
      const ratio = q.size ? shared / q.size : 0;
      return ratio >= 0.25 ? "respalda" : ratio >= 0.12 ? "parcial" : "no_respalda";
    });
  }

  async evaluateQuality({
    question,
    semantic,
  }: {
    question: GeneratedQuestion;
    fragments: Fragment[];
    semantic: SemanticCheck[];
  }): Promise<QualityScore> {
    const ok = semantic.filter((s) => s === "respalda").length;
    const ratio = semantic.length ? ok / semantic.length : 0;
    const len = question.text.length;
    const deep = /por qu[eé]|qu[eé] raz[oó]n|qu[eé] evidencia|qu[eé] cambiaste|justifica/i.test(question.text);
    const scores: Record<string, Score> = {
      relevancia: 3,
      fundamentacion: ratio >= 0.99 ? 4 : ratio >= 0.5 ? 3 : 1,
      claridad: len <= 220 ? 4 : len <= 320 ? 3 : 2,
      profundidad: deep ? 4 : 2,
      verificabilidad: ratio >= 0.5 ? 4 : 2,
    };
    const why = "Evaluación preliminar automática (modo demo).";
    return {
      scores: scores as QualityScore["scores"],
      rationale: { relevancia: why, fundamentacion: why, claridad: why, profundidad: why, verificabilidad: why },
      source: "ia",
    };
  }
}
