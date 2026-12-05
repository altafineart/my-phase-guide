import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Download, FileText, PencilLine } from "lucide-react";
import { montarResumo } from "@/lib/resumo";
import { resumoConsultaHtml } from "@/lib/resumo-consulta";
import { ResumoRelatorio } from "@/components/resumo-relatorio";
import { supabase } from "@/integrations/supabase/client";
import { usePerfil } from "@/hooks/use-perfil";
import { montarRelatorio, relatorioParaHtml } from "@/lib/relatorio";
import { exportarPDF } from "@/lib/exportar";
import { rotuloFase, inicioJanelaVisivel, isoData } from "@/lib/menopausa";
import { padroesRecentes, type Registro } from "@/lib/padroes";
import { Button } from "@/components/ui/button";
import { BlocoRelatorio } from "@/components/bloco-relatorio";
import { BlocoGuia } from "@/components/bloco-guia";
import { GUIAS } from "@/lib/guias";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/app/relatorio")({
  validateSearch: (search: Record<string, unknown>): { atualizado?: boolean } =>
    search["atualizado"] ? { atualizado: true } : {},
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Seu relatório personalizado — Guia de Menopausa" },
      {
        name: "description",
        content:
          "Relatório montado a partir da sua fase e dos seus sintomas: o que acontece no corpo, o que esperar e recomendações.",
      },
      { property: "og:title", content: "Seu relatório personalizado — Guia de Menopausa" },
      {
        property: "og:description",
        content: "O que está acontecendo no seu corpo, por sintoma, com recomendações práticas.",
      },
    ],
  }),
  component: Relatorio,
});

function Relatorio() {
  const { data: perfil, isLoading } = usePerfil();
  const { atualizado } = Route.useSearch();

  const { data: registros } = useQuery({
    queryKey: ["registros", "recentes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("registros_diario")
        .select("id, data, calorao, intensidade_calorao, sono, humor, energia")
        .gte("data", isoData(inicioJanelaVisivel()))
        .order("data", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Registro[];
    },
  });

  if (isLoading) {
    return (
      <main className="mx-auto max-w-3xl space-y-4 px-5 py-8">
        <Skeleton className="h-24 rounded-3xl" />
        <Skeleton className="h-64 rounded-3xl" />
      </main>
    );
  }

  const secoes = perfil ? montarRelatorio(perfil) : [];
  const padroes = padroesRecentes(registros ?? []);

  return (
    <main className="mx-auto max-w-3xl space-y-8 px-5 py-8">
      <header>
        {atualizado && (
          <p className="mb-4 flex items-center gap-2 rounded-2xl bg-sage/20 px-4 py-3 text-sm font-medium text-sage-foreground">
            <CheckCircle2 className="size-4" /> Relatório atualizado.
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted-foreground">Relatório personalizado</p>
          <Link
            to="/comecar"
            search={{ editar: true }}
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            <PencilLine className="size-4" /> Editar minhas respostas
          </Link>
        </div>
        <h1 className="mt-1 text-3xl font-semibold">{rotuloFase(perfil?.fase_menopausa)}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Montado a partir das suas respostas. Este conteúdo é informativo e não substitui
          avaliação médica individual.
        </p>
        {perfil?.updated_at && (
          <p className="mt-1 text-xs text-muted-foreground">
            atualizado em {new Date(perfil.updated_at).toLocaleDateString("pt-BR")}
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
        <Button
          variant="outline"
          className="rounded-2xl"
          onClick={() =>
            perfil &&
            exportarPDF("Resumo para a consulta", resumoConsultaHtml(perfil, registros ?? []))
          }
        >
          <FileText className="size-4" /> Resumo para a consulta
        </Button>
        <Button
          className="rounded-2xl"
          onClick={() =>
            perfil &&
            exportarPDF(
              "Guia de Menopausa — relatório personalizado",
              relatorioParaHtml(perfil, secoes, padroes),
            )
          }
        >
          <Download className="size-4" /> Exportar guia em PDF
        </Button>
        </div>
      </header>

      {perfil && <ResumoRelatorio resumo={montarResumo(perfil)} />}

      {padroes.length > 0 && (
        <Card className="rounded-3xl border-sage/40 sombra-card">
          <CardContent className="p-6">
            <h2 className="text-sm font-medium text-sage-foreground">
              O que o seu diário mostra agora
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              {padroes.map((p) => (
                <li key={p}>• {p}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {secoes.map((secao) => (
        <section key={secao.id} className="space-y-4">
          <h2 className="text-xl font-semibold">{secao.titulo}</h2>
          {secao.blocos.map((bloco) => {
            const guia = GUIAS[bloco.id];
            return guia ? (
              <BlocoGuia key={bloco.id} bloco={bloco} guia={guia} perguntasExtras={perfil?.perguntas_extras ?? []} />
            ) : (
              <BlocoRelatorio key={bloco.id} bloco={bloco} />
            );
          })}
        </section>
      ))}

      <p className="pb-4 text-xs leading-relaxed text-muted-foreground">
        Conteúdo educativo sobre saúde da mulher. Procure um ginecologista ou endocrinologista
        antes de iniciar suplementos, fitoterápicos ou terapia hormonal.
      </p>
    </main>
  );
}
