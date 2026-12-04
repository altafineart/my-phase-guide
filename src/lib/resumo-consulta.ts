import { escapeHtml } from "./exportar";
import { rotuloFase, rotuloSintoma, isoData } from "./menopausa";
import type { Registro } from "./padroes";
import { perguntasConsulta, sintomasDe, type PerfilResumo } from "./resumo";

function media(nums: number[]): string {
  return nums.length ? (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(1) : "—";
}

function grafico(regs: Registro[], inicio: Date): string {
  const W = 520, H = 150, P = 24, dias = 28;
  const x = (d: string) => {
    const i = Math.round((new Date(`${d}T12:00:00`).getTime() - inicio.getTime()) / 86400000);
    return P + (i / (dias - 1)) * (W - 2 * P);
  };
  const y = (v: number) => H - P - ((v - 1) / 4) * (H - 2 * P);
  const ord = [...regs].sort((a, b) => a.data.localeCompare(b.data));
  const linha = (k: "sono" | "humor" | "energia", cor: string) =>
    `<polyline fill="none" stroke="${cor}" stroke-width="2" points="${ord
      .map((r) => `${x(r.data).toFixed(1)},${y(r[k]).toFixed(1)}`)
      .join(" ")}"/>`;
  const calor = ord
    .filter((r) => r.calorao)
    .map((r) => `<circle cx="${x(r.data).toFixed(1)}" cy="${H - P + 8}" r="3" fill="#c96f4a"/>`)
    .join("");
  return `<svg viewBox="0 0 ${W} ${H + 6}" width="100%" style="max-height:160px">
    <line x1="${P}" y1="${H - P}" x2="${W - P}" y2="${H - P}" stroke="#e3d5cb"/>
    <line x1="${P}" y1="${P}" x2="${W - P}" y2="${P}" stroke="#f1e7df"/>
    ${linha("sono", "#7a9a82")}${linha("humor", "#c9a14a")}${linha("energia", "#8c3f24")}${calor}
  </svg>
  <p class="legenda"><span style="color:#7a9a82">■</span> Sono <span style="color:#c9a14a">■</span> Humor <span style="color:#8c3f24">■</span> Energia (escala 1–5) <span style="color:#c96f4a">●</span> dia com calorão</p>`;
}

/** HTML de 1 página para levar à consulta. */
export function resumoConsultaHtml(perfil: PerfilResumo, registros: Registro[], hoje = new Date()): string {
  const inicio = new Date(hoje);
  inicio.setHours(12, 0, 0, 0);
  inicio.setDate(inicio.getDate() - 27);
  const recentes = registros.filter((r) => r.data >= isoData(inicio));
  const sintomas = sintomasDe(perfil);
  const extras = Array.isArray(perfil.perguntas_extras) ? perfil.perguntas_extras.filter((x): x is string => typeof x === "string") : [];
  const dum = perfil.ultima_menstruacao
    ? new Date(`${perfil.ultima_menstruacao}T12:00:00`).toLocaleDateString("pt-BR")
    : "Não informada";
  const li = (itens: string[]) => itens.map((i) => `<li>${escapeHtml(i)}</li>`).join("");

  const diario = recentes.length
    ? `${grafico(recentes, inicio)}
      <table><tr><th>Registros</th><th>Dias com calorão</th><th>Intensidade média do calorão</th><th>Sono</th><th>Humor</th><th>Energia</th></tr>
      <tr><td>${recentes.length}</td><td>${recentes.filter((r) => r.calorao).length}</td>
      <td>${media(recentes.filter((r) => r.calorao).map((r) => r.intensidade_calorao))}</td>
      <td>${media(recentes.map((r) => r.sono))}</td><td>${media(recentes.map((r) => r.humor))}</td><td>${media(recentes.map((r) => r.energia))}</td></tr></table>`
    : `<p>Sem registros no diário nas últimas 4 semanas.</p>`;

  return `<div class="consulta">
  <p class="sup">Guia de Menopausa · ${hoje.toLocaleDateString("pt-BR")}</p>
  <h1>Resumo para a consulta</h1>
  <table><tr><th>Idade</th><th>Fase</th><th>Última menstruação</th></tr>
  <tr><td>${perfil.idade ?? "—"}</td><td>${escapeHtml(rotuloFase(perfil.fase_menopausa))}</td><td>${dum}</td></tr></table>
  <h2>Sintomas que mais incomodam</h2>
  <p>${sintomas.length ? escapeHtml(sintomas.map(rotuloSintoma).join(" · ")) : "Nenhum informado"}</p>
  <h2>Diário — últimas 4 semanas</h2>
  ${diario}
  <h2>Perguntas para a consulta</h2>
  <ol>${li([...perguntasConsulta(perfil.fase_menopausa, sintomas), ...extras.filter((e) => !perguntasConsulta(perfil.fase_menopausa, sintomas).includes(e))])}</ol>
  <p class="rodape">Registro pessoal. Não é diagnóstico.</p>
  </div>`;
}
