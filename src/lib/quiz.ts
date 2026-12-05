import { SINTOMAS, type Fase, type SintomaId } from "./menopausa";

export type Menstruacao = "regular" | "irregular" | "parou";
export type RespostasQuiz = { idade: number; menstruacao: Menstruacao; sintomas: SintomaId[] };

export const CHAVE_QUIZ = "guia_quiz_v1";
export const MAX_SINTOMAS_QUIZ = 3;

/** Fase sugerida pelo quiz da landing. */
export function faseDoQuiz(idade: number, menstruacao: Menstruacao): Fase | null {
  if (idade < 40) return null;
  if (menstruacao === "parou") return "menopausa";
  return "perimenopausa";
}

/** Alterna um sintoma respeitando o limite de 3. */
export function alternarSintoma(atual: SintomaId[], s: SintomaId): SintomaId[] {
  if (atual.includes(s)) return atual.filter((x) => x !== s);
  return atual.length >= MAX_SINTOMAS_QUIZ ? atual : [...atual, s];
}

export function salvarQuiz(r: RespostasQuiz) {
  try { localStorage.setItem(CHAVE_QUIZ, JSON.stringify(r)); } catch { /* sem storage */ }
}

export function lerQuiz(): RespostasQuiz | null {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(CHAVE_QUIZ) ?? "null");
    if (!v || typeof v !== "object") return null;
    const r = v as Record<string, unknown>;
    const idade = r["idade"], menstruacao = r["menstruacao"], sintomas = r["sintomas"];
    if (typeof idade !== "number" || !Number.isInteger(idade) || idade < 25 || idade > 90 || !Array.isArray(sintomas)) return null;
    if (menstruacao !== "regular" && menstruacao !== "irregular" && menstruacao !== "parou") return null;
    const validos = SINTOMAS.filter((s) => sintomas.includes(s.valor)).map((s) => s.valor).slice(0, MAX_SINTOMAS_QUIZ);
    return { idade, menstruacao, sintomas: validos };
  } catch { /* ignora */ }
  return null;
}

/** URL do checkout com split=1 e parâmetros utm e fbclid da página atual, sem sobrescrever os existentes. */
export function montarCheckout(base: string, padrao: Record<string, string>, buscaAtual: string): string {
  const url = new URL(base);
  url.searchParams.set("split", "1");
  const atual = new URLSearchParams(buscaAtual);
  for (const [k, v] of atual) {
    if ((k.startsWith("utm_") || k === "fbclid") && !url.searchParams.has(k)) url.searchParams.set(k, v);
  }
  for (const [k, v] of Object.entries(padrao)) if (!url.searchParams.has(k)) url.searchParams.set(k, v);
  return url.toString();
}
