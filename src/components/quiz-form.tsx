"use client";

import { useEffect, useState } from "react";
import { ResultView } from "@/components/result-view";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { GradeResult } from "@/lib/grade-result";
import { isGradeResult } from "@/lib/grade-result";
import { loadScriptUrl } from "@/lib/script-url";
import type { PublicQuiz } from "@/config/public-quiz";

type Draft = {
  name: string;
  email: string;
  texts: Record<string, string>;
  pairs: Record<string, Record<string, string>>;
  step: number;
};

const fieldClass = "h-12 bg-white px-3 text-base md:text-base";

function validEmail(value: string): boolean {
  return value.trim() === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function QuizForm({ quiz }: { quiz: PublicQuiz }) {
  const storageKey = `ia180-draft-${quiz.id}`;
  const totalSteps = quiz.questions.length + 2;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [pairs, setPairs] = useState<Record<string, Record<string, string>>>({});
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [grade, setGrade] = useState<GradeResult | null>(null);
  const [ready, setReady] = useState(false);
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(storageKey);
      if (raw) {
        const draft = JSON.parse(raw) as Draft;
        if (draft && typeof draft.name === "string") {
          const savedTexts = draft.texts ?? {};
          const meaningful =
            draft.name.trim().length > 0 ||
            (draft.email ?? "").trim().length > 0 ||
            Object.values(savedTexts).some((value) => value.trim().length > 0) ||
            Object.values(draft.pairs ?? {}).some((group) => Object.values(group).some((value) => value.trim().length > 0)) ||
            (draft.step ?? 0) > 0;
          if (meaningful) {
            setName(draft.name);
            setEmail(draft.email ?? "");
            setTexts(savedTexts);
            setPairs(draft.pairs ?? {});
            setStep(Math.min(draft.step ?? 0, totalSteps - 1));
            setRestored(true);
            setReady(true);
            return;
          }
        }
      }
    } catch {
      // Si el borrador está dañado, se empieza de cero.
    }
    setReady(true);
  }, [quiz.questions, storageKey, totalSteps]);

  useEffect(() => {
    if (!ready) return;
    const meaningful =
      name.trim().length > 0 ||
      email.trim().length > 0 ||
      Object.values(texts).some((value) => value.trim().length > 0) ||
      Object.values(pairs).some((group) => Object.values(group).some((value) => value.trim().length > 0)) ||
      step > 0;
    if (!meaningful) {
      sessionStorage.removeItem(storageKey);
      return;
    }
    const draft: Draft = { name, email, texts, pairs, step };
    sessionStorage.setItem(storageKey, JSON.stringify(draft));
  }, [email, name, pairs, ready, step, storageKey, texts]);

  const question = step > 0 && step <= quiz.questions.length ? quiz.questions[step - 1] : null;

  function pairValue(questionId: string, fieldId: string): string {
    return pairs[questionId]?.[fieldId] ?? "";
  }

  function validateCurrent(): string {
    if (step === 0) {
      if (name.trim().length < 2) return "Escribe tu nombre para que Marco sepa de quién es la ficha.";
      if (!validEmail(email)) return "El correo no parece válido. Puedes dejarlo en blanco.";
    }
    if (question?.type === "text" && (texts[question.id] ?? "").trim().length < 2) {
      return "Escribe tu respuesta antes de seguir.";
    }
    if (question?.type === "pair") {
      const missing = (question.fields ?? []).find((field) => pairValue(question.id, field.id).trim().length < 2);
      if (missing) return `Escribe la pregunta para ${missing.label.toLowerCase()}.`;
    }
    return "";
  }

  function goNext() {
    const problem = validateCurrent();
    if (problem) {
      setError(problem);
      return;
    }
    setError("");
    setStep((current) => Math.min(current + 1, totalSteps - 1));
  }

  async function submit() {
    setError("");
    for (let index = 0; index < quiz.questions.length; index += 1) {
      const item = quiz.questions[index];
      if (item.type === "text" && (texts[item.id] ?? "").trim().length < 2) {
        setStep(index + 1);
        setError("Falta una respuesta. Vuelve a esa pregunta.");
        return;
      }
      if (item.type === "pair") {
        const missing = (item.fields ?? []).find((field) => (pairs[item.id]?.[field.id] ?? "").trim().length < 2);
        if (missing) {
          setStep(index + 1);
          setError(`Escribe la pregunta para ${missing.label.toLowerCase()}.`);
          return;
        }
      }
    }
    if (name.trim().length < 2) {
      setStep(0);
      setError("Escribe tu nombre.");
      return;
    }

    const answers: Record<string, string | Record<string, string>> = {};
    for (const item of quiz.questions) {
      if (item.type === "pair") {
        const group: Record<string, string> = {};
        for (const field of item.fields ?? []) group[field.id] = (pairs[item.id]?.[field.id] ?? "").trim();
        answers[item.id] = group;
      } else {
        answers[item.id] = (texts[item.id] ?? "").trim();
      }
    }

    setSending(true);
    try {
      const scriptUrl = await loadScriptUrl();
      if (!scriptUrl) {
        setError("Evaluación no configurada. Todavía no está conectada la hoja de respuestas.");
        setSending(false);
        return;
      }
      const response = await fetch(scriptUrl, {
        method: "POST",
        redirect: "follow",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), answers }),
      });
      const payload = (await response.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (!response.ok || !isGradeResult(payload)) {
        setError(payload?.error ?? "No se pudo enviar. Tus respuestas siguen en esta página.");
        setSending(false);
        return;
      }
      sessionStorage.removeItem(storageKey);
      setGrade(payload);
      setSending(false);
    } catch {
      setError("No se pudo enviar. Revisa la conexión e intenta otra vez.");
      setSending(false);
    }
  }

  if (grade) {
    return (
      <div className="space-y-4">
        <div>
          <p className="kicker">Resultado</p>
          <h1 className="font-heading text-3xl">Tu ficha de IA180</h1>
        </div>
        <ResultView result={grade} />
        <Button
          type="button"
          variant="outline"
          size="xl"
          className="bg-white"
          onClick={() => {
            setGrade(null);
            setStep(0);
            setError("");
            setTexts({});
            setPairs({});
            setName("");
            setEmail("");
          }}
        >
          Enviar otra ficha
        </Button>
      </div>
    );
  }

  const progress = Math.round((step / (totalSteps - 1)) * 100);

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-medium text-[#5c5146]">
          <span>
            {step === 0 ? "Tus datos" : step > quiz.questions.length ? "Revisión" : `Pregunta ${step} de ${quiz.questions.length}`}
          </span>
          <span>{progress}%</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-[#1c1712]/10">
          <div className="h-full rounded-full bg-[#8c3418]" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {restored ? (
        <p className="rounded-xl bg-[#f3e4c4] px-3 py-2 text-sm text-[#6a4b12]">
          Recuperamos lo que ya habías escrito en este navegador.
        </p>
      ) : null}

      <section className="dossier p-5 sm:p-7">
        {step === 0 ? (
          <div className="space-y-5">
            <div className="space-y-2">
              <p className="kicker">{quiz.team}</p>
              <h1 className="font-heading text-4xl leading-[1.05] text-[#1c1712]">{quiz.title}</h1>
              <p className="text-base leading-relaxed text-[#3d342c]">{quiz.intro}</p>
              <p className="text-sm text-[#5c5146]">Cinco preguntas. Unos diez minutos. Puedes hacerlo desde el celular.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="nombre">Tu nombre</Label>
              <Input
                id="nombre"
                className={fieldClass}
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Nombre y apellido"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="correo">Correo, si quieres que Marco te escriba</Label>
              <Input
                id="correo"
                type="email"
                inputMode="email"
                autoComplete="email"
                className={fieldClass}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="opcional"
              />
            </div>
          </div>
        ) : null}

        {question ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="kicker">{question.topic}</p>
              <h1 className="font-heading text-3xl leading-tight text-[#1c1712] sm:text-4xl">{question.prompt}</h1>
              {question.hint ? <p className="text-sm leading-relaxed text-[#5c5146]">{question.hint}</p> : null}
            </div>
            {question.type === "pair" ? (
              <div className="space-y-4">
                {(question.fields ?? []).map((field) => (
                  <div key={field.id} className="space-y-2">
                    <Label htmlFor={`${question.id}-${field.id}`}>{field.label}</Label>
                    <Textarea
                      id={`${question.id}-${field.id}`}
                      aria-label={`${question.prompt} ${field.label}`}
                      className="min-h-32 bg-white px-3 py-3 text-base md:text-base"
                      value={pairValue(question.id, field.id)}
                      placeholder={field.placeholder}
                      onChange={(event) =>
                        setPairs((current) => ({
                          ...current,
                          [question.id]: { ...current[question.id], [field.id]: event.target.value },
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
            ) : (
              <Textarea
                aria-label={question.prompt}
                className="min-h-44 bg-white px-3 py-3 text-base md:text-base"
                value={texts[question.id] ?? ""}
                placeholder={question.placeholder}
                onChange={(event) => setTexts((current) => ({ ...current, [question.id]: event.target.value }))}
              />
            )}
          </div>
        ) : null}

        {step === totalSteps - 1 ? (
          <div className="space-y-5">
            <div className="space-y-2">
              <p className="kicker">Antes de enviar</p>
              <h1 className="font-heading text-3xl leading-tight">Revisa tu ficha, {name.trim() || "vendedor"}</h1>
              <p className="text-sm text-[#5c5146]">
                {email.trim() ? email.trim() : "Sin correo."} Puedes volver a cualquier pregunta.
              </p>
            </div>
            <ol className="space-y-4">
              {quiz.questions.map((item, index) => (
                <li key={item.id} className="border-t border-[#1c1712]/10 pt-3">
                  <div className="mb-1 flex items-start justify-between gap-3">
                    <p className="text-sm font-medium">{item.prompt}</p>
                    <button
                      type="button"
                      className="shrink-0 text-sm font-medium text-[#8c3418] underline-offset-2 hover:underline"
                      onClick={() => {
                        setError("");
                        setStep(index + 1);
                      }}
                    >
                      Editar
                    </button>
                  </div>
                  {item.type === "pair" ? (
                    <div className="space-y-1 text-sm whitespace-pre-wrap text-[#3d342c]">
                      {(item.fields ?? []).map((field) => (
                        <p key={field.id}>
                          <span className="font-medium">{field.label}: </span>
                          {pairs[item.id]?.[field.id] || "Sin respuesta."}
                        </p>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm whitespace-pre-wrap text-[#3d342c]">{texts[item.id] || "Sin respuesta."}</p>
                  )}
                </li>
              ))}
            </ol>
          </div>
        ) : null}

        {error ? (
          <p className="mt-4 rounded-xl bg-[#fff1f2] px-3 py-2 text-sm text-[#9f1239]" role="alert">
            {error}
          </p>
        ) : null}
      </section>

      <div className="flex gap-2 rounded-2xl border border-[#1c1712] bg-[#fbf7f1] p-2 shadow-[4px_4px_0_#1c1712]">
        <Button
          type="button"
          variant="outline"
          size="xl"
          className="bg-white"
          disabled={step === 0 || sending}
          onClick={() => {
            setError("");
            setStep((current) => Math.max(0, current - 1));
          }}
        >
          Atrás
        </Button>
        {step < totalSteps - 1 ? (
          <Button type="button" size="xl" className="flex-1" onClick={goNext}>
            Siguiente
          </Button>
        ) : (
          <Button type="button" size="xl" className="flex-1" disabled={sending} onClick={submit}>
            {sending ? "Enviando…" : "Enviar ficha"}
          </Button>
        )}
      </div>
    </div>
  );
}
