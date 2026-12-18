import { useEffect, useRef, useState } from "react";
import { Layers, LocateFixed, MapPin, Minus, Plus, Route } from "lucide-react";
import type { Map as GLMap, GeoJSONSource, Marker } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { State, Routes, request } from "../types";

const colors: Record<string, string> = {
  A: "#38d3ed",
  B: "#748bff",
  C: "#dbab65",
};
const project = (x: number, y: number) => [
  (x - 72.139) * 36900,
  (21.7712 - y) * 39700,
];
function schemPath(coords: number[][]) {
  return coords
    .map(([x, y], i) => (i ? "L" : "M") + project(x, y).join(","))
    .join(" ");
}
export default function RoadMap({ state }: { state: State | null }) {
  const [routes, setRoutes] = useState<Routes | null>(null),
    [street, setStreet] = useState(false),
    [note, setNote] = useState("");
  const [zoom, setZoom] = useState(1),
    [pan, setPan] = useState([0, 0]);
  const drag = useRef<number[] | null>(null),
    host = useRef<HTMLDivElement>(null),
    gl = useRef<GLMap | null>(null);
  const latest = useRef(state);
  latest.current = state;
  const vehicleMarkers = useRef(new Map<string, Marker>());
  useEffect(() => {
    if (!routes && state)
      request<Routes>("/api/routes")
        .then(setRoutes)
        .catch(() => setNote("Routes unavailable"));
  }, [!!state, routes]);
  function update(map: GLMap) {
    const s = latest.current;
    if (!s) return;
    const data: GeoJSON.FeatureCollection<GeoJSON.Point> = {
      type: "FeatureCollection",
      features: [
        ...s.vehicles.map((v) => ({
          type: "Feature" as const,
          geometry: { type: "Point" as const, coordinates: [v.lng, v.lat] },
          properties: { color: colors[v.id], label: v.id },
        })),
        ...s.hazards
          .filter((h) => h.status === "confirmed")
          .map((h) => ({
            type: "Feature" as const,
            geometry: { type: "Point" as const, coordinates: [h.lng, h.lat] },
            properties: { color: "#ff686c", label: "!" },
          })),
      ],
    };
    (map.getSource("fleet") as GeoJSONSource | undefined)?.setData(data);
    s.vehicles.forEach((v) => {
      const marker = vehicleMarkers.current.get(v.id);
      marker?.setLngLat([v.lng, v.lat]);
      const arrow = marker?.getElement().querySelector("b");
      if (arrow) arrow.style.transform = "rotate(" + v.bearing + "deg)";
    });
  }
  useEffect(() => {
    if (!street || !host.current || !routes) return;
    let dead = false,
      map: GLMap | undefined;
    function failed() {
      if (!dead) {
        setStreet(false);
        setNote("Street tiles unavailable · schematic active");
      }
    }
    import("maplibre-gl")
      .then((lib) => {
        if (dead || !host.current) return;
        map = new lib.Map({
          container: host.current,
          center: [72.146, 21.7671],
          zoom: 14.8,
          style: {
            version: 8,
            sources: {
              osm: {
                type: "raster",
                tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
                tileSize: 256,
                attribution:
                  '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
              },
              routes: { type: "geojson", data: routes },
              fleet: {
                type: "geojson",
                data: { type: "FeatureCollection", features: [] },
              },
            },
            layers: [
              {
                id: "osm",
                type: "raster",
                source: "osm",
                paint: { "raster-opacity": 0.8 },
              },
              {
                id: "routes",
                type: "line",
                source: "routes",
                paint: { "line-color": "#008ac9", "line-width": 4 },
              },
              {
                id: "zones",
                type: "circle",
                source: "fleet",
                filter: ["==", ["get", "label"], "!"],
                paint: {
                  "circle-radius": 22,
                  "circle-color": "#ff6767",
                  "circle-opacity": 0.28,
                },
              },
              {
                id: "cars",
                type: "circle",
                source: "fleet",
                paint: {
                  "circle-radius": 8,
                  "circle-color": ["get", "color"],
                  "circle-stroke-color": "#131a27",
                  "circle-stroke-width": 2,
                },
              },
            ],
          },
        });
        gl.current = map;
        map.on("load", () => {
          if (!map) return;
          for (const v of latest.current?.vehicles ?? []) {
            const el = document.createElement("div"),
              arrow = document.createElement("b");
            el.className = "street-car";
            el.style.color = colors[v.id];
            arrow.textContent = "▲";
            el.append(arrow, "Car " + v.id);
            vehicleMarkers.current.set(
              v.id,
              new lib.Marker({ element: el })
                .setLngLat([v.lng, v.lat])
                .addTo(map),
            );
          }
          update(map);
        });
        map.on("error", failed);
      })
      .catch(failed);
    return () => {
      dead = true;
      gl.current = null;
      vehicleMarkers.current.forEach((marker) => marker.remove());
      vehicleMarkers.current.clear();
      map?.remove();
    };
  }, [street, routes]);
  useEffect(() => {
    if (gl.current?.isStyleLoaded()) update(gl.current);
  }, [state]);
  const viewWidth = 520 / zoom,
    viewHeight = 330 / zoom;
  function adjust(d: number) {
    if (street) {
      gl.current?.zoomTo((gl.current?.getZoom() ?? 15) + d);
      return;
    }
    setZoom((v) => Math.max(0.65, Math.min(3, v + d * 0.25)));
  }
  return (
    <section className="panel map-panel">
      <div className="panel-head">
        <h2>
          <Route />
          Route network
        </h2>
        <span className="micro">
          <MapPin size={12} />
          BHAVNAGAR, IN
        </span>
      </div>
      <div className="mapview">
        {street ? (
          <div className="glmap" ref={host} />
        ) : (
          <svg
            className="schematic"
            aria-label="Simulated Bhavnagar vehicle routes"
            viewBox={[
              (520 - viewWidth) / 2 + pan[0],
              (330 - viewHeight) / 2 + pan[1],
              viewWidth,
              viewHeight,
            ].join(" ")}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = [e.clientX, e.clientY, ...pan];
            }}
            onPointerMove={(e) => {
              if (drag.current) {
                const [x, y, px, py] = drag.current;
                const k = viewWidth / e.currentTarget.clientWidth;
                setPan([px - (e.clientX - x) * k, py - (e.clientY - y) * k]);
              }
            }}
            onPointerUp={() => (drag.current = null)}
          >
            <defs>
              <pattern
                id="blocks"
                width="81"
                height="60"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(-17)"
              >
                <rect width="81" height="60" fill="#202f38" />
                <path
                  d="M4 4H34V24H4z M39 4H76V24H39z M4 29H28V55H4z M33 29H76V55H33z"
                  fill="#18262e"
                  stroke="#30414a"
                  strokeWidth="1"
                />
                <path d="M0 0H81 M0 0V60" stroke="#42505a" strokeWidth="3" />
              </pattern>
            </defs>
            <rect
              x="-1500"
              y="-1500"
              width="4000"
              height="4000"
              fill="url(#blocks)"
            />
            <path
              d="M-120 280 Q100 180 200 226T610 250 M100 -50L135 48L246 134L305 205L450 390"
              stroke="#43515b"
              strokeWidth="8"
              fill="none"
            />
            <path
              d="M-60 36L64 19L98 61L51 107L-40 117z M354 222L430 205L459 251L398 276z"
              fill="#233b35"
              stroke="#344d43"
            />
            <g className="map-label">
              <text x="145" y="53">
                BHAVNAGAR
              </text>
              <text x="109" y="294">
                CENTRAL CIRCUIT
              </text>
              <text x="363" y="35">
                EAST CIRCUIT
              </text>
            </g>
            {routes?.features.map((f) => (
              <g key={f.properties.id}>
                <path
                  d={schemPath(f.geometry.coordinates)}
                  fill="none"
                  stroke="#0b1b24"
                  strokeWidth="9"
                />
                <path
                  d={schemPath(f.geometry.coordinates)}
                  fill="none"
                  stroke={f.properties.id === "central" ? "#30bfdc" : "#ae8e5e"}
                  strokeWidth="3.5"
                  strokeLinejoin="round"
                  strokeDasharray={
                    f.properties.id === "east" ? "7 4" : undefined
                  }
                />
              </g>
            ))}
            {state?.hazards
              .filter((h) => h.status === "confirmed")
              .map((h) => {
                const [x, y] = project(h.lng, h.lat);
                return (
                  <g key={h.id} transform={"translate(" + x + " " + y + ")"}>
                    <title>
                      {h.type} · {h.source}
                    </title>
                    <circle
                      r={(state.settings.warning_distance / 111320) * 39700}
                      fill="#fb6b64"
                      fillOpacity=".11"
                      stroke="#ff756b"
                      strokeOpacity=".35"
                      strokeDasharray="3 4"
                    />
                      {h.type === "pothole" ? <circle r="6" fill="#ff777a" /> :
                        <path d="M0 -8L8 6H-8Z" fill="#ffc567" />}
                  </g>
                );
              })}
            {state?.vehicles.map((v) => {
              const [x, y] = project(v.lng, v.lat);
              return (
                <g key={v.id} transform={"translate(" + x + " " + y + ")"}>
                  <circle r="18" fill={colors[v.id]} opacity=".13" />
                  <circle
                    r="10"
                    fill="#17242d"
                    stroke={colors[v.id]}
                    strokeWidth="1.5"
                  />
                  <path
                    d="M0 -7L5 6L0 3L-5 6Z"
                    fill={colors[v.id]}
                    transform={"rotate(" + v.bearing + ")"}
                  />
                  <rect
                    x="11"
                    y="-21"
                    width="37"
                    height="15"
                    rx="4"
                    fill="#101c25"
                    stroke={colors[v.id]}
                    strokeWidth=".6"
                  />
                  <text
                    x="29"
                    y="-10"
                    textAnchor="middle"
                    fontSize="9"
                    fill={colors[v.id]}
                  >
                    Car {v.id}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
        <button
          className="map-mode"
          onClick={() => {
            setNote("");
            setStreet(!street);
          }}
        >
          <Layers size={13} />
          {street ? "Street map" : "Schematic"}
        </button>
        <div className="map-tools">
          <button aria-label="Zoom in" onClick={() => adjust(1)}>
            <Plus />
          </button>
          <button aria-label="Zoom out" onClick={() => adjust(-1)}>
            <Minus />
          </button>
          <button
            aria-label="Recenter map"
            onClick={() => {
              setZoom(1);
              setPan([0, 0]);
              gl.current?.flyTo({ center: [72.146, 21.7671], zoom: 14.8 });
            }}
          >
            <LocateFixed />
          </button>
        </div>
      </div>
      <div className="map-footer">
        <span>
          <i className="dot blue" />
          Central circuit
        </span>
        <span>
          <i className="dot amber" />
          East circuit
        </span>
        <small>Simulated GPS</small>
      </div>
      {note && <small>{note}</small>}
    </section>
  );
}
