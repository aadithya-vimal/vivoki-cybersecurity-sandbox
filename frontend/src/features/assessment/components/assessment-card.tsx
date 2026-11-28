import Link from "next/link";
import { ArrowUpRight, Clock3, FileSearch, ShieldCheck } from "lucide-react";

type Assessment = {
  slug: string; title: string; pillar: string; function: string; level: string;
  minutes: number; summary: string; taskCount: number; evidenceCount: number;
};

const accents: Record<string, string> = {
  GOVERN: "govern", IDENTIFY: "identify", PROTECT: "protect", DETECT: "detect", RESPOND: "respond", RECOVER: "recover",
};

export function AssessmentCard({ assessment }: { assessment: Assessment }) {
  return (
    <article className="assessment-card">
      <div className="assessment-card-head">
        <span className={`function-tag ${accents[assessment.function] || ""}`}>{assessment.function}</span>
        <span className="assessment-level">{assessment.level}</span>
      </div>
      <div className="assessment-card-icon"><ShieldCheck size={21} strokeWidth={1.6} /></div>
      <h3>{assessment.title}</h3>
      <p>{assessment.summary}</p>
      <div className="assessment-meta"><span><Clock3 size={13} /> {assessment.minutes} min</span><span><FileSearch size={13} /> {assessment.evidenceCount} evidence files</span></div>
      <div className="assessment-card-foot"><span>{assessment.taskCount} assessment tasks</span><Link href={`/assessments/${assessment.slug}`} className="icon-link" aria-label={`Open ${assessment.title}`}><ArrowUpRight size={17} /></Link></div>
    </article>
  );
}
