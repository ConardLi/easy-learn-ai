import { useEffect, useState } from "react";
import { fetchDailyContent } from "../utils/dailyApi";

export function useDailyContent(date: string) {
  const [issue, setIssue] = useState<{ date: string; content: string; error: string | null }>();

  useEffect(() => {
    const controller = new AbortController();
    fetchDailyContent(date, controller.signal).then(
      (content) => {
        if (!controller.signal.aborted) setIssue({ date, content, error: null });
      },
      (error: Error) => {
        if (!controller.signal.aborted) setIssue({ date, content: "", error: error.message });
      },
    );
    return () => controller.abort();
  }, [date]);

  return issue?.date === date
    ? { content: issue.content, error: issue.error, loading: false }
    : { content: "", error: null, loading: true };
}
