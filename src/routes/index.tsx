import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, Check, HeartHandshake, LineChart, Sparkles, Lock, ShieldCheck, CreditCard, Smartphone, NotebookPen } from "lucide-react";
import heroImg from "@/assets/hero-menopausa.jpg";
import { SINTOMAS, type Fase, type SintomaId } from "@/lib/menopausa";
import { montarRelatorio } from "@/lib/relatorio";
import { porSemana, type Registro } from "@/lib/padroes";
import { BLOCOS, type Bloco } from "@/lib/conteudo";
import { GraficoEvolucao } from "@/components/grafico-evolucao";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { alternarSintoma, faseDoQuiz, montarCheckout, salvarQuiz, MAX_SINTOMAS_QUIZ, type Menstruacao } from "@/lib/quiz";
import { rotuloFase } from "@/lib/menopausa";

// Link real do checkout do produto "Guia de Menopausa" na Kiwify (R$27, pagamento único).
const CHECKOUT_KIWIFY = "https://pay.kiwify.com.br/lBGhZU5";

const PRECO = "R$ 27";

// Monta a URL de checkout com UTM diferente por local do botão, para separar no relatório
// da Kiwify (e em qualquer analytics futuro) qual CTA está gerando o clique.
type LocalCta = "hero" | "pricing" | "teaser" | "demo";
function checkoutUrl(utmContent: LocalCta, busca = "") {
  return montarCheckout(
    CHECKOUT_KIWIFY,
    { utm_source: "site", utm_medium: "cta", utm_campaign: "landing_page", utm_content: utmContent },
    busca,
  );
}

// No clique, refaz o link com os utm_* e fbclid da URL atual (não disponíveis no servidor).
function irParaCheckout(e: { currentTarget: HTMLAnchorElement }, utmContent: LocalCta) {
  e.currentTarget.href = checkoutUrl(utmContent, window.location.search);
  trackInitiateCheckout(utmContent);
}

// Dispara o evento do Meta Pixel no clique do botão de compra, antes do redirect pra Kiwify.
function trackInitiateCheckout(utmContent: string) {
  if (typeof window === "undefined") return;
  const fbq = (window as unknown as { fbq?: (...args: unknown[]) => void }).fbq;
  if (typeof fbq !== "function") return;
  fbq("track", "InitiateCheckout", {
    content_name: "guia_menopausa",
    content_category: utmContent,
    value: 27,
    currency: "BRL",
  });
}

// Dispara um evento customizado para o botão de prévia grátis (não vai pro checkout,
// mas ajuda a comparar intenção de compra direta vs. exploração antes de decidir).
function trackViewPreview() {
  if (typeof window === "undefined") return;
  const fbq = (window as unknown as { fbq?: (...args: unknown[]) => void }).fbq;
  if (typeof fbq !== "function") return;
  fbq("trackCustom", "ViewPreviewClick");
}

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Guia de Menopausa — seu relatório personalizado" },
      {
        name: "description",
        content:
          "Um guia feito para o seu corpo: relatório personalizado por fase e sintomas, mais um diário para acompanhar calorões, sono, humor e energia.",
      },
      { property: "og:title", content: "Guia de Menopausa — seu relatório personalizado" },
      {
        property: "og:description",
        content:
          "Relatório individualizado por fase e sintomas, e um diário para acompanhar a sua evolução.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  const busca = useCheckoutSearch();
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <span className="font-semibold tracking-tight">Guia de Menopausa</span>
        <Button asChild variant="ghost" className="rounded-full">
          <Link to="/entrar">Entrar</Link>
        </Button>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-6 md:grid-cols-2">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-1.5 text-sm text-secondary-foreground">
              <Sparkles className="size-4" /> Pagamento único de {PRECO} — acesso vitalício
            </p>
            <h1 className="mt-5 text-4xl font-semibold leading-tight sm:text-5xl">
              A menopausa explicada <em className="not-italic text-primary">para o seu corpo</em> —
              não para todo mundo.
            </h1>
            <p className="mt-4 text-lg font-medium leading-relaxed text-foreground/85">
              Um app no celular: você informa idade e última menstruação, o app sugere sua fase,
              você marca os sintomas e recebe um relatório personalizado + diário de evolução.
              1 minuto, sem baixar nada.
            </p>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
              Calorão que não passa, noite maldormida, humor que muda sem aviso — e um médico que
              só diz "é a idade mesmo". Você responde 3 passos rápidos sobre a sua fase e os seus
              sintomas, e a partir daí montamos um relatório individual — e um diário para
              acompanhar como você está de verdade, semana a semana.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-13 rounded-2xl px-7 text-base">
                <a href={checkoutUrl("hero", busca)} onClick={(e) => irParaCheckout(e, "hero")}>
                  Quero meu relatório — {PRECO} <ArrowRight className="size-4" />
                </a>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-13 rounded-2xl px-7 text-base">
                <a href="#teaser" onClick={trackViewPreview}>Fazer quiz grátis</a>
              </Button>
            </div>
          </div>

          <div className="overflow-hidden rounded-[2rem] sombra-suave">
            <img
              src={heroImg}
              alt="Mulher em seus cinquenta anos sentada tranquilamente junto à janela, em luz da manhã"
              width={1280}
              height={1600}
              className="h-full w-full object-cover"
            />
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-16">
          <h2 className="text-3xl font-semibold">Como funciona</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              { icone: CreditCard, texto: `Pague ${PRECO} uma vez; o acesso chega no seu e-mail na hora.` },
              { icone: Smartphone, texto: "No celular, confirme sua fase e marque os sintomas." },
              { icone: NotebookPen, texto: "Receba o relatório e use o diário de 1 min/dia; atualize as respostas quando quiser." },
            ].map(({ icone: Icone, texto }, i) => (
              <li key={i} className="flex gap-4 rounded-3xl border border-border/60 bg-card p-5 sombra-card">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent text-accent-foreground">
                  <Icone className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-primary">Passo {i + 1}</p>
                  <p className="mt-1 leading-relaxed">{texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <Quiz />

        <section className="superficie-suave py-16">
          <div className="mx-auto max-w-6xl px-5">
            <h2 className="text-3xl font-semibold">Duas coisas, bem feitas</h2>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <Card className="rounded-3xl border-border/60 sombra-card">
                <CardContent className="p-7">
                  <HeartHandshake className="size-7 text-primary" />
                  <h3 className="mt-4 text-xl font-medium">Relatório personalizado</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">
                    Nada de e-book genérico. O texto é montado a partir da sua fase
                    (perimenopausa, menopausa ou pós-menopausa) e dos sintomas que você marcou:
                    o que está acontecendo no seu corpo, o que esperar e o que ajuda em cada caso.
                  </p>
                </CardContent>
              </Card>
              <Card className="rounded-3xl border-border/60 sombra-card">
                <CardContent className="p-7">
                  <LineChart className="size-7 text-primary" />
                  <h3 className="mt-4 text-xl font-medium">Diário de sintomas</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">
                    Um minuto por dia: calorão, sono, humor e energia. Vira um gráfico simples de
                    evolução, e o seu relatório passa a comentar os padrões recentes — como
                    "seus calorões pioraram nas últimas 2 semanas".
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <Demo />


        <section className="mx-auto max-w-3xl px-5 py-20 text-center">
          <h2 className="text-3xl font-semibold">Um pagamento. Para sempre seu.</h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Sem mensalidade e sem assinatura. Você paga uma vez e mantém acesso ao relatório
            completo e ao diário de sintomas.
          </p>

          <p className="mt-7 text-5xl font-semibold tracking-tight">{PRECO}</p>
          <p className="mt-1 text-sm text-muted-foreground">à vista, pagamento único</p>

          <ul className="mx-auto mt-7 grid max-w-md gap-3 text-left">
            {[
              "Relatório personalizado por fase e sintomas",
              "Diário de calorão, sono, humor e energia",
              "Registro diário ilimitado, com gráfico da sua evolução nos últimos 6 meses",
              "Acesso vitalício, sem renovação",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <Check className="mt-0.5 size-5 shrink-0 text-sage" />
                <span className="text-muted-foreground">{item}</span>
              </li>
            ))}
          </ul>

          <Button asChild size="lg" className="mt-9 h-13 rounded-2xl px-8 text-base">
            <a href={checkoutUrl("pricing", busca)} onClick={(e) => irParaCheckout(e, "pricing")}>
              Comprar acesso vitalício <ArrowRight className="size-4" />
            </a>
          </Button>

          <p className="mx-auto mt-4 flex max-w-sm items-center justify-center gap-2 text-sm text-muted-foreground">
            <ShieldCheck className="size-4 shrink-0 text-sage" />
            Garantia de 7 dias: não gostou, devolvemos 100% do valor.
          </p>

          <p className="mt-6 text-sm text-muted-foreground">
            Já comprou? <Link to="/entrar" className="text-primary underline">Entre aqui</Link>.
          </p>
        </section>

        <footer className="border-t border-border/60 py-8">
          <p className="mx-auto max-w-3xl px-5 text-center text-xs leading-relaxed text-muted-foreground">
            Conteúdo educativo sobre saúde da mulher. Não substitui consulta, diagnóstico ou
            tratamento médico.
          </p>
        </footer>
      </main>
    </div>
  );
}

const MENSTRUACAO: { valor: Menstruacao; rotulo: string }[] = [
  { valor: "regular", rotulo: "Regular" },
  { valor: "irregular", rotulo: "Irregular" },
  { valor: "parou", rotulo: "Parou há mais de 12 meses" },
];

function Opcao({ ativo, onClick, children, disabled }: { ativo: boolean; onClick: () => void; children: React.ReactNode; disabled?: boolean }) {
  return (
    <Button
      variant="outline"
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={ativo}
      className={cn(
        "h-auto whitespace-normal rounded-full border px-4 py-2 text-sm transition-colors disabled:opacity-40",
        ativo ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted",
      )}
    >
      {children}
    </Button>
  );
}

function Quiz() {
  const [idade, setIdade] = useState("");
  const [menstruacao, setMenstruacao] = useState<Menstruacao | null>(null);
  const [sintomas, setSintomas] = useState<SintomaId[]>([]);
  const [pronto, setPronto] = useState(false);
  const idadeNum = Number(idade);
  const idadeOk = Number.isInteger(idadeNum) && idadeNum >= 25 && idadeNum <= 90;
  const completo = idadeOk && menstruacao && sintomas.length > 0;

  const terminar = () => {
    if (!completo) return;
    salvarQuiz({ idade: idadeNum, menstruacao, sintomas });
    setPronto(true);
  };

  return (
    <section id="teaser" className="mx-auto max-w-3xl px-5 py-16">
      <h2 className="text-3xl font-semibold">Descubra sua fase — quiz grátis</h2>
      <p className="mt-2 text-muted-foreground">3 perguntas rápidas e você vê sua fase e o que explica seus sintomas.</p>

      <Card className="mt-7 rounded-3xl border-border/60 sombra-card">
        <CardContent className="space-y-6 p-6 sm:p-7">
          <div>
            <label htmlFor="quiz-idade" className="text-sm font-medium">1. Quantos anos você tem?</label>
            <input
              id="quiz-idade" type="number" inputMode="numeric" min={25} max={90} value={idade}
              onChange={(e) => { setIdade(e.target.value); setPronto(false); }}
              placeholder="ex.: 48"
              className="mt-3 block w-32 rounded-2xl border border-input bg-background px-4 py-2 text-base"
            />
          </div>
          <div>
            <p className="text-sm font-medium">2. Como está sua menstruação?</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {MENSTRUACAO.map((m) => (
                <Opcao key={m.valor} ativo={menstruacao === m.valor} onClick={() => { setMenstruacao(m.valor); setPronto(false); }}>{m.rotulo}</Opcao>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-medium">3. O que mais te incomoda? <span className="font-normal text-muted-foreground">(até {MAX_SINTOMAS_QUIZ})</span></p>
            <div className="mt-3 flex flex-wrap gap-2">
              {SINTOMAS.map((s) => (
                <Opcao
                  key={s.valor}
                  ativo={sintomas.includes(s.valor)}
                  disabled={!sintomas.includes(s.valor) && sintomas.length >= MAX_SINTOMAS_QUIZ}
                  onClick={() => { setSintomas((a) => alternarSintoma(a, s.valor)); setPronto(false); }}
                >
                  {s.rotulo}
                </Opcao>
              ))}
            </div>
          </div>

          {!pronto && (
            <Button size="lg" className="w-full rounded-2xl sm:w-auto" disabled={!completo} onClick={terminar}>
              Ver meu resultado <ArrowRight className="size-4" />
            </Button>
          )}

          {pronto && menstruacao && <ResultadoQuiz fase={faseDoQuiz(idadeNum, menstruacao)} sintomas={sintomas} idade={idadeNum} />}
        </CardContent>
      </Card>
    </section>
  );
}

function useCheckoutSearch() {
  const [busca, setBusca] = useState("");
  useEffect(() => setBusca(window.location.search), []);
  return busca;
}

function ResultadoQuiz({ fase, sintomas, idade }: { fase: Fase | null; sintomas: SintomaId[]; idade: number }) {
  const busca = useCheckoutSearch();
  const secoes = montarRelatorio({ fase_menopausa: fase, sintomas_predominantes: sintomas, idade });
  const blocosSintoma = sintomas
    .map((s) => BLOCOS.find((b) => b.tags.includes(`sintoma_${s}`)))
    .filter((b): b is Bloco => !!b);
  const paragrafo = blocosSintoma.map((b) => (fase ? b.porFase?.[fase] : null) ?? b.paragrafos[0] ?? "").join(" ");

  return (
    <div className="space-y-4 rounded-2xl bg-muted/60 p-5">
      <div>
        <p className="text-sm text-muted-foreground">Sua fase sugerida</p>
        <h3 className="text-2xl font-semibold">{fase ? rotuloFase(fase) : "Ainda não dá para sugerir uma fase"}</h3>
        <p className="mt-1 text-xs text-muted-foreground">Sugestão educativa, não é diagnóstico. A data da última menstruação ajuda a confirmar a fase; você pode trocar no seu guia.</p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{paragrafo}</p>
      </div>

      <div className="relative max-h-[28rem] overflow-hidden rounded-2xl">
        <div aria-hidden className="pointer-events-none select-none space-y-4 blur-[5px]">
          {secoes.slice(0, 3).map((s) => (
            <div key={s.id}>
              <h3 className="font-semibold">{s.titulo}</h3>
              {s.blocos.slice(0, 2).map((b) => (
                <div key={b.id} className="mt-2">
                  <p className="font-medium">{b.titulo}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{b.paragrafos[0]}</p>
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-2 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-background sombra-card">
            <Lock className="size-5 text-primary" />
          </span>
          <p className="text-sm font-medium">Seu relatório completo está pronto</p>
          <Button asChild size="lg" className="h-auto min-h-12 w-full whitespace-normal rounded-2xl py-3 sm:w-auto">
            <a href={checkoutUrl("teaser", busca)} onClick={(e) => irParaCheckout(e, "teaser")}>
              Desbloquear meu relatório — {PRECO}
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}

function SeloExemplo() {
  return (
    <span className="absolute right-4 top-4 z-10 rounded-full border border-border bg-background/90 px-3 py-1 text-xs text-muted-foreground backdrop-blur">
      Exemplo ilustrativo
    </span>
  );
}

// 4 semanas de exemplo com melhora gradual (calorões caindo, sono/humor/energia subindo).
function registrosExemplo(): Registro[] {
  const hoje = new Date();
  const lista: Registro[] = [];
  for (let i = 27; i >= 0; i--) {
    const d = new Date(hoje);
    d.setDate(hoje.getDate() - i);
    const progresso = (27 - i) / 27; // 0 → 1
    const ruido = ((i * 7) % 3) - 1; // -1, 0, 1 determinístico
    const clamp = (n: number) => Math.max(1, Math.min(5, Math.round(n)));
    const intensidade = clamp(4.2 - progresso * 2.6 + ruido * 0.4);
    lista.push({
      id: String(i),
      data: d.toISOString().slice(0, 10),
      calorao: !(progresso > 0.7 && i % 2 === 0),
      intensidade_calorao: intensidade,
      sono: clamp(1.8 + progresso * 2.4 + ruido * 0.3),
      humor: clamp(2.2 + progresso * 2 - ruido * 0.3),
      energia: clamp(2 + progresso * 2.2 + ruido * 0.2),
    });
  }
  return lista;
}

function Demo() {
  const busca = useCheckoutSearch();
  const trechos = (["calorao", "insonia"] as const)
    .map((id) => BLOCOS.find((b) => b.id === `sintoma-${id.replace("_", "-")}`))
    .filter((b): b is Bloco => !!b);
  const dados = porSemana(registrosExemplo()).slice(-4);

  return (
    <section className="mx-auto max-w-6xl px-5 py-16">
      <h2 className="text-3xl font-semibold">Veja como é por dentro</h2>
      <p className="mt-2 text-muted-foreground">
        O relatório e o diário de verdade, preenchidos com dados de exemplo.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card className="relative rounded-3xl border-border/60 sombra-card">
          <SeloExemplo />
          <CardContent className="p-5 sm:p-7">
            <p className="text-sm text-muted-foreground">Relatório personalizado</p>
            <h3 className="mt-1 pr-28 text-2xl font-semibold">Perimenopausa</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Sintomas: calorões e insônia
            </p>
            <div className="mt-5 space-y-4">
              {trechos.map((bloco) => (
                <div key={bloco.id} className="rounded-2xl bg-muted/60 p-4 sm:p-5">
                  <h4 className="font-medium">{bloco.titulo}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {bloco.porFase?.perimenopausa}
                  </p>
                  {bloco.lista && (
                    <>
                      <p className="mt-3 text-sm font-medium">O que ajuda</p>
                      <ul className="mt-1.5 space-y-1 text-sm leading-relaxed text-muted-foreground">
                        {bloco.lista.slice(0, 3).map((item) => (
                          <li key={item} className="flex gap-2">
                            <span className="text-primary">•</span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="relative h-fit rounded-3xl border-border/60 sombra-card">
          <SeloExemplo />
          <CardContent className="p-5 sm:p-7">
            <p className="text-sm text-muted-foreground">Diário de sintomas</p>
            <h3 className="mt-1 pr-28 text-2xl font-semibold">Sua evolução</h3>
            <p className="mt-1 text-sm text-muted-foreground">Últimas 4 semanas</p>
            <GraficoEvolucao dados={dados} />
            <p className="mt-4 rounded-2xl bg-muted/60 p-4 text-sm text-muted-foreground">
              Seus calorões deram uma trégua e seu sono vem melhorando nas últimas semanas.
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 text-center">
        <Button asChild size="lg" className="h-13 w-full rounded-2xl px-8 text-base sm:w-auto">
          <a href={checkoutUrl("demo", busca)} onClick={(e) => irParaCheckout(e, "demo")}>
            Quero meu guia — {PRECO} <ArrowRight className="size-4" />
          </a>
        </Button>
      </div>
    </section>
  );
}
