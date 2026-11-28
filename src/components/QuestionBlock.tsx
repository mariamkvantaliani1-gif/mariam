import { AlertCircle, Check } from 'lucide-react';
import type { ReactNode } from 'react';

interface QuestionBlockProps {
  id: string;
  index: string;
  title: string;
  required?: boolean;
  helper?: string;
  error?: string;
  children: ReactNode;
}

export function QuestionBlock({
  id,
  index,
  title,
  required = true,
  helper,
  error,
  children,
}: QuestionBlockProps) {
  return (
    <fieldset
      id={id}
      className={`scroll-mt-20 rounded-xl border bg-[#0B101B] p-6 transition-colors duration-150 sm:p-8 ${
        error ? 'border-rose-500/70' : 'border-slate-800/90'
      }`}
    >
      <div className="flex items-start gap-3.5">
        <span className="mt-0.5 inline-flex h-7 min-w-[2.1rem] shrink-0 items-center justify-center rounded-md border border-slate-800 bg-[#07090E] px-1.5 font-mono text-xs font-medium text-cyan-400 tabular-nums">
          {index}
        </span>
        <div className="min-w-0 flex-1">
          <legend className="text-base font-semibold leading-snug text-slate-100 sm:text-lg">
            {title}
            {required ? (
              <span className="ml-1.5 text-cyan-400" aria-hidden="true">
                *
              </span>
            ) : null}
          </legend>
          {helper ? (
            <p className="mt-1.5 text-xs text-slate-400 sm:text-sm">{helper}</p>
          ) : null}
        </div>
      </div>

      <div className="mt-5">{children}</div>

      {error ? (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2 text-sm font-medium text-rose-400"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}
    </fieldset>
  );
}

interface SingleChoiceCardProps {
  name: string;
  option: string;
  selected: boolean;
  onSelect: (value: string) => void;
}

export function SingleChoiceCard({
  name,
  option,
  selected,
  onSelect,
}: SingleChoiceCardProps) {
  return (
    <label
      className={`group flex min-h-[48px] cursor-pointer items-center gap-3.5 rounded-lg border px-4 py-3 text-sm transition-colors duration-150 sm:text-[15px] ${
        selected
          ? 'border-cyan-500/80 bg-cyan-500/10 text-slate-50'
          : 'border-slate-800 bg-[#0F1522] text-slate-300 hover:border-slate-700 hover:bg-[#131B2B] hover:text-slate-100'
      }`}
    >
      <input
        type="radio"
        name={name}
        value={option}
        checked={selected}
        onChange={() => onSelect(option)}
        className="sr-only"
      />
      <span
        aria-hidden="true"
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-150 ${
          selected
            ? 'border-cyan-400 bg-cyan-500/20'
            : 'border-slate-600 bg-[#07090E] group-hover:border-slate-500'
        }`}
      >
        {selected ? <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" /> : null}
      </span>
      <span className="leading-snug">{option}</span>
    </label>
  );
}

interface MultiChoiceCardProps {
  option: string;
  checked: boolean;
  onToggle: (value: string) => void;
}

export function MultiChoiceCard({
  option,
  checked,
  onToggle,
}: MultiChoiceCardProps) {
  return (
    <label
      className={`group flex min-h-[48px] cursor-pointer items-center gap-3.5 rounded-lg border px-4 py-3 text-sm transition-colors duration-150 sm:text-[15px] ${
        checked
          ? 'border-cyan-500/80 bg-cyan-500/10 text-slate-50'
          : 'border-slate-800 bg-[#0F1522] text-slate-300 hover:border-slate-700 hover:bg-[#131B2B] hover:text-slate-100'
      }`}
    >
      <input
        type="checkbox"
        value={option}
        checked={checked}
        onChange={() => onToggle(option)}
        className="sr-only"
      />
      <span
        aria-hidden="true"
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors duration-150 ${
          checked
            ? 'border-cyan-400 bg-cyan-500 text-slate-950'
            : 'border-slate-600 bg-[#07090E] text-transparent group-hover:border-slate-500'
        }`}
      >
        <Check className="h-3.5 w-3.5 stroke-[2.75]" />
      </span>
      <span className="leading-snug">{option}</span>
    </label>
  );
}
