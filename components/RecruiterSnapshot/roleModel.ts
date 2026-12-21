import { Projects } from "@/components/Projects/Projects-s";
import { experience } from "@/components/Experience/ExperiencedData";

const training = {
  "Full stack": [
    "backend full stack node express api rest postgres sql database mysql prisma server",
    "backend services database integration node api authentication payments checkout e-commerce",
    "full stack postgresql react express api endpoints node javascript typescript",
  ],
  Games: [
    "games unity c# vr xr gameplay physics unreal engine c++ rendering",
    "gameplay game unity 3d physics animation simulation multiplayer virtual reality",
    "unreal vr xr interaction unity immersive 3d games c++ c# gameplay",
  ],
  DevOps: [
    "devops infrastructure docker kubernetes ci/cd monitoring observability cloud",
    "linux automation deployments pipelines jenkins containers kubernetes grafana prometheus",
    "devops release ci/cd cloud deployment docker linux jenkins infrastructure automation",
  ],
  Frontend: [
    "frontend react next typescript javascript accessibility ui responsive css html",
    "frontend design systems react components interfaces responsive animation tailwind css",
    "frontend javascript ui ux html responsive next typescript react web performance",
  ],
};
function tokens(text: string) {
  return text.toLowerCase()
    .replace(/\b(node|express|next|react)\.?js\b/g, "$1")
    .replace(/\bfront[ -]end\b/g, "frontend")
    .replace(/\bback[ -]end\b/g, "backend")
    .replace(/\bpostgresql\b/g, "postgres")
    .replace(/\bk8s\b/g, "kubernetes")
    .replace(/\bue5\b/g, "unreal")
    .replace(/\bci[\s/-]+cd\b/g, "cicd")
    .match(/c\+\+|c#|[a-z0-9]+/g) ?? [];
}

// Multinomial naïve Bayes with add-one smoothing. Each track has equal prior weight.
const vocabulary = new Set(Object.values(training).flatMap(rows => rows.flatMap(tokens)));
const models = Object.entries(training).map(([role, rows]) => {
  const terms = rows.flatMap(tokens);
  const counts = new Map<string, number>();
  for (const term of terms) counts.set(term, (counts.get(term) || 0) + 1);
  return {role, counts, total: terms.length + vocabulary.size};
});

const records = [
  ...Projects.map(p => ({title:p.title.split(" - ")[0], slug:p.slug, text:p.description, tools:p.technologies})),
  ...experience.filter(e => e.type === "work").map(e => ({
    title:e.role + " · " + e.company, slug:"", text:e.description, tools:e.technologies,
  })),
];
const ignore = new Set("a an and with in on to for the is of from as at my i role developer development engineer team work projects building built using experience applications".split(" "));
const documents = records.map(record => ({
  ...record,
  words:new Set(tokens([record.title,record.text,...record.tools].join(" "))),
}));
export function analyzeRole(text: string) {
  const query = [...new Set(tokens(text))].filter(t => !ignore.has(t) && t.length > 1);
  const known = query.filter(t => vocabulary.has(t));
  const ranked = models.map(model => ({
    role:model.role,
    score:known.reduce((sum,t) => sum + Math.log(((model.counts.get(t) || 0)+1)/model.total),0),
  })).sort((a,b) => b.score-a.score);
  const matches = documents.map(doc => {
    const overlap = query.filter(t => doc.words.has(t));
    const tools = doc.tools.filter(tool => tokens(tool).some(word => overlap.includes(word)));
    const score = overlap.reduce((sum,t) => {
      const frequency = documents.filter(d => d.words.has(t)).length;
      return sum + Math.log((1+documents.length)/frequency);
    },0) + 3*tools.length;
    return {...doc,score,tools,overlap};
  }).filter(d => d.score>0).sort((a,b) => b.score-a.score).slice(0,3);
  return {
    role:known.length && ranked[0].score-ranked[1].score>.1 ? ranked[0].role : null,
    matches,
    questions: matches.map((m,i) => {
      const focus = m.tools.slice(0,2).join(" and ") || m.overlap[0];
      if (i===0) return "What did you personally build with "+focus+" in "+m.title+"?";
      if (i===1) return "What trade-off did you make when working with "+focus+" on "+m.title+"?";
      return "How did you test the "+focus+" work in "+m.title+", and what would you improve?";
    }),
  };
}
