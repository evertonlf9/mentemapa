import { useCallback, useEffect, useRef, useState } from "react";
import type { DiagnosticResultDto } from "@mentemapa/shared";
import { ApiError, apiClient } from "../../../infrastructure/http/apiClient";

export function useDiagnosticResult(diagnosticId: string) {
  const [retryCount, setRetryCount] = useState(0);
  const [requestState, setRequestState] = useState<{
    key: string;
    result: DiagnosticResultDto | null;
    error: string;
    notFound: boolean;
  }>({ key: "", result: null, error: "", notFound: false });
  const [failNext, setFailNext] = useState(false);
  const [savingProgress, setSavingProgress] = useState(false);
  const [notice, setNotice] = useState("");
  const savingProgressRef = useRef(false);
  const requestKey = `${diagnosticId}:${retryCount}`;
  const loading = requestState.key !== requestKey;
  const result = loading ? null : requestState.result;
  const error = loading ? "" : requestState.error;
  const notFound = !loading && requestState.notFound;

  useEffect(() => {
    const controller = new AbortController();

    apiClient
      .getDiagnostic(diagnosticId, controller.signal)
      .then((loadedResult) => {
        setRequestState({
          key: requestKey,
          result: loadedResult,
          error: "",
          notFound: false,
        });
      })
      .catch((problem: unknown) => {
        if (controller.signal.aborted) return;
        setRequestState({
          key: requestKey,
          result: null,
          error:
            problem instanceof Error
              ? problem.message
              : "Não foi possível carregar o resultado.",
          notFound: problem instanceof ApiError && problem.status === 404,
        });
      });

    return () => controller.abort();
  }, [diagnosticId, requestKey]);

  const updateProgress = useCallback(
    async (
      recommendationId: string,
      oldStatus: "pending" | "completed",
    ) => {
      if (!result || savingProgressRef.current) return;
      savingProgressRef.current = true;
      const nextStatus = oldStatus === "completed" ? "pending" : "completed";
      const previousResult = result;

      setSavingProgress(true);
      setNotice("");
      setRequestState((current) =>
        current.key !== requestKey || !current.result
          ? current
          : {
              ...current,
              result: {
                ...current.result,
                recommendations: current.result.recommendations.map((item) =>
                  item.id === recommendationId
                    ? { ...item, status: nextStatus }
                    : item,
                ),
              },
            },
      );

      try {
        await apiClient.updateRecommendation(
          result.id,
          recommendationId,
          nextStatus,
          failNext,
        );
        setFailNext(false);
        setNotice("Progresso salvo.");
      } catch (problem) {
        setRequestState((current) =>
          current.key !== requestKey
            ? current
            : {
                ...current,
                result: {
                  ...previousResult,
                  recommendations: previousResult.recommendations.map((item) =>
                    item.id === recommendationId
                      ? { ...item, status: oldStatus }
                      : item,
                  ),
                },
              },
        );
        setFailNext(false);
        setNotice(
          problem instanceof Error
            ? problem.message + " O estado anterior foi restaurado."
            : "Não foi possível salvar. O estado anterior foi restaurado.",
        );
      } finally {
        savingProgressRef.current = false;
        setSavingProgress(false);
      }
    },
    [failNext, requestKey, result],
  );

  const retry = useCallback(
    () => setRetryCount((count) => count + 1),
    [],
  );

  return {
    error,
    failNext,
    loading,
    notFound,
    notice,
    result,
    retry,
    savingProgress,
    setFailNext,
    updateProgress,
  };
}
