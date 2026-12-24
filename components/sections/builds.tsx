import { ArrowUpRight } from "lucide-react";
import { moreBuilds } from "@/lib/portfolio";

export function Builds() {
  return (
    <section id="builds" aria-labelledby="builds-title" className="relative border-t border-line py-24 md:py-32">
      <div className="shell">
        <h2 id="builds-title" className="wide text-title">
          More builds
        </h2>
        <div className="mt-12 md:mt-16">
          {moreBuilds.map((g) => (
            <div key={g.group} className="grid gap-x-12 gap-y-8 border-t border-line py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
              <h3 className="wide text-2xl">{g.group}</h3>
              <ul className="grid gap-x-12 gap-y-9 sm:grid-cols-2">
                {g.items.map((b) => (
                  <li key={b.name}>
                    <h4 className="text-lg font-semibold text-violet-lit">{b.name}</h4>
                    <p className="mt-1.5 max-w-[32rem]">{b.text}</p>
                    <p className="mt-1 flex flex-wrap gap-x-6">
                      <a href={b.repo} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center gap-1">
                        Code<span className="sr-only"> for {b.name}</span> <ArrowUpRight size={17} aria-hidden />
                      </a>
                      {b.live && (
                        <a href={b.live} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center gap-1">
                          Live site<span className="sr-only"> for {b.name}</span> <ArrowUpRight size={17} aria-hidden />
                        </a>
                      )}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
