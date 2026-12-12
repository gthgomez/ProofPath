import type { ContentPack, EvidenceItem, ProofArtifact, UserProgress } from "./types";
import { calculateReadinessScore } from "./readiness";
import { formatProofArtifactVerifierOutput, sanitizeProofArtifactForDisclosure } from "./code-run";
import { evidenceTrustLabel } from "./evidence-trust";
import { normalizeEvidenceItem } from "./progress";
import { getContentForRole } from "./role-routing";

export interface ReviewedEvidenceEntry {
  id: string;
  title: string;
  trust: string;
  trustLabel: string;
  testStatus: string;
  command?: string;
  repoUrl?: string;
  commitHash?: string;
  verifierOutput?: string;
  reflection?: string;
  /** Present when the record was restored from a learner-supplied backup. */
  importedAt?: string;
  createdAt: string;
}

export interface ReviewerPortfolioExport {
  exportedAt: string;
  roleTarget: {
    id: string;
    readinessScore: number;
    readinessLabel: string;
  };
  summary: {
    totalEvidenceCount: number;
    /** Distinct lessons with local checks in this packet, regardless of retries. */
    autoVerifiedCount: number;
    /** Repositories+revisions+commands supplied but not executed by ProofPath. */
    reproductionPackageCount: number;
    selfReportedCount: number;
    lessonLinkedCount: number;
    missionLinkedCount: number;
    completedMissionsCount: number;
  };
  lessons: Array<{
    lessonId: string;
    lessonTitle: string;
    evidenceItems: ReviewedEvidenceEntry[];
  }>;
  missions: Array<{
    missionId: string;
    missionTitle: string;
    evidenceItems: ReviewedEvidenceEntry[];
  }>;
  evidenceItems: EvidenceItem[];
  markdownPacket: string;
}

/** Choose a fence longer than any backtick run in the content so text cannot close it early. */
function fenced(content: string): string[] {
  const longestRun = (content.match(/`+/g) ?? []).reduce((max, run) => Math.max(max, run.length), 0);
  const fence = "`".repeat(Math.max(3, longestRun + 1));
  return [fence, content.replace(/\n$/, ""), fence];
}

function toEntry(item: EvidenceItem): ReviewedEvidenceEntry {
  const safeProof = item.proofArtifact ? sanitizeProofArtifactForDisclosure(item.proofArtifact) : undefined;
  return {
    id: item.id,
    title: item.title,
    trust: item.trust ?? "manual_note",
    trustLabel: item.importedAt
      ? `${evidenceTrustLabel(item.trust)} (restored from backup; not re-executed here)`
      : evidenceTrustLabel(item.trust),
    testStatus: item.testStatus,
    command: safeProof?.command,
    repoUrl: item.repoUrl,
    commitHash: item.commitHash,
    verifierOutput: safeProof ? formatProofArtifactVerifierOutput(safeProof) : item.verifierOutput,
    reflection: item.reflection ?? item.body,
    ...(item.importedAt ? { importedAt: item.importedAt } : {}),
    createdAt: item.createdAt
  };
}

/**
 * Reconstruct an evidence item from known fields only. This prevents any
 * unexpected property (for example an unstripped hidden-check name) from
 * riding along into a shared export.
 */
function safeProofArtifact(proof: ProofArtifact): ProofArtifact {
  const safe = sanitizeProofArtifactForDisclosure(proof);
  return {
    sourceRunAttemptId: safe.sourceRunAttemptId,
    lessonId: safe.lessonId,
    ...(safe.lessonVersion ? { lessonVersion: safe.lessonVersion } : {}),
    ...(safe.missionId ? { missionId: safe.missionId } : {}),
    language: safe.language,
    runMode: safe.runMode,
    command: safe.command,
    passed: safe.passed,
    ...(safe.score !== undefined ? { score: safe.score } : {}),
    runtimeMs: safe.runtimeMs,
    createdAt: safe.createdAt,
    stdout: safe.stdout,
    stderr: safe.stderr,
    visibleCheckResults: safe.visibleCheckResults,
    hiddenCheckSummary: safe.hiddenCheckSummary,
    codeHash: safe.codeHash,
    ...(safe.codeSnapshot ? { codeSnapshot: safe.codeSnapshot } : {}),
    terminalTranscript: safe.terminalTranscript,
    ...(safe.sandboxDisclosureVersion !== undefined ? { sandboxDisclosureVersion: safe.sandboxDisclosureVersion } : {}),
    ...(safe.importedAt ? { importedAt: safe.importedAt } : {})
  };
}

function safeEvidenceItem(item: EvidenceItem): EvidenceItem {
  const safeProof = item.proofArtifact ? safeProofArtifact(item.proofArtifact) : undefined;
  // For a proof-backed item the verifier output must be derived from the
  // sanitized proof. Legacy records also stored a raw copy in `verifierOutput`,
  // which could still contain hidden buffer contents.
  const safeVerifierOutput = safeProof
    ? formatProofArtifactVerifierOutput(safeProof)
    : item.verifierOutput;

  return {
    id: item.id,
    type: item.type,
    title: item.title,
    body: item.body,
    linkedSkillIds: item.linkedSkillIds,
    testStatus: item.testStatus,
    readmeStatus: item.readmeStatus,
    createdAt: item.createdAt,
    ...(item.linkedProjectMissionId ? { linkedProjectMissionId: item.linkedProjectMissionId } : {}),
    ...(item.linkedLessonId ? { linkedLessonId: item.linkedLessonId } : {}),
    ...(item.uri ? { uri: item.uri } : {}),
    ...(item.repoUrl ? { repoUrl: item.repoUrl } : {}),
    ...(item.commitHash ? { commitHash: item.commitHash } : {}),
    ...(item.artifactUri ? { artifactUri: item.artifactUri } : {}),
    ...(item.deploymentUrl ? { deploymentUrl: item.deploymentUrl } : {}),
    ...(safeVerifierOutput ? { verifierOutput: safeVerifierOutput } : {}),
    ...(item.reflection ? { reflection: item.reflection } : {}),
    ...(safeProof ? { proofArtifact: safeProof } : {}),
    ...(item.trust ? { trust: item.trust } : {}),
    ...(item.importedAt ? { importedAt: item.importedAt } : {})
  };
}

function entryLines(entry: ReviewedEvidenceEntry): string[] {
  const lines = [
    `#### ${entry.title}`,
    `- **Classification:** ${entry.trustLabel} (\`${entry.trust}\`)`,
    `- **Verification result:** ${entry.testStatus}`,
    `- **Date:** ${entry.createdAt}`
  ];

  if (entry.command) lines.push(`- **Command:** ${entry.command}`);
  if (entry.repoUrl) lines.push(`- **Repository:** ${entry.repoUrl}`);
  if (entry.commitHash) lines.push(`- **Revision:** \`${entry.commitHash}\``);
  if (entry.reflection) lines.push(`- **Reflection / context:** ${entry.reflection}`);
  if (entry.verifierOutput) {
    lines.push("", ...fenced(entry.verifierOutput), "");
  }

  return lines;
}

export function generateReviewerPortfolioExport(
  content: ContentPack,
  progress: UserProgress,
  now = new Date().toISOString()
): ReviewerPortfolioExport {
  // Match the readiness scope the app's providers use (role-scoped content), so
  // the on-screen score and the exported score agree for the same snapshot and
  // time. Calculating against the full pack here was a documented mismatch.
  const scopedContent = getContentForRole(content, progress.profile.roleTargetId);
  const evidenceItems = progress.evidenceItems.map(normalizeEvidenceItem);
  const readiness = calculateReadinessScore(scopedContent, { ...progress, evidenceItems }, now);

  // Preserve every checked version. Retrying the same lesson does not mean
  // that the learner has demonstrated a second independent skill.
  const autoVerifiedCount = new Set(evidenceItems.flatMap(item =>
    item.trust === "auto_verified_code_lab" && item.linkedLessonId ? [item.linkedLessonId] : []
  )).size;
  const reproductionPackageCount = evidenceItems.filter((item) => item.trust === "reproduction_package_supplied").length;
  const selfReportedCount = evidenceItems.filter((item) => (
    item.trust === "manual_verifier_output" || item.trust === "manual_note" || !item.trust
  )).length;

  const lessonMap = new Map<string, EvidenceItem[]>();
  const missionMap = new Map<string, EvidenceItem[]>();
  const unlinked: EvidenceItem[] = [];

  for (const item of evidenceItems) {
    if (item.linkedLessonId) {
      const list = lessonMap.get(item.linkedLessonId) ?? [];
      list.push(item);
      lessonMap.set(item.linkedLessonId, list);
    }
    if (item.linkedProjectMissionId) {
      const list = missionMap.get(item.linkedProjectMissionId) ?? [];
      list.push(item);
      missionMap.set(item.linkedProjectMissionId, list);
    }
    if (!item.linkedLessonId && !item.linkedProjectMissionId) {
      unlinked.push(item);
    }
  }

  const lessons = Array.from(lessonMap.entries()).map(([lessonId, items]) => ({
    lessonId,
    lessonTitle: scopedContent.lessons.find((lesson) => lesson.id === lessonId)?.title
      ?? content.lessons.find((lesson) => lesson.id === lessonId)?.title
      ?? lessonId,
    evidenceItems: items.map(toEntry)
  }));

  const missions = Array.from(missionMap.entries()).map(([missionId, items]) => ({
    missionId,
    missionTitle: scopedContent.projectMissions.find((mission) => mission.id === missionId)?.title
      ?? content.projectMissions.find((mission) => mission.id === missionId)?.title
      ?? missionId,
    evidenceItems: items.map(toEntry)
  }));

  const markdownSections: string[] = [
    `# ProofPath Reviewer-Ready Portfolio Evidence Packet`,
    ``,
    `**Export Date:** ${now}`,
    `**Career Track:** ${progress.profile.roleTargetId}`,
    `**Readiness Score (Practice Heuristic):** ${readiness.score}% (${readiness.label})`,
    ``,
    `> [!NOTE]`,
    `> This packet exports artifacts logged by the learner. Only "Locally verified (Code Lab)" entries were executed by ProofPath itself. Reproduction packages, pasted check output, and notes are learner-supplied and have not been independently executed or verified. This is not a validated hiring prediction.`,
    ``,
    `## Evidence Provenance Overview`,
    `- **Locally verified (Code Lab):** ${autoVerifiedCount} distinct lessons with saved checks`,
    `- **Reproduction packages supplied (not executed by ProofPath):** ${reproductionPackageCount}`,
    `- **Self-reported checks & notes:** ${selfReportedCount}`,
    `- **Lesson-linked evidence:** ${evidenceItems.filter((item) => Boolean(item.linkedLessonId)).length}`,
    `- **Mission-linked evidence:** ${evidenceItems.filter((item) => Boolean(item.linkedProjectMissionId)).length}`,
    `- **Completed missions:** ${progress.completedProjectMissionIds.length}`,
    ``
  ];

  markdownSections.push(`## Lesson evidence`);
  if (lessons.length === 0) {
    markdownSections.push(`*No lesson evidence has been recorded yet.*`);
  } else {
    for (const lesson of lessons) {
      markdownSections.push(`### Lesson: ${lesson.lessonTitle} (\`${lesson.lessonId}\`)`);
      for (const entry of lesson.evidenceItems) {
        markdownSections.push(...entryLines(entry));
      }
      markdownSections.push(``);
    }
  }

  markdownSections.push(`## Project mission evidence`);
  if (missions.length === 0) {
    markdownSections.push(`*No mission evidence has been recorded yet.*`);
  } else {
    for (const mission of missions) {
      markdownSections.push(`### Mission: ${mission.missionTitle} (\`${mission.missionId}\`)`);
      for (const entry of mission.evidenceItems) {
        markdownSections.push(...entryLines(entry));
      }
      markdownSections.push(``);
    }
  }

  if (unlinked.length > 0) {
    markdownSections.push(`## Unlinked evidence`);
    for (const entry of unlinked.map(toEntry)) {
      markdownSections.push(...entryLines(entry));
    }
    markdownSections.push(``);
  }

  markdownSections.push(
    `## Limitations`,
    ...(evidenceItems.some((item) => item.importedAt)
      ? [`- Some evidence was restored from a learner-supplied backup. ProofPath did not re-execute those checks on this device, so their local-verification claim was downgraded.`]
      : []),
    `- Only entries classified as "Locally verified (Code Lab)" were executed by ProofPath.`,
    `- Reproduction packages, pasted check output, and notes are self-reported and have not been independently verified.`,
    `- The readiness score is a practice-progress heuristic, not a validated hiring prediction.`,
    ``
  );

  return {
    exportedAt: now,
    roleTarget: {
      id: progress.profile.roleTargetId,
      readinessScore: readiness.score,
      readinessLabel: readiness.label
    },
    summary: {
      totalEvidenceCount: evidenceItems.length,
      autoVerifiedCount,
      reproductionPackageCount,
      selfReportedCount,
      lessonLinkedCount: evidenceItems.filter((item) => Boolean(item.linkedLessonId)).length,
      missionLinkedCount: evidenceItems.filter((item) => Boolean(item.linkedProjectMissionId)).length,
      completedMissionsCount: progress.completedProjectMissionIds.length
    },
    lessons,
    missions,
    evidenceItems: evidenceItems.map(safeEvidenceItem),
    markdownPacket: markdownSections.join("\n")
  };
}
