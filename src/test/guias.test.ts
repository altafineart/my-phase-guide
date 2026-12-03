// @ts-expect-error bun:test types are provided by the bun runtime
import { describe, expect, test } from "bun:test";
import { classificarGlicemia, classificarPressao, contagemSemana, examesPendentes, proximoExame, somaCalcio } from "../lib/guias";

describe("ferramentas do relatório", () => {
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
    expect(proximoExame("papanicolau", "2024-01-31")).toBe("2027-01-31");
    expect(proximoExame("mamografia", "2024-02-29")).toBe("2026-02-28");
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
