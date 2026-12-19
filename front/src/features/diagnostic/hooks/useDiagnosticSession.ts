import { useCallback, useEffect, useRef, useState } from "react";
import type {
  DiagnosticDraftAnswer,
  DiagnosticSubmission,
  QuestionDto,
} from "@mentemapa/shared";
import { studentNameSchema } from "@mentemapa/shared";
import { useNavigate } from "react-router-dom";
import { ApiError, apiClient } from "../../../infrastructure/http/apiClient";
import { studentNameKey } from "../../home/studentName";

export type DiagnosticAnswers = DiagnosticDraftAnswer["answer"][];

type CachedSession = {
  sessionId: string;
  questions: QuestionDto[];
  answers: DiagnosticAnswers;
  step: number;
};

type DiagnosticSessionData = {
  studentName: string;
  answers: DiagnosticAnswers;
};

const sessionCacheKey = "mentemapa-diagnostic-session";

function readCachedSession(): CachedSession | null {
  try {
    const raw = window.localStorage.getItem(sessionCacheKey);
    return raw ? (JSON.parse(raw) as CachedSession) : null;
  } catch {
    return null;
  }
}

type UseDiagnosticSessionOptions = {
  answers: DiagnosticAnswers;
};

export function useDiagnosticSession({ answers }: UseDiagnosticSessionOptions) {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<QuestionDto[]>([]);
  const [step, setStep] = useState(0);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [loadState, setLoadState] = useState({ attempt: -1, error: "" });
  const loading = loadState.attempt !== loadAttempt;
  const loadError = loading ? "" : loadState.error;
  const [submitError, setSubmitError] = useState("");
  const [savingAnswer, setSavingAnswer] = useState(false);
  const [answerSaveError, setAnswerSaveError] = useState("");
  const [failNextAnswerSave, setFailNextAnswerSave] = useState(false);
  const [sessionData, setSessionData] = useState<DiagnosticSessionData | null>(null);
  const sessionIdRef = useRef(
    readCachedSession()?.sessionId ?? crypto.randomUUID(),
  );

  useEffect(() => {
    const controller = new AbortController();

    async function loadSession() {
      const parsedName = studentNameSchema.safeParse(
        window.sessionStorage.getItem(studentNameKey),
      );
      if (!parsedName.success) {
        navigate("/", { replace: true });
        return;
      }

      try {
        const cached = readCachedSession();
        sessionIdRef.current = cached?.sessionId ?? sessionIdRef.current;
        const draft = await apiClient.getDiagnosticDraft(
          sessionIdRef.current,
          controller.signal,
        );
        if (controller.signal.aborted) return;

        const questionList =
          draft.questions ??
          cached?.questions ??
          (await apiClient.getQuestions(controller.signal)).questions;
        if (controller.signal.aborted) return;

        const restoredAnswers = questionList.map(
          (question) =>
            cached?.answers.find((answer) => answer.questionId === question.id) ??
            draft.answers.find((answer) => answer.questionId === question.id) ?? {
              questionId: question.id,
              optionId: "",
              reasoningId: "",
            },
        );
        const restoredStep = Math.min(
          Math.max(cached?.step ?? draft.answers.length, 0),
          questionList.length - 1,
        );

        setQuestions(questionList);
        setStep(restoredStep);
        setSessionData({ studentName: parsedName.data, answers: restoredAnswers });
        window.localStorage.setItem(
          sessionCacheKey,
          JSON.stringify({
            sessionId: sessionIdRef.current,
            questions: questionList,
            answers: restoredAnswers,
            step: restoredStep,
          } satisfies CachedSession),
        );
        setLoadState({ attempt: loadAttempt, error: "" });
      } catch (problem) {
        if (!controller.signal.aborted) {
          setLoadState({
            attempt: loadAttempt,
            error:
              problem instanceof Error
                ? problem.message
                : "Não foi possível carregar as questões.",
          });
        }
      }
    }

    void loadSession();
    return () => controller.abort();
  }, [loadAttempt, navigate]);

  const load = useCallback(() => {
    setLoadAttempt((attempt) => attempt + 1);
  }, []);

  useEffect(() => {
    if (questions.length === 0) return;
    window.localStorage.setItem(
      sessionCacheKey,
      JSON.stringify({
        sessionId: sessionIdRef.current,
        questions,
        answers,
        step,
      } satisfies CachedSession),
    );
  }, [answers, questions, step]);

  const saveAnswer = useCallback(
    async (studentName: string, answer: DiagnosticAnswers[number]) => {
      if (savingAnswer) return false;
      setSavingAnswer(true);
      setAnswerSaveError("");

      try {
        await apiClient.saveDiagnosticAnswer(
          {
            sessionId: sessionIdRef.current,
            studentName,
            topic: "fractions",
            answer,
            questionIds: questions.map((question) => question.id),
          },
          failNextAnswerSave,
        );
        setFailNextAnswerSave(false);
        const nextStep = step + 1;
        window.localStorage.setItem(
          sessionCacheKey,
          JSON.stringify({
            sessionId: sessionIdRef.current,
            questions,
            answers,
            step: nextStep,
          } satisfies CachedSession),
        );
        setStep(nextStep);
        return true;
      } catch (problem) {
        setFailNextAnswerSave(false);
        setAnswerSaveError(
          problem instanceof Error
            ? problem.message
            : "Não foi possível salvar. Tente novamente.",
        );
        return false;
      } finally {
        setSavingAnswer(false);
      }
    }, [answers, failNextAnswerSave, questions, savingAnswer, step],
  );

  const submitDiagnostic = useCallback(async (values: DiagnosticSubmission) => {
    setSubmitError("");
    try {
      const result = await apiClient.createDiagnostic({
        ...values,
        studentName: values.studentName.trim(),
      });
      window.localStorage.removeItem(sessionCacheKey);
      navigate("/resultado/" + result.id);
    } catch (problem) {
      setSubmitError(
        problem instanceof ApiError
          ? problem.message
          : "Não foi possível enviar suas respostas. Tente novamente.",
      );
    }
  }, [navigate]);

  return {
    answerSaveError,
    failNextAnswerSave,
    load,
    loadError,
    loading,
    questions,
    saveAnswer,
    savingAnswer,
    sessionData,
    submitDiagnostic,
    submitError,
    setFailNextAnswerSave,
    setStep,
    step,
  };
}
