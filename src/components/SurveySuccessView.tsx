import { CheckCircle2, RotateCcw } from 'lucide-react';
import { SURVEY_QUESTIONS, type SurveyFormState } from '../data/surveyConfig';

interface SurveySuccessViewProps {
  submittedData: SurveyFormState;
  onReset: () => void;
}

function formatSingleWithOther(value: string, other: string): string {
  if (value === 'სხვა' && other.trim()) {
    return `სხვა: ${other.trim()}`;
  }
  return value;
}

function formatMultiWithOther(values: string[], other: string): string[] {
  const trimmedOther = other.trim();
  return values.map((item) =>
    item === 'სხვა' && trimmedOther ? `სხვა: ${trimmedOther}` : item
  );
}

export function SurveySuccessView({
  submittedData,
  onReset,
}: SurveySuccessViewProps) {
  const q4List = formatMultiWithOther(submittedData.q4, submittedData.q4Other);
  const q5List = formatMultiWithOther(submittedData.q5, submittedData.q5Other);

  const summaryItems = [
    {
      index: SURVEY_QUESTIONS.q1.index,
      label: SURVEY_QUESTIONS.q1.title,
      value: `${submittedData.q1} / 5`,
    },
    {
      index: SURVEY_QUESTIONS.q2.index,
      label: SURVEY_QUESTIONS.q2.title,
      value: formatSingleWithOther(submittedData.q2, submittedData.q2Other),
    },
    {
      index: SURVEY_QUESTIONS.q3.index,
      label: SURVEY_QUESTIONS.q3.title,
      value: submittedData.q3,
    },
    {
      index: SURVEY_QUESTIONS.q4.index,
      label: SURVEY_QUESTIONS.q4.title,
      value: q4List.join(' · '),
    },
    {
      index: SURVEY_QUESTIONS.q5.index,
      label: SURVEY_QUESTIONS.q5.title,
      value: q5List.join(' · '),
    },
    {
      index: SURVEY_QUESTIONS.q6.index,
      label: SURVEY_QUESTIONS.q6.title,
      value: submittedData.q6.join(' · '),
    },
    {
      index: SURVEY_QUESTIONS.q7.index,
      label: SURVEY_QUESTIONS.q7.title,
      value: submittedData.q7,
    },
    {
      index: SURVEY_QUESTIONS.q8.index,
      label: SURVEY_QUESTIONS.q8.title,
      value: submittedData.q8.trim() || 'არ არის შევსებული',
    },
  ];

  return (
    <section
      aria-labelledby="success-heading"
      className="rounded-xl border border-slate-800 bg-[#0B101B] p-6 sm:p-10"
    >
      <div className="flex flex-col items-start gap-4 border-b border-slate-800/90 pb-7 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="success-heading"
              className="text-xl font-bold text-slate-50 sm:text-2xl"
            >
              გმადლობთ მონაწილეობისთვის!
            </h2>
            <p className="mt-1 text-sm text-slate-300 sm:text-base">
              თქვენი ანონიმური პასუხები წარმატებით გაიგზავნა და შენახულია კვლევისთვის.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-cyan-500/60 bg-cyan-500/10 px-4 py-2 text-sm font-medium text-cyan-300 transition-colors duration-150 hover:bg-cyan-500/20 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>თავიდან შევსება</span>
        </button>
      </div>

      <div className="mt-7">
        <h3 className="text-sm font-semibold text-slate-200 sm:text-base">
          თქვენი პასუხების შეჯამება
        </h3>

        <dl className="mt-4 divide-y divide-slate-800/80 rounded-lg border border-slate-800 bg-[#080C14]">
          {summaryItems.map((item) => (
            <div
              key={item.index}
              className="grid gap-1.5 px-4 py-3.5 sm:grid-cols-[1fr_1.2fr] sm:gap-6 sm:px-5"
            >
              <dt className="flex items-start gap-2.5 text-xs font-medium text-slate-400 sm:text-sm">
                <span className="font-mono text-cyan-400 tabular-nums">
                  {item.index}
                </span>
                <span>{item.label}</span>
              </dt>
              <dd className="text-sm leading-relaxed text-slate-100">
                {item.value}
              </dd>
            </div>
          ))}

          {submittedData.email.trim() ? (
            <div className="grid gap-1.5 px-4 py-3.5 sm:grid-cols-[1fr_1.2fr] sm:gap-6 sm:px-5">
              <dt className="flex items-start gap-2.5 text-xs font-medium text-slate-400 sm:text-sm">
                <span className="font-mono text-cyan-400 tabular-nums">@</span>
                <span>ელფოსტა განახლებებისთვის</span>
              </dt>
              <dd className="font-mono text-sm text-slate-100">
                {submittedData.email.trim()}
              </dd>
            </div>
          ) : null}
        </dl>
      </div>
    </section>
  );
}
