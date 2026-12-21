import { sectionEnterClass } from "@/lib/section-motion"
import { cn } from "@/lib/utils"

export function Bio() {
  return (
    <section className={cn("py-12", sectionEnterClass("delay-75"))}>
      <h2 className="text-3xl font-bold mb-6">Biography</h2>
      <div className="prose dark:prose-invert">
        <div>
          I am SO "Felix" Chun Ning, an AI Software Engineer and graduate of the B.Eng. in Artificial Intelligence 
          programme at The Chinese University of Hong Kong. Originally from Shenzhen and now based in Hong Kong, I 
          build applied AI systems and full-stack software—focusing on Computer Vision, Large Language Models (LLMs), 
          and data-driven tools. I am passionate about exploring emerging technologies and turning ideas into reliable 
          products. Since December 2026, I have been a full-time Technical Officer at the Hong Kong Productivity Council, following a traineeship there that began in September 2026. Beyond engineering, I am an avid gamer and enjoy staying active through badminton and cycling.
        </div>
      </div>
    </section>
  );
}
