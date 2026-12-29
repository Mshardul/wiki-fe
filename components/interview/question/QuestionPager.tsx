"use client";

import { useRef } from "react";
import { PATTERNS, PROBLEMS } from "@/lib/interview/catalog";
import { getQuestion, neighbours } from "@/lib/interview/registry";
import { getEntryQuery } from "@/lib/storage/interview-entry";
import { prefersReducedMotion } from "@/lib/visualizer/core/motion";
import { useBrowserValue } from "../hooks/useBrowserValue";
import { useInView } from "../hooks/useInView";
import { AskPanel } from "./AskPanel";
import { QuestionHeader } from "./QuestionHeader";
import { SolvePanel } from "./SolvePanel";
import { TakeawayCard } from "./TakeawayCard";

const readBoot = () => ({
  initial: Number(new URLSearchParams(location.search).get("step")),
  reduced: prefersReducedMotion(),
  back: getEntryQuery(),
});

export function QuestionPager({ slug }: { slug: string }) {
  const askRef = useRef<HTMLElement>(null);
  const solveRef = useRef<HTMLElement>(null);
  const askSeen = useInView(askRef);
  const solveSeen = useInView(solveRef);
  // Step, motion preference and the saved entry view exist only in the browser.
  const boot = useBrowserValue(readBoot);

  const question = getQuestion(slug);
  const problem = question && PROBLEMS.get(question.num);
  const pattern = PATTERNS.find((p) => p.id === problem?.pattern);
  if (!question || !problem || !pattern) return null;

  const around = neighbours(question.num);
  const link = (q: { slug: string; num: number }) => ({
    slug: q.slug,
    title: PROBLEMS.get(q.num)?.title ?? "",
  });
  const header = {
    title: problem.title,
    links: question.links,
    backHref: `/interview/${boot?.back ?? ""}`,
  };

  return (
    <div className="iv-pager">
      <section className="iv-screen" ref={askRef} aria-label="Question">
        <QuestionHeader {...header} tag="Question" />
        <AskPanel question={question} active={askSeen} />
        <span className="iv-more" aria-hidden="true">
          ⌄
        </span>
      </section>
      <section className="iv-screen iv-solve" ref={solveRef} aria-label="Solution">
        <QuestionHeader
          {...header}
          tag={pattern.name}
          tagHref={`/interview/?view=pattern&pattern=${pattern.id}`}
          legend={question.legend}
        />
        {boot && (
          <SolvePanel
            question={question}
            initial={boot.initial}
            reduced={boot.reduced}
            // Before both observers report, only the screen not showing the question may act.
            active={solveSeen && !askSeen}
          />
        )}
        <span className="iv-more" aria-hidden="true">
          ⌄
        </span>
      </section>
      <section className="iv-screen" aria-label="Takeaway">
        <QuestionHeader {...header} tag="Takeaway" />
        <TakeawayCard
          question={question}
          title={problem.title}
          pattern={pattern}
          prev={around ? link(around.prev) : undefined}
          next={around ? link(around.next) : undefined}
        />
      </section>
    </div>
  );
}
