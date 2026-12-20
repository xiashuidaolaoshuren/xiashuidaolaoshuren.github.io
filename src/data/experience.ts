/**
 * Experience entries for Job Experience and Education sections.
 * Cards link to /experience/:id; detail pages use institutionOverview, contributionsContent, location, and url.
 */

import type { ContentBlock } from "@/types/content-blocks";

export type ExperienceKind = "job" | "education";

export type ExperienceEngagement = "Full-time" | "Part-time" | "Internship";

export interface ExperienceLocation {
  /** Full address shown under “Location” on the detail page. */
  address: string;
  /**
   * Optional Google Maps Embed `q` when text search works better than coordinates
   * (e.g. institution name with correct casing).
   */
  mapQuery?: string;
  /**
   * Pin coordinates in WGS-84 (the system OpenStreetMap and Google use).
   * Do not copy GCJ-02 values from Amap or Baidu for mainland addresses; convert them first.
   */
  lat?: number;
  lng?: number;
  /** Map zoom level for Google Embed API (default 15 on the detail page). */
  zoom?: number;
}

/** Resolves the `q` parameter for Google Maps Embed API. */
export function resolveMapEmbedQuery(location: ExperienceLocation): string {
  if (location.mapQuery) return location.mapQuery;
  if (location.lat != null && location.lng != null) {
    return `${location.lat},${location.lng}`;
  }
  return location.address;
}

export interface ExperienceGalleryItem {
  /** Path under `public/` (e.g. `/images/tmms-1.jpg`). */
  src: string;
  alt: string;
  caption?: string;
}

/** One role held at an organization; used when an entry covers several roles. */
export interface ExperienceRole {
  title: string;
  time: string;
  /** Start month, "YYYY-MM". Used by the experience timeline chart. */
  start: string;
  /** End month, "YYYY-MM". Omit when the role is still current. */
  end?: string;
  engagement: ExperienceEngagement;
}

export interface ExperienceItem {
  id: string;
  kind: ExperienceKind;
  title: string;
  organization: string;
  /** Short name shown on the experience timeline chart. Defaults to `organization`. */
  shortLabel?: string;
  time: string;
  engagement: ExperienceEngagement;
  /** Start month, "YYYY-MM". Used by the experience timeline chart. */
  start: string;
  /** End month, "YYYY-MM". Omit when the entry is still current. */
  end?: string;
  /**
   * Optional role history at the same organization, newest first.
   * When set, the card shows the earlier role and the detail page shows a timeline.
   */
  roles?: ExperienceRole[];
  /**
   * Neutral, third-person context about the organization (sector, reputation, programmes).
   * Shown under “About …” on the detail page and on listing cards unless `cardSummary` is set.
   * Use a blank line between paragraphs; each block is rendered as its own `<p>`.
   */
  institutionOverview: string;
  /**
   * Optional short teaser on listing cards (role- or outcome-focused).
   * Falls back to `institutionOverview` with line clamp when omitted.
   */
  cardSummary?: string;
  /** Composable paragraphs and bullet lists for “What I did” on the detail page. */
  contributionsContent?: ContentBlock[];
  emblem?: string;
  /** Institute or organization website (used on detail page). */
  url?: string;
  location?: ExperienceLocation;
  /** Optional institute photos on the detail page gallery. */
  gallery?: ExperienceGalleryItem[];
}

export const JOB_EXPERIENCES: ExperienceItem[] = [
  {
    id: "hkpc",
    kind: "job",
    title: "Technical Officer",
    organization: "Hong Kong Productivity Council",
    shortLabel: "HKPC",
    time: "September 2026 - Present",
    start: "2026-09",
    engagement: "Full-time",
    roles: [
      {
        title: "Technical Officer",
        time: "December 2026 - Present",
        start: "2026-12",
        engagement: "Full-time",
      },
      {
        title: "Programme Trainee",
        time: "September 2026 - December 2026",
        start: "2026-09",
        end: "2026-12",
        engagement: "Part-time",
      },
    ],
    institutionOverview:
      "The Hong Kong Productivity Council (HKPC) is a statutory organisation established in 1967 under the Hong Kong Productivity Council Ordinance. Its mission is to promote productivity excellence for Hong Kong industry, helping enterprises strengthen their competitiveness and sustainable development.\n\nHKPC supports businesses through consultancy, research and development, training, and testing and standards services. Public materials list focus areas including digital transformation, smart mobility, green technology, food technology, GeronTech, and corporate sustainability. HKPC Academy, part of the council since 2004, provides training and professional development, and SME One offers dedicated support for small and medium-sized enterprises.\n\nThe council is governed by a Chairman and council members, and is funded through fee income from its services and government subventions. HKPC is headquartered at the HKPC Building, 78 Tat Chee Avenue, Kowloon, and serves Hong Kong firms in the Greater Bay Area through subsidiaries in Dongguan and Shenzhen.",
    cardSummary:
      "Technical Officer in the APAS Green Transportation Unit, converted from programme trainee—built a 1,000-clip driving benchmark pipeline, React/FastAPI multimodal dashboard, and project server setup.",
    contributionsContent: [
      {
        type: "paragraph",
        text: "I joined the Green Transportation Unit, APAS Division, as a programme trainee in September 2026 and was offered a full-time Technical Officer role from December 2026. I work on a driving copilot project in collaboration with a university partner that uses an LLM-based analyzer to detect driving hazards.",
      },
      {
        type: "paragraph",
        text: "Contributions:",
      },
      {
        type: "bullets",
        items: [
          "Built an automated Python pipeline to collect and process raw datasets from the internet, constructing a benchmark of 1,000 21-second video clips and corresponding frames for university research.",
          "Developed an interactive data dashboard with React and FastAPI to visualize multimodal benchmark data—including camera images, LiDAR data, and map routes—enabling researchers to inspect driving scenarios directly.",
          "Assisted in setting up the server environment for the project.",
        ],
      },
    ],
    emblem: "/images/Emblem_of_HKPC.png",
    url: "https://www.hkpc.org/",
    location: {
      address: "HKPC Building, 78 Tat Chee Avenue, Kowloon, Hong Kong",
      mapQuery:
        "Hong Kong Productivity Council, 78 Tat Chee Avenue, Kowloon, Hong Kong",
      lat: 22.3369,
      lng: 114.1766,
      zoom: 17,
    },
    gallery: [
      {
        src: "/images/hkpc-1.jpg",
        alt: "Exterior of the HKPC Building in Kowloon Tong with the HKPC logo on the facade",
        caption:
          "The HKPC Building in Kowloon Tong—where I work in the Green Transportation Unit. Photo: HKPC, via Wikimedia Commons (CC BY-SA 3.0).",
      },
      {
        src: "/images/hkpc-2.jpg",
        alt: "HKPC Building entrance sign reading Hong Kong Productivity Council, 78 Tat Chee Avenue",
        caption:
          "The entrance sign at 78 Tat Chee Avenue. Photo: Kisr mLeidU, via Wikimedia Commons (CC BY-SA 4.0).",
      },
      {
        src: "/images/hkpc-3.jpg",
        alt: "Exhibition hall inside the HKPC Building showcasing smart city and robotics technology",
        caption:
          "An exhibition floor inside the HKPC Building showcasing smart city and robotics technology. Photo: Kisr mLeidU, via Wikimedia Commons (CC BY-SA 4.0).",
      },
      {
        src: "/images/hkpc-4.jpg",
        alt: "Three people giving thumbs-up in front of the Inno Space area at HKPC, with the two teammates' faces blurred",
        caption:
          "Wrapping up my traineeship, with two teammates (faces blurred for privacy) in front of Inno Space.",
      },
    ],
  },
  {
    id: "gekko-2026",
    kind: "job",
    title: "Software Engineer Intern",
    organization: "Gekko Artificial Intelligence Limited",
    shortLabel: "Gekko",
    time: "June 2026 - July 2026",
    start: "2026-06",
    end: "2026-07",
    engagement: "Internship",
    institutionOverview:
      "Gekko Lab (Gekko Artificial Intelligence Limited) is a Hong Kong-based legal technology and data analytics company founded in 2016. It builds AI-powered research and automation tools for corporate lawyers, financial professionals, regulators, and enterprise teams focused on capital markets.\n\nPublic materials position Gekko as an AI-powered legal research engine and capital markets database. Core offerings include GekkoSearch (filing search across Hong Kong, mainland China, Singapore, and US listed-company disclosures), Market Eye (deep-dive Hong Kong corporate actions and IPO-related datasets), and GekkoGraph (knowledge-graph network analytics for entity relationships). The company also offers enterprise-grade document vetting and customised data automation for legal and compliance workflows.\n\nGekko reports adoption by 1,000+ legal and finance professionals and highlights trust from international law firms and financial regulators. Its data coverage spans 10M+ filings across four markets with decades of historical depth, and the company holds ISO 27001 and ISO 9001 certifications. Free market-overview resources (HK IPO, M&A, ESG) are published on its website.",
    cardSummary:
      "Infrastructure and evaluation internship—air-gapped Ubuntu Pro deployment, SMTP relay setup, Teams Bot API rate-limit experiments, and SLA performance testing for HKEX LARA.",
    contributionsContent: [
      {
        type: "paragraph",
        text: "Over about six weeks I worked on infrastructure and software engineering tasks spanning enterprise deployment, service integration, API evaluation, and SLA performance testing—often researching unfamiliar tools independently and turning findings into documentation the team could reuse.",
      },
      {
        type: "paragraph",
        text: "Focus areas:",
      },
      {
        type: "bullets",
        items: [
          "Linux / Ubuntu environments and air-gapped enterprise deployment workflows",
          "SMTP and SMTP-relay service configuration",
          "API rate-limit evaluation (Microsoft Teams Bot APIs)",
          "SLA-oriented performance testing and metrics analysis",
        ],
      },
      {
        type: "paragraph",
        text: "Contributions:",
      },
      {
        type: "bullets",
        items: [
          "Explored Ubuntu Pro attachment in air-gapped settings and documented a production-ready deployment workflow for restricted-network environments.",
          "Evaluated open-source SMTP / SMTP-relay options, configured mail-server setups, and wrote deployment notes for the team.",
          "Designed and ran rate-limit experiments against Microsoft Teams Bot APIs under different request patterns; documented limits and findings for later implementation.",
          "Prepared and executed SLA performance tests for the HKEX LARA project, compared system metrics against SLA requirements, and documented results to support validation and optimization.",
        ],
      },
    ],
    emblem: "/images/Emblem_of_Gekko.png",
    url: "https://www.gekko.ai/",
    location: {
      address:
        "Room 1606, 16/F, Tower 535, 535 Jaffe Road, Causeway Bay, Hong Kong",
      mapQuery: "place_id:ChIJAQDw9FYABDQRCsDB1gbNuQg",
      lat: 22.2796,
      lng: 114.1856,
      zoom: 17,
    },
    gallery: [
      {
        src: "/images/gekko-1.jpg",
        alt: "Tower 535 glass tower exterior from street level in Causeway Bay",
        caption:
          "Tower 535 on Jaffe Road—where Gekko Artificial Intelligence Limited is based and where I interned.",
      },
      {
        src: "/images/gekko-2.jpg",
        alt: "Night view of Gekko’s Shenzhen R&D center buildings in Qianhai, Shenzhen",
        caption:
          "Gekko’s Shenzhen R&D center in Qianhai—where I traveled frequently during the internship.",
      },
      {
        src: "/images/gekko-3.png",
        alt: "Gekko website homepage promoting document vetting automation",
        caption:
          "Gekko’s public site—enterprise legal and compliance automation alongside its capital markets research tools.",
      },
      {
        src: "/images/gekko-4.jpg",
        alt: "Office hallway at Room 1606 with the Gekko Artificial Intelligence Limited sign",
        caption:
          "Outside Room 1606 at Tower 535—with my mentor (right), whose guidance shaped the internship.",
      },
    ],
  },
  {
    id: "iaspec-2025",
    kind: "job",
    title: "Software Engineer Intern (Summer 2025)",
    organization: "iASPEC Service Limited",
    shortLabel: "iASPEC",
    time: "June 2025 - August 2025",
    start: "2025-06",
    end: "2025-08",
    engagement: "Internship",
    institutionOverview:
      "The iASPEC Group traces its roots to Hong Kong in 1988 and positions itself as a software and technology house serving enterprises across several domains.\n\nPublic-facing materials highlight four pillars: financial technology (including secure interbank and cross-border payment channels aligned with clearing, RTGS, and SWIFT-class infrastructure), health technology (teleconsultation and remote monitoring oriented offerings), education technology (interactive e-learning, virtual classrooms, and adaptive-style curricula messaging), and identity-oriented cybersecurity (digital signatures, strong authentication, and compliance-aware enterprise protections). Consulting, cloud delivery, and R&D outsourcing appear alongside product-style offerings.\n\niASPEC Service Limited operates as part of this broader footprint in Hong Kong, contributing enterprise-grade engineering where automation, reliability, and intelligent tooling intersect.",
    cardSummary:
      "Summer internship as a full-stack engineer on an AI-powered software testing platform—React/Vite frontend and FastAPI backend, ~300 commits.",
    contributionsContent: [
      {
        type: "paragraph",
        text: "Over three months I worked as a full-stack engineer on an AI-powered software testing platform, shipping features alongside senior engineers and contributing steadily to the shared codebase.",
      },
      {
        type: "paragraph",
        text: "Tech stack:",
      },
      {
        type: "bullets",
        items: [
          "Frontend: React, Vite, Tailwind CSS, shadcn/ui",
          "Backend: Python, FastAPI, PostgreSQL",
        ],
      },
      {
        type: "paragraph",
        text: "Contributions:",
      },
      {
        type: "bullets",
        items: [
          "Built and iterated on frontend components—the web UI that teams use to drive testing workflows.",
          "Implemented basic backend pieces such as API call handling and supporting endpoints.",
          "Contributed roughly 300 commits while improving reliability and product-facing workflows.",
        ],
      },
    ],
    emblem: "/images/Emblem_of_iASPEC.png",
    url: "https://www.iaspec.com/",
    location: {
      address:
        "Room 511, 5/F, Lakeside I, Phase II, Hong Kong Science Park, Shatin, Hong Kong",
      mapQuery:
        "iASPEC Service Limited, Lakeside 1, Hong Kong Science Park, Shatin, Hong Kong",
      lat: 22.429,
      lng: 114.2111,
      zoom: 18,
    },
    gallery: [
      {
        src: "/images/iaspec-1.jpg",
        alt: "Hong Kong Science Park campus with the Golden Egg auditorium",
        caption:
          "Hong Kong Science Park—where iASPEC Service Limited is based and where I interned over the summer.",
      },
      {
        src: "/images/iaspec-2.jpg",
        alt: "Modern open-plan office workspace",
        caption:
          "The engineering workspace where I paired with senior engineers on frontend and backend tasks.",
      },
      {
        src: "/images/iaspec-3.PNG",
        alt: "iASPEC Holding Group website overview",
        caption:
          "iASPEC’s broader footprint across FinTech, EdTech, HealthTech, and enterprise software services.",
      },
      {
        src: "/images/iaspec-4.PNG",
        alt: "AI Software Testing Platform product page",
        caption:
          "The AI Software Testing Platform I helped build—an AI-powered solution for testing planning, execution, and issue tracking.",
      },
    ],
  },
];

export const EDUCATION_ITEMS: ExperienceItem[] = [
  {
    id: "cuhk",
    kind: "education",
    title: "B.Eng. in Artificial Intelligence: Systems and Technologies",
    organization: "The Chinese University of Hong Kong",
    shortLabel: "CUHK",
    time: "August 2022 - July 2026",
    start: "2022-08",
    end: "2026-07",
    engagement: "Full-time",
    institutionOverview:
      "The Chinese University of Hong Kong (CUHK) is a comprehensive, research-intensive university in Hong Kong’s New Territories (Sha Tin). It is organised around academic faculties and the collegiate system—undergraduate students typically affiliate with a constituent college while pursuing disciplinary majors.\n\nAcross engineering and broader STEM fields, CUHK maintains substantial teaching and research capacity and participates actively in Hong Kong’s innovation ecosystem (including partnerships and mainland-facing centres referenced on the university website).\n\nThe undergraduate Artificial Intelligence programme fits within this engineering-facing environment: students receive rigorous technical training alongside electives and projects aimed at connecting theory to applications. Despite “Chinese” in the institution name, major undergraduate engineering and science courses are commonly delivered in English.",
    cardSummary:
      "United College graduate, B.Eng. AI (Systems and Technologies)—CV and LLM coursework and applied projects toward AI full-stack engineering.",
    contributionsContent: [
      {
        type: "paragraph",
        text: "I graduated with a B.Eng. in Artificial Intelligence: Systems and Technologies from CUHK (2022–2026) and was affiliated with United College under the university’s collegiate system.",
      },
      {
        type: "paragraph",
        text: "Compared with pure theoretical research, I am stronger and more interested in practical problem-solving with AI. From Year 2 onward, I shaped a clear career direction: becoming an AI full-stack engineer.",
      },
      {
        type: "paragraph",
        text: "My academic focus has been on Computer Vision and Large Language Models (LLMs), with course projects concentrated in these areas and an emphasis on building applied solutions rather than theory-only work.",
      },
      {
        type: "paragraph",
        text: "Meaningful courses:",
      },
      {
        type: "bullets",
        items: [
          "AIST 1000 — Introduction to AI & ML",
          "CSCI 2100 — Data Structures",
          "AIST 3020 — Intro to Computer Systems",
          "CSCI 3230 — Fundamentals of AI",
          "CSCI 3160 — Design & Analysis of Algo",
          "AIST 3030 — Numerical Optimization",
          "AIST 2010 — Intro to Computer Music",
          "SEEM 2460 — Introduction to Data Science",
          "CSCI 3320 — Fund. of Machine Learning",
          "CSCI 3170 — Intro to Database Systems",
          "AIST 3110 — Music Information Retrieval",
          "CSCI 3150 — Intro to Operating Systems",
          "AIST 4010 — Foundation of Applied DL",
          "IERG 3310 — Computer Networks",
          "CSCI 4130 — Intro to Cyber Security",
          "CSCI 3310 — Mobile Computing & Apps Dev",
          "AIST 4998 & AIST 4999 — Final Year Project",
        ],
      },
      {
        type: "paragraph",
        text: "University core (U-core):",
      },
      {
        type: "bullets",
        items: [
          "General Education (GE), Physical Education (PE), and College General Education alongside major courses.",
        ],
      },
    ],
    emblem: "/images/Emblem_of_CU.png",
    url: "https://www.cuhk.edu.hk/english/index.html",
    location: {
      address: "The Chinese University of Hong Kong, Shatin, NT, Hong Kong SAR",
      lat: 22.4196,
      lng: 114.2068,
      zoom: 15,
    },
    gallery: [
      {
        src: "/images/cuhk-1.png",
        alt: "University Mall building with the CUHK crest",
        caption:
          "University Mall—the landmark building with the university crest above the central steps.",
      },
      {
        src: "/images/cuhk-2.jpg",
        alt: "Aerial view of the CUHK campus among green hills",
        caption:
          "CUHK from above—buildings, sports facilities, and forested slopes across the New Territories campus.",
      },
      {
        src: "/images/cuhk-3.jpg",
        alt: "S.H. Ho Engineering Building",
        caption:
          "S.H. Ho Engineering Building, where much of my engineering and AI coursework takes place.",
      },
      {
        src: "/images/cuhk-4.jpg",
        alt: "United College water tower and CUHK campus on the hills",
        caption:
          "United College and the campus on the Shatin hills—my collegiate home at CUHK.",
      },
    ],
  },
  {
    id: "skhcyss",
    kind: "education",
    title: "Secondary Education",
    organization: "S.K.H. Chan Young Secondary School",
    shortLabel: "Secondary",
    time: "August 2016 - June 2022",
    start: "2016-08",
    end: "2022-06",
    engagement: "Full-time",
    institutionOverview:
      "S.K.H. Chan Young Secondary School is a secondary school under the Anglican (Sheng Kung Hui) family of schools in Hong Kong. Its campus address on record is 6 Chi Cheong Road, Sheung Shui, New Territories.\n\nThe school presents itself as English-medium oriented and participates in broader EMI-school activities—for example student showcases tied to the Association of English Medium Secondary Schools appear among recent news items on the official website.\n\nBeyond languages, public communications emphasize STEM-linked engagement (including ICT-oriented experiences and STEAM-team competitions), careers and life-planning structures, student organisations, and overseas-style learning journeys alongside core HKDSE-facing curriculum.",
    cardSummary:
      "Six years with Physics, Chemistry, and ICT electives; two quadcopter championships (2017–2018); DSE Best Five score of 26, ranked 4th in the graduating cohort.",
    contributionsContent: [
      {
        type: "paragraph",
        text: "I spent six years at S.K.H. Chan Young Secondary School from 2016 to 2022, studying in an English-medium environment in North District, Hong Kong. For the HKDSE, I took Chemistry, Physics, and ICT as my electives to build a stronger STEM foundation ahead of university engineering study.",
      },
      {
        type: "paragraph",
        text: "In Form 6, I served as treasurer of my class committee, helping manage class funds and supporting day-to-day coordination for my cohort.",
      },
      {
        type: "paragraph",
        text: "Outside the classroom, I joined the school remote-control model team. In 2017 and 2018, I won the quadcopter time-trial category at the Guangzhou–Hong Kong–Macau Youth Technology & Sports Model Summer Camp and Triathlon Invitational (穗港澳青少年科技体育模型夏令营暨海陆空模型铁人三项邀请赛), taking the championship in both years.",
      },
      {
        type: "paragraph",
        text: "Academic results:",
      },
      {
        type: "bullets",
        items: [
          "Achieved a HKDSE Best Five score of 26 and ranked 4th in my secondary school cohort in the graduating year.",
          "Received several academic awards, including first place in subjects such as Physics and ICT.",
        ],
      },
      {
        type: "paragraph",
        text: "Beyond formal grades, I built transferable habits for analytical problem-solving and began exploring AI-related technology during secondary school.",
      },
      {
        type: "paragraph",
        text: "From Form 4 through Form 6, I was part of a close-knit class with strong cohesion. Many of my closest friends today are classmates from those years—we studied together, supported one another through senior secondary, and still keep in touch.",
      },
      {
        type: "paragraph",
        text: "Preparing for the HKDSE was demanding, but looking back, those years—including the late-night revision, the model-team practices, and the shared milestones with my class—are among the most memorable of my school life.",
      },
    ],
    emblem: "/images/Emblem_of_SKHCYSS.png",
    url: "https://www.skhcyss.edu.hk/",
    location: {
      address: "6 Chi Cheong Road, Sheung Shui, North District, Hong Kong",
      mapQuery:
        "S.K.H. Chan Young Secondary School, 6 Chi Cheong Road, Sheung Shui, North District, Hong Kong",
      lat: 22.5017,
      lng: 114.1281,
      zoom: 16,
    },
    gallery: [
      {
        src: "/images/skhcyss-1.jpg",
        alt: "Aerial view of S.K.H. Chan Young Secondary School campus",
        caption:
          "School campus from above—the track, sports court, and main building where I spent six years.",
      },
      {
        src: "/images/skhcyss-2.jpg",
        alt: "Inter-house quiz competition in the school hall",
        caption:
          "The school hall during the 2021–22 inter-house quiz competition.",
      },
      {
        src: "/images/skhcyss-3.jpg",
        alt: "Computer laboratory with students using laptops",
        caption:
          "The ICT computer room—where much of my elective coursework and early programming practice took place.",
      },
      {
        src: "/images/skhcyss-4.jpg",
        alt: "Students and staff on stage at Speech Day 2021",
        caption:
          "32nd Speech Day (2022)—a formal milestone near the end of my secondary years, together with my class 6C.",
      },
    ],
  },
  {
    id: "tmms",
    kind: "education",
    title: "Primary Education",
    organization: "Tsang Mui Millennium School",
    shortLabel: "Primary",
    time: "September 2010 - July 2016",
    start: "2010-09",
    end: "2016-07",
    engagement: "Full-time",
    institutionOverview:
      "Tsang Mui Millennium School is an aided, whole-day, co-educational primary school in North District (Primary One Admission School Net 80). It opened in 2003, is sponsored by the Lee Chi Tat Memorial Fund Ltd., and sits at 1 Tsing Shing Road, Sheung Shui, New Territories. The medium of instruction reported in the official school profile is Chinese.\n\nThe campus occupies on the order of 6,500 m² with a full six-year class structure (30 classes across P1–P6 in recent years). Facilities named in the school’s public profile include multimedia language provision, arts and music spaces, libraries, and rooms that support diversified learning beyond standard classrooms.\n\nThe school’s stated mission centres on holistic “Sun education,” balancing academic learning with language development, values formation, liberal-arts breadth, creativity, pastoral care, and appreciative classroom culture.\n\nPublic communications also highlight multiple-intelligence style programmes, experiential outdoor learning across primary levels, and overseas learning opportunities for senior pupils. The school motto recorded in its official profile is “Constantly strive for self-perfection.” (Figures above follow the Primary School Profile as published via the Hong Kong Committee for Home-School Cooperation.)",
    cardSummary:
      "Primary years in North District with strong science and technology results, robot team, and annual study tours from Hong Kong to Singapore and Beijing.",
    contributionsContent: [
      {
        type: "paragraph",
        text: "I completed my primary education at Tsang Mui Millennium School from 2010 to 2016. I performed well academically, especially in science- and technology-related subjects.",
      },
      {
        type: "paragraph",
        text: "Outside class, I joined the school robot team. Around 2014–2015, we took part in a robotics-related competition at Hong Kong Science Park and achieved a good result for the school. The details have faded over the years, but it was an early experience of working together on a practical, hands-on project.",
      },
      {
        type: "paragraph",
        text: "Beyond the regular curriculum, the school organized an annual study tour for each primary level:",
      },
      {
        type: "bullets",
        items: [
          "P.1 — Hong Kong Zoological and Botanical Gardens and Lake Egret Nature Park.",
          "P.2 & P.3 — Tso Kung Tam Outdoor Recreation Centre.",
          "P.4 — Cheung Chau, including a military drill programme.",
          "P.5 — Singapore.",
          "P.6 — Beijing.",
        ],
      },
      {
        type: "paragraph",
        text: "Thanks to the study tours, the robot team, and the school's emphasis on science, I explored Hong Kong and places overseas early on and developed a lasting interest in technology.",
      },
    ],
    emblem: "/images/Emblem_of_TMMS.png",
    url: "https://www.tmms.edu.hk/",
    location: {
      address: "1 Ching Shing Road, Sheung Shui, North District, Hong Kong",
      mapQuery:
        "Tsang Mui Millennium School, 1 Ching Shing Road, Sheung Shui, North District, Hong Kong",
      lat: 22.5030,
      lng: 114.1270,
      zoom: 17,
    },
    gallery: [
      {
        src: "/images/tmms-1.jpg",
        alt: "Tsang Mui Millennium School campus",
        caption: "School campus, the campus is very neat and clean.",
      },
      {
        src: "/images/tmms-2.jpg",
        alt: "Tsang Mui Millennium School building exterior",
        caption: "Main hall, responsible for hosting the school's events.",
      },
      {
        src: "/images/tmms-3.jpg",
        alt: "Tsang Mui Millennium School grounds",
        caption: "School grounds, I spend most of my time here during recess.",
      },
      {
        src: "/images/tmms-4.jpg",
        alt: "Tsang Mui Millennium School facilities",
        caption: "The 'Stone of Tsang Mui', with teacher and students. The teacher in the gallery is my class teacher in P.1..",
      },
    ],
  },
];

const ALL_EXPERIENCE: ExperienceItem[] = [
  ...JOB_EXPERIENCES,
  ...EDUCATION_ITEMS,
];

export function getExperienceById(id: string): ExperienceItem | undefined {
  return ALL_EXPERIENCE.find((item) => item.id === id);
}

/** Entries with a pin, for the combined map. Drops any entry without coordinates. */
export function getMappableExperiences(): (ExperienceItem & {
  location: ExperienceLocation & { lat: number; lng: number };
})[] {
  return ALL_EXPERIENCE.flatMap((item) => {
    const loc = item.location;
    if (!loc || loc.lat == null || loc.lng == null) return [];
    return [{ ...item, location: { ...loc, lat: loc.lat, lng: loc.lng } }];
  });
}
