/** Guias de ação por bloco do relatório: Por que importa → Faça esta semana → Ferramenta → Quando procurar médico. */

export type ItemChecklist = { id: string; texto: string; metaSemana: number };
export type Ferramenta = "respiracao" | "calcio" | "treino" | "numeros" | "exames" | "tabela";

export type Guia = {
  porQue: string;
  checklist: ItemChecklist[];
  ferramenta?: Ferramenta;
  aviso?: string;
  medico: string[];
  /** Esconde a lista original do bloco (substituída pela ferramenta). */
  substituiLista?: boolean;
};

export const GUIAS: Record<string, Guia> = {
  "estresse-bem-estar": {
    porQue:
      "Estresse e ansiedade aumentam o cortisol e deixam calorões, sono e humor piores. Poucos minutos de respiração por dia já acalmam o corpo.",
    checklist: [
      { id: "estresse_respiracao", texto: "5 min de respiração", metaSemana: 7 },
      { id: "estresse_prazer", texto: "1 atividade prazerosa", metaSemana: 7 },
      { id: "estresse_humor_diario", texto: "Registrar o humor no Diário", metaSemana: 7 },
    ],
    ferramenta: "respiracao",
    medico: [
      "Tristeza por mais de 2 semanas.",
      "Perda de interesse pelas coisas de que gostava.",
      "Pensamentos de se machucar.",
    ],
  },
  "alternativas-tratamentos": {
    porQue:
      "Há opções com e sem hormônio, e elas não funcionam igual para todas. Saber o que cada uma oferece ajuda você a decidir junto com a sua médica.",
    checklist: [],
    ferramenta: "tabela",
    substituiLista: true,
    medico: ["Antes de começar qualquer tratamento, suplemento ou fitoterápico."],
  },
  "intimidade-estrategias": {
    porQue:
      "Com menos estrogênio, a mucosa vaginal fica mais fina e seca, o que pode causar dor. Cuidados simples aliviam e protegem a vida íntima.",
    checklist: [
      { id: "intimidade_lubrificante", texto: "Usar lubrificante à base de água", metaSemana: 1 },
      { id: "intimidade_hidratante", texto: "Hidratante vaginal (2–3x/semana)", metaSemana: 3 },
      { id: "intimidade_conversa", texto: "Conversar com o parceiro", metaSemana: 1 },
    ],
    medico: [
      "Dor que não melhora.",
      "Sangramento após a relação.",
      "Estrogênio vaginal só com prescrição médica.",
    ],
  },
  "dieta-ossos": {
    porQue:
      "Depois da menopausa a perda óssea acelera. Cálcio suficiente e vitamina D (sol) são a base para proteger os ossos.",
    checklist: [
      { id: "ossos_meta_calcio", texto: "Bater a meta de cálcio", metaSemana: 4 },
      { id: "ossos_sol", texto: "15 min de sol nos braços", metaSemana: 3 },
    ],
    ferramenta: "calcio",
    medico: ["Antes de tomar suplemento de cálcio ou vitamina D."],
  },
  "exercicio-osteoporose": {
    porQue:
      "Exercício com impacto e força estimula o osso a se renovar. Também melhora o equilíbrio e reduz o risco de quedas.",
    checklist: [],
    ferramenta: "treino",
    aviso: "Com osteoporose, evite flexão ou torção da coluna com carga.",
    medico: ["Se já tem osteoporose ou teve fratura, peça orientação antes de começar."],
  },
  "risco-cardiovascular": {
    porQue:
      "Sem o estrogênio, colesterol e pressão tendem a subir. Acompanhar seus números ajuda a agir cedo.",
    checklist: [
      { id: "coracao_pressao", texto: "Medir a pressão (2x)", metaSemana: 2 },
      { id: "coracao_sal", texto: "Menos sal e ultraprocessados", metaSemana: 7 },
      { id: "coracao_caminhada", texto: "30 min de caminhada (meta 150 min)", metaSemana: 5 },
    ],
    ferramenta: "numeros",
    medico: [
      "Pressão a partir de 140/90.",
      "Glicemia de jejum a partir de 126.",
      "Dor no peito, falta de ar ou palpitação forte.",
    ],
  },
  "exames-monitoramento": {
    porQue:
      "Exames de rotina encontram problemas antes dos sintomas. Anote o último de cada um e o app lembra quando fazer o próximo.",
    checklist: [],
    ferramenta: "exames",
    substituiLista: true,
    medico: ["Converse sobre o intervalo ideal para você, conforme seu histórico."],
  },
};

export const ITENS_CHECKLIST: ItemChecklist[] = Object.values(GUIAS).flatMap((g) => g.checklist);

export const TRATAMENTOS = [
  { opcao: "Terapia hormonal", sabe: "Mais eficaz para calorões", usar: "Só com avaliação médica" },
  { opcao: "Não hormonais", sabe: "Ajudam parte das mulheres", usar: "Só com prescrição" },
  {
    opcao: "Fitoterápicos (cimicífuga, trevo vermelho)",
    sabe: "Evidência fraca; cimicífuga tem relatos de problema no fígado",
    usar: "Só com orientação profissional",
  },
  { opcao: "Acupuntura", sabe: "Evidência limitada", usar: "Opcional" },
  { opcao: "Hábitos", sabe: "Ajudam, sem risco", usar: "Para todas" },
];

export const PERGUNTAS_TRATAMENTO = [
  "A terapia hormonal é indicada para mim?",
  "Há opção não hormonal no meu caso?",
];

export const RESPIRACAO = { inspirar: 4, soltar: 6, totalSegundos: 300 };

/* ---------------- Cálcio ---------------- */

export const ALIMENTOS_CALCIO = [
  { id: "leite", nome: "Leite 200 ml", mg: 240 },
  { id: "iogurte", nome: "Iogurte", mg: 200 },
  { id: "queijo", nome: "Queijo minas 30 g", mg: 170 },
  { id: "couve", nome: "Couve refogada 1 xíc.", mg: 170 },
  { id: "sardinha", nome: "Sardinha (lata)", mg: 350 },
  { id: "tofu", nome: "Tofu 100 g", mg: 150 },
  { id: "amendoas", nome: "Amêndoas (punhado)", mg: 75 },
];
export const META_CALCIO = { min: 1000, max: 1200 };

export function somaCalcio(contagem: Record<string, number>): number {
  return ALIMENTOS_CALCIO.reduce((t, a) => t + a.mg * Math.max(0, contagem[a.id] ?? 0), 0);
}

/* ---------------- Meus números ---------------- */

export type Faixa = "ideal" | "atencao" | "medico";

export function classificarPressao(valor: string): Faixa | null {
  const m = valor.match(/^\s*(\d{2,3})\s*[/x×]\s*(\d{2,3})\s*$/i);
  if (!m) return null;
  const s = Number(m[1]), d = Number(m[2]);
  if (s >= 140 || d >= 90) return "medico";
  if (s > 120 || d > 80) return "atencao";
  return "ideal";
}

export function classificarGlicemia(valor: string): Faixa | null {
  const n = Number(valor.replace(",", ".").trim());
  if (!valor.trim() || !Number.isFinite(n) || n <= 0) return null;
  if (n >= 126) return "medico";
  if (n >= 100) return "atencao";
  return "ideal";
}

/* ---------------- Agenda de exames ---------------- */

export const EXAMES = [
  { id: "pressao", nome: "Pressão arterial", meses: 12, regra: "1x por ano" },
  { id: "glicemia", nome: "Glicemia", meses: 12, regra: "1x por ano ou conforme médico" },
  { id: "colesterol", nome: "Colesterol", meses: 12, regra: "1x por ano ou conforme médico" },
  { id: "papanicolau", nome: "Papanicolau", meses: 36, regra: "A cada 3 anos após 2 normais (até 64 anos)" },
  { id: "mamografia", nome: "Mamografia", meses: 24, regra: "A cada 2 anos dos 50 aos 69 (SUS); converse sobre começar antes" },
  { id: "densitometria", nome: "Densitometria", meses: null, regra: "A partir dos 65, ou antes com fator de risco; próxima data conforme médico" },
] as const;

export function proximoExame(exameId: string, ultima: string, idade?: number | null, doisNormais = false): string | null {
  const ex = EXAMES.find((e) => e.id === exameId);
  if (!ex || ex.meses === null || !/^\d{4}-\d{2}-\d{2}$/.test(ultima)) return null;
  if (exameId === "papanicolau" && (!doisNormais || !idade || idade > 64)) return null;
  if (exameId === "mamografia" && (!idade || idade < 50 || idade > 69)) return null;
  const [y, m, d] = ultima.split("-").map(Number) as [number, number, number];
  if (m < 1 || m > 12 || d < 1 || d > new Date(Date.UTC(y, m, 0)).getUTCDate()) return null;
  const alvo = new Date(Date.UTC(y, m - 1 + ex.meses, 1));
  const ultimoDia = new Date(Date.UTC(alvo.getUTCFullYear(), alvo.getUTCMonth() + 1, 0)).getUTCDate();
  alvo.setUTCDate(Math.min(d, ultimoDia));
  return alvo.toISOString().slice(0, 10);
}

/** Exames vencidos ou que vencem em até `dias` dias. */
export function examesPendentes(
  agenda: { exame: string; ultima_data: string; dois_normais?: boolean; proxima_data?: string | null }[],
  hojeIso: string,
  dias = 30,
  idade?: number | null,
): { exame: string; nome: string; proxima: string; vencido: boolean }[] {
  const limite = new Date(`${hojeIso}T00:00:00Z`);
  limite.setUTCDate(limite.getUTCDate() + dias);
  const lim = limite.toISOString().slice(0, 10);
  return agenda.flatMap((a) => {
    const proxima = a.proxima_data ?? proximoExame(a.exame, a.ultima_data, idade, a.dois_normais);
    const ex = EXAMES.find((e) => e.id === a.exame);
    if (!proxima || !ex || proxima > lim) return [];
    return [{ exame: a.exame, nome: ex.nome, proxima, vencido: proxima < hojeIso }];
  }).sort((a, b) => a.proxima.localeCompare(b.proxima));
}

/* ---------------- Checklist ---------------- */

/** Segunda-feira (ISO) da semana de uma data YYYY-MM-DD. */
export function inicioSemana(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  const dia = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - dia);
  return d.toISOString().slice(0, 10);
}

export function contagemSemana(marcas: { item: string; data: string }[], hojeIso: string): Record<string, number> {
  const ini = inicioSemana(hojeIso);
  const r: Record<string, number> = {};
  for (const m of marcas) if (m.data >= ini && m.data <= hojeIso) r[m.item] = (r[m.item] ?? 0) + 1;
  return r;
}
