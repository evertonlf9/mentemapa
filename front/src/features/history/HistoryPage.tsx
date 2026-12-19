import { useEffect, useState, type JSX } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  diagnosticsListQuerySchema,
  type PaginatedDiagnosticsDto,
} from "@mentemapa/shared";
import { AppShell } from "../../components/layout/AppShell";
import { StatusMessage } from "../../components/feedback/StatusMessage";
import { apiClient } from "../../infrastructure/http/apiClient";
import { HistoryCard } from "./components/HistoryCard";
import { HistoryFilters } from "./components/HistoryFilters";
import { HistoryPagination } from "./components/HistoryPagination";

function normalizeSearchParams(params: URLSearchParams): URLSearchParams {
  const parsed = diagnosticsListQuerySchema.safeParse(
    Object.fromEntries(params.entries()),
  );
  const safe = parsed.success
    ? parsed.data
    : diagnosticsListQuerySchema.parse({});
  const normalized = new URLSearchParams();
  if (safe.q) normalized.set("q", safe.q);
  if (safe.performance !== "all")
    normalized.set("performance", safe.performance);
  if (safe.recommendationStatus !== "all")
    normalized.set("recommendationStatus", safe.recommendationStatus);
  if (safe.page > 1) normalized.set("page", String(safe.page));
  if (safe.limit !== 5) normalized.set("limit", String(safe.limit));
  return normalized;
}

export function HistoryPage() {
  const [params, setParams] = useSearchParams();
  const [searchDraft, setSearchDraft] = useState(params.get("q") ?? "");
  const [data, setData] = useState<PaginatedDiagnosticsDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const query = params.toString();

  useEffect(() => {
    const normalized = normalizeSearchParams(params);
    if (normalized.toString() !== params.toString())
      setParams(normalized, { replace: true });
  }, [params, setParams]);

  useEffect(() => {
    setSearchDraft(params.get("q") ?? "");
  }, [params]);

  useEffect(() => {
    const value = searchDraft.trim();
    if (value === (params.get("q") ?? "")) return;

    const timer = window.setTimeout(() => {
      const next = new URLSearchParams(params);
      if (value) next.set("q", value);
      else next.delete("q");
      next.delete("page");
      if (next.toString() !== params.toString())
        setParams(next, { replace: true });
    }, 500);
    return () => window.clearTimeout(timer);
  }, [searchDraft, params, setParams]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    apiClient
      .listDiagnostics(query, controller.signal)
      .then(setData)
      .catch((problem: unknown) => {
        if (!controller.signal.aborted)
          setError(
            problem instanceof Error
              ? problem.message
              : "Não foi possível carregar o histórico.",
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [query, retryCount]);

  function updateFilter(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value === "all" || !value) next.delete(key);
    else next.set(key, value);
    next.delete("page");
    setParams(next);
  }

  function updatePage(page: number) {
    const next = new URLSearchParams(params);
    if (page <= 1) next.delete("page");
    else next.set("page", String(page));
    setParams(next);
  }

  const linkToBack = (): JSX.Element => {
    return (
      <Link to="/" className="back-link">
        ← Início
      </Link>
    );
  };

  const loadingState = (): JSX.Element => {
    if (loading) {
      return (
        <div className="loading-skeleton" aria-busy="true">
          <StatusMessage
            title="Carregando histórico"
            message="Buscando seus diagnósticos…"
          />
        </div>
      );
    }

    return <></>;
  };

  const statusMessage = (): JSX.Element => {
    if (error) {
      return (
        <StatusMessage
          title="Histórico indisponível"
          message={error}
          action={{
            label: "Tentar novamente",
            onClick: () => setRetryCount((value) => value + 1),
          }}
        />
      );
    }

    return <></>;
  }

  const emptyDataState = (): JSX.Element => {
    if (!data?.items.length) {
      return (
        <section className="state-card">
          <h2>
            {data?.meta.totalAvailable
              ? "Nenhum resultado para os filtros selecionados"
              : "Você ainda não tem diagnósticos"}
          </h2>
          <p>
            {data?.meta.totalAvailable
              ? "Altere ou limpe os filtros para encontrar um mapa."
              : "Quando concluir um diagnóstico, ele aparecerá aqui."}
          </p>
          <Link className="button primary" to="/diagnostico">
            Começar diagnóstico
          </Link>
        </section>
      );
    }

    return <></>;
  }

  return (
    <AppShell>
      <main className="page narrow">
        {linkToBack()}

        <p className="eyebrow">SEU CAMINHO</p>
        <h1 tabIndex={-1}>Meus diagnósticos</h1>
        <p className="lead">
          Consulte seus resultados e retome as atividades recomendadas.
        </p>

        <HistoryFilters
          query={searchDraft}
          performance={params.get("performance") ?? "all"}
          recommendationStatus={params.get("recommendationStatus") ?? "all"}
          onQueryChange={setSearchDraft}
          onPerformanceChange={(value) => updateFilter("performance", value)}
          onRecommendationStatusChange={(value) =>
            updateFilter("recommendationStatus", value)
          }
        />

        {loadingState()}

        {statusMessage()}

        {emptyDataState()}

        { data?.items.length && (
          <>
            <div className="history-list" aria-live="polite">
              {data.items.map((diagnostic) => (
                <HistoryCard key={diagnostic.id} diagnostic={diagnostic} />
              ))}
            </div>
            
            <HistoryPagination
              page={data.meta.page}
              totalPages={data.meta.totalPages}
              onPageChange={updatePage}
            />
          </>
        )}
      </main>
    </AppShell>
  );
}
