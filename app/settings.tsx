import { useState, type ReactElement } from "react";
import { Platform, StyleSheet, TextInput } from "react-native";
import { Badge, BodyText, ButtonShell, MutedText, Panel, Row, Screen, SectionTitle } from "@/ui/primitives";
import { ConfirmDialog } from "@/ui/confirm-dialog";
import { Link } from "expo-router";
import { Columns } from "@/ui/feature";
import {
  createProgressBackup,
  parseProgressBackup,
  ProgressBackupTooLargeError,
  serializeProgressBackup,
  type ProgressBackup
} from "@/domain/progress-backup";
import { editorDraftStore } from "@/storage/draft-store";
import { useProgress } from "@/state/progress-provider";
import { copyToClipboard, downloadTextFile, pickTextFile, shareFile } from "@/ui/file-transfer";
import { colors, radius, spacing } from "@/ui/theme";

export default function SettingsScreen(): ReactElement {
  const [showDangerActions, setShowDangerActions] = useState(false);
  const [lastSuccess, setLastSuccess] = useState<string>();
  const [backupText, setBackupText] = useState("");
  const [backupStatus, setBackupStatus] = useState<string | null>(null);
  const [isRestoring, setIsRestoring] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [pendingConfirmation, setPendingConfirmation] = useState<
    { kind: "restore"; backup: ProgressBackup } | { kind: "reset" } | null
  >(null);
  const {
    isLoading,
    error,
    isSaving,
    progress,
    resetLocalProgress,
    restoreBackup,
    roleTarget
  } = useProgress();

  async function buildBackupJson(): Promise<string> {
    const drafts = await editorDraftStore.exportAll();
    return serializeProgressBackup(createProgressBackup(progress, drafts, new Date().toISOString()));
  }

  function describeBackupBuildError(caughtError: unknown): string {
    if (caughtError instanceof ProgressBackupTooLargeError) {
      return `${caughtError.message} Your progress is still saved on this device. This backup was not produced because ProofPath could not restore it either.`;
    }
    return caughtError instanceof Error
      ? `Could not build the progress backup: ${caughtError.message}`
      : "Could not build the progress backup.";
  }

  async function handleCopyBackup(): Promise<void> {
    try {
      const json = await buildBackupJson();
      const outcome = await copyToClipboard(json);
      if (outcome === "clipped") setLastSuccess(`Copied backup · ${new Date().toLocaleString()}`);
      setBackupStatus(outcome === "clipped"
        ? "Progress backup JSON copied. It includes editor drafts and reset markers."
        : "Clipboard is not available here. Use Download on web.");
    } catch (caughtError) {
      setBackupStatus(describeBackupBuildError(caughtError));
    }
  }

  async function handleDownloadBackup(): Promise<void> {
    try {
      const json = await buildBackupJson();
      const outcome = await downloadTextFile("proofpath-progress-backup.json", json, "application/json");
      if (outcome === "downloaded") setLastSuccess(`Requested download · ${new Date().toLocaleString()}`);
      setBackupStatus(outcome === "downloaded"
        ? "Downloaded proofpath-progress-backup.json."
        : "Download is only available in the browser build. Use Copy instead.");
    } catch (caughtError) {
      setBackupStatus(describeBackupBuildError(caughtError));
    }
  }

  async function handleShareBackup(): Promise<void> {
    try {
      const json = await buildBackupJson();
      const outcome = await shareFile("proofpath-progress-backup.json", json, "application/json");
      setBackupStatus(outcome === "shared"
        ? "Opened the share sheet with proofpath-progress-backup.json. Choose a destination to save it; closing the sheet cancels it."
        : outcome === "dismissed" ? "Sharing cancelled. No backup destination confirmed."
          : outcome === "unsupported"
          ? "File sharing is not available on this device. Use Copy backup JSON instead."
          : "Sharing failed. Use Copy backup JSON instead.");
    } catch (caughtError) {
      setBackupStatus(describeBackupBuildError(caughtError));
    }
  }

  async function handleImportBackupFile(): Promise<void> {
    const result = await pickTextFile();
    if (result.status === "cancelled") {
      setBackupStatus("No file chosen. Nothing was changed.");
      return;
    }
    if (result.status === "unsupported") {
      setBackupStatus("File import is not available here. Paste the backup JSON instead.");
      return;
    }
    if (result.status === "failed") {
      setBackupStatus(result.error ?? "The selected file could not be read.");
      return;
    }

    setBackupText(result.content);
    const parsed = parseProgressBackup(result.content, new Date().toISOString());
    if (!parsed.backup) {
      setBackupStatus(`${result.fileName}: ${parsed.error ?? "this backup is not valid."}`);
      return;
    }
    setBackupStatus(`Loaded ${result.fileName}. Review what will be replaced, then confirm.`);
    setPendingConfirmation({ kind: "restore", backup: parsed.backup });
  }

  function handleRestore(): void {
    const parsed = parseProgressBackup(backupText, new Date().toISOString());
    if (!parsed.backup) {
      setBackupStatus(parsed.error ?? "This backup is not valid.");
      return;
    }

    setPendingConfirmation({ kind: "restore", backup: parsed.backup });
  }

  async function performRestore(backup: ProgressBackup): Promise<void> {
    setIsRestoring(true);
    try {
      const result = await restoreBackup(backup);
      setPendingConfirmation(null);
      setBackupStatus(result.ok
        ? "Progress and editor drafts restored from the backup. Restored Code Lab proofs are kept as self-reported check output because this device did not execute them."
        : result.error ?? "Replacement could not be confirmed. Reopen ProofPath before making further changes.");
      if (result.ok) {
        setLastSuccess(`Restored backup · ${new Date().toLocaleString()}`);
        setBackupText("");
      }
    } catch (caughtError) {
      setPendingConfirmation(null);
      setBackupStatus(caughtError instanceof Error ? caughtError.message : "Unable to restore the backup.");
    } finally {
      setIsRestoring(false);
    }
  }

  function confirmReset(): void {
    setPendingConfirmation({ kind: "reset" });
  }

  async function performReset(): Promise<void> {
    setIsResetting(true);
    try {
      await resetLocalProgress();
      setBackupText("");
      setBackupStatus(null);
      setLastSuccess(undefined);
      setPendingConfirmation(null);
    } finally {
      setIsResetting(false);
    }
  }

  function restoreConfirmationDetails(backup: ProgressBackup): string[] {
    const drafts = Object.keys(backup.drafts).length;
    const attempts = backup.progress.codeRunAttempts?.length ?? 0;
    return [
      backup.progress.evidenceItems.length === 1
        ? "1 evidence item"
        : `${backup.progress.evidenceItems.length} evidence items`,
      attempts === 1 ? "1 saved code run" : `${attempts} saved code runs`,
      backup.progress.completedLessonIds.length === 1
        ? "1 completed lesson"
        : `${backup.progress.completedLessonIds.length} completed lessons`,
      drafts === 1 ? "1 editor draft" : `${drafts} editor drafts`,
      `Backup created ${new Date(backup.createdAt).toLocaleString()}`
    ];
  }

  if (isLoading) return <Screen title="Settings"><MutedText>Reading your saved profile…</MutedText></Screen>;

  return (
    <Screen eyebrow="ProofPath" title="Settings" wide>
      {error ? <Panel><BodyText accessibilityLiveRegion="polite">{error}</BodyText></Panel> : null}
      <Columns
        main={
          <Panel accessibilityLabel="Backup and restore">
            <SectionTitle>Back up or restore progress</SectionTitle>
            <BodyText>Save a private copy of your profile, progress, drafts, notes and check history before moving to another device.</BodyText>
            <Row>
              <ButtonShell
                accessibilityHint="Copies a complete, versioned progress backup as JSON, including editor drafts."
                disabled={isSaving}
                onPress={() => void handleCopyBackup()}
                tone="blue"
                variant="secondary"
              >
                Copy backup JSON
              </ButtonShell>
              <ButtonShell
                accessibilityHint={Platform.OS === "web"
                  ? "Downloads a complete progress backup JSON file."
                  : "Writes a named JSON backup file and opens the system share sheet so you can save it."}
                disabled={isSaving}
                onPress={() => void (Platform.OS === "web" ? handleDownloadBackup() : handleShareBackup())}
                tone="teal"
              >
                {Platform.OS === "web" ? "Download backup" : "Share backup file"}
              </ButtonShell>
            </Row>
            {lastSuccess ? <MutedText>This visit · {lastSuccess}</MutedText> : null}
            <SectionTitle>Restore a saved copy</SectionTitle>
            <Row>
              <ButtonShell
                accessibilityHint="Choose a ProofPath backup file from this device. Nothing changes until you confirm the restore."
                disabled={isSaving || isRestoring}
                onPress={() => void handleImportBackupFile()}
                tone="blue"
                variant="secondary"
              >
                Import backup file
              </ButtonShell>
            </Row>
            <MutedText>Choose a file or paste JSON. Review the contents before replacing local data.</MutedText>
            <TextInput
              accessibilityHint="Paste a ProofPath progress backup JSON document."
              accessibilityLabel="Progress backup JSON"
              multiline
              autoCapitalize="none"
              autoCorrect={false}
              onChangeText={setBackupText}
              placeholder='{"format":"proofpath-progress-backup",...}'
              placeholderTextColor={colors.muted}
              style={[styles.backupInput, styles.backupText]}
              value={backupText}
            />
            <ButtonShell
              accessibilityHint="Validates the pasted backup and asks for confirmation before replacing local progress."
              disabled={isSaving || isRestoring || backupText.trim().length === 0}
              onPress={handleRestore}
              tone="ink"
              variant="secondary"
            >
              {isRestoring ? "Restoring backup" : "Restore from backup"}
            </ButtonShell>
            {backupStatus ? <MutedText accessibilityLiveRegion="polite">{backupStatus}</MutedText> : null}
          </Panel>
        }
        side={
          <>
            <Panel>
              <Row><Badge tone="teal">Offline practice</Badge><Badge tone="blue">{isSaving ? "Saving…" : "On this device"}</Badge></Row>
              <SectionTitle>Your saved work</SectionTitle>
              <BodyText>{progress.completedLessonIds.length} lessons · {progress.evidenceItems.length} evidence entries</BodyText>
              <MutedText>Last profile update · {new Date(progress.updatedAt).toLocaleString()}</MutedText>
            </Panel>
            <Panel>
              <SectionTitle>{roleTarget.title}</SectionTitle>
              <BodyText>Switch paths to change recommendations, projects and your practice score. Your progress stays on this device.</BodyText>
              <Link href="/onboarding" asChild>
                <ButtonShell disabled={isSaving} variant="secondary">Change career path</ButtonShell>
              </Link>
            </Panel>
            <Panel accessibilityLabel="Danger zone">
              <SectionTitle>Reset saved work</SectionTitle>
              <BodyText>Erase all progress and drafts on this device. Save a backup first.</BodyText>
              <ButtonShell
                accessibilityHint={showDangerActions ? "Hides the reset progress action." : "Shows the reset progress action."}
                disabled={isSaving}
                onPress={() => setShowDangerActions((current) => !current)}
                tone="rose"
                variant="secondary"
              >
                {showDangerActions ? "Hide reset action" : "Show reset action"}
              </ButtonShell>
              {showDangerActions ? (
                <ButtonShell
                  accessibilityHint="Clears local profile, progress, reviews, evidence, and weekly reports."
                  disabled={isSaving}
                  onPress={confirmReset}
                  tone="rose"
                >
                  Reset progress
                </ButtonShell>
              ) : null}
            </Panel>
          </>
        }
      />
      <ConfirmDialog
        busy={pendingConfirmation?.kind === "restore" ? isRestoring : pendingConfirmation?.kind === "reset" ? isResetting : false}
        cancelLabel="Keep my data"
        confirmLabel={pendingConfirmation?.kind === "restore" ? "Replace with backup" : "Erase everything"}
        destructive
        details={pendingConfirmation?.kind === "restore"
          ? restoreConfirmationDetails(pendingConfirmation.backup)
          : [
              "Profile and career-path choice",
              "Lesson, quiz, and mission progress",
              "Evidence, reviews, and weekly reports",
              "Editor drafts and reset markers"
            ]}
        message={pendingConfirmation?.kind === "restore"
          ? "This replaces all local progress and editor drafts with the backup. It cannot be undone. ProofPath did not execute the restored checks on this device, so restored Code Lab proofs are kept as self-reported check output."
          : "This clears saved work on this device. It cannot be undone."}
        onCancel={() => {
          if (pendingConfirmation?.kind === "restore") setBackupStatus("Restore cancelled. Your current work was kept.");
          setPendingConfirmation(null);
        }}
        onConfirm={() => {
          if (pendingConfirmation?.kind === "restore") {
            void performRestore(pendingConfirmation.backup);
            return;
          }
          if (pendingConfirmation?.kind === "reset") {
            void performReset();
          }
        }}
        title={pendingConfirmation?.kind === "restore" ? "Replace local progress?" : "Reset saved work?"}
        visible={pendingConfirmation !== null}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  backupInput: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.sm,
    borderWidth: 1,
    color: colors.text,
    minHeight: 104,
    maxHeight: 156,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm
  },
  backupText: {
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" }),
    textAlignVertical: "top"
  }
});
