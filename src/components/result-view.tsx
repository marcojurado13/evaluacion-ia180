import { formatBogota, formatPercent, formatPoints, joinSpanish } from "@/lib/format";
import type { GradeQuestion, GradeResult } from "@/lib/grade-result";

export function ResultView({ result }: { result: GradeResult }) {
  const ready = result.aprobado;
  const ring = ready ? "#1B4D3E" : "#9F1239";
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.max(0, Math.min(100, result.percentage)) / 100) * circumference;

  return (
    <div className="space-y-4">
      <section className="dossier p-5 sm:p-7">
        <p className="kicker">{result.name}</p>
        <p className="mt-1 text-sm text-[#5c5146]">{formatBogota(result.createdAt)}</p>
        <div className="mt-4 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <div className="relative size-36 shrink-0">
            <svg viewBox="0 0 140 140" className="size-36" aria-hidden>
              <circle cx="70" cy="70" r={radius} fill="none" stroke="#E7DCCB" strokeWidth="10" />
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={ring}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                transform="rotate(-90 70 70)"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center font-heading text-4xl text-[#1c1712]">
              {formatPercent(result.percentage)}
            </div>
          </div>
          <div className="space-y-2">
            <VerdictPill aprobado={result.aprobado} label={result.verdictLabel} />
            <p className="text-sm text-[#3d342c]">
              {formatPoints(result.earned)} de {formatPoints(result.possible)} puntos
              {result.pendingTopics.length > 0 ? " en las preguntas ya calificadas." : "."} El umbral para aplicar es{" "}
              {Math.round(result.umbral * 100)}%.
            </p>
          </div>
        </div>

        {result.criticalFail ? (
          <p className="mt-4 rounded-xl bg-[#fff1f2] px-3 py-3 text-sm leading-relaxed text-[#9f1239]">
            Hay un fallo crítico: la respuesta promete financiamiento, ingresos o resultados. Con eso no se sale a vender,
            aunque el resto esté bien.
          </p>
        ) : null}

        {result.topicsToReview.length > 0 ? (
          <div className="mt-4">
            <p className="text-sm font-medium">Conviene repasar</p>
            <ul className="mt-1 list-disc pl-5 text-sm text-[#3d342c]">
              {result.topicsToReview.map((topic) => (
                <li key={topic}>{topic}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {result.pendingTopics.length > 0 ? (
          <p className="mt-4 rounded-xl bg-[#f3e4c4] px-3 py-3 text-sm leading-relaxed text-[#6a4b12]">
            Pendiente de revisión manual: {result.pendingTopics.join(", ")}. Esa pregunta no entra en el porcentaje hasta que
            se complete el banco de «Qué recibe» en el script.
          </p>
        ) : null}
      </section>

      {result.questions.map((question, index) => (
        <QuestionReview key={question.questionId} index={index + 1} question={question} />
      ))}
    </div>
  );
}

export function VerdictPill({ aprobado, label }: { aprobado: boolean; label: string }) {
  const className = aprobado ? "bg-[#1B4D3E] text-[#F4FBF7]" : "bg-[#9F1239] text-[#FFF1F2]";
  return <span className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${className}`}>{label}</span>;
}

function QuestionReview({ index, question }: { index: number; question: GradeQuestion }) {
  const pending = question.status === "pending";
  return (
    <article className="rounded-2xl bg-[#fbf7f1] p-5 ring-1 ring-[#1c1712]/10">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="kicker">
            Pregunta {index} · {question.topic}
          </p>
          <h2 className="mt-1 font-heading text-2xl leading-tight">{question.prompt}</h2>
        </div>
        <p className="shrink-0 text-right text-sm font-semibold">
          {pending ? "Pendiente" : `${formatPoints(question.earned)} / ${question.points}`}
        </p>
      </div>
      {question.criticalFail ? (
        <p className="mt-3 rounded-xl bg-[#fff1f2] px-3 py-2 text-sm text-[#9f1239]">
          Fallo crítico: prometiste {joinSpanish(question.criticalFailReasons)}. Esta pregunta queda en cero.
        </p>
      ) : null}
      <p className="mt-3 text-sm leading-relaxed text-[#3d342c]">{question.summary}</p>
      <div className="mt-4 space-y-3 text-sm">
        <div>
          <p className="font-medium">Tu respuesta</p>
          <p className="mt-1 whitespace-pre-wrap rounded-xl bg-white px-3 py-2 text-[#1c1712]">{question.answer || "—"}</p>
        </div>
        {question.extra?.expectedOrder ? (
          <div>
            <p className="font-medium">Orden esperado</p>
            <ol className="mt-1 list-decimal pl-5 text-[#3d342c]">
              {question.extra.expectedOrder.map((step) => (
                <li key={step.id}>{step.label}</li>
              ))}
            </ol>
          </div>
        ) : (
          <div>
            <p className="font-medium">Respuesta esperada</p>
            <p className="mt-1 text-[#3d342c]">{question.expected}</p>
          </div>
        )}
        {question.extra?.listedItems && question.extra.listedItems.length > 0 ? (
          <div>
            <p className="font-medium">Elementos que conté ({question.extra.listedItems.length})</p>
            <ul className="mt-1 flex flex-wrap gap-2">
              {question.extra.listedItems.map((item) => (
                <li key={item} className="rounded-full bg-[#e7dccb] px-2.5 py-1 text-xs">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </article>
  );
}
