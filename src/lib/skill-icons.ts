import type { IconType } from "@icons-pack/react-simple-icons"
import {
  ClawdIcon,
  JavaIcon,
  CodexIcon,
  type CustomBrandIconProps,
} from "@/components/icons/custom-brand-icons"
import {
  SiAndroid,
  SiC,
  SiCplusplus,
  SiCss,
  SiCursor,
  SiDocker,
  SiFastapi,
  SiFigma,
  SiGit,
  SiHtml5,
  SiJavascript,
  SiKotlin,
  SiLangchain,
  SiLanggraph,
  SiMysql,
  SiNextdotjs,
  SiNodedotjs,
  SiNumpy,
  SiPandas,
  SiPostgresql,
  SiPython,
  SiPytorch,
  SiReact,
  SiScikitlearn,
  SiShadcnui,
  SiSpringboot,
  SiSqlite,
  SiTailwindcss,
  SiTypescript,
  SiVite,
  SiVuedotjs,
} from "@icons-pack/react-simple-icons"
import {
  BookOpen,
  Bot,
  Brain,
  BrainCircuit,
  ChartColumn,
  Clock,
  FileSpreadsheet,
  Layers,
  MessageSquareText,
  Network,
  Puzzle,
  ScanEye,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Speech,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react"

type BrandIcon = IconType | ((props: CustomBrandIconProps) => React.JSX.Element)

export type SkillIconDescriptor =
  | {
      kind: "brand"
      Icon: BrandIcon
      color: string
      useCurrentColor?: boolean
    }
  | {
      kind: "lucide"
      Icon: LucideIcon
    }

const brand = (
  Icon: BrandIcon,
  color: string,
  useCurrentColor = false,
): SkillIconDescriptor => ({
  kind: "brand",
  Icon,
  color,
  useCurrentColor,
})

const lucide = (Icon: LucideIcon): SkillIconDescriptor => ({
  kind: "lucide",
  Icon,
})

export const skillIcons: Record<string, SkillIconDescriptor> = {
  Python: brand(SiPython, "#3776AB"),
  TypeScript: brand(SiTypescript, "#3178C6"),
  JavaScript: brand(SiJavascript, "#F7DF1E"),
  C: brand(SiC, "#A8B9CC"),
  "C++": brand(SiCplusplus, "#00599C"),
  HTML: brand(SiHtml5, "#E34F26"),
  CSS: brand(SiCss, "#663399"),
  Android: brand(SiAndroid, "#3DDC84"),
  Kotlin: brand(SiKotlin, "#7F52FF"),
  Java: brand(JavaIcon, "#5382A1"),
  React: brand(SiReact, "#61DAFB"),
  Vite: brand(SiVite, "#646CFF"),
  "Vue.js": brand(SiVuedotjs, "#4FC08D"),
  "Node.js": brand(SiNodedotjs, "#5FA04E"),
  "Next.js": brand(SiNextdotjs, "#000000", true),
  "Tailwind CSS": brand(SiTailwindcss, "#06B6D4"),
  "Shadcn/ui": brand(SiShadcnui, "#000000", true),
  Figma: brand(SiFigma, "#F24E1E"),
  Tableau: lucide(ChartColumn),
  "Microsoft Office": lucide(FileSpreadsheet),
  Git: brand(SiGit, "#F05032"),
  Docker: brand(SiDocker, "#2496ED"),
  FastAPI: brand(SiFastapi, "#009688"),
  PostgreSQL: brand(SiPostgresql, "#4169E1"),
  MySQL: brand(SiMysql, "#4479A1"),
  SQLite: brand(SiSqlite, "#003B57", true),
  PyTorch: brand(SiPytorch, "#EE4C2C"),
  Pandas: brand(SiPandas, "#150458", true),
  NumPy: brand(SiNumpy, "#013243", true),
  "Scikit-learn": brand(SiScikitlearn, "#F7931E"),
  Cursor: brand(SiCursor, "#000000", true),
  "Claude Code": brand(ClawdIcon, "#D97757"),
  Codex: brand(CodexIcon, "#000000", true),
  LangChain: brand(SiLangchain, "#1C3C3C", true),
  LangGraph: brand(SiLanggraph, "#1C3C3C", true),
  "Spring Boot": brand(SiSpringboot, "#6DB33F"),
  "Problem Solving": lucide(Puzzle),
  "Team Collaboration": lucide(Users),
  Responsibility: lucide(ShieldCheck),
  Adaptability: lucide(Shuffle),
  "Time Management": lucide(Clock),
  "Eager to Learn": lucide(BookOpen),
  "Fast Learner": lucide(Zap),
  "Critical Thinking": lucide(Brain),
  "Computer Vision": lucide(ScanEye),
  "Large Language Models": lucide(MessageSquareText),
  "Generative AI": lucide(Sparkles),
  "Deep Learning": lucide(Network),
  "Natural Language Processing": lucide(Speech),
  "Machine Learning": lucide(BrainCircuit),
  "AI Full Stack Development": lucide(Layers),
  "Agentic AI": lucide(Bot),
}

export function getSkillIcon(name: string): SkillIconDescriptor | undefined {
  return skillIcons[name]
}
