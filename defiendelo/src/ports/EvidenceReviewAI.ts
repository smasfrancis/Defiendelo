import type {
  Fragment,
  GeneratedQuestion,
  QualityScore,
  SemanticCheck,
} from "@/domain/evidence-review";

/** Puerto de IA para Evidence Review. Mismo patrón que AssessmentAI. */
export interface EvidenceReviewAI {
  generateQuestions(input: {
    fragments: Fragment[];
    competencies: string[];
    count: number;
  }): Promise<GeneratedQuestion[]>;

  /** Nivel semántico: ¿el fragmento respalda realmente la pregunta? */
  judgeSemantic(items: { question: string; fragment: Fragment }[]): Promise<SemanticCheck[]>;

  /** Rúbrica de cinco criterios sobre la calidad de la pregunta (evalúa a la IA). */
  evaluateQuality(input: {
    question: GeneratedQuestion;
    fragments: Fragment[];
    semantic: SemanticCheck[];
  }): Promise<QualityScore>;
}
