import { retrievalTasks } from "@/content/python/retrieval";
import { pythonReviewDate } from "@/domain/python-review";
import { PythonRehearsal } from "@/ui/python-rehearsal";
import { Link, Redirect } from "expo-router";
import { useState } from "react";
import { TextInput } from "react-native";
import { contentPack } from "@/content/seed";
import { getContentForRole } from "@/domain/role-routing";
import { getReviewCards } from "@/domain/review-queue";
import { getReviewConnection } from "@/domain/review-connections";
import { reviewKey } from "@/domain/review";
import type { ReviewRating } from "@/domain/types";
import { Badge, BodyText, ButtonShell, MutedText, Panel, Row, Screen, SectionTitle } from "@/ui/primitives";
import { useOnboardingGate } from "@/ui/onboarding-guard";
import { useProgress } from "@/state/progress-provider";
import { colors, radius, spacing } from "@/ui/theme";

const reviewRatings: Array<{ rating: ReviewRating; label: string }> = [
  { rating: "again", label: "Again" },
  { rating: "hard", label: "Hard" },
  { rating: "good", label: "Good" },
  { rating: "easy", label: "Easy" }
];

export default function ReviewQueueScreen() {
  const { isSaving, progress, markReviewHint, recordRecallReview, roleTarget } = useProgress();
  const { isCheckingOnboarding, needsOnboarding } = useOnboardingGate();
  const content = getContentForRole(contentPack, roleTarget.id);
  const weekly = Object.entries(retrievalTasks).flatMap(([id, task]) => {
    if (!content.lessons.some(lesson => lesson.id === id)) return [];
    const dueAt = pythonReviewDate(progress, id);
    return dueAt === undefined ? [] : [{ id, task, dueAt }];
  });
  const cards = getReviewCards(content, progress);
  const due = cards.filter(card => card.isDue);
  const upcoming = cards.filter(card => !card.isDue).slice(0, 5);
  const card = due[0];
  const connection = card && getReviewConnection(content, progress, card);
  const key = card && reviewKey(card.item.targetType, card.item.targetId);
  const [hintFor, setHintFor] = useState<string>();
  const [lastRated, setLastRated] = useState<string>();
  const assisted = card?.item.hintRevealed === true || hintFor === key;
  const event = lastRated && progress.reviewEvents.find(item => reviewKey(item.targetType, item.targetId) === lastRated);

  if (isCheckingOnboarding) return <Screen title="Review queue"><MutedText>Checking your schedule…</MutedText></Screen>;
  if (needsOnboarding) return <Redirect href="/onboarding" />;

  return (
    <Screen eyebrow={roleTarget.title} title="Review queue" resetKey={key ?? "done"}>
      {weekly.length > 0 && <Panel>
        <SectionTitle>Python follow-ups</SectionTitle>
        <MutedText>Optional practice seven days after your first local check. You can repeat it. It does not change your review schedule.</MutedText>
        {weekly.map(({ id, task, dueAt }) => Date.now() >= dueAt
          ? <PythonRehearsal key={id} id={id + "-weekly"} task={task} delayed />
          : <MutedText key={id}>{task.title} · available {new Date(dueAt).toLocaleString()}</MutedText>)}
      </Panel>}
      {event ? (
        <MutedText accessibilityLiveRegion="polite">
          {event.assisted ? "Reviewed with a hint" : "Reviewed without a hint"} · Next recall {new Date(event.nextDueAt).toLocaleDateString()}
        </MutedText>
      ) : null}
      {card ? (
        <Panel key={key}>
          <Row>
            <Badge tone="teal">{due.length} due</Badge>
            <MutedText>{card.subtitle}</MutedText>
          </Row>
          <SectionTitle>{card.title}</SectionTitle>
          <BodyText>{card.recallPrompt}</BodyText>
          {connection ? (
            <>
              <MutedText>Bring back an earlier skill · {connection.title}</MutedText>
              <BodyText>{connection.prompt}</BodyText>
            </>
          ) : null}
          <TextInput
            multiline
            accessibilityLabel="Recall scratchpad"
            placeholder="Think aloud or jot an answer here. This note is temporary."
            placeholderTextColor={colors.muted}
            style={{ backgroundColor: colors.surfaceMuted, color: colors.ink, borderRadius: radius.md, minHeight: 100,
              textAlignVertical: "top", padding: spacing.md, fontSize: 16, lineHeight: 24 }}
          />
          {card.answerHint ? assisted ? (
            <>
              <Badge tone="amber">Assisted recall</Badge>
              <BodyText accessibilityLiveRegion="polite">{card.answerHint}</BodyText>
              {connection ? <BodyText accessibilityLiveRegion="polite">{connection.hint}</BodyText> : null}
              <MutedText>Try again tomorrow without a hint. This review won’t extend the interval.</MutedText>
            </>
          ) : (
            <ButtonShell
              accessibilityLabel="Reveal answer hint"
              disabled={isSaving}
              onPress={() => {
                setHintFor(key);
                markReviewHint(card.item.targetType, card.item.targetId);
              }}
              variant="secondary"
            >
              Reveal hint · records help
            </ButtonShell>
          ) : null}
          {card.item.lapses > 0 && card.item.repetitions === 0 ? <MutedText>{card.repairPrompt}</MutedText> : null}
          <SectionTitle>How did recall feel?</SectionTitle>
          {connection ? (
            <MutedText>Rate both tasks together. Only this lesson is rescheduled.{assisted ? "" : " If you used notes, reveal the hint first to record help."}</MutedText>
          ) : null}
          <MutedText>Choose Again if you couldn’t recall it. Your rating sets the next review. It’s a self-report.</MutedText>
          <Row>
            {reviewRatings.map(({ rating, label }) => (
              <ButtonShell
                accessibilityLabel={`Rate recall ${label}`}
                disabled={isSaving}
                key={rating}
                onPress={() => {
                  recordRecallReview(card.item.targetType, card.item.targetId, rating, { assisted });
                  setLastRated(key);
                  setHintFor(undefined);
                }}
                tone={rating === "again" ? "rose" : "teal"} variant="secondary" size="compact"
              >{label}</ButtonShell>
            ))}
          </Row>
        </Panel>
      ) : (
        <Panel>
          <SectionTitle>{cards.length ? "Nothing due yet" : "No reviews scheduled"}</SectionTitle>
          <MutedText>Complete a lesson, checkpoint or mission to schedule another recall session.</MutedText>
          <Link href="/path" asChild><ButtonShell>Continue learning</ButtonShell></Link>
        </Panel>
      )}
      {upcoming.length ? (
        <Panel>
          <SectionTitle>Upcoming</SectionTitle>
          {upcoming.map(item => (
            <MutedText key={reviewKey(item.item.targetType, item.item.targetId)}>
              {new Date(item.item.dueAt).toLocaleDateString()} · {item.title}
            </MutedText>
          ))}
        </Panel>
      ) : null}
    </Screen>
  );
}
