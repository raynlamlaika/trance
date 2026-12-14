import { useEffect } from "react";
import { POOL_API_BASE_URL } from "@/lib/config";

export function usePoolSummaryStream(onSummary) {
  useEffect(() => {
    const source = new EventSource(`${POOL_API_BASE_URL}/api/v1/pool/stream`, {
      withCredentials: true,
    });

    source.onmessage = (event) => {
      try {
        onSummary(JSON.parse(event.data));
      } catch {
        return;
      }
    };

    return () => source.close();
  }, [onSummary]);
}
