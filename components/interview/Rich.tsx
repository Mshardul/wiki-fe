import { Fragment } from "react";

// `**word**` in content becomes the given tag.
export function Rich({ text, as: Tag }: { text: string; as: "mark" | "strong" }) {
  return text
    .split("**")
    .map((part, i) => <Fragment key={i}>{i % 2 ? <Tag>{part}</Tag> : part}</Fragment>);
}
