import { useCallback, useEffect, useState } from "react";
import type { PaginatedDiagnosticsDto } from "@mentemapa/shared";
import { apiClient } from "../../../infrastructure/http/apiClient";

export function useDiagnosticHistory(query: string) {
  const [retryCount, setRetryCount] = useState(0);
  const [requestState, setRequestState] = useState<{
    key: string;
    data: PaginatedDiagnosticsDto | null;
    error: string;
  }>({ key: "", data: null, error: "" });
  const requestKey = `${query}:${retryCount}`;
  const loading = requestState.key !== requestKey;
  const data = loading ? null : requestState.data;
  const error = loading ? "" : requestState.error;
  const retry = useCallback(
    () => setRetryCount((count) => count + 1),
    [],
  );

  useEffect(() => {
    const controller = new AbortController();

    apiClient
      .listDiagnostics(query, controller.signal)
      .then((response) => {
        setRequestState({ key: requestKey, data: response, error: "" });
      })
      .catch((problem: unknown) => {
        if (controller.signal.aborted) return;
        setRequestState({
          key: requestKey,
          data: null,
          error:
            problem instanceof Error
              ? problem.message
              : "Não foi possível carregar o histórico.",
        });
      });

    return () => controller.abort();
  }, [query, requestKey]);

  return {
    data,
    error,
    loading,
    retry,
  };
}
