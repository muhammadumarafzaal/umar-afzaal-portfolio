import { Download } from "lucide-react";
import { education, experience, profile, skills } from "@/lib/portfolio";

export function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="relative border-t border-line bg-deep py-24 md:py-32">
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="experience-title" className="wide text-title">
            Experience
          </h2>
          <a href={profile.cv} download className="btn btn-quiet">
            Download CV <Download size={18} aria-hidden />
          </a>
        </div>
        <ol className="mt-12 md:mt-16">
          {experience.map((job) => (
            <li key={job.company} className="grid gap-x-12 gap-y-5 border-t border-line py-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              <div>
                <h3 className="wide text-2xl">{job.company}</h3>
                <p className="mt-2 text-lead text-lavender">{job.role}</p>
                <p className="mt-1 text-soft">{job.period}</p>
              </div>
              <ul className="space-y-2.5 text-lead">
                {job.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </li>
          ))}
          <li className="grid gap-x-12 gap-y-5 border-y border-line py-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <h3 className="wide text-2xl">Education</h3>
            <div className="text-lead">
              <p>{education.degree}</p>
              <p className="mt-1 text-soft">{education.school}</p>
            </div>
          </li>
        </ol>

        <h2 className="wide mt-24 text-title">Toolkit</h2>
        <dl className="mt-10 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {skills.map((s) => (
            <div key={s.group}>
              <dt className="text-lg font-semibold text-violet-lit">{s.group}</dt>
              <dd className="mt-2 text-lead">{s.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
