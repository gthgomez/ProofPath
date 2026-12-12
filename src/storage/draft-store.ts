import {
  createEditorDraftStore,
  RESTORE_JOURNAL_KEY,
  draftStorageKey,
  type DraftPersistence,
  type DraftState,
  type DraftWriteResult,
  type EditorDraftStore
} from "@/storage/draft-store.shared";

const memoryDrafts = new Map<string, string>();

/** Another browser context installed a different profile. */
export function dropDraftMirror(): void {
  memoryDrafts.clear();
}

function localStorageOrNull(): Storage | null {
  try {
    return typeof window !== "undefined" && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}

const webDraftPersistence: DraftPersistence = {
  async read(key) {
    // The in-memory mirror wins: it holds the newest value even when a durable
    // write failed and the browser retained an older copy.
    if (key === RESTORE_JOURNAL_KEY && typeof window !== "undefined") {
      return window.localStorage.getItem(key);
    }
    const mirrored = memoryDrafts.get(key);
    if (mirrored !== undefined) {
      return mirrored;
    }
    const storage = localStorageOrNull();
    if (!storage) {
      return null;
    }
    try {
      return storage.getItem(key);
    } catch {
      return null;
    }
  },
  async write(key, value) {
    if (key !== RESTORE_JOURNAL_KEY) memoryDrafts.set(key, value);
    const storage = localStorageOrNull();
    if (!storage) {
      return "session";
    }
    try {
      storage.setItem(key, value);
      // Read durable values directly so edits made in another tab cannot be
      // masked by an older mirror when exporting or staging a restore.
      memoryDrafts.delete(key);
      return "durable";
    } catch {
      // The session copy above is still usable, but it will not survive a
      // reload. Report that honestly instead of throwing away the edit.
      return "session";
    }
  },
  async remove(key) {
    const storage = localStorageOrNull();
    if (key === RESTORE_JOURNAL_KEY && !storage) throw new Error("Recovery storage unavailable.");
    storage?.removeItem(key);
    memoryDrafts.delete(key);
  },
  async clearAll() {
    memoryDrafts.clear();
    const storage = localStorageOrNull();
    if (!storage) {
      return;
    }
    const keys: string[] = [];
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (key && key.startsWith(draftStorageKey(""))) {
        keys.push(key);
      }
    }
    for (const key of keys) {
      storage.removeItem(key);
    }
  },
  async entries() {
    const values = new Map<string, string>();
    const storage = localStorageOrNull();
    if (storage) {
      for (let index = 0; index < storage.length; index += 1) {
        const key = storage.key(index);
        if (key && key.startsWith(draftStorageKey(""))) {
          // Never export or stage an incomplete recovery snapshot.
          const value = storage.getItem(key);
          if (value !== null) values.set(key, value);
        }
      }
    }
    // The session mirror holds the newest value after a failed durable write.
    for (const [key, value] of memoryDrafts) {
      values.set(key, value);
    }
    return Array.from(values.entries()).map(([key, value]) => ({ key, value }));
  }
};

export const editorDraftStore: EditorDraftStore = createEditorDraftStore(webDraftPersistence);

export function getEditorDraft(lessonId: string): Promise<DraftState> {
  return editorDraftStore.load(lessonId);
}

export function saveEditorDraft(lessonId: string, code: string): Promise<DraftWriteResult> {
  return editorDraftStore.save(lessonId, code);
}

export function resetEditorDraft(lessonId: string): Promise<DraftWriteResult> {
  return editorDraftStore.reset(lessonId);
}

export function clearEditorDraft(lessonId: string): Promise<void> {
  return editorDraftStore.clear(lessonId);
}

export function resetDraftStoreForTests(): Promise<void> {
  return editorDraftStore.clearAll();
}
