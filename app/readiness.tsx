import { useState } from "react";
import { skillEvidence } from "@/content/python/fieldwork";
import { Link, Redirect } from "expo-router";
import { contentPack } from "@/content/seed";
import { getContentForRole } from "@/domain/role-routing";
import { getRelevantReviewEvents } from "@/domain/review";
import { getLocallyCheckedLessonIds } from "@/domain/progress";
import { BodyText, ButtonShell, MutedText, Panel, ProgressBar, Screen, SectionTitle } from "@/ui/primitives";
import { Columns, Feature } from "@/ui/feature";
import { useOnboardingGate } from "@/ui/onboarding-guard";
import { useProgress } from "@/state/progress-provider";

export default function ReadinessScreen() {
  const [showSamples, setShowSamples] = useState(false);
  const { progress, readiness, roleTarget } = useProgress();
  const { isCheckingOnboarding, needsOnboarding } = useOnboardingGate();
  const role = getContentForRole(contentPack, roleTarget.id);
  const rows = [
    ["Missions · 40%", readiness.breakdown.projectCompletion],
    ["Evidence quality · 30%", readiness.breakdown.evidenceHygiene],
    ["Lesson coverage · 10%", readiness.breakdown.lessonCompletion],
    ["Checkpoint coverage · 10%", readiness.breakdown.quizPerformance],
    ["Review cadence · 10%", readiness.breakdown.reviewCadence]
  ] as const;
  const local = new Set(getLocallyCheckedLessonIds(progress));
  const reviews = getRelevantReviewEvents(role, progress);
  const assisted = reviews.filter(event => event.assisted).length;

  if (isCheckingOnboarding) return <Screen title="Practice score"><MutedText>Reading your progress…</MutedText></Screen>;
  if (needsOnboarding) return <Redirect href="/onboarding" />;

  return (
    <Screen eyebrow={roleTarget.title} title="Practice score" wide>
      <Columns
        main={
          <>
            <Feature kicker="In-app progress" title={`${readiness.score}% · ${readiness.label}`} summary="This score tracks work on your path. It can include placement, restored achievements and self-reports. It cannot predict job readiness." />
            <Panel>
              <SectionTitle>What to work on</SectionTitle>
              <BodyText>{readiness.nextAction}</BodyText>
              <MutedText>{readiness.blockingProofRequirement}</MutedText>
              <Link href="/projects" asChild><ButtonShell>Explore projects</ButtonShell></Link>
            </Panel>
            {role.tracks.some(track => track.id === "track-python") && <Panel>
              <SectionTitle>Python work samples</SectionTitle>
              <BodyText>On a computer, open learning/python/README.md. Start the workshop after functions and try the mock interviews after SQL. After the recovery drill, use delivery.md to build a tool from a blank folder.</BodyText>
              <ButtonShell variant="secondary" accessibilityState={{ expanded: showSamples }}
                onPress={() => setShowSamples(value => !value)}>
                {showSamples ? "Hide review criteria" : "See nine review criteria"}
              </ButtonShell>
              {showSamples && <>
                <MutedText>Use two different tasks for each skill. Keep independent attempts separate from coached and AI-assisted work.</MutedText>
                {skillEvidence.map(([name, description]) =>
                  <BodyText key={name}>{name} · {description}</BodyText>)}
                <MutedText>Reviewers can check the record with learning/python/assessment/review.py. A practice score cannot establish interview or job performance.</MutedText>
              </>}
            </Panel>}
            <Panel>
              <SectionTitle>How the score works</SectionTitle>
              <BodyText>Each label gives its weight. The bars show your progress in that area. A path with no awarded mission is capped at 59%, and one without evidence points at 69%.</BodyText>
              <MutedText>Profile updated · {new Date(progress.updatedAt).toLocaleString()}</MutedText>
            </Panel>
          </>
        }
        side={
          <Panel>
            <SectionTitle>Score breakdown</SectionTitle>
            {rows.map(([label, value]) => <ProgressBar key={label} label={label} value={value} />)}
            <BodyText>Coverage includes placement. {role.lessons.filter(item => local.has(item.id)).length} lessons have saved checks from this device.</BodyText>
            <Link href="/path" asChild><ButtonShell variant="secondary">Inspect lesson coverage</ButtonShell></Link>
            <BodyText>The strongest evidence per lesson or project counts. A local check carries more weight than a pasted result.</BodyText>
            <Link href="/evidence" asChild><ButtonShell variant="secondary">Inspect evidence sources</ButtonShell></Link>
            <BodyText>Cadence uses the latest self-rating for each lesson, checkpoint or project while its next review is pending. {assisted} of {reviews.length} saved reviews used hints.</BodyText>
            <Link href="/review" asChild><ButtonShell variant="secondary">Review schedule</ButtonShell></Link>
          </Panel>
        }
      />
    </Screen>
  );
}
