import { NextResponse } from "next/server";
import { z } from "zod";
import { buildReview } from "@/application/evidence-review";
import { ClaudeEvidenceReviewAI } from "@/adapters/claude-evidence-review";
import { DemoEvidenceReviewAI } from "@/adapters/demo-evidence-review";
import type { EvidenceReviewAI } from "@/ports/EvidenceReviewAI";

export const maxDuration = 120;

const body = z.object({
  text: z.string().min(80, "El trabajo es demasiado corto.").max(60_000),
  competencies: z.array(z.string().max(80)).max(8).optional(),
  count: z.number().int().min(1).max(10).optional(),
});

// Sin ANTHROPIC_API_KEY funciona en modo demo, igual que el resto de la app.
function createAI(): EvidenceReviewAI {
  return process.env.ANTHROPIC_API_KEY ? new ClaudeEvidenceReviewAI() : new DemoEvidenceReviewAI();
}

export async function POST(req: Request) {
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Solicitud inválida." }, { status: 400 });
  }
  try {
    return NextResponse.json(await buildReview(createAI(), parsed.data));
  } catch (e) {
    console.error("evidence-review", e);
    return NextResponse.json(
      { error: "No se pudieron generar las preguntas. Inténtalo de nuevo." },
      { status: 502 },
    );
  }
}
