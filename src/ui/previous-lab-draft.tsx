import { labDraftId } from "@/domain/lab-language";
import { useEffect, useState } from "react";
import { getEditorDraft } from "@/storage/draft-store";
import { BodyText, ButtonShell, MutedText } from "@/ui/primitives";

export function PreviousLabDraft({ lessonId }: { lessonId: string }) {
  const language = labDraftId(lessonId, "python").endsWith(":v2") ? "Python" : "JavaScript";
  const [code, setCode] = useState<string>();
  const [expanded, setExpanded] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let current = true;
    void getEditorDraft(lessonId).then(draft => {
      if (current && draft.status === "draft") setCode(draft.code);
    }).catch(() => { if (current) setFailed(true); });
    return () => { current = false; };
  }, [lessonId]);
  if (failed) return <MutedText>Could not load the earlier {language} draft.</MutedText>;
  if (!code) return null;
  return (
    <>
      <ButtonShell variant="tertiary" accessibilityState={{ expanded }} onPress={() => setExpanded(value => !value)}>
        {(expanded ? "Hide" : "Show") + " previous " + language + " draft"}
      </ButtonShell>
      {expanded ? (
        <>
          <MutedText>Read only. Editing or resetting Python keeps this earlier draft.</MutedText>
          <BodyText selectable>{code}</BodyText>
        </>
      ) : null}
    </>
  );
}
