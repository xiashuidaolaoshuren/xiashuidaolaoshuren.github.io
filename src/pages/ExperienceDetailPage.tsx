import type { ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { ContentBlocks } from "@/components/ContentBlocks";
import { ExperiencesMap } from "@/components/ExperiencesMap";
import { MediaGalleryGrid } from "@/components/MediaGalleryGrid";
import { RoleTimeline } from "@/components/RoleTimeline";
import { Badge } from "@/components/ui/badge";
import { EngagementBadge } from "@/components/engagement-badge";
import { Button } from "@/components/ui/button";
import { getExperienceById } from "@/data/experience";
import { sectionEnterClass } from "@/lib/section-motion";
import { cn, pageContentShellClassName } from "@/lib/utils";

const backNavLinkClassName =
  "inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary";

function DetailSection({
  title,
  children,
  delayClass,
}: {
  title: string;
  children: ReactNode;
  delayClass?: string;
}) {
  return (
    <section className={cn("mt-10", sectionEnterClass(delayClass))}>
      <h2 className="mb-3 text-lg font-semibold tracking-tight">{title}</h2>
      <div className="text-muted-foreground leading-relaxed">{children}</div>
    </section>
  );
}

/** Split `institutionOverview` on blank lines into paragraphs for rendering. */
function institutionOverviewParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** Public OpenStreetMap link centred on the entry's pin. */
function openStreetMapUrl(lat: number, lng: number, zoom: number): string {
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=${zoom}/${lat}/${lng}`;
}

export function ExperienceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const experience = id ? getExperienceById(id) : undefined;

  if (!experience) {
    return (
      <div className={cn(pageContentShellClassName, "py-16")}>
        <div
          className={cn(
            "section-projects-frame px-6 py-12 text-center sm:px-10",
            sectionEnterClass()
          )}
        >
          <p className="section-eyebrow mb-3">Experience</p>
          <h1 className="text-2xl font-bold tracking-tight">Entry not found</h1>
          <p className="mx-auto mt-3 max-w-md text-muted-foreground">
            That experience does not exist or the link may be outdated.
          </p>
          <Link to="/" className={cn(backNavLinkClassName, "mt-8")}>
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden />
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  const backTo =
    experience.kind === "job" ? "/#job_experience" : "/#education";

  const aboutTitle = `About ${experience.organization}`;
  const contributionsTitle = `What I did at ${experience.organization}`;
  const showContributionsSection = Boolean(
    experience.contributionsContent?.length
  );

  return (
    <div className={pageContentShellClassName}>
      <article className={cn("py-12", sectionEnterClass())}>
        <div className="section-projects-frame px-4 py-8 sm:px-6 sm:py-10">
          <Link to={backTo} className={cn(backNavLinkClassName, "mb-8")}>
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden />
            Back
          </Link>

          <header className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between lg:gap-10">
            <div className="min-w-0 flex-1">
              <p className="section-eyebrow mb-2 text-left sm:pl-0.5">
                {experience.organization}
              </p>
              <div
                className="section-divider-gradient section-divider-gradient--start mb-6"
                aria-hidden
              />
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {experience.title}
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <EngagementBadge engagement={experience.engagement} />
                <Badge variant="secondary">{experience.time}</Badge>
              </div>
              {experience.roles && experience.roles.length > 1 ? (
                <RoleTimeline roles={experience.roles} />
              ) : null}
            </div>
            <div className="flex shrink-0 flex-col items-center gap-3 lg:items-end">
              <div className="relative flex h-40 w-40 items-center justify-center rounded-full bg-muted p-4 text-center text-xs text-muted-foreground">
                {experience.emblem &&
                !experience.emblem.includes("placeholder") ? (
                  <img
                    src={experience.emblem}
                    alt={`${experience.organization} emblem`}
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <span>Emblem</span>
                )}
              </div>
              {experience.url ? (
                <Button className="w-full sm:w-auto" asChild>
                  <a
                    href={experience.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden />
                    Visit website
                  </a>
                </Button>
              ) : null}
            </div>
          </header>

          <DetailSection title={aboutTitle} delayClass="delay-75">
            {institutionOverviewParagraphs(experience.institutionOverview).map(
              (paragraph, idx) => (
                <p key={idx} className={cn(idx > 0 && "mt-4")}>
                  {paragraph}
                </p>
              )
            )}
          </DetailSection>

          {showContributionsSection ? (
            <DetailSection title={contributionsTitle} delayClass="delay-100">
              <ContentBlocks blocks={experience.contributionsContent ?? []} />
            </DetailSection>
          ) : null}

          {experience.location ? (
            <DetailSection title="Location" delayClass="delay-150">
              <p className="mb-4 text-sm">{experience.location.address}</p>
              <ExperiencesMap focusId={experience.id} />
              {experience.location.lat != null && experience.location.lng != null ? (
                <a
                  href={openStreetMapUrl(
                    experience.location.lat,
                    experience.location.lng,
                    experience.location.zoom ?? 16
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(backNavLinkClassName, "mt-4")}
                >
                  <ExternalLink className="h-4 w-4 shrink-0" aria-hidden />
                  Open in OpenStreetMap
                </a>
              ) : null}
            </DetailSection>
          ) : null}

          {experience.gallery && experience.gallery.length > 0 ? (
            <MediaGalleryGrid
              title="Gallery"
              items={experience.gallery}
              delayClass="delay-200"
            />
          ) : null}

          <div
            className={cn(
              "mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-8",
              sectionEnterClass("delay-200")
            )}
          >
            <Link to={backTo} className={backNavLinkClassName}>
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden />
              Back
            </Link>
            {experience.url ? (
              <Button className="w-full sm:w-auto" asChild>
                <a
                  href={experience.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden />
                  Visit website
                </a>
              </Button>
            ) : null}
          </div>
        </div>
      </article>
    </div>
  );
}
