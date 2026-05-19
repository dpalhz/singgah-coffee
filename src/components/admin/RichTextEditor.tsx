"use client";

import { SimpleEditor } from "@/components/tiptap-templates/simple/simple-editor";

export function RichTextEditor({
  name,
  initialValue = "",
}: {
  name: string;
  initialValue?: string;
}) {
  return <SimpleEditor embedded initialValue={initialValue || "<p></p>"} name={name} />;
}
