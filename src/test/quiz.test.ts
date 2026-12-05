// @ts-expect-error bun:test types are provided by the bun runtime
import { describe, expect, test } from "bun:test";
import { alternarSintoma, faseDoQuiz, montarCheckout } from "../lib/quiz";

describe("quiz da landing", () => {
  test("fase sugerida", () => {
    expect(faseDoQuiz(45, "irregular")).toBe("perimenopausa");
    expect(faseDoQuiz(52, "parou")).toBe("menopausa");
    expect(faseDoQuiz(65, "parou")).toBe("menopausa");
    expect(faseDoQuiz(39, "irregular")).toBeNull();
  });
  test("no máximo 3 sintomas", () => {
    expect(alternarSintoma(["calorao", "insonia", "humor"], "ganho_peso")).toEqual(["calorao", "insonia", "humor"]);
    expect(alternarSintoma(["calorao"], "calorao")).toEqual([]);
  });
  test("checkout: split=1, repassa utm/fbclid da página sem sobrescrever", () => {
    const u = new URL(montarCheckout("https://pay.kiwify.com.br/x", { utm_source: "site", utm_content: "quiz" }, "?utm_source=fb&fbclid=abc&outro=1"));
    expect(u.searchParams.get("split")).toBe("1");
    expect(u.searchParams.get("utm_source")).toBe("fb");
    expect(u.searchParams.get("fbclid")).toBe("abc");
    expect(u.searchParams.get("utm_content")).toBe("quiz");
    expect(u.searchParams.has("outro")).toBe(false);
  });
});
