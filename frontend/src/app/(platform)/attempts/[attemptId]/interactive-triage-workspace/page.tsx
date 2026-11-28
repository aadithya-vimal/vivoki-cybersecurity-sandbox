import { AssessmentRunner } from "@/features/assessment/components/assessment-runner";

export default async function InteractiveTriageWorkspaceRoute({ params }: { params: Promise<{ attemptId: string }> }) {
  const { attemptId } = await params;
  return <AssessmentRunner attemptId={attemptId} initialWorkspace="triage" />;
}
