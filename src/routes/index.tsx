import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Check, HeartHandshake, LineChart, Sparkles, Lock, ShieldCheck, Quote, CreditCard, Smartphone, NotebookPen } from "lucide-react";
import heroImg from "@/assets/hero-menopausa.jpg";
import fotoCarla from "@/assets/depoimento-carla.png.asset.json";
import fotoLuciana from "@/assets/depoimento-luciana.png.asset.json";
import fotoPatricia from "@/assets/depoimento-patricia.png.asset.json";
import { FASES, SINTOMAS, type Fase, type SintomaId } from "@/lib/menopausa";
import { montarRelatorio } from "@/lib/relatorio";
import { porSemana, type Registro } from "@/lib/padroes";
import { BLOCOS, type Bloco } from "@/lib/conteudo";
import { GraficoEvolucao } from "@/components/grafico-evolucao";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

// Link real do checkout do produto "Guia de Menopausa" na Kiwify (R$27, pagamento único).
const CHECKOUT_KIWIFY = "https://pay.kiwify.com.br/lBGhZU5";

const PRECO = "R$ 27";

// Monta a URL de checkout com UTM diferente por local do botão, para separar no relatório
// da Kiwify (e em qualquer analytics futuro) qual CTA está gerando o clique.
function checkoutUrl(utmContent: "hero" | "pricing" | "teaser" | "demo") {
  const params = new URLSearchParams({
    utm_source: "site",
    utm_medium: "cta",
    utm_campaign: "landing_page",
    utm_content: utmContent,
  });
  return `${CHECKOUT_KIWIFY}?${params.toString()}`;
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
              <Sparkles className="size-4" /> Pagamento único de {PRECO} — acesso vitalício ⏰ Oferta válida por 7 dias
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
                <a href={checkoutUrl("hero")} onClick={() => trackInitiateCheckout("hero")}>
                  Quero meu relatório — {PRECO} <ArrowRight className="size-4" />
                </a>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-13 rounded-2xl px-7 text-base">
                <a href="#teaser" onClick={trackViewPreview}>Ver uma prévia grátis</a>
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

        <Teaser />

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

        <section className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="text-center text-3xl font-semibold">Quem já testou</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {[
              {
                texto:
                  "Eu já tinha lido de tudo na internet, mas parecia que nada se aplicava exatamente ao que eu sentia. O relatório do Guia fez toda a diferença porque explicou o que estava acontecendo com o meu corpo e com os sintomas que eu realmente tinha na perimenopausa. Pela primeira vez me senti ouvida e não apenas mais uma estatística.",
                nome: "Carla M., 48 anos",
                foto: fotoCarla.url,
              },
              {
                texto:
                  "Acompanhar o diário de sintomas leva menos de um minuto e mudou minha rotina. Ver o gráfico de evolução me ajudou a entender o padrão dos meus calorões e da insônia — inclusive para levar dados concretos na minha consulta médica. Valeu cada centavo.",
                nome: "Luciana T., 52 anos",
                foto: fotoLuciana.url,
              },
              {
                texto:
                  "O que mais me atraiu foi não ter mensalidade. Paguei uma vez só e tenho um material completo que se adapta às minhas fases. O texto é direto, sem enrolação e me deu um direcionamento claro quando a ansiedade e o sono ruim começaram a afetar meu dia a dia.",
                nome: "Patricia S., 55 anos",
                foto: fotoPatricia.url,
              },
            ].map((depoimento) => (
              <Card key={depoimento.nome} className="rounded-3xl border-border/60 sombra-card">
                <CardContent className="p-7">
                  <Quote className="size-6 text-primary" />
                  <p className="mt-4 leading-relaxed text-muted-foreground">"{depoimento.texto}"</p>
                  <div className="mt-5 flex items-center gap-3">
                    <img
                      src={depoimento.foto}
                      alt={`Foto de ${depoimento.nome}`}
                      loading="lazy"
                      width={96}
                      height={96}
                      className="size-12 shrink-0 rounded-full object-cover"
                    />
                    <p className="text-sm font-medium">{depoimento.nome}</p>
                  </div>
                </CardContent>
              </Card>
            ))}

          </div>
        </section>

        <section className="mx-auto max-w-3xl px-5 py-20 text-center">
          <h2 className="text-3xl font-semibold">Um pagamento. Para sempre seu.</h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Sem mensalidade e sem assinatura. Você paga uma vez e mantém acesso ao relatório
            completo e ao diário de sintomas.
          </p>

          <p className="mt-7 text-5xl font-semibold tracking-tight">{PRECO}</p>
          <p className="mt-1 text-sm text-muted-foreground">à vista, pagamento único</p>
          <p className="mt-1 text-sm font-medium text-destructive">⏰ Oferta válida por 7 dias</p>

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
            <a href={checkoutUrl("pricing")} onClick={() => trackInitiateCheckout("pricing")}>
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

function Teaser() {
  const [fase, setFase] = useState<Fase | null>(null);
  const [sintoma, setSintoma] = useState<SintomaId | null>(null);

  return (
    <section id="teaser" className="mx-auto max-w-3xl px-5 py-16">
      <h2 className="text-3xl font-semibold">Veja um pedacinho, de graça</h2>
      <p className="mt-2 text-muted-foreground">
        Duas perguntas rápidas e você já lê um trecho do relatório que seria seu.
      </p>

      <Card className="mt-7 rounded-3xl border-border/60 sombra-card">
        <CardContent className="space-y-6 p-6 sm:p-7">
          <div>
            <p className="text-sm font-medium">1. Em que fase você está?</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {FASES.map((f) => (
                <button
                  key={f.valor}
                  type="button"
                  onClick={() => setFase(f.valor)}
                  className={cn(
                    "rounded-full border px-4 py-2 text-sm transition-colors",
                    fase === f.valor
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border hover:bg-muted",
                  )}
                >
                  {f.rotulo}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-medium">2. O que mais te incomoda hoje?</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {SINTOMAS.map((s) => (
                <button
                  key={s.valor}
                  type="button"
                  onClick={() => setSintoma(s.valor)}
                  className={cn(
                    "rounded-full border px-4 py-2 text-sm transition-colors",
                    sintoma === s.valor
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border hover:bg-muted",
                  )}
                >
                  {s.rotulo}
                </button>
              ))}
            </div>
          </div>

          {fase && sintoma && <PreviaBloqueada fase={fase} sintoma={sintoma} />}
        </CardContent>
      </Card>
    </section>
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
          <a href={checkoutUrl("demo")} onClick={() => trackInitiateCheckout("demo")}>
            Quero meu guia — {PRECO} <ArrowRight className="size-4" />
          </a>
        </Button>
      </div>
    </section>
  );
}

function PreviaBloqueada({ fase, sintoma }: { fase: Fase; sintoma: SintomaId }) {
  const blocos = montarRelatorio({
    fase_menopausa: fase,
    sintomas_predominantes: [sintoma],
  })
    .flatMap((s) => s.blocos)
    .filter((b) => !b.sempre);
  // Primeiro bloco do sintoma escolhido (ou da fase, se não houver).
  const principal =
    blocos.find((b) => b.tags.includes(`sintoma_${sintoma}`)) ??
    blocos.find((b) => b.tags.includes(`fase_${fase}`)) ??
    blocos[0];
  if (!principal) return null;
  const resto = blocos.filter((b) => b.id !== principal.id).slice(0, 2);

  return (
    <div className="space-y-4 rounded-2xl bg-muted/60 p-5">
      <div>
        <h3 className="font-medium">{principal.titulo}</h3>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          {principal.porFase?.[fase] ?? principal.paragrafos[0]}
        </p>
      </div>

      <div className="relative">
        <div aria-hidden className="pointer-events-none select-none space-y-3 blur-[5px]">
          {principal.paragrafos.filter((p) => p !== (principal.porFase?.[fase] ?? principal.paragrafos[0])).slice(0, 2).map((p, i) => (
            <p key={i} className="text-sm leading-relaxed text-muted-foreground">
              {p}
            </p>
          ))}
          {resto.map((b) => (
            <div key={b.id}>
              <h3 className="font-medium">{b.titulo}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {b.paragrafos[0]}
              </p>
            </div>
          ))}
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-2 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-background sombra-card">
            <Lock className="size-5 text-primary" />
          </span>
          <Button asChild size="lg" className="h-auto min-h-12 w-full whitespace-normal rounded-2xl py-3 sm:w-auto">
            <a href={checkoutUrl("teaser")} onClick={() => trackInitiateCheckout("teaser")}>
              Desbloquear relatório completo — {PRECO}
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}
