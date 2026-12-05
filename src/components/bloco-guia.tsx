import { useState } from "react";
import { Dumbbell, Stethoscope } from "lucide-react";
import type { Bloco } from "@/lib/conteudo";
import type { Guia } from "@/lib/guias";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AgendaExames, AvisoTreino, Checklist, ContadorCalcio, MeusNumeros, Respiracao, TabelaTratamentos,
} from "@/components/guia-ferramentas";

const NOME_FERRAMENTA = {
  respiracao: "Respiração guiada",
  calcio: "Contador de cálcio",
  numeros: "Meus números",
  exames: "Agenda de exames",
  tabela: "Opções de tratamento",
  treino: "Seu treino",
} as const;

/** Bloco do relatório no formato Por que importa → Faça esta semana → Ferramenta → Quando procurar médico. */
export function BlocoGuia({ bloco, guia, perguntasExtras }: { bloco: Bloco; guia: Guia; perguntasExtras: string[] }) {
  const [treino, setTreino] = useState(false);
  const h = "text-xs font-semibold uppercase tracking-wide text-primary";
  return (
    <Card className="overflow-hidden rounded-3xl border-border/60 sombra-card">
      {bloco.imagem && (
        <img src={bloco.imagem} alt={bloco.titulo} loading="lazy" width={1024} height={640} className="h-44 w-full object-cover sm:h-56" />
      )}
      <CardContent className="space-y-5 p-6">
        <h3 className="font-medium">{bloco.titulo}</h3>

        <div className="space-y-1.5">
          <p className={h}>Por que importa</p>
          <p className="text-sm leading-relaxed text-muted-foreground">{guia.porQue}</p>
        </div>

        {guia.checklist.length > 0 && (
          <div className="space-y-2">
            <p className={h}>Faça esta semana</p>
            <Checklist itens={guia.checklist} />
          </div>
        )}

        {guia.ferramenta && (
          <div className="space-y-2">
            <p className={h}>{NOME_FERRAMENTA[guia.ferramenta]}</p>
            {guia.ferramenta === "respiracao" && <Respiracao />}
            {guia.ferramenta === "calcio" && <ContadorCalcio />}
            {guia.ferramenta === "numeros" && <MeusNumeros />}
            {guia.ferramenta === "exames" && <AgendaExames />}
            {guia.ferramenta === "tabela" && <TabelaTratamentos extras={perguntasExtras} />}
            {guia.ferramenta === "treino" && (
              <div className="space-y-3">
                <Button variant="outline" className="rounded-2xl" onClick={() => setTreino((t) => !t)} aria-expanded={treino}>
                  <Dumbbell className="size-4" /> {treino ? "Esconder treino" : "Ver meu treino"}
                </Button>
                {treino && bloco.lista && (
                  <ul className="space-y-1.5 text-sm leading-relaxed text-muted-foreground">
                    {bloco.lista.map((i) => <li key={i} className="flex gap-2"><span className="text-primary">•</span>{i}</li>)}
                  </ul>
                )}
              </div>
            )}
            {guia.aviso && <AvisoTreino aviso={guia.aviso} />}
          </div>
        )}

        <div className="space-y-1.5 rounded-2xl border border-destructive/30 bg-destructive/5 p-4">
          <p className="flex items-center gap-2 text-sm font-semibold"><Stethoscope className="size-4 text-destructive" /> Quando procurar médico</p>
          <ul className="space-y-1 text-sm text-muted-foreground">{guia.medico.map((m) => <li key={m}>• {m}</li>)}</ul>
        </div>

        {guia.ferramenta !== "tabela" && <details className="text-sm">
          <summary className="cursor-pointer font-medium text-primary">Ler o texto completo</summary>
          <div className="mt-3 space-y-3">
            {bloco.paragrafos.map((p, i) => <p key={i} className="leading-relaxed text-muted-foreground">{p}</p>)}
            {bloco.lista && !guia.substituiLista && guia.ferramenta !== "treino" && (
              <ul className="space-y-1.5 text-muted-foreground">{bloco.lista.map((i) => <li key={i} className="flex gap-2"><span className="text-primary">•</span>{i}</li>)}</ul>
            )}
          </div>
        </details>}
      </CardContent>
    </Card>
  );
}
