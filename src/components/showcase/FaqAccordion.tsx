'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '@/lib/faq-data';
import type { Dictionary, Locale } from '@/lib/i18n/types';

export default function FaqAccordion({
  locale,
  copy,
}: {
  locale: Locale;
  copy: Dictionary['home']['faq'];
}) {
  const items = FAQ_ITEMS[locale];
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-8">
      <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white mb-8">
        {copy.heading}
      </h2>

      <div className="divide-y divide-white/10 border-y border-white/10">
        {items.map((item, index) => {
          const isOpen = openIndex === index;
          const panelId = `faq-panel-${locale}-${index}`;
          return (
            <div key={item.question}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="flex w-full items-center justify-between gap-4 py-5 text-left text-sm sm:text-base font-semibold text-white cursor-pointer hover:text-zinc-200 transition-colors"
              >
                <span>{item.question}</span>
                <ChevronDown
                  className={`size-4 shrink-0 text-zinc-400 transition-transform ${
                    isOpen ? 'rotate-180 text-white' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <div id={panelId} className="pb-5 text-sm leading-relaxed text-zinc-400">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
