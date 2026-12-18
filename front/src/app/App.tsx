import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { HomePage } from "../features/home/HomePage";
import { DiagnosticPage } from "../features/diagnostic/DiagnosticPage";
import { ResultPage } from "../features/results/ResultPage";
import { HistoryPage } from "../features/history/HistoryPage";
import { NotFoundPage } from "../features/home/NotFoundPage";
import "./App.css";

function RouteFocusManager() {
  const { pathname } = useLocation();
  useEffect(() => {
    document
      .querySelector<HTMLElement>("main h1, main [data-route-focus]")
      ?.focus({ preventScroll: true });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <RouteFocusManager />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/diagnostico" element={<DiagnosticPage />} />
        <Route path="/resultado/:diagnosticId" element={<ResultPage />} />
        <Route path="/diagnosticos" element={<HistoryPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
