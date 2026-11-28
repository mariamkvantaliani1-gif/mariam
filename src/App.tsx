import { AlertCircle, Check, ExternalLink, Loader2, Send } from 'lucide-react';
import { type FormEvent, useMemo, useState } from 'react';
import {
  MultiChoiceCard,
  QuestionBlock,
  SingleChoiceCard,
} from './components/QuestionBlock';
import { SurveyIntro } from './components/SurveyIntro';
import { SurveySuccessView } from './components/SurveySuccessView';
import {
  INITIAL_FORM_STATE,
  INTRO_COPY,
  SURVEY_QUESTIONS,
  type SurveyErrorKey,
  type SurveyErrors,
  type SurveyFormState,
  validateSurveyClient,
} from './data/surveyConfig';

export default function App() {
  const [form, setForm] = useState<SurveyFormState>(INITIAL_FORM_STATE);
  const [errors, setErrors] = useState<SurveyErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string>('');
  const [submittedSnapshot, setSubmittedSnapshot] =
    useState<SurveyFormState | null>(null);

  const completedRequiredCount = useMemo(() => {
    let count = 0;
    if (form.q1 !== null) count += 1;
    if (form.q2) count += 1;
    if (form.q3) count += 1;
    if (form.q4.length > 0) count += 1;
    if (form.q5.length > 0) count += 1;
    if (form.q6.length > 0) count += 1;
    if (form.q7) count += 1;
    return count;
  }, [form]);

  const progressPercent = Math.round((completedRequiredCount / 7) * 100);

  const clearFieldError = (key: SurveyErrorKey) => {
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (submitError) {
      setSubmitError('');
    }
  };

  const toggleMultiOption = (
    field: 'q4' | 'q5' | 'q6',
    option: string
  ) => {
    setForm((prev) => {
      const current = prev[field];
      const exists = current.includes(option);
      const updated = exists
        ? current.filter((item) => item !== option)
        : [...current, option];
      return {
        ...prev,
        [field]: updated,
        ...(field === 'q4' && option === 'სხვა' && exists ? { q4Other: '' } : {}),
        ...(field === 'q5' && option === 'სხვა' && exists ? { q5Other: '' } : {}),
      };
    });
    clearFieldError(field);
  };

  const scrollToFirstError = (validationErrors: SurveyErrors) => {
    const orderedKeys: SurveyErrorKey[] = [
      'q1',
      'q2',
      'q3',
      'q4',
      'q5',
      'q6',
      'q7',
      'email',
      'consent',
    ];
    for (const key of orderedKeys) {
      if (validationErrors[key]) {
        const el = document.getElementById(`field-${key}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        break;
      }
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitError('');
    const validationErrors = validateSurveyClient(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      scrollToFirstError(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          consent: form.consent,
          email: form.email.trim(),
          q1: form.q1,
          q2: form.q2,
          q2Other: form.q2Other.trim(),
          q3: form.q3,
          q4: form.q4,
          q4Other: form.q4Other.trim(),
          q5: form.q5,
          q5Other: form.q5Other.trim(),
          q6: form.q6,
          q7: form.q7,
          q8: form.q8.trim(),
        }),
      });

      const result = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;

      if (!response.ok || !result?.ok) {
        setSubmitError(
          result?.error ||
            'პასუხების გაგზავნა ვერ მოხერხდა. გთხოვთ, შეამოწმოთ მონაცემები და სცადოთ ხელახლა.'
        );
        return;
      }

      setSubmittedSnapshot({ ...form });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setSubmitError(
        'ქსელური შეცდომა გაგზავნისას. გთხოვთ, შეამოწმოთ ინტერნეტ-კავშირი და სცადოთ ხელახლა.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm(INITIAL_FORM_STATE);
    setErrors({});
    setSubmitError('');
    setSubmittedSnapshot(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div id="top" className="space-grid-bg min-h-screen text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#07090E]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-8 px-4 sm:px-6">
          <a
            href="#top"
            className="whitespace-nowrap text-sm font-semibold tracking-tight text-slate-100 transition-colors hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 sm:text-base shrink-0"
          >
            Exoplanet Explorer
          </a>

          {!submittedSnapshot ? (
            <div className="hidden items-center gap-3 sm:flex">
              <span className="font-mono text-xs text-slate-400 tabular-nums whitespace-nowrap">
                {completedRequiredCount} / 7 შევსებული
              </span>
              <div
                aria-hidden="true"
                className="relative h-1.5 w-28 overflow-hidden rounded-full bg-slate-800"
              >
                <div
                  className={`h-full w-full rounded-full bg-gradient-to-r from-cyan-500 to-cyan-300 transition-[clip-path] duration-300 ease-out ${
                    completedRequiredCount > 0 ? 'progress-bar-active' : ''
                  }`}
                  style={{ clipPath: `inset(0 ${100 - progressPercent}% 0 0)` }}
                />
              </div>
            </div>
          ) : null}

          <a
            href={INTRO_COPY.projectUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-slate-300 transition-colors hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 sm:text-sm"
          >
            <span>NASA Archive</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </a>
        </div>
        {!submittedSnapshot ? (
          <div
            aria-hidden="true"
            className="relative h-[2px] w-full overflow-hidden bg-slate-900 sm:hidden"
          >
            <div
              className={`h-full w-full bg-gradient-to-r from-cyan-500 to-cyan-300 transition-[clip-path] duration-300 ease-out ${
                completedRequiredCount > 0 ? 'progress-bar-active' : ''
              }`}
              style={{ clipPath: `inset(0 ${100 - progressPercent}% 0 0)` }}
            />
          </div>
        ) : null}
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        {submittedSnapshot ? (
          <SurveySuccessView
            submittedData={submittedSnapshot}
            onReset={handleReset}
          />
        ) : (
          <div className="space-y-8">
            <SurveyIntro />

            <form
              noValidate
              onSubmit={handleSubmit}
              className="space-y-6"
              aria-label="კვლევის კითხვარი"
            >
              {/* Q1: 1-5 Rating */}
              <QuestionBlock
                id="field-q1"
                index={SURVEY_QUESTIONS.q1.index}
                title={SURVEY_QUESTIONS.q1.title}
                error={errors.q1}
              >
                <div className="grid grid-cols-5 gap-2.5 sm:gap-3">
                  {SURVEY_QUESTIONS.q1.scale.map((num) => {
                    const selected = form.q1 === num;
                    return (
                      <button
                        key={num}
                        type="button"
                        aria-pressed={selected}
                        aria-label={`შეფასება ${num}`}
                        onClick={() => {
                          setForm((prev) => ({ ...prev, q1: num }));
                          clearFieldError('q1');
                        }}
                        className={`flex min-h-[52px] cursor-pointer items-center justify-center rounded-lg border font-mono text-lg font-semibold tabular-nums transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                          selected
                            ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                            : 'border-slate-800 bg-[#0F1522] text-slate-300 hover:border-slate-700 hover:bg-[#131B2B] hover:text-slate-100'
                        }`}
                      >
                        {num}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-2.5 flex items-center justify-between text-xs text-slate-400 sm:text-sm">
                  <span>1 — „{SURVEY_QUESTIONS.q1.minLabel}“</span>
                  <span>5 — „{SURVEY_QUESTIONS.q1.maxLabel}“</span>
                </div>
              </QuestionBlock>

              {/* Q2: Status + conditional "სხვა" input */}
              <QuestionBlock
                id="field-q2"
                index={SURVEY_QUESTIONS.q2.index}
                title={SURVEY_QUESTIONS.q2.title}
                error={errors.q2}
              >
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {SURVEY_QUESTIONS.q2.options.map((option) => (
                    <SingleChoiceCard
                      key={option}
                      name="q2"
                      option={option}
                      selected={form.q2 === option}
                      onSelect={(value) => {
                        setForm((prev) => ({
                          ...prev,
                          q2: value,
                          q2Other: value === 'სხვა' ? prev.q2Other : '',
                        }));
                        clearFieldError('q2');
                      }}
                    />
                  ))}
                </div>
                {form.q2 === 'სხვა' ? (
                  <div className="mt-3.5">
                    <label htmlFor="q2-other" className="sr-only">
                      სხვა სტატუსი (არასავალდებულო)
                    </label>
                    <input
                      id="q2-other"
                      type="text"
                      maxLength={300}
                      value={form.q2Other}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, q2Other: e.target.value }))
                      }
                      placeholder="დააზუსტეთ თქვენი სტატუსი (არასავალდებულო)..."
                      className="w-full rounded-lg border border-slate-700 bg-[#07090E] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
                    />
                  </div>
                ) : null}
              </QuestionBlock>

              {/* Q3: Search history */}
              <QuestionBlock
                id="field-q3"
                index={SURVEY_QUESTIONS.q3.index}
                title={SURVEY_QUESTIONS.q3.title}
                error={errors.q3}
              >
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {SURVEY_QUESTIONS.q3.options.map((option) => (
                    <SingleChoiceCard
                      key={option}
                      name="q3"
                      option={option}
                      selected={form.q3 === option}
                      onSelect={(value) => {
                        setForm((prev) => ({ ...prev, q3: value }));
                        clearFieldError('q3');
                      }}
                    />
                  ))}
                </div>
              </QuestionBlock>

              {/* Q4: Sources multi-select + conditional "სხვა" input */}
              <QuestionBlock
                id="field-q4"
                index={SURVEY_QUESTIONS.q4.index}
                title={SURVEY_QUESTIONS.q4.title}
                helper={SURVEY_QUESTIONS.q4.helper}
                error={errors.q4}
              >
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {SURVEY_QUESTIONS.q4.options.map((option) => (
                    <MultiChoiceCard
                      key={option}
                      option={option}
                      checked={form.q4.includes(option)}
                      onToggle={(value) => toggleMultiOption('q4', value)}
                    />
                  ))}
                </div>
                {form.q4.includes('სხვა') ? (
                  <div className="mt-3.5">
                    <label htmlFor="q4-other" className="sr-only">
                      სხვა წყარო (არასავალდებულო)
                    </label>
                    <input
                      id="q4-other"
                      type="text"
                      maxLength={300}
                      value={form.q4Other}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, q4Other: e.target.value }))
                      }
                      placeholder="მიუთითეთ სხვა წყარო (არასავალდებულო)..."
                      className="w-full rounded-lg border border-slate-700 bg-[#07090E] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
                    />
                  </div>
                ) : null}
              </QuestionBlock>

              {/* Q5: Challenges multi-select + conditional "სხვა" input */}
              <QuestionBlock
                id="field-q5"
                index={SURVEY_QUESTIONS.q5.index}
                title={SURVEY_QUESTIONS.q5.title}
                helper={SURVEY_QUESTIONS.q5.helper}
                error={errors.q5}
              >
                <div className="grid gap-2.5">
                  {SURVEY_QUESTIONS.q5.options.map((option) => (
                    <MultiChoiceCard
                      key={option}
                      option={option}
                      checked={form.q5.includes(option)}
                      onToggle={(value) => toggleMultiOption('q5', value)}
                    />
                  ))}
                </div>
                {form.q5.includes('სხვა') ? (
                  <div className="mt-3.5">
                    <label htmlFor="q5-other" className="sr-only">
                      სხვა სირთულე (არასავალდებულო)
                    </label>
                    <input
                      id="q5-other"
                      type="text"
                      maxLength={300}
                      value={form.q5Other}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, q5Other: e.target.value }))
                      }
                      placeholder="აღწერეთ სხვა სირთულე (არასავალდებულო)..."
                      className="w-full rounded-lg border border-slate-700 bg-[#07090E] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
                    />
                  </div>
                ) : null}
              </QuestionBlock>

              {/* Q6: Desired features multi-select */}
              <QuestionBlock
                id="field-q6"
                index={SURVEY_QUESTIONS.q6.index}
                title={SURVEY_QUESTIONS.q6.title}
                helper={SURVEY_QUESTIONS.q6.helper}
                error={errors.q6}
              >
                <div className="grid gap-2.5">
                  {SURVEY_QUESTIONS.q6.options.map((option) => (
                    <MultiChoiceCard
                      key={option}
                      option={option}
                      checked={form.q6.includes(option)}
                      onToggle={(value) => toggleMultiOption('q6', value)}
                    />
                  ))}
                </div>
              </QuestionBlock>

              {/* Q7: Likelihood of using Georgian AI platform */}
              <QuestionBlock
                id="field-q7"
                index={SURVEY_QUESTIONS.q7.index}
                title={SURVEY_QUESTIONS.q7.title}
                error={errors.q7}
              >
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {SURVEY_QUESTIONS.q7.options.map((option) => (
                    <SingleChoiceCard
                      key={option}
                      name="q7"
                      option={option}
                      selected={form.q7 === option}
                      onSelect={(value) => {
                        setForm((prev) => ({ ...prev, q7: value }));
                        clearFieldError('q7');
                      }}
                    />
                  ))}
                </div>
              </QuestionBlock>

              {/* Q8: Optional open feedback */}
              <QuestionBlock
                id="field-q8"
                index={SURVEY_QUESTIONS.q8.index}
                title={SURVEY_QUESTIONS.q8.title}
                required={false}
              >
                <label htmlFor="q8-textarea" className="sr-only">
                  {SURVEY_QUESTIONS.q8.title}
                </label>
                <textarea
                  id="q8-textarea"
                  rows={4}
                  maxLength={2000}
                  value={form.q8}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, q8: e.target.value }))
                  }
                  placeholder={SURVEY_QUESTIONS.q8.placeholder}
                  className="w-full resize-y rounded-lg border border-slate-800 bg-[#07090E] px-4 py-3 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25 sm:text-[15px]"
                />
              </QuestionBlock>

              {/* Optional Email & Required Consent */}
              <section
                aria-label="კონტაქტი და თანხმობა"
                className="space-y-6 rounded-xl border border-slate-800/90 bg-[#0B101B] p-6 sm:p-8"
              >
                <div id="field-email" className="scroll-mt-20">
                  <label
                    htmlFor="survey-email"
                    className="block text-sm font-medium leading-relaxed text-slate-200 sm:text-[15px]"
                  >
                    {SURVEY_QUESTIONS.email.label}
                  </label>
                  <input
                    id="survey-email"
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    value={form.email}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, email: e.target.value }));
                      clearFieldError('email');
                    }}
                    placeholder={SURVEY_QUESTIONS.email.placeholder}
                    className={`mt-2.5 w-full rounded-lg border bg-[#07090E] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 ${
                      errors.email
                        ? 'border-rose-500/80 focus:border-rose-400 focus:ring-rose-400/25'
                        : 'border-slate-800 focus:border-cyan-400 focus:ring-cyan-400/25'
                    }`}
                  />
                  {errors.email ? (
                    <div
                      role="alert"
                      className="mt-2.5 flex items-center gap-2 text-sm font-medium text-rose-400"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{errors.email}</span>
                    </div>
                  ) : null}
                </div>

                <div
                  id="field-consent"
                  className="scroll-mt-20 border-t border-slate-800/80 pt-6"
                >
                  <label
                    className={`group flex min-h-[48px] cursor-pointer items-start gap-3.5 rounded-lg border p-4 transition-colors duration-150 ${
                      errors.consent
                        ? 'border-rose-500/70 bg-rose-500/5'
                        : form.consent
                          ? 'border-cyan-500/70 bg-cyan-500/10'
                          : 'border-slate-800 bg-[#0F1522] hover:border-slate-700'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={form.consent}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, consent: e.target.checked }));
                        clearFieldError('consent');
                      }}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors duration-150 ${
                        form.consent
                          ? 'border-cyan-400 bg-cyan-500 text-slate-950'
                          : 'border-slate-600 bg-[#07090E] text-transparent group-hover:border-slate-500'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5 stroke-[2.75]" />
                    </span>
                    <span className="text-sm leading-relaxed text-slate-200 sm:text-[15px]">
                      {SURVEY_QUESTIONS.consent.label}
                      <span className="ml-1.5 text-cyan-400" aria-hidden="true">
                        *
                      </span>
                    </span>
                  </label>
                  {errors.consent ? (
                    <div
                      role="alert"
                      className="mt-2.5 flex items-center gap-2 text-sm font-medium text-rose-400"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{errors.consent}</span>
                    </div>
                  ) : null}
                </div>

                {submitError ? (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-lg border border-rose-500/60 bg-rose-500/10 p-4 text-sm text-rose-200"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                    <span>{submitError}</span>
                  </div>
                ) : null}

                {Object.keys(errors).length > 0 && !submitError ? (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-lg border border-amber-500/50 bg-amber-500/10 p-4 text-sm text-amber-200"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                    <span>
                      გთხოვთ, შეავსოთ ყველა სავალდებულო ველი გაგზავნამდე.
                    </span>
                  </div>
                ) : null}

                <div className="flex flex-col items-stretch justify-between gap-4 border-t border-slate-800/80 pt-6 sm:flex-row sm:items-center">
                  <p className="font-mono text-xs text-slate-400 tabular-nums">
                    სავალდებულო კითხვები: {completedRequiredCount} / 7
                  </p>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2.5 whitespace-nowrap rounded-lg bg-cyan-500 px-7 py-3 text-sm font-semibold text-slate-950 transition-colors duration-150 hover:bg-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                        <span>იგზავნება...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>პასუხების გაგზავნა</span>
                      </>
                    )}
                  </button>
                </div>
              </section>
            </form>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-800/80 py-6">
        <div className="mx-auto flex max-w-4xl flex-col items-start justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6">
          <span>Exoplanet Explorer · კვლევითი გამოკითხვა</span>
          <a
            href={INTRO_COPY.projectUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-400 transition-colors hover:text-cyan-300"
          >
            NASA Exoplanet Archive
          </a>
        </div>
      </footer>
    </div>
  );
}
