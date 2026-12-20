/// <reference types="google.maps" />
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ExternalLink, MapPin } from "lucide-react"
import {
  APIProvider,
  AdvancedMarker,
  ColorScheme,
  InfoWindow,
  Map,
  Pin,
  useMap,
} from "@vis.gl/react-google-maps"
import {
  getMappableExperiences,
  type ExperienceItem,
} from "@/data/experience"
import { cn } from "@/lib/utils"

/** Lane colours match the experience timeline: Education blue, Work orange. */
const KIND_COLOR: Record<ExperienceItem["kind"], { solid: string; border: string }> = {
  education: { solid: "#257de0", border: "#0b4aa0" },
  job: { solid: "#f47230", border: "#a8431a" },
}

const KIND_LABEL: Record<ExperienceItem["kind"], string> = {
  education: "Education",
  job: "Work",
}

const MAP_ID = (import.meta.env.VITE_GOOGLE_MAP_ID as string | undefined) || "DEMO_MAP_ID"
const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) ?? ""

const PINS = getMappableExperiences()
const HONG_KONG_CENTER = { lat: 22.4, lng: 114.17 }

/** Fits the viewport to every pin once the map is ready. */
function FitToPins() {
  const map = useMap()

  useEffect(() => {
    if (!map || PINS.length === 0) return
    const bounds = new google.maps.LatLngBounds()
    PINS.forEach((item) => bounds.extend(item.location))
    map.fitBounds(bounds, 48)
  }, [map])

  return null
}

function Legend() {
  return (
    <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
      {(["education", "job"] as const).map((kind) => (
        <li key={kind} className="flex items-center gap-2">
          <span
            aria-hidden
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: KIND_COLOR[kind].solid }}
          />
          {KIND_LABEL[kind]}
        </li>
      ))}
    </ul>
  )
}

/** Shown when no Maps key is configured: the same places as plain links. */
function FallbackList({ highlightId }: { highlightId?: string }) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {PINS.map((item) => (
        <li key={item.id}>
          <Link
            to={`/experience/${item.id}`}
            className={cn(
              "flex items-start gap-2 rounded-lg border border-border/70 px-3 py-2 text-sm transition-colors hover:text-primary",
              item.id === highlightId && "border-primary/40 bg-primary/5"
            )}
          >
            <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <span>
              <span className="font-medium">{item.organization}</span>
              <span className="block text-muted-foreground">{item.location.address}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function ExperiencesMap({
  highlightId,
  className,
}: {
  /** Entry to emphasise (the detail page's own entry). */
  highlightId?: string
  className?: string
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selected = PINS.find((item) => item.id === selectedId) ?? null

  if (MAPS_API_KEY.trim() === "") {
    return (
      <div className={cn("space-y-4", className)}>
        <Legend />
        <FallbackList highlightId={highlightId} />
      </div>
    )
  }

  return (
    <div className={cn("space-y-4", className)}>
      <div className="overflow-hidden rounded-xl border border-primary/15 bg-muted/25 shadow-sm">
        <div className="relative aspect-[16/10] w-full bg-muted/40 sm:aspect-[16/9]">
          <APIProvider apiKey={MAPS_API_KEY}>
            <Map
              className="absolute inset-0 h-full w-full"
              mapId={MAP_ID}
              defaultCenter={HONG_KONG_CENTER}
              defaultZoom={11}
              colorScheme={ColorScheme.FOLLOW_SYSTEM}
              gestureHandling="cooperative"
              aria-label="Map of schools and workplaces"
              onClick={() => setSelectedId(null)}
            >
              <FitToPins />
              {PINS.map((item) => {
                const color = KIND_COLOR[item.kind]
                const isHighlighted = item.id === highlightId
                return (
                  <AdvancedMarker
                    key={item.id}
                    position={item.location}
                    title={item.organization}
                    onClick={() => setSelectedId(item.id)}
                  >
                    <Pin
                      background={color.solid}
                      borderColor={color.border}
                      glyphColor="#ffffff"
                      scale={isHighlighted ? 1.3 : 1}
                    />
                  </AdvancedMarker>
                )
              })}
              {selected ? (
                <InfoWindow
                  position={selected.location}
                  pixelOffset={[0, -40]}
                  onCloseClick={() => setSelectedId(null)}
                >
                  <div className="max-w-[240px] text-sm text-gray-900">
                    <p className="font-semibold">{selected.organization}</p>
                    <p>{selected.title}</p>
                    <p className="text-gray-600">{selected.time}</p>
                    <Link
                      to={`/experience/${selected.id}`}
                      className="mt-2 inline-flex items-center gap-1 font-medium text-blue-700 underline"
                    >
                      View details
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                    </Link>
                  </div>
                </InfoWindow>
              ) : null}
            </Map>
          </APIProvider>
        </div>
      </div>
      <Legend />
    </div>
  )
}
