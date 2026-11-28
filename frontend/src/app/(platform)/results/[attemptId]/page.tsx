import type { Metadata } from "next";
import { ResultSummary } from "@/features/results/result-summary";

export const metadata: Metadata = { title: "Assessment results" };

export default function ResultsPage() {
  return <ResultSummary />;
}
