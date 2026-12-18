import { useEffect, useState } from "react";
import { Area, AreaChart, ResponsiveContainer, YAxis } from "recharts";
import { CarFront, Radio } from "lucide-react";
import { State } from "../types";
const roles = [
  "Reporting vehicle",
  "Approaching vehicle",
  "Independent vehicle",
];
const colors = ["#37cada", "#8298ff", "#e3ad60"];
export default function Fleet({ state }: { state: State | null }) {
  const [samples, setSamples] = useState<Record<string, number>[]>([]);
  useEffect(() => {
    if (state) {
      const row = Object.fromEntries(
        state.vehicles.map((v) => [v.id, v.speed]),
      );
      setSamples((old) =>
        state.clock === 0 ? [row] : [...old.slice(-39), row],
      );
    }
  }, [state?.clock]);
  return (
    <section>
      <div className="section-head">
        <h2>Vehicle telemetry</h2>
        <span className="micro">
          <Radio size={13} />
          {state?.vehicles.length ?? 0} VEHICLES
        </span>
      </div>
      <div className="fleet">
        {state?.vehicles.map((v, i) => (
          <article
            key={v.id}
            className="vehicle panel"
            style={{ "--accent": colors[i] } as React.CSSProperties}
          >
            <header>
              <span className="car-icon">
                <CarFront />
              </span>
              <div>
                <h3>Car {v.id}</h3>
                <small>{roles[i]}</small>
              </div>
              <span className={"vehicle-state " + (v.warning ? "warn" : "")}>
                {v.warning ? "Warning" : state.running ? "Cruising" : "Ready"}
              </span>
            </header>
            <div className="speed">
              <b>{v.speed.toFixed(0)}</b>
              <small>km/h</small>
              <div className="spark">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={samples}>
                    <YAxis domain={[0, 50]} hide />
                    <Area
                      type="monotone"
                      dataKey={v.id}
                      stroke={colors[i]}
                      fill={colors[i]}
                      fillOpacity={0.09}
                      strokeWidth={2}
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="meter">
              <i style={{ width: (v.speed / 60) * 100 + "%" }} />
            </div>
            <footer>
              <span>
                {v.route === "central" ? "Central circuit" : "East circuit"}
              </span>
              <span>
                {v.id === "B" && v.distance !== null
                  ? Math.round(v.distance) + " m · " + v.eta + " s"
                  : v.segment.toUpperCase()}
              </span>
            </footer>
          </article>
        ))}
      </div>
    </section>
  );
}
