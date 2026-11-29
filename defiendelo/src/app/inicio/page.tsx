import type { Metadata } from "next";
import Link from "next/link";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import EvidenceDemo from "@/components/landing/EvidenceDemo";
import styles from "@/components/landing/landing.module.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], weight: ["600", "800"], display: "swap" });
const body = Figtree({ subsets: ["latin"], weight: ["400", "500", "700"], display: "swap" });

export const metadata: Metadata = {
  title: "Defiéndelo · Tareas con IA, calificadas por lo que el alumno sabe explicar",
  description:
    "Convierte cada entrega en preguntas sobre el propio trabajo del alumno, con la evidencia a la vista y tu decisión como nota final.",
};

const steps = [
  { title: "Sube tu tarea", text: "PDF, Word o texto. La IA la rediseña y te muestra cuánta nota saca sola." },
  { title: "El alumno entrega y responde", text: "Puede usar IA. Recibe preguntas sobre lo que él mismo entregó." },
  { title: "Tú decides la nota", text: "Ves la evidencia de cada respuesta y a quién atender primero." },
];

export default function Inicio() {
  return (
    <div className={`${styles.page} ${body.className}`}>
      <header className={styles.nav}>
        <span className={`${styles.brand} ${display.className}`}>Defiéndelo</span>
        <Link href="/entrar" className={styles.navLink}>Entrar</Link>
      </header>

      <main>
        <section className={styles.hero}>
          <div className={styles.heroText}>
            <h1 className={display.className}>
              Que el alumno use IA. Que tenga que explicar lo que entrega.
            </h1>
            <p>
              Defiéndelo convierte cada entrega en preguntas sobre el propio trabajo del alumno, con la evidencia a la
              vista. La IA sugiere; tú decides la nota.
            </p>
            <div className={styles.ctas}>
              <Link href="/docente" className={styles.primary}>Probar con una tarea de ejemplo</Link>
              <Link href="/entrar" className={styles.secondary}>Soy alumno</Link>
            </div>
          </div>
          <EvidenceDemo />
        </section>

        <section className={styles.steps} aria-labelledby="como">
          <h2 id="como" className={display.className}>Así funciona</h2>
          <ol>
            {steps.map((s) => (
              <li key={s.title}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.band}>
          <h2 className={display.className}>Cada pregunta llega con su evidencia. Nada se publica sin tu aprobación.</h2>
          <ul>
            <li>Las preguntas citan fragmentos reales del trabajo, comprobados por código.</li>
            <li>Una rúbrica de cinco criterios evalúa la calidad de cada pregunta.</li>
            <li>Sin voz, rostro ni emociones. Los alumnos usan un alias.</li>
          </ul>
        </section>

        <section className={styles.closing}>
          <h2 className={display.className}>Empieza con una tarea que ya usas.</h2>
          <Link href="/docente" className={styles.primary}>Probar como docente</Link>
        </section>
      </main>
    </div>
  );
}
