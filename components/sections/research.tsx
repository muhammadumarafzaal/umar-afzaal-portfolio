import { ArrowUpRight } from "lucide-react";
import { finalYearProject, research, type Study } from "@/lib/portfolio";

function Links({ study: s }: { study: Study }) {
  const links = [
    ["Read the report", s.report],
    ["Code", s.repo],
  ].filter((l): l is [string, string] => Boolean(l[1]));
  if (!links.length) return null;
  return (
    <p className="mt-3 flex flex-wrap gap-x-6">
      {links.map(([label, href]) => (
        <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center gap-1">
          {label}
          <span className="sr-only">: {s.title}</span> <ArrowUpRight size={17} aria-hidden />
        </a>
      ))}
    </p>
  );
}

export function Research() {
  const fyp = finalYearProject;
  return (
    <section id="research" aria-labelledby="research-title" className="relative border-t border-line bg-deep py-24 md:py-32">
      <div className="shell">
        <h2 id="research-title" className="wide text-title">
          Research
        </h2>
        <article className="relative mt-12 overflow-hidden rounded-panel border border-line bg-raised p-6 sm:p-10 md:mt-16">
          <div aria-hidden className="absolute -right-40 -top-40 size-[34rem] rounded-full bg-[radial-gradient(closest-side,rgb(55_230_245/0.16),transparent)]" />
          <div className="relative grid gap-x-12 gap-y-4 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div>
              <h3 className="wide text-name">{fyp.title}</h3>
              <p className="mt-2 font-medium text-cyan">{fyp.kind}</p>
            </div>
            <div className="text-lead">
              <p>{fyp.text}</p>
              <Links study={fyp} />
            </div>
          </div>
        </article>
        <ul className="mt-14 grid gap-x-12 gap-y-12 lg:grid-cols-3">
          {research.map((s) => (
            <li key={s.title}>
              <h3 className="wide text-2xl leading-[1.12]!">{s.title}</h3>
              <p className="mt-2 font-medium text-violet-lit">{s.kind}</p>
              <p className="mt-4 max-w-[34rem]">{s.text}</p>
              <Links study={s} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
