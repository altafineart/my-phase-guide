import type { Bloco } from "@/lib/conteudo";
import { Card, CardContent } from "@/components/ui/card";

/** Card de um bloco do relatório — usado no app e na demonstração da landing. */
export function BlocoRelatorio({ bloco }: { bloco: Bloco }) {
  return (
    <Card className="overflow-hidden rounded-3xl border-border/60 sombra-card">
      {bloco.imagem && (
        <img
          src={bloco.imagem}
          alt={bloco.titulo}
          loading="lazy"
          width={1024}
          height={640}
          className="h-44 w-full object-cover sm:h-56"
        />
      )}
      <CardContent className="space-y-3 p-6">
        <h3 className="font-medium">{bloco.titulo}</h3>
        {bloco.paragrafos.map((p, i) => (
          <p key={i} className="text-sm leading-relaxed text-muted-foreground">
            {p}
          </p>
        ))}
        {bloco.lista && (
          <ul className="space-y-1.5 pt-1 text-sm leading-relaxed text-muted-foreground">
            {bloco.lista.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="text-primary">•</span>
                {item}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
