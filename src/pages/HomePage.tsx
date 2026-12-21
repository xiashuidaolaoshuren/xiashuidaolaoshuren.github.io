import { Hero } from "@/components/sections/Hero";
import { Bio } from "@/components/sections/Bio";
import { Education } from "@/components/sections/Education";
import {Job_experience} from "@/components/sections/Job_experience";
import { Skills } from "@/components/sections/Skills";
import { ExperiencesMap } from "@/components/ExperiencesMap";
import { sectionEnterClass } from "@/lib/section-motion";
import { cn, pageContentShellClassName } from "@/lib/utils";

export function HomePage() {
  return (
    <div className={pageContentShellClassName}>
      <Hero />
      <div id="bio"><Bio /></div>
      <div id="education"><Education /></div>
      <div id="job_experience"><Job_experience /></div>
      <section id="locations" className={cn("py-12", sectionEnterClass("delay-200"))}>
        <h2 className="text-3xl font-bold mb-6">Where I Studied &amp; Worked</h2>
        <ExperiencesMap />
      </section>
      <div id="skills"><Skills /></div>
    </div>
  );
}
