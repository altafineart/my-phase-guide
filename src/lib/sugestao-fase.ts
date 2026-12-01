import type { Fase } from "@/lib/menopausa";

/** Meses completos entre a DUM (AAAA-MM-DD) e hoje. */
export function mesesDesde(dum: string, hoje: Date): number | null {
  const [a, m, d] = dum.split("-").map(Number);
  if (!a || !m || !d) return null;
  let meses = (hoje.getFullYear() - a) * 12 + (hoje.getMonth() + 1 - m);
  if (hoje.getDate() < d) meses -= 1;
  return meses < 0 ? null : meses;
}

/**
 * Sugestão de fase pela idade e data da última menstruação:
 * DUM < 12 meses e idade ≥ 40 → perimenopausa; 12 meses–5 anos → menopausa;
 * > 5 anos → pós-menopausa; sem DUM ou idade < 40 → sem sugestão.
 */
export function sugerirFase(
  idade: number | null,
  dum: string | null,
  hoje: Date = new Date(),
): Fase | null {
  if (!dum || idade === null || Number.isNaN(idade) || idade < 40) return null;
  const meses = mesesDesde(dum, hoje);
  if (meses === null) return null;
  if (meses < 12) return "perimenopausa";
  if (meses <= 60) return "menopausa";
  return "pos_menopausa";
}
