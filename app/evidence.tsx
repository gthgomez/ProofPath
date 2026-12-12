import { Redirect, useLocalSearchParams } from "expo-router";
import type { ReactElement } from "react";
import { useEffect, useState } from "react";
import { Platform, StyleSheet, Text, TextInput, View } from "react-native";
import { contentPack } from "@/content/seed";
import { findLesson } from "@/domain/content";
import { formatTerminalTranscript } from "@/domain/code-run";
import { getMissionsForRole, isGitTrackCompleted } from "@/domain/role-routing";
import { getMissionProofChecklist } from "@/domain/progress";
import type { EvidenceTestStatus, EvidenceTrustClassification, EvidenceType, ReadmeStatus } from "@/domain/types";
import { evidenceTrustLabel } from "@/domain/evidence-trust";
import { Badge, BodyText, ButtonShell, MutedText, Panel, Row, Screen, SectionTitle, SubPanel } from "@/ui/primitives";
import { useOnboardingGate } from "@/ui/onboarding-guard";
import { useProgress } from "@/state/progress-provider";
import { generateReviewerPortfolioExport } from "@/domain/evidence-export";
import { copyToClipboard, downloadTextFile, shareFile, shareText } from "@/ui/file-transfer";
import { colors, radius, spacing } from "@/ui/theme";

export default function EvidenceLogScreen(): ReactElement {
  const { missionId, lessonId, prefill } = useLocalSearchParams<{ missionId?: string; lessonId?: string; prefill?: string }>();
  const { addEvidence, error, isSaving, progress, roleTarget } = useProgress();
  const { isCheckingOnboarding, needsOnboarding } = useOnboardingGate();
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
    roleMissions.some((mission) => mission.id === missionId) ? missionId : roleMissions[0]?.id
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

  useEffect(() => {
    if (prefill === "codelab" && lessonId) {
      const lessonObj = findLesson(contentPack, lessonId);
      if (lessonObj) {
        const attempt = progress.codeRunAttempts.find(
          (att) => !att.importedAt && att.lessonId === lessonId && att.runMode === "run_checks" && att.passed
        );
        if (attempt) {
          setTitle(`${lessonObj.title} proof`);
          setBody(`Automatically verified run on this device for ${lessonObj.title}. My explanation of the fix follows.`);
          setVerifierOutput(attempt.stdout + (attempt.stderr ? "\n" + attempt.stderr : ""));
          setTestStatus("passing");
          setLinkedLessonId(lessonId);
          setManualDeveloperMode(true);
          setShowProofDetails(true);
          
          const moduleItem = contentPack.modules.find((m) => m.id === lessonObj.moduleId);
          if (moduleItem?.trackId) {
            const mission = contentPack.projectMissions.find((m) => m.trackId === moduleItem.trackId);
            if (mission) {
              setLinkedMissionId(mission.id);
            }
          }
        }
      }
    }
  }, [lessonId, prefill, progress.codeRunAttempts]);

  const linkedMission = roleMissions.find((mission) => mission.id === linkedMissionId);
  const linkedLesson = linkedLessonId 
    ? findLesson(contentPack, linkedLessonId)
    : linkedMission ? contentPack.modules
        .filter((moduleItem) => moduleItem.trackId === linkedMission.trackId)
        .flatMap((moduleItem) => moduleItem.lessonIds)
        .map((lId) => findLesson(contentPack, lId))
        .find((lesson) => Boolean(lesson)) 
      : undefined;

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

  function applyMissionProofTemplate(): void {
    if (!linkedMission) {
      return;
    }

    setTitle(`${linkedMission.title} evidence`);
    setBody(`Evidence for ${linkedMission.title}: ${linkedMission.expectedArtifacts.join("; ")}.`);
    setVerifierOutput(linkedMission.verificationCommands.join("\n"));
    setReadmeStatus(linkedMission.evidenceRequirements.readmeStatus);
    setReflection(linkedMission.portfolioSummaryPrompt);
  }

  return (
    <Screen eyebrow="Portfolio" title="Portfolio">
      <Panel accessibilityLabel="Add portfolio evidence">
        <Row>
          <Badge tone="green">{progress.evidenceItems.length} entries</Badge>
          {isSaving ? <Badge tone="amber">saving</Badge> : null}
        </Row>
        <SectionTitle>Interview-ready evidence</SectionTitle>
        <MutedText>
          Your portfolio is evidence you can explain in an interview: repo links, passing test output, screenshots, and short notes about what you built and verified.
        </MutedText>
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
        {copyStatus ? <MutedText style={{ color: colors.teal, fontWeight: "600" }}>{copyStatus}</MutedText> : null}
        {packetPreview ? (
          <SubPanel accessibilityLabel="Reviewer packet preview">
            <SectionTitle>Reviewer packet preview</SectionTitle>
            <MutedText>
              Check the classification, command, revision, date, and result for each entry. Locally verified means ProofPath ran it; everything else is self-reported.
            </MutedText>
            <Text selectable style={styles.packetPreview}>{packetPreview}</Text>
          </SubPanel>
        ) : null}
        <SectionTitle>Add evidence</SectionTitle>
        {roleMissions.length > 0 ? (
          <Row>
            {roleMissions.map((mission) => (
              <ButtonShell
                accessibilityHint={`Links this evidence to ${mission.title}.`}
                key={mission.id}
                onPress={() => setLinkedMissionId(mission.id)}
                selected={linkedMissionId === mission.id}
                tone={linkedMissionId === mission.id ? "ink" : "blue"}
              >
                {mission.title}
              </ButtonShell>
            ))}
          </Row>
        ) : null}
        {linkedMission ? (
          <View>
            <MutedText>Linked mission: {linkedMission.title}</MutedText>
            {linkedSkillIds.length > 0 ? <MutedText>Skills: {linkedSkillIds.length}</MutedText> : null}
            <SubPanel style={{ marginVertical: spacing.xs }}>
              <SectionTitle>Mission Evidence Checklist</SectionTitle>
              <MutedText style={{ fontSize: 13, marginBottom: spacing.xs }}>
                Requirements needed to complete the mission:
              </MutedText>
              {getMissionProofChecklist(progress, linkedMission).map((item) => {
                let draftMet = false;
                if (item.id === "repo-url" && repoUrl.trim().length > 0) draftMet = true;
                if (item.id === "commit-hash" && commitHash.trim().length > 0) draftMet = true;
                if (item.id === "passing-verifier" && verifierOutput.trim().length > 0 && testStatus === "passing") draftMet = true;
                if (item.id === "readme-status" && readmeStatus !== "missing" && (linkedMission.evidenceRequirements.readmeStatus === "basic" || readmeStatus === "complete")) draftMet = true;
                if (item.id === "artifact-or-deployment" && (artifactUri.trim().length > 0 || deploymentUrl.trim().length > 0)) draftMet = true;
                if (item.id === "reflection" && (reflection.trim().length > 0 || body.trim().length >= 120)) draftMet = true;

                const isMet = item.complete || draftMet;

                return (
                  <Row key={item.id} style={{ marginVertical: 2, alignItems: "center" }}>
                    <View style={{ marginRight: 8 }}>
                      <Badge tone={isMet ? "green" : "rose"}>
                        {isMet ? "✓" : "✗"}
                      </Badge>
                    </View>
                    <Text style={{ fontSize: 13, color: isMet ? colors.text : colors.muted }}>
                      {item.label} {item.required ? "(Required)" : ""} {item.complete ? "(Saved)" : draftMet ? "(In Draft)" : "(Missing)"}
                    </Text>
                  </Row>
                );
              })}
            </SubPanel>
          </View>
        ) : (
          <MutedText>Select a mission before saving portfolio evidence.</MutedText>
        )}
        <ButtonShell
          accessibilityHint="Prefills the evidence form with this mission's expected evidence fields."
          disabled={!linkedMission}
          onPress={applyMissionProofTemplate}
          tone="teal"
          style={{ marginVertical: spacing.xs }}
        >
          Use evidence template
        </ButtonShell>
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
              placeholder="Check output or exact command"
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
              onPress={() => setManualDeveloperMode(true)}
              tone="teal"
              variant="secondary"
            >
              Enable Desktop Developer Mode (unlocks Git fields)
            </ButtonShell>
          </View>
        )}
        {error ? <MutedText accessibilityLiveRegion="polite">{error}</MutedText> : null}
        <ButtonShell
          accessibilityHint={canSubmit ? "Saves this evidence to local SQLite." : "Enter a title and note before saving."}
          disabled={!canSubmit || isSaving}
          onPress={submitEvidence}
          tone="green"
        >
          Save evidence
        </ButtonShell>
      </Panel>

      {progress.evidenceItems.length === 0 ? (
        <Panel>
          <SectionTitle>No evidence saved yet</SectionTitle>
          <MutedText>Start with a repo, check output, screenshot, or reflection tied to the suggested mission.</MutedText>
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
        </Panel>
      ))}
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
