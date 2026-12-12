import { expect, it, vi } from "vitest";
import { editorDraftStore } from "@/storage/draft-store.native";
import { RESTORE_JOURNAL_KEY } from "@/storage/draft-store.shared";

const db = vi.hoisted(() => ({
  execAsync: vi.fn(), runAsync: vi.fn(), getFirstAsync: vi.fn()
}));
vi.mock("expo-sqlite", () => ({ openDatabaseAsync: async () => db }));

it("checks actual native storage for a journal after writes and cleanup", async () => {
  const journal = {
    version: 2 as const, transactionId: "tx", createdAt: "now", oldDrafts: {}, newDrafts: {},
    oldProgressUpdatedAt: "old", newProgressUpdatedAt: "new"
  };
  // A mock acknowledges a write but never retains its bytes. A session mirror
  // alone would hide this from the restore protocol.
  db.getFirstAsync.mockResolvedValue(null);
  await expect(editorDraftStore.writeRestoreJournal(journal)).rejects.toThrow(/verified/);
  expect(db.getFirstAsync).toHaveBeenCalledWith(expect.stringContaining("SELECT value"), RESTORE_JOURNAL_KEY);
  db.getFirstAsync.mockResolvedValue({ value: JSON.stringify(journal) });
  await expect(editorDraftStore.clearRestoreJournal()).rejects.toThrow(/still present/);
});
