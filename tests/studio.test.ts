import { expect, it } from "vitest";
import { analyzeRole } from "../components/RecruiterSnapshot/roleModel";
import { phase } from "../components/game/conditions";
import { parseEvents } from "../lib/analytics/events";
it("matches role evidence locally and ignores unsupported terms", () => {
  const report = analyzeRole("Unity XR gameplay with C#");
  expect(report.role).toBe("Games");
  expect(report.matches[0].tools).toContain("Unity");
  expect(report.questions).toHaveLength(report.matches.length);
  expect(analyzeRole("Docker Kubernetes Jenkins CI/CD").role).toBe("DevOps");
  expect(analyzeRole("Node.js REST API PostgreSQL").role).toBe("Full stack");
  expect(analyzeRole("Frontend CSS responsive design").role).toBe("Frontend");
  expect(analyzeRole("unrelatedzzz").matches).toHaveLength(0);
});
it("cycles and respects overrides", () => {
  expect([0, 30, 65, 90, 95].map((t) => phase("Cycle", t))).toEqual([
    "Meteors",
    "Clear",
    "Rain",
    "Clear",
    "Meteors",
  ]);
  expect(phase("Clear", 60)).toBe("Clear");
});
it("accepts lab activity", () =>
  expect(
    parseEvents({ events: [{ type: "studio", name: "pdf-web" }] }),
  ).toHaveLength(1));
