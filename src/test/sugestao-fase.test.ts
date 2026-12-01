// @ts-expect-error bun:test types are provided by the bun runtime
import { describe, expect, test } from "bun:test";
import { sugerirFase } from "../lib/sugestao-fase";

const hoje = new Date(2026, 11, 1);

describe("sugerirFase", () => {
  test("DUM < 12 meses e idade ≥ 40 → perimenopausa", () => {
    expect(sugerirFase(45, "2026-06-01", hoje)).toBe("perimenopausa");
  });
  test("DUM entre 12 meses e 5 anos → menopausa", () => {
    expect(sugerirFase(52, "2025-12-01", hoje)).toBe("menopausa");
    expect(sugerirFase(52, "2022-01-01", hoje)).toBe("menopausa");
  });
  test("DUM > 5 anos → pós-menopausa", () => {
    expect(sugerirFase(60, "2020-01-01", hoje)).toBe("pos_menopausa");
  });
  test("sem DUM → nada", () => {
    expect(sugerirFase(50, null, hoje)).toBeNull();
  });
  test("idade < 40 → nada", () => {
    expect(sugerirFase(38, "2026-06-01", hoje)).toBeNull();
    expect(sugerirFase(38, "2022-01-01", hoje)).toBeNull();
  });
});
