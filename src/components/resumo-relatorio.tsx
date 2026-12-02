import { AlertTriangle, CalendarCheck } from "lucide-react";
import type { Resumo } from "@/lib/resumo";

export function ResumoRelatorio({ resumo }: { resumo: Resumo }) {
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Seu resumo</h2>
      <p className="rounded-3xl superficie-quente p-5 leading-relaxed text-accent-foreground">
        {resumo.frase}
      </p>

      {resumo.porSintoma.map((s) => (
        <article key={s.sintoma} className="rounded-3xl border border-border/60 bg-card p-5 sombra-card">
          <h3 className="font-semibold">{s.titulo}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.texto}</p>
          {s.dicas.length > 0 && (
            <>
              <p className="mt-3 text-sm font-medium">O que ajuda</p>
              <ul className="mt-1 space-y-1 text-sm text-muted-foreground">
                {s.dicas.map((d) => (
                  <li key={d}>• {d}</li>
                ))}
              </ul>
            </>
          )}
        </article>
      ))}

      <article className="rounded-3xl border border-sage/40 bg-card p-5 sombra-card">
        <h3 className="flex items-center gap-2 font-semibold">
          <CalendarCheck className="size-4 text-primary" /> Por onde começar esta semana
        </h3>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
          {resumo.acoes.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ol>
      </article>

      <article className="rounded-3xl border border-destructive/30 bg-destructive/5 p-5">
        <h3 className="flex items-center gap-2 font-semibold">
          <AlertTriangle className="size-4 text-destructive" /> Procure atendimento médico se
        </h3>
        <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
          {resumo.alertas.map((a) => (
            <li key={a}>• {a}</li>
          ))}
        </ul>
      </article>
    </section>
  );
}
