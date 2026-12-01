import { SeasonalEasterEgg } from '@/components/seasonal/SeasonalAccents';
import type { Dictionary } from '@/lib/i18n/types';

export default function FeaturesSection({ copy }: { copy: Dictionary['home']['features'] }) {
  return (
    <section id="features" className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-8">
      <div className="relative border-t border-white/10 pt-14 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <SeasonalEasterEgg variant="sky" className="absolute -top-3 right-6 z-20" />
        <div className="lg:col-span-4">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {copy.heading}
          </h2>
        </div>

        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8">
          {copy.items.map((item) => (
            <div key={item.title} className="space-y-2">
              <h3 className="text-base font-bold text-white">{item.title}</h3>
              <p className="text-sm leading-relaxed text-zinc-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-16 border-t border-white/10 pt-12">
        <h3 className="text-sm font-semibold text-zinc-400 mb-6">{copy.stepsHeading}</h3>
        <ol className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {copy.steps.map((step, index) => (
            <li key={step.title} className="space-y-1.5">
              <p className="text-sm font-bold text-white">
                <span className="mr-2 font-mono text-xs text-zinc-500">{index + 1}.</span>
                {step.title}
              </p>
              <p className="text-sm leading-relaxed text-zinc-400">{step.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
