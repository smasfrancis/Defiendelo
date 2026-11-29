import { describe, expect, it } from "vitest";
import {
  evaluatorAgreement,
  segmentWork,
  verifyEvidence,
  type ReviewedQuestion,
} from "./evidence-review";

const work = `El agua del río está contaminada por los relaves mineros.

Decidí priorizar este problema porque afecta a tres comunidades cercanas y no tiene solución a corto plazo.`;

describe("segmentWork", () => {
  it("crea un fragmento por párrafo con ids estables", () => {
    expect(segmentWork(work).map((x) => x.id)).toEqual(["F01", "F02"]);
  });
  it("divide párrafos largos", () => {
    const long = Array(40).fill("Esta es una oración de prueba.").join(" ");
    expect(segmentWork(long).length).toBeGreaterThan(1);
  });
});

describe("verifyEvidence", () => {
  const byId = new Map(segmentWork(work).map((f) => [f.id, f]));
  it("detecta cita exacta aunque cambien tildes y mayúsculas", () => {
    const r = verifyEvidence({ fragmentId: "F01", quote: "EL AGUA DEL RIO está contaminada", note: "" }, byId);
    expect(r).toMatchObject({ exists: true, match: "exacta" });
  });
  it("detecta un fragmento inventado", () => {
    expect(verifyEvidence({ fragmentId: "F09", quote: "algo", note: "" }, byId).exists).toBe(false);
  });
  it("rechaza una cita que no está en el fragmento", () => {
    const r = verifyEvidence({ fragmentId: "F01", quote: "la minería genera empleo regional", note: "" }, byId);
    expect(r.match).toBe("ninguna");
  });
});

describe("evaluatorAgreement", () => {
  it("compara IA contra docente", () => {
    const s = (n: number) => ({
      scores: { relevancia: n, fundamentacion: n, claridad: n, profundidad: n, verificabilidad: n },
      rationale: { relevancia: "", fundamentacion: "", claridad: "", profundidad: "", verificabilidad: "" },
    });
    const q = {
      quality: { ...s(4), source: "ia" },
      teacherQuality: { ...s(3), source: "docente" },
    } as unknown as ReviewedQuestion;
    expect(evaluatorAgreement([q])).toMatchObject({ exact: 0, within1: 1, meanAbsError: 1 });
  });
});
