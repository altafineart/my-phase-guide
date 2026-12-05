import { BLOCOS, SECOES, type Bloco, type SecaoId } from "./conteudo";
import { escapeHtml } from "./exportar";
import { montarResumo } from "./resumo";
import { rotuloFase, type Fase } from "./menopausa";
import { GUIAS, TRATAMENTOS } from "./guias";

export type PerfilRelatorio = {
  idade?: number | null;
  fase_menopausa?: string | null;
  ultima_menstruacao?: string | null;
  sintomas_predominantes?: unknown;
};

export type SecaoRelatorio = {
  id: SecaoId | "entender";
  titulo: string;
  blocos: Bloco[];
};

export function sintomasDoPerfil(perfil: PerfilRelatorio): string[] {
  const s = perfil.sintomas_predominantes;
  return Array.isArray(s) ? (s.filter((x) => typeof x === "string") as string[]) : [];
}

/** Blocos introdutórios, mostrados no fim do relatório. */
const GENERICOS = [
  "boas-vindas",
  "intro-o-que-e-menopausa",
  "estagios-menopausa",
  "alteracoes-hormonais",
  "fatores-que-influenciam",
];

/** Monta o relatório individual a partir de blocos ativados por fase + sintomas. */
export function montarRelatorio(perfil: PerfilRelatorio): SecaoRelatorio[] {
  const tags = new Set<string>();
  if (perfil.fase_menopausa) tags.add(`fase_${perfil.fase_menopausa}`);
  for (const s of sintomasDoPerfil(perfil)) tags.add(`sintoma_${s}`);

  const fase = perfil.fase_menopausa as Fase | null | undefined;

  const ativos = BLOCOS.filter((b) => b.sempre || b.tags.some((t) => tags.has(t))).map((b) => {
    const nuance = fase && b.porFase ? b.porFase[fase] : undefined;
    return nuance ? { ...b, paragrafos: [...b.paragrafos, nuance] } : b;
  });

  const especificos = ativos.filter((b) => !GENERICOS.includes(b.id));
  const genericos = GENERICOS.flatMap((id) => ativos.filter((b) => b.id === id));

  const secoes: SecaoRelatorio[] = SECOES.map((secao) => ({
    ...secao,
    titulo: secao.id === "acontecendo" ? "Onde você está agora" : secao.titulo,
    blocos: especificos.filter((b) => b.secao === secao.id),
  }));
  secoes.push({ id: "entender", titulo: "Para entender melhor a menopausa", blocos: genericos });
  return secoes.filter((s) => s.blocos.length > 0);
}

/** Prévia curta usada no teaser público da landing. */
export function previaTeaser(fase: string, sintoma: string): Bloco[] {
  return BLOCOS.filter((b) => b.tags.some((t) => t === `fase_${fase}` || t === `sintoma_${sintoma}`));
}

/** HTML do guia completo, usado na exportação em PDF. */
export function relatorioParaHtml(
  perfil: PerfilRelatorio,
  secoes: SecaoRelatorio[],
  padroes: string[] = [],
): string {
  const hoje = new Date().toLocaleDateString("pt-BR");
  const partes: string[] = [];

  partes.push(`<div class="capa">
    <p class="sup">Guia de Menopausa</p>
    <h1>Seu guia personalizado</h1>
    <p>${escapeHtml(rotuloFase(perfil.fase_menopausa))}${perfil.idade ? `, ${perfil.idade} anos` : ""} · gerado em ${hoje}</p>
  </div>`);

  const resumo = montarResumo(perfil);
  const li = (itens: string[]) => `<ul>${itens.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>`;
  partes.push(`<h2>Seu resumo</h2><p>${escapeHtml(resumo.frase)}</p>`);
  for (const s of resumo.porSintoma) {
    partes.push(`<div class="bloco"><h3>${escapeHtml(s.titulo)}</h3><p>${escapeHtml(s.texto)}</p>${li(s.dicas)}</div>`);
  }
  partes.push(`<div class="bloco"><h3>Por onde começar esta semana</h3>${li(resumo.acoes)}</div>`);
  partes.push(`<div class="destaque"><strong>Procure atendimento médico se:</strong>${li(resumo.alertas)}</div>`);

  if (padroes.length > 0) {
    partes.push(
      `<div class="destaque"><strong>O que o seu diário mostra agora</strong><ul>${padroes
        .map((p) => `<li>${escapeHtml(p)}</li>`)
        .join("")}</ul></div>`,
    );
  }

  for (const secao of secoes) {
    partes.push(`<h2>${escapeHtml(secao.titulo)}</h2>`);
    for (const bloco of secao.blocos) {
      const img = bloco.imagem ? `<img src="${bloco.imagem}" alt="">` : "";
      const paras = bloco.paragrafos.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
      const guia = GUIAS[bloco.id];
      if (guia) {
        const tabela = guia.ferramenta === "tabela"
          ? `<table><thead><tr><th>Opção</th><th>O que se sabe</th><th>Como usar</th></tr></thead><tbody>${TRATAMENTOS.map((t) => `<tr><td>${escapeHtml(t.opcao)}</td><td>${escapeHtml(t.sabe)}</td><td>${escapeHtml(t.usar)}</td></tr>`).join("")}</tbody></table>`
          : "";
        const tarefas = guia.checklist.length > 0
          ? `<h4>Faça esta semana</h4>${li(guia.checklist.map((i) => `${i.texto} — ${i.metaSemana} dia(s) na semana`))}`
          : "";
        const completo = guia.ferramenta === "tabela" ? "" : paras + (bloco.lista ? li(bloco.lista) : "");
        partes.push(`<div class="bloco"><h3>${escapeHtml(bloco.titulo)}</h3>${img}<h4>Por que importa</h4><p>${escapeHtml(guia.porQue)}</p>${tarefas}${tabela}${guia.aviso ? `<p>${escapeHtml(guia.aviso)}</p>` : ""}<h4>Quando procurar médico</h4>${li(guia.medico)}${completo}</div>`);
        continue;
      }
      const lista = bloco.lista
        ? `<ul>${bloco.lista.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>`
        : "";
      partes.push(
        `<div class="bloco"><h3>${escapeHtml(bloco.titulo)}</h3>${img}${paras}${lista}</div>`,
      );
    }
  }

  partes.push(
    `<p class="rodape">Conteúdo educativo sobre saúde da mulher. Não substitui avaliação médica individual. Procure um ginecologista ou endocrinologista antes de iniciar suplementos, fitoterápicos ou terapia hormonal.</p>`,
  );

  return partes.join("\n");
}
