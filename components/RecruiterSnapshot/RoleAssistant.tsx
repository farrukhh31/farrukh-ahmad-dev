"use client";
import { useState } from "react";
import { ArrowUpRight, Copy, Sparkles, ChevronDown } from "lucide-react";
import { analyzeRole } from "./roleModel";
import "./role.css";

const examples: Record<string,string> = {
  "Full stack":"Full stack engineer building React dashboards, Node.js REST APIs, PostgreSQL and authentication.",
  Games:"Unity game developer with C#, VR, XR and gameplay physics experience.",
  DevOps:"DevOps engineer with Docker, Kubernetes, CI/CD pipelines, Jenkins and monitoring.",
  Frontend:"Frontend developer with React, Next.js, TypeScript, responsive CSS and animation.",
};
export default function RoleAssistant({role,project,focus}: {
  role:string; project:(slug:string)=>void; focus:(role:string)=>void;
}) {
  const [input,setInput]=useState("");
  const [result,setResult]=useState<ReturnType<typeof analyzeRole>|null>(null);
  const [copied,setCopied]=useState("");
  function change(value:string) {
    setInput(value);
    setResult(null);
    setCopied("");
  }
  async function copy() {
    if (!result) return;
    const brief = ["Farrukh Ahmad",result.role, ...result.matches.map(m=>m.title+" — "+m.text),
      "Interview questions",...result.questions].filter(Boolean).join("\n\n");
    try {
      await navigator.clipboard.writeText(brief);
      setCopied("Copied");
    } catch {
      window.prompt("Copy interview brief",brief);
    }
  }
  return <details className="role-ai">
    <summary>
      <Sparkles/>
      <span><strong>AI role explorer</strong><small>Find relevant work and prepare interview questions from a job description.</small></span>
      <ChevronDown/>
    </summary>
    <div className="role-body">
      <label htmlFor="role-description">Job description or required skills</label>
      <textarea id="role-description" rows={3} maxLength={5000} value={input}
        placeholder={examples[role]} onChange={e=>change(e.target.value)}/>
      <div className="role-buttons">
        <button disabled={!input.trim()} onClick={()=>setResult(analyzeRole(input))}><Sparkles/>Analyze role</button>
        <button onClick={()=>change(examples[role])}>Try {role} example</button>
        {input && <button onClick={()=>change("")}>Clear</button>}
      </div>
      <small>A local classifier suggests a role. Keyword matches link to portfolio evidence and guide the interview prompts. Your text stays in this browser.</small>
      <div aria-live="polite">
        {result && (!result.matches.length ?
          <p>No matching experience found. Try a specific tool, project or responsibility.</p> :
          <div className="role-results">
            {result.role && <button onClick={()=>focus(result.role!)}>
              {role===result.role ? "Viewing " : "View "}{result.role} snapshot <ArrowUpRight/>
            </button>}
            <div className="role-cards">
              {result.matches.map(m=><article key={m.title}>
                <a href={m.slug ? "#projects" : "#experience"} onClick={()=>{if(m.slug) project(m.slug)}}>
                  {m.title} <ArrowUpRight/>
                </a>
                <p>{m.text}</p>
                <strong>{(m.tools.length ? m.tools : m.overlap).slice(0,5).join(" · ")}</strong>
              </article>)}
            </div>
            <h3>Interview questions</h3>
            <ol>{result.questions.map(q=><li key={q}>{q}</li>)}</ol>
            <button onClick={copy}><Copy/>{copied || "Copy interview brief"}</button>
          </div>)}
      </div>
    </div>
  </details>;
}
