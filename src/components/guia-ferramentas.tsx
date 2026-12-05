import { examesPendentes, ITENS_CHECKLIST } from "@/lib/guias";
import { Link } from "@tanstack/react-router";
import { CalendarClock } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Check, Pause, Play, Plus, RotateCcw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { isoData, inicioJanelaVisivel } from "@/lib/menopausa";
import {
  ALIMENTOS_CALCIO, EXAMES, META_CALCIO, PERGUNTAS_TRATAMENTO, TRATAMENTOS, RESPIRACAO,
  classificarGlicemia, classificarPressao, contagemSemana, inicioSemana, proximoExame, somaCalcio,
  type Faixa, type ItemChecklist,
} from "@/lib/guias";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePerfil } from "@/hooks/use-perfil";

const dataBr = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("pt-BR");

/* ---------- Checklist ---------- */
export function useMarcacoes() {
  return useQuery({
    queryKey: ["checklist"],
    queryFn: async () => {
      const { data, error } = await supabase.from("checklist_marcacoes").select("id, item, data").gte("data", isoData(inicioJanelaVisivel())).order("data", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function Checklist({ itens }: { itens: ItemChecklist[] }) {
  const qc = useQueryClient();
  const { data: marcas = [] } = useMarcacoes();
  const hoje = isoData(new Date());
  const cont = contagemSemana(marcas, hoje);
  const alternar = useMutation({
    mutationFn: async (item: string) => {
      const existente = marcas.find((m) => m.item === item && m.data === hoje);
      if (existente) {
        const { error } = await supabase.from("checklist_marcacoes").delete().eq("id", existente.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("checklist_marcacoes").insert({ item, data: hoje });
        if (error) throw error;
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["checklist"] }),
  });
  return (
    <ul className="space-y-2">
      {itens.map((it) => {
        const feitoHoje = marcas.some((m) => m.item === it.id && m.data === hoje);
        const n = cont[it.id] ?? 0;
        return (
          <li key={it.id}>
            <Button
              variant="outline"
              type="button"
              onClick={() => alternar.mutate(it.id)}
              disabled={alternar.isPending}
              aria-pressed={feitoHoje}
              className="grid h-auto w-full whitespace-normal grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-border/60 bg-background px-3 py-2.5 text-left text-sm"
            >
              <span className={`flex size-5 items-center justify-center rounded-md border ${feitoHoje ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>
                {feitoHoje && <Check className="size-3.5" />}
              </span>
              <span className="min-w-0">{it.texto}</span>
              <span className={`shrink-0 text-xs ${n >= it.metaSemana ? "font-medium text-primary" : "text-muted-foreground"}`}>
                {n}/{it.metaSemana}
              </span>
            </Button>
          </li>
        );
      })}
      <li className="text-xs text-muted-foreground">Marcações de hoje · salvas no Histórico</li>
      {alternar.isError && <li role="alert" className="text-sm text-destructive">Não foi possível salvar. Tente novamente.</li>}
    </ul>
  );
}

/* ---------- Respiração ---------- */
export function Respiracao() {
  const TOTAL = RESPIRACAO.totalSegundos;
  const [rodando, setRodando] = useState(false);
  const [seg, setSeg] = useState(0);
  const ref = useRef<number | null>(null);
  useEffect(() => {
    if (!rodando) return;
    ref.current = window.setInterval(() => setSeg((s) => (s + 1 >= TOTAL ? TOTAL : s + 1)), 1000);
    return () => { if (ref.current) window.clearInterval(ref.current); };
  }, [rodando]);
  useEffect(() => { if (seg >= TOTAL) setRodando(false); }, [seg]);
  const duracao = RESPIRACAO.inspirar + RESPIRACAO.soltar;
  const ciclo = seg % duracao;
  const inspira = ciclo < RESPIRACAO.inspirar;
  const fase = seg >= TOTAL ? "Pronto!" : inspira ? `Inspira… ${RESPIRACAO.inspirar - ciclo}` : `Solta… ${duracao - ciclo}`;
  const resto = TOTAL - seg;
  return (
    <div className="flex flex-col items-center gap-3 py-2">
      <div
        className="respiracao-ritmo flex size-32 items-center justify-center rounded-full bg-sage/30 text-sm font-medium transition-transform ease-in-out"
        style={{ transform: `scale(${rodando ? (inspira ? 1.15 : 0.85) : 1})`, transitionDuration: rodando ? (inspira ? "4s" : "6s") : "0.3s" }}
      >
        {rodando || seg > 0 ? fase : "4s / 6s"}
      </div>
      <p className="text-xs text-muted-foreground">{Math.floor(resto / 60)}:{String(resto % 60).padStart(2, "0")} restantes</p>
      <div className="flex gap-2">
        <Button size="sm" className="rounded-2xl" onClick={() => { if (seg >= TOTAL) setSeg(0); setRodando((r) => !r); }}>
          {rodando ? <><Pause className="size-4" /> Pausar</> : <><Play className="size-4" /> Iniciar</>}
        </Button>
        {seg > 0 && (
          <Button size="sm" variant="outline" className="rounded-2xl" onClick={() => { setRodando(false); setSeg(0); }}>
            <RotateCcw className="size-4" /> Recomeçar
          </Button>
        )}
      </div>
    </div>
  );
}

/* ---------- Cálcio ---------- */
export function ContadorCalcio() {
  const [cont, setCont] = useState<Record<string, number>>({});
  const total = somaCalcio(cont);
  const pct = Math.min(100, (total / META_CALCIO.min) * 100);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {ALIMENTOS_CALCIO.map((a) => (
          <Button variant="outline" key={a.id} type="button" onClick={() => setCont((c) => ({ ...c, [a.id]: (c[a.id] ?? 0) + 1 }))}
            className="h-auto flex-col items-start gap-0 whitespace-normal rounded-2xl border border-border/60 bg-background px-3 py-2 text-left text-xs">
            <span className="block font-medium">{a.nome}{cont[a.id] ? ` ×${cont[a.id]}` : ""}</span>
            <span className="text-muted-foreground">{a.mg} mg</span>
          </Button>
        ))}
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} /></div>
      <div className="flex items-center justify-between text-sm">
        <span><strong>{total} mg</strong> de {META_CALCIO.min}–{META_CALCIO.max} mg/dia{total >= META_CALCIO.min ? " · meta batida!" : ""}</span>
        {total > 0 && <Button variant="link" size="sm" type="button" onClick={() => setCont({})}>Zerar</Button>}
      </div>
      <p className="text-xs text-muted-foreground">Valores aproximados.</p>
    </div>
  );
}

/* ---------- Tabela de tratamentos ---------- */
export function TabelaTratamentos({ extras }: { extras: string[] }) {
  const qc = useQueryClient();
  const faltam = PERGUNTAS_TRATAMENTO.filter((p) => !extras.includes(p));
  const add = useMutation({
    mutationFn: async () => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) throw new Error("sem sessão");
      const { error } = await supabase.from("profiles").update({ perguntas_extras: [...extras, ...faltam] }).eq("id", auth.user.id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["perfil"] }),
  });
  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-2xl border border-border/60">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-muted/50"><tr><th className="p-2">Opção</th><th className="p-2">O que se sabe</th><th className="p-2">Como usar</th></tr></thead>
          <tbody>
            {TRATAMENTOS.map((t) => (
              <tr key={t.opcao} className="border-t border-border/60 align-top">
                <td className="p-2 font-medium">{t.opcao}</td><td className="p-2 text-muted-foreground">{t.sabe}</td><td className="p-2 text-muted-foreground">{t.usar}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {add.isError && <p role="alert" className="text-sm text-destructive">Não foi possível adicionar as perguntas. Tente novamente.</p>}
      {faltam.length === 0 ? (
        <p className="flex items-center gap-2 text-sm text-primary"><Check className="size-4" /> Perguntas adicionadas ao Resumo para a consulta.</p>
      ) : (
        <Button variant="outline" size="sm" className="h-auto whitespace-normal rounded-2xl py-2 text-left" disabled={add.isPending} onClick={() => add.mutate()}>
          <Plus className="size-4 shrink-0" /> Adicionar ao Resumo para a consulta: “{PERGUNTAS_TRATAMENTO.join("” e “")}”
        </Button>
      )}
    </div>
  );
}

/* ---------- Meus números ---------- */
const COR: Record<Faixa, string> = { ideal: "bg-sage/30 text-sage-foreground", atencao: "bg-dourado/20 text-dourado-foreground", medico: "bg-destructive/15 text-destructive" };
const ROT: Record<Faixa, string> = { ideal: "Ideal", atencao: "Atenção", medico: "Procure médico" };

export function MeusNumeros() {
  const qc = useQueryClient();
  const [tipo, setTipo] = useState<"pressao" | "glicemia" | "colesterol">("pressao");
  const [valor, setValor] = useState("");
  const [data, setData] = useState(isoData(new Date()));
  const { data: lista = [] } = useQuery({
    queryKey: ["meus_numeros"],
    queryFn: async () => {
      const { data, error } = await supabase.from("meus_numeros").select("id, tipo, valor, data").order("data", { ascending: false }).limit(30);
      if (error) throw error;
      return data ?? [];
    },
  });
  const salvar = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("meus_numeros").insert({ tipo, valor: valor.trim(), data });
      if (error) throw error;
    },
    onSuccess: () => { setValor(""); qc.invalidateQueries({ queryKey: ["meus_numeros"] }); },
  });
  const faixa = (t: string, v: string) => (t === "pressao" ? classificarPressao(v) : t === "glicemia" ? classificarGlicemia(v) : null);
  const valido = tipo === "colesterol" ? valor.trim().length > 0 : faixa(tipo, valor) !== null;
  const nomes = { pressao: "Pressão", glicemia: "Glicemia jejum", colesterol: "Colesterol" } as const;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(nomes) as (keyof typeof nomes)[]).map((t) => (
          <Button variant="outline" size="sm" key={t} type="button" onClick={() => setTipo(t)} className={`rounded-full px-3 py-1 text-xs ${tipo === t ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{nomes[t]}</Button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
        <Input aria-label="Valor" placeholder={tipo === "pressao" ? "ex.: 120/80" : tipo === "glicemia" ? "ex.: 95" : "ex.: LDL 130"} value={valor} onChange={(e) => setValor(e.target.value)} className="rounded-2xl" />
        <Input aria-label="Data" type="date" max={isoData(new Date())} value={data} onChange={(e) => setData(e.target.value)} className="min-w-0 rounded-2xl" />
        <Button className="col-span-2 rounded-2xl sm:col-span-1" disabled={!valido || !data || data > isoData(new Date()) || salvar.isPending} onClick={() => salvar.mutate()}>Salvar</Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Pressão: ≤120/80 ideal · 121–139/81–89 atenção · ≥140/90 procure médico. Glicemia de jejum: &lt;100 normal · 100–125 atenção · ≥126 procure médico. Colesterol: só registrar — a meta depende do seu risco.
      </p>
      {lista.length > 0 && (
        <ul className="space-y-1.5 text-sm">
          {lista.slice(0, 8).map((n) => {
            const f = faixa(n.tipo, n.valor);
            return (
              <li key={n.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                <span className="min-w-0 truncate">{nomes[n.tipo as keyof typeof nomes] ?? n.tipo}: <strong>{n.valor}</strong> · {dataBr(n.data)}</span>
                {f && <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${COR[f]}`}>{ROT[f]}</span>}
              </li>
            );
          })}
        </ul>
      )}
      {salvar.isError && <p role="alert" className="text-sm text-destructive">Não foi possível salvar. Tente novamente.</p>}
      <p className="text-xs font-medium text-muted-foreground">Referência geral, não é diagnóstico.</p>
    </div>
  );
}

/* ---------- Agenda de exames ---------- */
export function useAgendaExames() {
  return useQuery({
    queryKey: ["agenda_exames"],
    queryFn: async () => {
      const { data, error } = await supabase.from("agenda_exames").select("exame, ultima_data, dois_normais, proxima_data");
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function AgendaExames() {
  const qc = useQueryClient();
  const { data: perfil } = usePerfil();
  const { data: agenda = [] } = useAgendaExames();
  const salvar = useMutation({
    mutationFn: async ({ exame, ultima_data, dois_normais = false, proxima_data = null }: { exame: string; ultima_data: string; dois_normais?: boolean; proxima_data?: string | null }) => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) throw new Error("sem sessão");
      const { error } = await supabase.from("agenda_exames").upsert(
        { user_id: auth.user.id, exame, ultima_data, dois_normais, proxima_data, updated_at: new Date().toISOString() },
        { onConflict: "user_id,exame" },
      );
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["agenda_exames"] }),
  });
  const hoje = isoData(new Date());
  return (
    <ul className="space-y-3">
      {EXAMES.map((e) => {
        const registro = agenda.find((a) => a.exame === e.id);
        const ultima = registro?.ultima_data ?? "";
        const prox = registro?.proxima_data ?? (ultima ? proximoExame(e.id, ultima, perfil?.idade, registro?.dois_normais) : null);
        return (
          <li key={e.id} className="rounded-2xl border border-border/60 bg-background p-3">
            <div className="grid items-start gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
              <div className="min-w-0">
                <p className="text-sm font-medium">{e.nome}</p>
                <p className="text-xs text-muted-foreground">{e.regra}</p>
              </div>
              <input
                type="date" aria-label={`Último exame: ${e.nome}`} max={hoje} defaultValue={ultima} key={ultima}
                onBlur={(ev) => { const v = ev.target.value; if (v && v <= hoje && v !== ultima) salvar.mutate({ exame: e.id, ultima_data: v, dois_normais: registro?.dois_normais ?? false, proxima_data: registro?.proxima_data ?? null }); }}
                className="w-36 shrink-0 rounded-xl border border-input bg-background px-2 py-1 text-xs"
              />
            </div>
            {e.id === "papanicolau" && ultima && <label className="mt-2 flex items-center gap-2 text-xs"><input type="checkbox" checked={registro?.dois_normais ?? false} onChange={(ev) => salvar.mutate({ exame: e.id, ultima_data: ultima, dois_normais: ev.target.checked, proxima_data: registro?.proxima_data ?? null })} /> Meus dois últimos resultados foram normais</label>}
            {ultima && <label className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">Próxima data conforme médico:<Input type="date" aria-label={`Próxima data conforme médico: ${e.nome}`} defaultValue={registro?.proxima_data ?? ""} key={registro?.proxima_data ?? ""} className="w-36 rounded-xl" onBlur={(ev) => { if (ev.target.value !== (registro?.proxima_data ?? "")) salvar.mutate({ exame: e.id, ultima_data: ultima, dois_normais: registro?.dois_normais ?? false, proxima_data: ev.target.value || null }); }} /></label>}
            {prox && (
              <p className={`mt-1 text-xs ${prox < hoje ? "font-medium text-destructive" : "text-primary"}`}>
                Próximo: {dataBr(prox)}{prox < hoje ? " (atrasado)" : ""}
              </p>
            )}
          </li>
        );
      })}
      {salvar.isError && <li role="alert" className="text-sm text-destructive">Não foi possível salvar a data. Tente novamente.</li>}
      <li className="text-xs text-muted-foreground">Próximas datas conforme médico têm prioridade sobre os intervalos gerais.</li>
    </ul>
  );
}

export function AvisoTreino({ aviso }: { aviso: string }) {
  return <p className="flex gap-2 rounded-2xl bg-dourado/15 p-3 text-xs text-dourado-foreground"><AlertTriangle className="size-4 shrink-0" /> {aviso}</p>;
}


/* ---------- Lembrete de exames (painel) ---------- */

export function LembreteExames() {
  const { data: agenda = [] } = useAgendaExames();
  const { data: perfil } = usePerfil();
  const pend = examesPendentes(agenda, isoData(new Date()), 30, perfil?.idade);
  if (pend.length === 0) return null;
  return (
    <div className="rounded-3xl border border-primary/30 bg-card p-5 sombra-card">
      <p className="flex items-center gap-2 font-medium"><CalendarClock className="size-4 text-primary" /> Lembrete de exames</p>
      <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
        {pend.map((p) => (
          <li key={p.exame}>• {p.nome}: {p.vencido ? `atrasado desde ${dataBr(p.proxima)}` : `até ${dataBr(p.proxima)}`}</li>
        ))}
      </ul>
      <Link to="/app/relatorio" className="mt-2 inline-block text-sm font-medium text-primary">Atualizar agenda de exames</Link>
    </div>
  );
}

/* ---------- Checklist no Histórico ---------- */
export function HistoricoChecklist() {
  const { data: marcas = [] } = useMarcacoes();
  if (marcas.length === 0) return null;
  const semanas = [...new Set(marcas.map((m) => inicioSemana(m.data)))].sort().reverse();
  const itens = ITENS_CHECKLIST.filter((i) => marcas.some((m) => m.item === i.id));
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold">Faça esta semana — seu histórico</h2>
      <div className="overflow-x-auto rounded-3xl border border-border/60 bg-card sombra-card">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-muted/50"><tr><th className="p-3">Semana de</th>{itens.map((i) => <th key={i.id} className="p-3 font-medium">{i.texto}</th>)}</tr></thead>
          <tbody>
            {semanas.map((s) => (
              <tr key={s} className="border-t border-border/60">
                <td className="p-3 whitespace-nowrap">{dataBr(s)}</td>
                {itens.map((i) => {
                  const n = marcas.filter((m) => m.item === i.id && inicioSemana(m.data) === s).length;
                  return <td key={i.id} className={`p-3 ${n >= i.metaSemana ? "font-medium text-primary" : "text-muted-foreground"}`}>{n}/{i.metaSemana}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
