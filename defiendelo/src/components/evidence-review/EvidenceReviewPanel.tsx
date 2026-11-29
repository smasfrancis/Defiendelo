"use client";

import { useMemo, useState } from "react";
import {
  CRITERIA,
  CRITERIA_LABEL,
  CRITERIA_QUESTION,
  evaluatorAgreement,
  finalText,
  isPublishable,
  needsAttention,
  overallQuality,
  type Fragment,
  type QualityScore,
  type ReviewedQuestion,
  type Score,
} from "@/domain/evidence-review";
import styles from "./evidence-review.module.css";

interface Props {
  /** Texto del trabajo entregado por el alumno. */
  workText: string;
  competencies?: string[];
  /** Punto de integración: recibe SOLO las preguntas aprobadas o editadas. */
  onPublish?: (approved: { id: string; text: string; competency: string }[]) => void;
}

const SEMANTIC = { respalda: "Respalda la pregunta", parcial: "Respalda en parte", no_respalda: "No la respalda" } as const;

function Highlight({ text, quote }: { text: string; quote: string }) {
  const i = quote ? text.toLowerCase().indexOf(quote.toLowerCase()) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + quote.length)}</mark>
      {text.slice(i + quote.length)}
    </>
  );
}

export default function EvidenceReviewPanel({ workText, competencies, onPublish }: Props) {
  const [questions, setQuestions] = useState<ReviewedQuestion[]>([]);
  const [fragments, setFragments] = useState<Fragment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const byId = useMemo(() => new Map(fragments.map((f) => [f.id, f])), [fragments]);

  async function generate() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/evidence-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: workText, competencies, count: 5 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Error inesperado.");
      setFragments(data.fragments);
      setQuestions(data.questions);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error inesperado.");
    } finally {
      setLoading(false);
    }
  }

  const patch = (id: string, change: Partial<ReviewedQuestion>) =>
    setQuestions((qs) => qs.map((q) => (q.id === id ? { ...q, ...change } : q)));

  function setTeacherScore(q: ReviewedQuestion, criterion: (typeof CRITERIA)[number], value: Score) {
    const base: QualityScore = q.teacherQuality ?? { ...q.quality, source: "docente" };
    patch(q.id, {
      teacherQuality: { ...base, source: "docente", scores: { ...base.scores, [criterion]: value } },
    });
  }

  const approved = questions.filter(isPublishable);
  const agreement = evaluatorAgreement(questions);

  if (!questions.length) {
    return (
      <section className={styles.empty}>
        <h2>Revisar preguntas con evidencia</h2>
        <p>
          Generamos preguntas sobre este trabajo, comprobamos que cada una cite fragmentos reales y las evaluamos con cinco
          criterios. Tú apruebas, editas o rechazas cada pregunta.
        </p>
        <button className={styles.primary} onClick={generate} disabled={loading}>
          {loading ? "Generando y verificando…" : "Generar preguntas"}
        </button>
        {error && <p role="alert" className={styles.error}>{error}</p>}
      </section>
    );
  }

  return (
    <section className={styles.panel} aria-label="Revisión de preguntas">
      <header className={styles.head}>
        <div>
          <h2>Preguntas para revisar</h2>
          <p>{approved.length} de {questions.length} listas para el alumno</p>
        </div>
        <button className={styles.primary} disabled={!approved.length}
          onClick={() => onPublish?.(approved.map((q) => ({ id: q.id, text: finalText(q), competency: q.competency })))}>
          Publicar {approved.length ? `${approved.length} aprobadas` : "aprobadas"}
        </button>
      </header>

      <ul className={styles.list}>
        {questions.map((q) => {
          const attention = needsAttention(q);
          const quality = q.teacherQuality ?? q.quality;
          return (
            <li key={q.id} className={styles.card} data-status={q.status}>
              <div className={styles.meta}>
                <span>{q.competency}</span>
                <span className={attention ? styles.warn : styles.ok}>
                  {attention ? "Revisa la evidencia" : "Evidencia verificada"}
                </span>
              </div>

              {editing === q.id ? (
                <textarea className={styles.edit} defaultValue={finalText(q)} rows={3} autoFocus
                  onBlur={(e) => {
                    const v = e.target.value.trim();
                    patch(q.id, v && v !== q.text ? { editedText: v, status: "editada" } : {});
                    setEditing(null);
                  }} />
              ) : (
                <p className={styles.question}>{finalText(q)}</p>
              )}

              <details>
                <summary>Ver evidencia y evaluación · {overallQuality(quality).toFixed(1)} / 4</summary>

                <div className={styles.evidence}>
                  {q.evidence.map((ref, i) => {
                    const check = q.checks[i];
                    const f = byId.get(ref.fragmentId);
                    return (
                      <blockquote key={ref.fragmentId + i}>
                        <p>{f ? <Highlight text={f.text} quote={ref.quote} /> : "Este fragmento no existe en el trabajo."}</p>
                        <footer>
                          {ref.fragmentId} · {check.exists ? (check.match === "exacta" ? "texto exacto" : check.match === "aproximada" ? "texto aproximado" : "texto no coincide") : "no existe"} · {SEMANTIC[check.semantic]}
                        </footer>
                      </blockquote>
                    );
                  })}
                </div>

                <dl className={styles.rubric}>
                  {CRITERIA.map((c) => (
                    <div key={c}>
                      <dt title={CRITERIA_QUESTION[c]}>{CRITERIA_LABEL[c]}</dt>
                      <dd>
                        <span className={styles.scores} role="group" aria-label={`${CRITERIA_LABEL[c]}: ${CRITERIA_QUESTION[c]}`}>
                          {([1, 2, 3, 4] as Score[]).map((n) => (
                            <button key={n} aria-pressed={quality.scores[c] === n}
                              data-ai={q.quality.scores[c] === n} onClick={() => setTeacherScore(q, c, n)}>
                              {n}
                            </button>
                          ))}
                        </span>
                        <small>{q.quality.rationale[c]}</small>
                      </dd>
                    </div>
                  ))}
                </dl>
              </details>

              <div className={styles.actions}>
                <button className={styles.primary} aria-pressed={q.status === "aprobada"}
                  onClick={() => patch(q.id, { status: "aprobada" })}>Aprobar</button>
                <button onClick={() => setEditing(q.id)}>Editar</button>
                <button aria-pressed={q.status === "rechazada"}
                  onClick={() => patch(q.id, { status: "rechazada" })}>Rechazar</button>
              </div>
            </li>
          );
        })}
      </ul>

      {agreement.comparisons > 0 && (
        <p className={styles.footnote}>
          Tus correcciones coinciden exactamente con la IA en {Math.round(agreement.exact * 100)} % de los criterios
          (error medio {agreement.meanAbsError.toFixed(2)}).
        </p>
      )}
    </section>
  );
}
