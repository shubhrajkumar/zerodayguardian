/**
 * LessonReviewNote — the disclosure line, taken from the recorded review events
 * rather than typed into the page. Rendered only when a lesson is opened, so a
 * course page does not fire one request per lesson.
 */
import { useEffect, useState } from "react";
import { apiGetJson } from "@/lib/apiClient";

type Props = { courseSlug: string; lessonSlug: string };

const LessonReviewNote = ({ courseSlug, lessonSlug }: Props) => {
  const [line, setLine] = useState<string>("");

  useEffect(() => {
    let active = true;
    apiGetJson<{ disclosure?: string }>(
      `/api/lessons/${encodeURIComponent(courseSlug)}/${encodeURIComponent(lessonSlug)}/reviews`,
    )
      .then((value) => {
        if (active) setLine(String(value?.disclosure || ""));
      })
      .catch(() => {
        if (active) setLine("");
      });
    return () => {
      active = false;
    };
  }, [courseSlug, lessonSlug]);

  if (!line) return null;
  return <p className="mt-3 text-[var(--theme-text-muted)]" style={{ fontSize: "var(--text-caption)", lineHeight: 1.5 }}>{line}</p>;
};

export default LessonReviewNote;
