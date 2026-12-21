import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ExternalLink } from "lucide-react"
import L from "leaflet"
import "leaflet/dist/leaflet.css"
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet"
import {
  getMappableExperiences,
  type ExperienceItem,
} from "@/data/experience"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** Lane colours match the experience timeline: Education blue, Work orange. */
const KIND_COLOR: Record<ExperienceItem["kind"], { solid: string; border: string }> = {
  education: { solid: "#257de0", border: "#0b4aa0" },
  job: { solid: "#f47230", border: "#a8431a" },
}

/** Colour of the pin that is currently selected (clicked, or the detail page's own entry). */
const SELECTED_COLOR = { solid: "#16a34a", border: "#166534" }

const KIND_LABEL: Record<ExperienceItem["kind"], string> = {
  education: "Education",
  job: "Work",
}

type MappableItem = ReturnType<typeof getMappableExperiences>[number]

const PINS = getMappableExperiences()
const PIN_BY_ID = new Map(PINS.map((item) => [item.id, item]))
const HONG_KONG_CENTER: [number, number] = [22.4, 114.17]
const DEFAULT_ZOOM = 11
const DEFAULT_PIN_ZOOM = 16
const OSM_TILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png"
const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'

/** Teardrop pin. The selected pin is drawn larger and green. */
function pinIcon(item: ExperienceItem, selected: boolean): L.DivIcon {
  const color = selected ? SELECTED_COLOR : KIND_COLOR[item.kind]
  const width = selected ? 34 : 26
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
  PINS.map((item) => [
    item.id,
    { normal: pinIcon(item, false), selected: pinIcon(item, true) },
  ])
)

/** Fits the viewport to every pin. Used on the home page, which has no focused entry. */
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
      <li className="flex items-center gap-2">
        <span
          aria-hidden
          className="h-3 w-3 rounded-full"
          style={{ backgroundColor: SELECTED_COLOR.solid }}
        />
        Selected
      </li>
    </ul>
  )
}

export function ExperiencesMap({
  focusId,
  className,
}: {
  /** Entry the page is about: the map opens zoomed on it and its pin starts selected. */
  focusId?: string
  className?: string
}) {
  const [map, setMap] = useState<L.Map | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(focusId ?? null)
  const focusItem = focusId ? PIN_BY_ID.get(focusId) : undefined

  const initialCenter: [number, number] = focusItem
    ? [focusItem.location.lat, focusItem.location.lng]
    : HONG_KONG_CENTER
  const initialZoom = focusItem
    ? focusItem.location.zoom ?? DEFAULT_PIN_ZOOM
    : DEFAULT_ZOOM

  function selectPin(item: MappableItem) {
    setSelectedId(item.id)
    map?.flyTo(
      [item.location.lat, item.location.lng],
      item.location.zoom ?? DEFAULT_PIN_ZOOM,
      { duration: 0.8 }
    )
  }

  function showAll() {
    setSelectedId(null)
    if (!map || PINS.length === 0) return
    const bounds = L.latLngBounds(PINS.map((item) => [item.location.lat, item.location.lng]))
    map.flyToBounds(bounds, { padding: [40, 40], duration: 0.8 })
  }

  return (
    <div className={cn("space-y-4", className)}>
      <div className="isolate overflow-hidden rounded-xl border border-primary/15 bg-muted/25 shadow-sm">
        <div className="relative aspect-[16/10] w-full sm:aspect-[16/9]">
          <MapContainer
            ref={setMap}
            center={initialCenter}
            zoom={initialZoom}
            scrollWheelZoom={false}
            aria-label="Map of schools and workplaces"
            className="experience-map-container absolute inset-0 h-full w-full"
          >
            <TileLayer url={OSM_TILES} attribution={OSM_ATTRIBUTION} />
            {focusItem ? null : <FitToPins />}
            {PINS.map((item) => {
              const isSelected = item.id === selectedId
              const icons = ICONS.get(item.id)
              return (
                <Marker
                  key={item.id}
                  position={[item.location.lat, item.location.lng]}
                  icon={isSelected ? icons?.selected : icons?.normal}
                  zIndexOffset={isSelected ? 1000 : 0}
                  title={item.organization}
                  eventHandlers={{
                    click: () => selectPin(item),
                    popupclose: () => setSelectedId(focusId ?? null),
                  }}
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
          {selectedId !== null ? (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={showAll}
              className="absolute right-3 top-3 z-[1001] shadow-md"
            >
              Show all
            </Button>
          ) : null}
        </div>
      </div>
      <Legend />
    </div>
  )
}
