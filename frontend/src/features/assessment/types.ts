export type Option = { id: string; label: string };

export type AssessmentTask = {
  id: string;
  title: string;
  workspace: string;
  type: string;
  skill: string;
  maxPoints: number;
  prompt: string;
  guidance: string;
  evidenceRefs: string[];
  options?: Option[];
  items?: { id: string; label: string; options: string[] }[];
};

export type EvidenceRecord = {
  id: string;
  title: string;
  type: string;
  date: string;
  source: string;
  description: string;
  content: string;
};

export type StakeholderMessage = {
  id: string;
  from: string;
  role: string;
  time: string;
  subject: string;
  body: string;
};

export type Scenario = {
  slug: string;
  title: string;
  pillar: string;
  function: string;
  summary: string;
  briefing: string;
  objectives: string[];
  tasks: AssessmentTask[];
  evidence: EvidenceRecord[];
  messages: StakeholderMessage[];
  findingItems: { id: string; label: string; detail: string; options: string[] }[];
};

export type AssessmentAttempt = {
  id: string;
  attemptNumber?: number;
  scenario: Scenario;
  answers: Record<string, unknown>;
  status: string;
};

export type Workspace = "evidence" | "triage" | "inbox";
