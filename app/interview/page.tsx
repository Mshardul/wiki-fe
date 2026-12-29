import type { Metadata } from "next";
import { IndexTopbar } from "@/components/chrome/IndexTopbar";
import { EntryPage } from "@/components/interview/entry/EntryPage";
import { CANONICAL_BASE } from "@/lib/config";

export const metadata: Metadata = {
  title: "Interview Problems",
  description: "LeetCode problems by solving pattern, each animated from question to takeaway.",
  alternates: { canonical: `${CANONICAL_BASE}/interview/` },
  robots: { index: false, follow: false },
};

export default function InterviewIndex() {
  return (
    <>
      <IndexTopbar />
      <EntryPage />
    </>
  );
}
