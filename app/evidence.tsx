import { Redirect, useLocalSearchParams } from "expo-router";
import type { ReactElement } from "react";
import { useEffect, useRef, useState } from "react";
import { Platform, StyleSheet, Text, TextInput, View } from "react-native";
import { contentPack } from "@/content/seed";
import { findLesson } from "@/domain/content";
import { formatTerminalTranscript } from "@/domain/code-run";
import { getMissionsForRole, isGitTrackCompleted } from "@/domain/role-routing";
import { getMissionProofChecklist } from "@/domain/progress";
import type { EvidenceTestStatus, EvidenceTrustClassification, EvidenceType, ReadmeStatus } from "@/domain/types";
import { evidenceTrustLabel } from "@/domain/evidence-trust";
import { Badge, BodyText, ButtonShell, MutedText, Panel, Row, Screen, SectionTitle, SubPanel } from "@/ui/primitives";
import { Columns } from "@/ui/feature";
import { useOnboardingGate } from "@/ui/onboarding-guard";
import { useProgress } from "@/state/progress-provider";
import { generateReviewerPortfolioExport } from "@/domain/evidence-export";
import { copyToClipboard, downloadTextFile, shareFile, shareText } from "@/ui/file-transfer";
import { colors, radius, spacing } from "@/ui/theme";

export default function EvidenceLogScreen(): ReactElement {
  const { missionId, lessonId, prefill } = useLocalSearchParams<{ missionId?: string; lessonId?: string; prefill?: string }>();
  const { addEvidence, error, isSaving, progress, roleTarget } = useProgress();
  const { isCheckingOnboarding, needsOnboarding } = useOnboardingGate();
  const [exportOpen, setExportOpen] = useState(false);
  const [openEntry, setOpenEntry] = useState<string>();
  const [chooseMission, setChooseMission] = useState(false);
  const prefilled = useRef<string | undefined>(undefined);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [commitHash, setCommitHash] = useState("");
  const [testStatus, setTestStatus] = useState<EvidenceTestStatus>("unknown");
  const [artifactUri, setArtifactUri] = useState("");
  const [readmeStatus, setReadmeStatus] = useState<ReadmeStatus>("missing");
  const [deploymentUrl, setDeploymentUrl] = useState("");
  const [verifierOutput, setVerifierOutput] = useState("");
  const [reflection, setReflection] = useState("");
  const [showProofDetails, setShowProofDetails] = useState(false);
  const [manualDeveloperMode, setManualDeveloperMode] = useState(false);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const [packetPreview, setPacketPreview] = useState<string | null>(null);
  const isGitDone = isGitTrackCompleted(contentPack, progress);
  const developerModeActive = isGitDone || manualDeveloperMode;
  const roleMissions = getMissionsForRole(contentPack, roleTarget.id);
  const [linkedMissionId, setLinkedMissionId] = useState<string | undefined>(() => (
    roleMissions.some((mission) => mission.id === missionId) ? missionId : undefined
  ));
  const [linkedLessonId, setLinkedLessonId] = useState<string | undefined>(lessonId);

  const packetContents = (format: "markdown" | "json"): { fileName: string; content: string; mimeType: string } => {
    const packet = generateReviewerPortfolioExport(contentPack, progress);
    return format === "markdown"
      ? { fileName: "proofpath-portfolio.md", content: packet.markdownPacket, mimeType: "text/markdown" }
      : { fileName: "proofpath-portfolio.json", content: JSON.stringify(packet, null, 2), mimeType: "application/json" };
  };

  const handleExportPacket = async (format: "markdown" | "json"): Promise<void> => {
    const { fileName, content, mimeType } = packetContents(format);
    let outcome = Platform.OS === "web"
      ? await downloadTextFile(fileName, content, mimeType)
      : await shareFile(fileName, content, mimeType);
    if (Platform.OS !== "web" && outcome === "unsupported") {
      outcome = await shareText("ProofPath portfolio", content);
    }

    if (outcome === "downloaded") {
      setCopyStatus(`Downloaded ${fileName}.`);
    } else if (outcome === "shared") {
      setCopyStatus(`Opened the share sheet with ${fileName}. Choose a destination to save the file; closing the sheet cancels it.`);
    } else if (outcome === "dismissed") {
      setCopyStatus("Share cancelled. Nothing was exported; use Copy to keep the packet.");
    } else if (outcome === "failed") {
      setCopyStatus("Sharing failed. Use Copy to keep the packet.");
    } else {
      setCopyStatus("This platform cannot share files directly. Use Copy instead.");
    }
  };

  const handlePreviewPacket = (): void => {
    if (packetPreview) {
      setPacketPreview(null);
      return;
    }
    const packet = generateReviewerPortfolioExport(contentPack, progress).markdownPacket;
    const limit = 6000;
    setPacketPreview(packet.length > limit
      ? `${packet.slice(0, limit)}\n\n[...preview truncated. The exported file contains the complete packet.]`
      : packet);
  };

  const handleCopyPacket = async (format: "markdown" | "json"): Promise<void> => {
    const { content } = packetContents(format);
    const outcome = await copyToClipboard(content);
    setCopyStatus(outcome === "clipped" ? "Copied to clipboard." : "Clipboard is not available in this environment.");
  };

  // Never manufacture a verifier result, a README status, or a relationship
  // to the first available mission. A learner may annotate a checked snapshot.
  useEffect(() => {
    if (isCheckingOnboarding || prefill !== "codelab" || !lessonId || prefilled.current === lessonId) return;
    const lesson = findLesson(contentPack, lessonId);
    const latest = progress.codeRunAttempts.find(attempt => attempt.lessonId === lessonId && attempt.runMode === "run_checks");
    prefilled.current = lessonId;
    if (lesson && latest?.passed && !latest.importedAt) {
      setTitle(`${lesson.title} proof`);
      setBody(`Automatically verified local run on ${new Date(latest.createdAt).toLocaleDateString()} for ${lesson.title}. `);
      setLinkedLessonId(lessonId);
    }
  }, [isCheckingOnboarding, lessonId, prefill, progress.codeRunAttempts]);

  const linkedMission = roleMissions.find(mission => mission.id === linkedMissionId);
  const linkedLesson = linkedLessonId ? findLesson(contentPack, linkedLessonId) : undefined;
  const linkedSkillIds = Array.from(new Set([
    ...(linkedMission?.skillIds ?? []),
    ...(linkedLesson?.skillIds ?? [])
  ]));
  const canSubmit = title.trim().length > 0 && body.trim().length > 0;

  if (isCheckingOnboarding) {
    return (
      <Screen eyebrow="Path setup" title="Loading evidence">
        <Panel accessibilityLabel="Loading evidence form" accessibilityState={{ busy: true }}>
          <SectionTitle>Reading local profile</SectionTitle>
          <MutedText>Checking SQLite before choosing the evidence mission.</MutedText>
        </Panel>
      </Screen>
    );
  }

  if (needsOnboarding) {
    return <Redirect href="/onboarding" />;
  }

  function submitEvidence(): void {
    if (!canSubmit) {
      return;
    }

    const evidenceType: EvidenceType = verifierOutput.trim().length > 0
      ? "test-output"
      : deploymentUrl.trim().length > 0
        ? "deployment"
        : artifactUri.trim().length > 0
          ? "screenshot"
          : commitHash.trim().length > 0
            ? "commit"
            : repoUrl.trim().length > 0
              ? "repo"
              : reflection.trim().length > 0
                ? "reflection"
                : "note";

    const saved = addEvidence({
      type: evidenceType,
      title,
      body,
      linkedProjectMissionId: linkedMission?.id,
      linkedLessonId: linkedLesson?.id,
      linkedSkillIds,
      repoUrl,
      commitHash,
      testStatus,
      artifactUri,
      readmeStatus,
      deploymentUrl,
      verifierOutput,
      reflection
    });
    if (!saved) {
      return;
    }
    setTitle("");
    setBody("");
    setRepoUrl("");
    setCommitHash("");
    setTestStatus("unknown");
    setArtifactUri("");
    setReadmeStatus("missing");
    setDeploymentUrl("");
    setVerifierOutput("");
    setReflection("");
  }

  return (
    <Screen eyebrow={roleTarget.title} title="Portfolio" wide>
      <Panel>
        <Row>
          <SectionTitle>Interview-ready evidence</SectionTitle>
          <Badge tone="green">{progress.evidenceItems.length} entries</Badge>
          {isSaving ? <Badge tone="amber">saving</Badge> : null}
        </Row>
        {progress.evidenceItems.length ? (
          <ButtonShell variant="secondary" accessibilityState={{ expanded: exportOpen }} onPress={() => setExportOpen(!exportOpen)}>
            {exportOpen ? "Hide export options" : "Export portfolio"}
          </ButtonShell>
        ) : null}
        {exportOpen ? (
          <>
            <MutedText>Review the packet for private notes or links before sharing it. A portfolio export is separate from a restorable backup.</MutedText>
            <Row style={{ marginVertical: spacing.xs, flexWrap: "wrap", gap: spacing.xs }}>
              <ButtonShell
                accessibilityHint={Platform.OS === "web" ? "Downloads a Markdown packet of all portfolio evidence." : "Shares the Markdown packet text. This build does not attach a named file."}
                accessibilityLabel="Export Markdown Packet"
                onPress={() => handleExportPacket("markdown")}
                size="compact"
                tone="teal"
                variant="secondary"
              >
                {Platform.OS === "web" ? "Download Markdown packet" : "Share Markdown text"}
              </ButtonShell>
              <ButtonShell
                accessibilityHint={Platform.OS === "web" ? "Downloads the JSON evidence packet for portfolio imports." : "Shares the JSON packet text. This build does not attach a named file."}
                accessibilityLabel="Export JSON Packet"
                onPress={() => handleExportPacket("json")}
                size="compact"
                tone="blue"
                variant="secondary"
              >
                {Platform.OS === "web" ? "Download JSON packet" : "Share JSON text"}
              </ButtonShell>
              <ButtonShell
                accessibilityHint={packetPreview ? "Hides the reviewer packet preview." : "Shows the reviewer packet before you export it."}
                accessibilityLabel="Preview Markdown Packet"
                onPress={handlePreviewPacket}
                size="compact"
                tone="ink"
                variant="secondary"
              >
                {packetPreview ? "Hide packet preview" : "Preview packet"}
              </ButtonShell>
              <ButtonShell
                accessibilityHint="Copies the Markdown packet to the clipboard. This is a copy, not a file export."
                accessibilityLabel="Copy Markdown Packet"
                onPress={() => handleCopyPacket("markdown")}
                size="compact"
                tone="ink"
                variant="tertiary"
              >
                Copy Markdown packet
              </ButtonShell>
              <ButtonShell
                accessibilityHint="Copies the JSON packet to the clipboard. This is a copy, not a file export."
                accessibilityLabel="Copy JSON Packet"
                onPress={() => handleCopyPacket("json")}
                size="compact"
                tone="ink"
                variant="tertiary"
              >
                Copy JSON packet
              </ButtonShell>
            </Row>
            {copyStatus ? <MutedText accessibilityLiveRegion="polite">{copyStatus}</MutedText> : null}
            {packetPreview ? (
              <SubPanel accessibilityLabel="Reviewer packet preview">
                <SectionTitle>Reviewer packet preview</SectionTitle>
                <MutedText>
                  Check each entry’s source, command, date and result. Imported history does not count as a check on this device.
                </MutedText>
                <Text selectable style={styles.packetPreview}>{packetPreview}</Text>
              </SubPanel>
            ) : null}
          </>
        ) : null}
      </Panel>
      <Columns
        main={
          <Panel accessibilityLabel="Add portfolio evidence">
            <SectionTitle>Add evidence</SectionTitle>
            <MutedText>Personal notes and pasted results are self-reported. Code Lab stores its checked snapshot separately.</MutedText>
            {linkedLesson ? <BodyText>Lesson · {linkedLesson.title}</BodyText> : null}
            {roleMissions.length ? (
              <ButtonShell variant="secondary" accessibilityState={{ expanded: chooseMission }} onPress={() => setChooseMission(!chooseMission)}>
                {linkedMission ? `Mission · ${linkedMission.title}` : "Link a mission (optional)"}
              </ButtonShell>
            ) : null}
            {chooseMission ? (
              <View style={styles.detailFields}>
                <ButtonShell variant="tertiary" onPress={() => { setLinkedMissionId(undefined); setChooseMission(false); }}>No mission</ButtonShell>
                {roleMissions.map(mission => (
                  <ButtonShell key={mission.id} variant="secondary" selected={linkedMissionId === mission.id}
                    onPress={() => { setLinkedMissionId(mission.id); setChooseMission(false); }}>
                    {mission.title}
                  </ButtonShell>
                ))}
              </View>
            ) : null}
            {linkedMission ? (
              <SubPanel>
                <SectionTitle>Mission evidence checklist</SectionTitle>
                <MutedText>Include the required fields in one submission. You can add a reflection separately.</MutedText>
                {getMissionProofChecklist(progress, linkedMission).map(item => (
                  <BodyText key={item.id}>{item.complete ? "✓ " : "• "}{item.label}{item.complete ? " (saved)" : ""}</BodyText>
                ))}
                <MutedText>{linkedMission.portfolioSummaryPrompt}</MutedText>
                <ButtonShell variant="tertiary" onPress={() => {
                  setManualDeveloperMode(true);
                  setShowProofDetails(true);
                  if (!title.trim()) setTitle(`${linkedMission.title} evidence`);
                }}>Prepare mission fields</ButtonShell>
              </SubPanel>
            ) : null}
            <TextInput
              accessibilityHint="Required. Give this evidence a short name."
              accessibilityLabel="Evidence title"
              onChangeText={setTitle}
              placeholder="Title"
              placeholderTextColor={colors.muted}
              style={styles.input}
              value={title}
            />
            <TextInput
              accessibilityHint="Required. Describe what changed, passed, or still needs work."
              accessibilityLabel="Evidence note"
              multiline
              onChangeText={setBody}
              placeholder="What changed, passed, or needs work?"
              placeholderTextColor={colors.muted}
              style={[styles.input, styles.noteInput]}
              value={body}
            />
            {developerModeActive ? (
              <>
                <TextInput
                  accessibilityHint="Required when test status is passing."
                  accessibilityLabel="Check output"
                  multiline
                  onChangeText={setVerifierOutput}
                  placeholder="Paste the actual result of your check"
                  placeholderTextColor={colors.muted}
                  style={[styles.input, styles.noteInput]}
                  value={verifierOutput}
                />
                <ButtonShell
                  accessibilityHint={showProofDetails ? "Hides repo, commit, README, artifact, deployment, and reflection fields." : "Shows optional evidence detail fields."}
                  accessibilityState={{ expanded: showProofDetails }}
                  onPress={() => setShowProofDetails((current) => !current)}
                  tone="ink"
                  variant="secondary"
                >
                  {showProofDetails ? "Hide evidence details" : "Add repo, README, artifact, or reflection"}
                </ButtonShell>
                {showProofDetails ? (
                  <View style={styles.detailFields}>
                    <TextInput
                      accessibilityHint="Optional. Must start with http or https."
                      accessibilityLabel="Repository URL"
                      autoCapitalize="none"
                      autoCorrect={false}
                      keyboardType="url"
                      onChangeText={setRepoUrl}
                      placeholder="Repo URL"
                      placeholderTextColor={colors.muted}
                      style={styles.input}
                      value={repoUrl}
                    />
                    <TextInput
                      accessibilityHint="Optional. Seven to forty hexadecimal characters."
                      accessibilityLabel="Commit hash"
                      autoCapitalize="none"
                      autoCorrect={false}
                      onChangeText={setCommitHash}
                      placeholder="Commit hash"
                      placeholderTextColor={colors.muted}
                      style={styles.input}
                      value={commitHash}
                    />
                    <Row>
                      {(["unknown", "not-run", "passing", "failing"] as const).map((status) => (
                        <ButtonShell
                          accessibilityHint={`Marks test status as ${status}.`}
                          accessibilityLabel={`Test status ${status}`}
                          key={status}
                          onPress={() => setTestStatus(status)}
                          selected={testStatus === status}
                          tone={testStatus === status ? "ink" : status === "passing" ? "green" : status === "failing" ? "rose" : "blue"}
                        >
                          {status}
                        </ButtonShell>
                      ))}
                    </Row>
                    <Row>
                      {(["missing", "basic", "complete"] as const).map((status) => (
                        <ButtonShell
                          accessibilityHint={`Marks README status as ${status}.`}
                          accessibilityLabel={`README status ${status}`}
                          key={status}
                          onPress={() => setReadmeStatus(status)}
                          selected={readmeStatus === status}
                          tone={readmeStatus === status ? "ink" : status === "complete" ? "green" : "amber"}
                        >
                          README {status}
                        </ButtonShell>
                      ))}
                    </Row>
                    <TextInput
                      accessibilityHint="Optional. Link to a screenshot, demo, or artifact."
                      accessibilityLabel="Artifact link"
                      autoCapitalize="none"
                      autoCorrect={false}
                      keyboardType="url"
                      onChangeText={setArtifactUri}
                      placeholder="Screenshot, demo, or artifact link"
                      placeholderTextColor={colors.muted}
                      style={styles.input}
                      value={artifactUri}
                    />
                    <TextInput
                      accessibilityHint="Optional. Link to a deployed demo or release."
                      accessibilityLabel="Deployment link"
                      autoCapitalize="none"
                      autoCorrect={false}
                      keyboardType="url"
                      onChangeText={setDeploymentUrl}
                      placeholder="Deployment link"
                      placeholderTextColor={colors.muted}
                      style={styles.input}
                      value={deploymentUrl}
                    />
                    <TextInput
                      accessibilityHint="Optional. Explain what this evidence confirms."
                      accessibilityLabel="Evidence reflection"
                      multiline
                      onChangeText={setReflection}
                      placeholder="Reflection: what this confirms and what remains"
                      placeholderTextColor={colors.muted}
                      style={[styles.input, styles.noteInput]}
                      value={reflection}
                    />
                  </View>
                ) : null}
              </>
            ) : (
              <View style={styles.detailFields}>
                <TextInput
                  accessibilityHint="Optional. Link to a screenshot, demo, or artifact."
                  accessibilityLabel="Artifact link"
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="url"
                  onChangeText={setArtifactUri}
                  placeholder="Screenshot, demo, or artifact link"
                  placeholderTextColor={colors.muted}
                  style={styles.input}
                  value={artifactUri}
                />
                <ButtonShell
                  accessibilityHint="Unlocks Git repo links, commit hashes, and check verification outputs."
                  accessibilityLabel="Enable Desktop Developer Mode"
                  onPress={() => setManualDeveloperMode(true)}
                  tone="teal"
                  variant="secondary"
                >
                  Add Git and check details
                </ButtonShell>
              </View>
            )}
            {error ? <MutedText accessibilityLiveRegion="polite">{error}</MutedText> : null}
            <ButtonShell
              accessibilityHint={canSubmit ? "Saves this evidence on this device." : "Enter a title and note before saving."}
              disabled={!canSubmit || isSaving}
              onPress={submitEvidence}
              tone="green"
            >
              Save evidence
            </ButtonShell>
          </Panel>
        }
        side={
          <>
            <SectionTitle>Your work</SectionTitle>
            {progress.evidenceItems.length === 0 ? (
              <Panel>
                <SectionTitle>No evidence saved yet</SectionTitle>
                <MutedText>Write what you built, how you tested it and one thing you would do differently.</MutedText>
              </Panel>
            ) : null}

            {progress.evidenceItems.map((item) => (
              <Panel key={item.id}>
                <Row>
                  <Badge tone="green">{item.type}</Badge>
                  {item.importedAt ? <Badge tone="amber">Imported history</Badge> : null}
                  <Badge tone={trustTone(item.trust ?? "manual_note")}>
                    {evidenceTrustLabel(item.trust ?? "manual_note")}
                  </Badge>
                  <MutedText>{new Date(item.createdAt).toLocaleDateString()}</MutedText>
                </Row>
                <SectionTitle>{item.title}</SectionTitle>
                <BodyText>{item.body}</BodyText>
                <ButtonShell variant="tertiary" accessibilityState={{ expanded: openEntry === item.id }}
                  onPress={() => setOpenEntry(openEntry === item.id ? undefined : item.id)}>
                  {openEntry === item.id ? "Hide details" : "Review details"}
                </ButtonShell>
                {openEntry === item.id ? (
                  <>
                      <Row>
                        <Badge tone={item.testStatus === "passing" ? "green" : item.testStatus === "failing" ? "rose" : "blue"}>{item.testStatus}</Badge>
                        <Badge tone={item.readmeStatus === "complete" ? "green" : item.readmeStatus === "basic" ? "amber" : "rose"}>README {item.readmeStatus}</Badge>
                        {item.linkedSkillIds.length > 0 ? <Badge tone="teal">{item.linkedSkillIds.length} skills</Badge> : null}
                      </Row>
                      {item.repoUrl ? <MutedText>Repo: {item.repoUrl}</MutedText> : null}
                      {item.commitHash ? <MutedText>Commit: {item.commitHash}</MutedText> : null}
                      {item.artifactUri ? <MutedText>Artifact: {item.artifactUri}</MutedText> : null}
                      {item.deploymentUrl ? <MutedText>Deployment: {item.deploymentUrl}</MutedText> : null}
                      {item.verifierOutput ? <MutedText>Check output: {item.verifierOutput}</MutedText> : null}
                      {item.reflection ? <MutedText>Reflection: {item.reflection}</MutedText> : null}
                      {item.proofArtifact ? (
                        <>
                          <SectionTitle>Check artifact</SectionTitle>
                          <MutedText>Command: {item.proofArtifact.command}</MutedText>
                          <MutedText>Language: {item.proofArtifact.language}</MutedText>
                          <MutedText>Run mode: {item.proofArtifact.runMode}</MutedText>
                          <MutedText>Runtime: {item.proofArtifact.runtimeMs}ms</MutedText>
                          <MutedText>Result: {item.proofArtifact.passed ? "passed" : "failed"}</MutedText>
                          <MutedText>Visible checks: {item.proofArtifact.visibleCheckResults.filter((result) => result.passed).length}/{item.proofArtifact.visibleCheckResults.length} passed</MutedText>
                          <MutedText>Private check details: redacted</MutedText>
                          <MutedText>Code hash: {item.proofArtifact.codeHash}</MutedText>
                          {item.proofArtifact.missionId ? <MutedText>Mission: {item.proofArtifact.missionId}</MutedText> : null}
                          <MutedText>Transcript: {formatTerminalTranscript(item.proofArtifact.terminalTranscript)}</MutedText>
                        </>
                      ) : null}
                      {item.uri ? <MutedText>Legacy link: {item.uri}</MutedText> : null}
                  </>
                ) : null}
              </Panel>
            ))}
          </>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  packetPreview: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.sm,
    borderWidth: 1,
    color: colors.text,
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" }),
    fontSize: 12,
    lineHeight: 18,
    padding: spacing.sm
  },
  input: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: radius.sm,
    borderWidth: 1,
    color: colors.text,
    fontSize: 15,
    minHeight: 48,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm
  },
  noteInput: {
    minHeight: 96,
    textAlignVertical: "top"
  },
  detailFields: {
    gap: spacing.sm
  }
});

function trustTone(trust: EvidenceTrustClassification): "green" | "teal" | "amber" | "blue" {
  if (trust === "auto_verified_code_lab") {
    return "green";
  }

  if (trust === "independently_verified") {
    return "green";
  }

  if (trust === "reproduction_package_supplied") {
    return "teal";
  }

  if (trust === "manual_verifier_output") {
    return "amber";
  }

  return "blue";
}
