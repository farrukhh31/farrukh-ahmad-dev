import { describe, it, expect } from "vitest";
import { guide } from "@/app/api/chat/guide";
import { STARTERS } from "@/components/chat/chatCopy";

describe("Local portfolio answers", () => {
  for (const lang of ["en", "ur"] as const)
    for (const prompt of STARTERS[lang])
      it(prompt.text, () => {
        const r = guide(prompt.text, lang === "ur");
        expect(r.grounded).toBe(true);
        expect(r.sources).toHaveLength(1);
      });
  it("uses the project record for a named project", () =>
    expect(guide("Explain Waypoint", false).answer).toContain("PostgreSQL"));
  it("does not invent answers", () =>
    expect(guide("What is the weather?", false).grounded).toBe(false));
});

describe("Academic and project guide", () => {
  it("distinguishes cumulative and semester grades", () => {
    const r = guide("What is his CGPA?", false);
    expect(r.answer).toContain("3.69");
    expect(r.answer).toContain("4.00");
    expect(r.sources[0].zone).toBe("about");
  });
  it("supports Urdu study questions", () =>
    expect(guide("سی جی پی اے", true).answer).toContain("3.69"));
  it("recalls the project in a follow-up", () => {
    expect(
      guide("What stack?", false, [
        { role: "user", content: "Explain Waypoint" },
      ]).answer,
    ).toContain("PostgreSQL");
  });
  it("matches names without accents", () =>
    expect(guide("lumiere", false).answer).toContain("Lumière"));
  it("covers internships and university projects", () => {
    expect(guide("internships", false).answer).toContain("AeroX");
    expect(guide("audio spectrum analyzer", false).answer).toContain("FFT");
  });
});
it("distinguishes game weather from live forecasts", () => {
  expect(guide("What is the weather in Karachi today?", false).grounded).toBe(
    false,
  );
  expect(guide("Change the weather in Redshift", false).answer).toContain(
    "Meteors",
  );
});
