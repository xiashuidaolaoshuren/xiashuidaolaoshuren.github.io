import { useEffect } from "react"
import { Link } from "react-router-dom"
import { ExternalLink } from "lucide-react"
import L from "leaflet"
import "leaflet/dist/leaflet.css"
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet"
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

const PINS = getMappableExperiences()
const HONG_KONG_CENTER: [number, number] = [22.4, 114.17]
const OSM_TILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png"
const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'

/** Teardrop pin in the entry's lane colour. Highlighted pins are drawn larger. */
function pinIcon(item: ExperienceItem, highlighted: boolean): L.DivIcon {
  const color = KIND_COLOR[item.kind]
  const width = highlighted ? 34 : 26
  const height = Math.round(width * (34 / 26))
  const html = `<svg width="${width}" height="${height}" viewBox="0 0 24 34" aria-hidden="true">
    <path d="M12 0.75C5.8 0.75 0.75 5.8 0.75 12c0 8.4 11.25 21.2 11.25 21.2S23.25 20.4 23.25 12C23.25 5.8 18.2 0.75 12 0.75z"
      fill="${color.solid}" stroke="${color.border}" stroke-width="1.5"/>
    <circle cx="12" cy="12" r="4.5" fill="#ffffff"/>
  </svg>`
  return L.divIcon({
    className: "experience-pin",
    html,
    iconSize: [width, height],
    iconAnchor: [width / 2, height],
    popupAnchor: [0, -height + 4],
  })
}

const ICONS = new Map(
  PINS.map((item) => [item.id, { normal: pinIcon(item, false), highlighted: pinIcon(item, true) }])
)

/** Fits the viewport to every pin on mount. */
function FitToPins() {
  const map = useMap()

  useEffect(() => {
    if (PINS.length === 0) return
    const bounds = L.latLngBounds(PINS.map((item) => [item.location.lat, item.location.lng]))
    map.fitBounds(bounds, { padding: [40, 40] })
  }, [map])

  return null
}

function Emblem({ item }: { item: ExperienceItem }) {
  if (!item.emblem || item.emblem.includes("placeholder")) return null
  return (
    <img
      src={item.emblem}
      alt={`${item.organization} emblem`}
      className="mb-2 h-12 w-12 rounded-full bg-white object-contain p-1 ring-1 ring-black/10"
    />
  )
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

export function ExperiencesMap({
  highlightId,
  className,
}: {
  /** Entry to emphasise (the detail page's own entry). */
  highlightId?: string
  className?: string
}) {
  return (
    <div className={cn("space-y-4", className)}>
      <div className="isolate overflow-hidden rounded-xl border border-primary/15 bg-muted/25 shadow-sm">
        <div className="relative aspect-[16/10] w-full sm:aspect-[16/9]">
          <MapContainer
            center={HONG_KONG_CENTER}
            zoom={11}
            scrollWheelZoom={false}
            aria-label="Map of schools and workplaces"
            className="experience-map-container absolute inset-0 h-full w-full"
          >
            <TileLayer url={OSM_TILES} attribution={OSM_ATTRIBUTION} />
            <FitToPins />
            {PINS.map((item) => {
              const icons = ICONS.get(item.id)
              return (
                <Marker
                  key={item.id}
                  position={[item.location.lat, item.location.lng]}
                  icon={item.id === highlightId ? icons?.highlighted : icons?.normal}
                  title={item.organization}
                >
                  <Popup>
                    <div className="max-w-[240px] text-sm text-gray-900">
                      <Emblem item={item} />
                      <div className="font-semibold">{item.organization}</div>
                      <div>{item.title}</div>
                      <div className="text-gray-600">{item.time}</div>
                      <Link
                        to={`/experience/${item.id}`}
                        className="mt-2 inline-flex items-center gap-1 font-medium text-blue-700 underline"
                      >
                        View details
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                      </Link>
                    </div>
                  </Popup>
                </Marker>
              )
            })}
          </MapContainer>
        </div>
      </div>
      <Legend />
    </div>
  )
}
