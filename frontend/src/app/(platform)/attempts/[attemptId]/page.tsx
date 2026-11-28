import type { Metadata } from "next";
import { AssessmentRunner } from "@/features/assessment/components/assessment-runner";

export const metadata: Metadata = { title: "Assessment workspace" };

export default async function AttemptPage({ params }: { params: Promise<{ attemptId: string }> }) {
  const { attemptId } = await params;
  return <AssessmentRunner attemptId={attemptId} />;
}
