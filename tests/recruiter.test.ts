import { describe, it, expect } from "vitest";
import { compare } from "@/components/RecruiterSnapshot/match";
describe("Recruiter comparison", () => {
  it("matches and deduplicates equivalent skills", () =>
    expect(compare("node, Node.js; k8s\nPostgres").map((x) => x.label)).toEqual(
      ["Node.js", "Kubernetes", "PostgreSQL"],
    ));
  it("keeps C# and C++ separate", () =>
    expect(compare("C#,cpp,C++").map((x) => x.label)).toEqual(["C#", "C++"]));
  it("links skills to actual work", () => {
    expect(
      compare("Unity")[0].projects.some(
        (p) => p.slug === "mask-jam-stealth-game",
      ),
    ).toBe(true);
    expect(compare("Jenkins")[0].jobs[0].company).toBe("SPS");
  });
  it("does not infer unsupported skills", () =>
    expect(compare(", Rust,React Native, ")[0].found).toBe(false));
});
