import { BLOCOS } from "./conteudo";
import { rotuloFase, rotuloSintoma, type Fase, type SintomaId } from "./menopausa";
import { mesesDesde } from "./sugestao-fase";

export type PerfilResumo = {
  idade?: number | null;
  fase_menopausa?: string | null;
  ultima_menstruacao?: string | null;
  sintomas_predominantes?: unknown;
  perguntas_extras?: unknown;
};

export type ResumoSintoma = { sintoma: string; titulo: string; texto: string; dicas: string[] };

export type Resumo = {
  frase: string;
  porSintoma: ResumoSintoma[];
  acoes: string[];
  alertas: string[];
};

export const ALERTAS_MEDICOS = [
  "Sangramento após 12 meses sem menstruar.",
  "Sangramento muito intenso ou fora do padrão.",
  "Tristeza persistente ou pensamentos de se machucar.",
  "Dor no peito, falta de ar ou palpitação forte.",
];

const ACOES: Record<SintomaId, string> = {
  calorao: "Anote no diário cada calorão e o que veio antes (café, álcool, estresse, calor) para achar seus gatilhos.",
  insonia: "Escolha um horário fixo para dormir e corte cafeína depois das 14h por 7 dias.",
  humor: "Reserve 10 minutos por dia para respiração consciente ou uma caminhada ao ar livre.",
  dor_articular: "Faça 2 sessões de alongamento ou exercício de resistência leve nesta semana.",
  ressecamento: "Experimente um hidratante vaginal sem perfume e anote como se sente.",
  ganho_peso: "Inclua uma fonte de proteína em cada refeição e caminhe 30 minutos em 3 dias.",
};

const ACOES_GERAIS = [
  "Registre no diário todos os dias desta semana — leva menos de um minuto.",
  "Beba água ao longo do dia e reduza ultraprocessados.",
  "Marque uma consulta de rotina e leve o seu resumo.",
];

const PERGUNTAS_FASE: Record<Fase, string> = {
  perimenopausa: "Meus ciclos irregulares são esperados para a perimenopausa ou vale investigar outra causa?",
  menopausa: "Faz sentido para mim avaliar terapia hormonal? Quais os riscos e benefícios no meu caso?",
  pos_menopausa: "Quais exames de rotina (densitometria, colesterol, mamografia) devo fazer e com que frequência?",
};

const PERGUNTAS_SINTOMA: Record<SintomaId, string> = {
  calorao: "Quais opções existem para os calorões, com e sem hormônio?",
  insonia: "O que pode estar atrapalhando meu sono e quais tratamentos são seguros para mim?",
  humor: "Minhas mudanças de humor podem ser hormonais? Quando vale procurar apoio psicológico?",
  dor_articular: "Minhas dores nas articulações podem ter relação com a menopausa? Preciso de exames?",
  ressecamento: "Quais tratamentos locais existem para o ressecamento vaginal?",
  ganho_peso: "Que ajustes de alimentação e exercício você recomenda para o meu metabolismo agora?",
};

export function sintomasDe(perfil: PerfilResumo): SintomaId[] {
  const s = perfil.sintomas_predominantes;
  return Array.isArray(s)
    ? (s.filter((x) => typeof x === "string" && x in ACOES) as SintomaId[])
    : [];
}

function listaNatural(itens: string[]): string {
  if (itens.length <= 1) return itens.join("");
  return `${itens.slice(0, -1).join(", ")} e ${itens[itens.length - 1]}`;
}

export function fraseResumo(perfil: PerfilResumo, hoje: Date = new Date()): string {
  const fase = rotuloFase(perfil.fase_menopausa).toLowerCase();
  let frase = `Você está na ${fase}`;
  if (perfil.idade) frase += `, aos ${perfil.idade} anos`;
  if (perfil.ultima_menstruacao) {
    const m = mesesDesde(perfil.ultima_menstruacao, hoje);
    if (m !== null) frase += `, última menstruação há ${m} ${m === 1 ? "mês" : "meses"}`;
  }
  frase += ".";
  const sintomas = sintomasDe(perfil).map((s) => rotuloSintoma(s).toLowerCase());
  if (sintomas.length) frase += ` O que mais incomoda: ${listaNatural(sintomas)}.`;
  return frase;
}

/** Até 3 ações da semana: uma por sintoma, completando com ações gerais. */
export function acoesDaSemana(sintomas: SintomaId[]): string[] {
  const acoes = sintomas.map((s) => ACOES[s]);
  for (const g of ACOES_GERAIS) if (acoes.length < 3) acoes.push(g);
  return acoes.slice(0, 3);
}

/** 3 a 5 perguntas para levar à consulta, conforme fase e sintomas. */
export function perguntasConsulta(fase: string | null | undefined, sintomas: SintomaId[], adicionadas: string[] = []): string[] {
  const perguntas: string[] = [...new Set(adicionadas)];
  if (fase && fase in PERGUNTAS_FASE) perguntas.push(PERGUNTAS_FASE[fase as Fase]);
  for (const s of sintomas) perguntas.push(PERGUNTAS_SINTOMA[s]);
  const extras = [
    "Algum suplemento ou fitoterápico faz sentido para mim? Em que dose?",
    "Quando devo voltar para reavaliar meus sintomas?",
    "Há algo no meu histórico familiar que muda o meu acompanhamento?",
  ];
  for (const e of extras) if (perguntas.length < 3) perguntas.push(e);
  return [...new Set(perguntas)].slice(0, 5);
}

export function montarResumo(perfil: PerfilResumo, hoje: Date = new Date()): Resumo {
  const fase = perfil.fase_menopausa as Fase | null | undefined;
  const sintomas = sintomasDe(perfil);
  const porSintoma = sintomas.flatMap((s) => {
    const bloco = BLOCOS.find((b) => b.tags.includes(`sintoma_${s}`));
    if (!bloco) return [];
    const texto = (fase && bloco.porFase?.[fase]) || bloco.paragrafos[0] || "";
    return [{ sintoma: s, titulo: bloco.titulo, texto, dicas: (bloco.lista ?? []).slice(0, 3) }];
  });
  return {
    frase: fraseResumo(perfil, hoje),
    porSintoma,
    acoes: acoesDaSemana(sintomas),
    alertas: ALERTAS_MEDICOS,
  };
}
