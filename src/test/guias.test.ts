// @ts-expect-error bun:test types are provided by the bun runtime
import { describe, expect, test } from "bun:test";
import { ALIMENTOS_CALCIO, GUIAS, META_CALCIO, RESPIRACAO, PERGUNTAS_TRATAMENTO, classificarGlicemia, classificarPressao, contagemSemana, examesPendentes, proximoExame, somaCalcio } from "../lib/guias";
import { perguntasConsulta } from "../lib/resumo";

describe("ferramentas do relatório", () => {
  test("respiração de 4s/6s durante 5 minutos", () => {
    expect(RESPIRACAO).toEqual({ inspirar: 4, soltar: 6, totalSegundos: 300 });
  });
  test("alimentos e meta de cálcio", () => {
    expect(ALIMENTOS_CALCIO.map((a) => a.mg)).toEqual([240, 200, 170, 170, 350, 150, 75]);
    expect(META_CALCIO).toEqual({ min: 1000, max: 1200 });
  });
  test("metas semanais de estresse", () => {
    expect(GUIAS["estresse-bem-estar"]?.checklist.map((i) => i.metaSemana)).toEqual([7, 7, 7]);
  });
  test("hidratante vaginal 2–3x na semana", () => {
    expect(GUIAS["intimidade-estrategias"]?.checklist.find((i) => i.id === "intimidade_hidratante")?.metaSemana).toBe(3);
  });
  test("cálcio em 4 dias e sol em 3 dias", () => {
    expect(GUIAS["dieta-ossos"]?.checklist.map((i) => i.metaSemana)).toEqual([4, 3]);
  });
  test("pressão 2x e 150 min de caminhada", () => {
    expect(GUIAS["risco-cardiovascular"]?.checklist.find((i) => i.id === "coracao_pressao")?.metaSemana).toBe(2);
    expect((GUIAS["risco-cardiovascular"]?.checklist.find((i) => i.id === "coracao_caminhada")?.metaSemana ?? 0) * 30).toBe(150);
  });
  test("perguntas adicionadas entram na consulta mantendo no máximo 5", () => {
    const p = perguntasConsulta("perimenopausa", ["calorao", "insonia", "humor"], PERGUNTAS_TRATAMENTO);
    expect(p.slice(0, 2)).toEqual(["A terapia hormonal é indicada para mim?", "Há opção não hormonal no meu caso?"]);
    expect(p.length).toBe(5);
  });
  test("cálcio soma os alimentos tocados", () => {
    expect(somaCalcio({ leite: 2, sardinha: 1, amendoas: 1 })).toBe(240 * 2 + 350 + 75);
  });
  test("pressão: ≤120/80 ideal, 121–139/81–89 atenção, ≥140/90 médico", () => {
    expect(classificarPressao("120/80")).toBe("ideal");
    expect(classificarPressao("130/85")).toBe("atencao");
    expect(classificarPressao("118/85")).toBe("atencao");
    expect(classificarPressao("140/80")).toBe("medico");
    expect(classificarPressao("125/90")).toBe("medico");
    expect(classificarPressao("abc")).toBeNull();
  });
  test("glicemia: <100 normal, 100–125 atenção, ≥126 médico", () => {
    expect(classificarGlicemia("99")).toBe("ideal");
    expect(classificarGlicemia("100")).toBe("atencao");
    expect(classificarGlicemia("125")).toBe("atencao");
    expect(classificarGlicemia("126")).toBe("medico");
  });
  test("próximo exame conforme intervalo", () => {
    expect(proximoExame("pressao", "2025-03-10")).toBe("2026-03-10");
    expect(proximoExame("glicemia", "2025-03-10")).toBe("2026-03-10");
    expect(proximoExame("colesterol", "2025-03-10")).toBe("2026-03-10");
  });
  test("papanicolau a cada 3 anos só após 2 normais e até 64", () => {
    expect(proximoExame("papanicolau", "2024-01-31", 64, true)).toBe("2027-01-31");
    expect(proximoExame("papanicolau", "2024-01-31", 65, true)).toBeNull();
    expect(proximoExame("papanicolau", "2024-01-31", 50, false)).toBeNull();
  });
  test("mamografia a cada 2 anos dos 50 aos 69", () => {
    expect(proximoExame("mamografia", "2024-02-29", 50)).toBe("2026-02-28");
    expect(proximoExame("mamografia", "2024-02-29", 69)).toBe("2026-02-28");
    expect(proximoExame("mamografia", "2024-02-29", 49)).toBeNull();
    expect(proximoExame("mamografia", "2024-02-29", 70)).toBeNull();
  });
  test("densitometria não inventa periodicidade", () => {
    expect(proximoExame("densitometria", "2024-02-29", 65)).toBeNull();
  });
  test("lembrete: vencidos e próximos 30 dias", () => {
    const r = examesPendentes(
      [{ exame: "pressao", ultima_data: "2025-11-01" }, { exame: "glicemia", ultima_data: "2025-12-20" }, { exame: "colesterol", ultima_data: "2026-06-01" }],
      "2026-12-03",
    );
    expect(r.map((x) => [x.exame, x.vencido])).toEqual([["pressao", true], ["glicemia", false]]);
  });
  test("checklist conta só a semana atual (seg–hoje)", () => {
    const c = contagemSemana(
      [{ item: "a", data: "2026-11-30" }, { item: "a", data: "2026-12-02" }, { item: "a", data: "2026-11-29" }],
      "2026-12-03",
    );
    expect(c["a"]).toBe(2);
  });
});
