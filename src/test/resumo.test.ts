// @ts-expect-error bun:test types are provided by the bun runtime
import { describe, expect, test } from "bun:test";
import { acoesDaSemana, fraseResumo, montarResumo, perguntasConsulta } from "../lib/resumo";

const hoje = new Date(2026, 11, 1);

describe("resumo do relatório", () => {
  test("frase com fase, idade, DUM e sintomas", () => {
    expect(
      fraseResumo(
        { fase_menopausa: "perimenopausa", idade: 47, ultima_menstruacao: "2026-09-01", sintomas_predominantes: ["calorao", "insonia"] },
        hoje,
      ),
    ).toBe("Você está na perimenopausa, aos 47 anos, última menstruação há 3 meses. O que mais incomoda: calorões e suores noturnos e insônia e sono ruim.");
  });
  test("sem DUM, a frase omite a menstruação", () => {
    expect(fraseResumo({ fase_menopausa: "menopausa", idade: 52 }, hoje)).toBe("Você está na menopausa, aos 52 anos.");
  });
  test("sempre 3 ações por semana", () => {
    expect(acoesDaSemana([])).toHaveLength(3);
    expect(acoesDaSemana(["calorao", "insonia", "humor", "ganho_peso"])).toHaveLength(3);
  });
  test("entre 3 e 5 perguntas para a consulta", () => {
    expect(perguntasConsulta(null, []).length).toBe(3);
    expect(perguntasConsulta("menopausa", ["calorao", "insonia", "humor", "dor_articular", "ganho_peso"]).length).toBe(5);
  });
  test("cada sintoma traz o trecho da fase e 3 dicas; alertas fixos", () => {
    const r = montarResumo({ fase_menopausa: "perimenopausa", sintomas_predominantes: ["calorao"] }, hoje);
    expect(r.porSintoma[0]?.texto.startsWith("Na sua fase atual")).toBe(true);
    expect(r.porSintoma[0]?.dicas).toHaveLength(3);
    expect(r.alertas).toHaveLength(4);
  });
});
