import { getRepos } from "@/lib/github";
import { profile } from "@/lib/portfolio";
import { RepoSlider } from "./repo-slider";

/** Loads on the server, so visitors never call GitHub themselves. */
export async function Repositories() {
  const repos = await getRepos();
  return (
    <section id="github" aria-labelledby="github-title" className="relative overflow-hidden border-t border-line py-24 md:py-32">
      <div className="shell">
        <h2 id="github-title" className="wide text-title">
          Everything on GitHub
        </h2>
        <p className="mt-5 max-w-[36rem] text-lead text-soft">
          All {repos.length} public repositories, latest work first. This list updates itself from{" "}
          <a href={profile.github} target="_blank" rel="noopener noreferrer" className="link text-text">
            Umar&apos;s GitHub
          </a>
          .
        </p>
      </div>
      <RepoSlider repos={repos} />
    </section>
  );
}
