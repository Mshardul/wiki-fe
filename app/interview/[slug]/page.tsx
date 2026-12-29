import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuestionPager } from "@/components/interview/question/QuestionPager";
import { CANONICAL_BASE } from "@/lib/config";
import { PROBLEMS } from "@/lib/interview/catalog";
import { getQuestion, QUESTIONS } from "@/lib/interview/registry";

export function generateStaticParams() {
  return QUESTIONS.map((q) => ({ slug: q.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const question = getQuestion(slug);
  if (!question) return {};
  return {
    title: PROBLEMS.get(question.num)?.title,
    alternates: { canonical: `${CANONICAL_BASE}/interview/${slug}/` },
    robots: { index: false, follow: false },
  };
}

export default async function InterviewQuestion({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!getQuestion(slug)) notFound();
  return <QuestionPager key={slug} slug={slug} />;
}
