"use client";

import { useState } from "react";
import styles from "./landing.module.css";

const FRAGMENTS = [
  { id: "F01", text: "Mi propuesta busca mejorar la calidad de vida en mi comunidad." },
  { id: "F02", text: "El agua del río llega turbia y con residuos que dejan las fábricas cercanas." },
  { id: "F03", text: "Prioricé este problema porque afecta a tres barrios y puede resolverse con apoyo del municipio." },
];

const EVIDENCE = [
  { id: "F02", label: "Identifica el problema" },
  { id: "F03", label: "Justifica la prioridad" },
];

export default function EvidenceDemo() {
  const [active, setActive] = useState("F03");
  const [approved, setApproved] = useState(false);

  return (
    <figure className={styles.demo} aria-label="Ejemplo de pregunta con evidencia">
      <figcaption>Trabajo de un alumno</figcaption>
      <div className={styles.work}>
        {FRAGMENTS.map((f) => (
          <p key={f.id} className={f.id === active ? styles.hit : undefined}>
            {f.text}
          </p>
        ))}
      </div>

      <div className={styles.question}>
        <p>¿Por qué decidiste priorizar la contaminación del agua en tu propuesta?</p>
        <div className={styles.chips} role="group" aria-label="Evidencia de la pregunta">
          {EVIDENCE.map((e) => (
            <button key={e.id} aria-pressed={active === e.id} onClick={() => setActive(e.id)}>
              {e.label}
            </button>
          ))}
        </div>
        <button className={styles.approve} aria-pressed={approved} onClick={() => setApproved((v) => !v)}>
          {approved ? "Aprobada" : "Aprobar pregunta"}
        </button>
      </div>
    </figure>
  );
}
