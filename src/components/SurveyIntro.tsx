import { ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { INTRO_COPY } from '../data/surveyConfig';

export function SurveyIntro() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section aria-labelledby="survey-title" className="space-y-8">
      <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#0B101B]">
        <div className="relative aspect-video max-h-[340px] w-full overflow-hidden bg-[#07090E]">
          {!imgFailed ? (
            <img
              src="/src/assets/images/exoplanet_transit_hero_1795881584326.jpg"
              alt="ეგზოპლანეტის ტრანზიტი ვარსკვლავის წინ"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#07090E] via-[#0E172A] to-[#07090E]"
            >
              <div className="h-32 w-32 rounded-full border border-cyan-500/30 bg-amber-100/10" />
            </div>
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0B101B] via-[#0B101B]/45 to-transparent"
          />
        </div>

        <div className="relative -mt-14 px-6 pb-8 sm:px-10 sm:pb-10">
          <div className="mb-4">
            <a
              href={INTRO_COPY.projectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md border border-slate-700/80 bg-[#0F1623]/95 px-3 py-1.5 text-xs font-medium text-cyan-300 transition-colors duration-150 hover:border-cyan-500/60 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <span>{INTRO_COPY.projectBadge}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>

          <h1
            id="survey-title"
            className="max-w-3xl text-balance text-2xl font-bold tracking-tight text-slate-50 sm:text-4xl"
          >
            {INTRO_COPY.title}
          </h1>

          <div className="mt-8 border-t border-slate-800/90 pt-6">
            <h2 className="text-lg font-semibold text-slate-100 sm:text-xl">
              {INTRO_COPY.subtitle}
            </h2>

            <div className="mt-4 max-w-[70ch] space-y-4 text-[15px] leading-[1.75] text-slate-300 sm:text-base">
              {INTRO_COPY.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-7 grid gap-3 border-t border-slate-800/80 pt-6 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-800 bg-[#0D131F] p-4 text-sm leading-relaxed text-slate-300">
                {INTRO_COPY.durationBadge}
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0D131F] p-4 text-sm leading-relaxed text-slate-300">
                {INTRO_COPY.privacyBadge}
              </div>
            </div>

            <p className="mt-6 text-sm font-medium text-cyan-300 sm:text-base">
              {INTRO_COPY.thankYouNote}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
