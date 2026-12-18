import { useEffect, useState } from "react";
import { FlaskConical, SlidersHorizontal, Volume2 } from "lucide-react";
import { Settings, State } from "../types";
export default function Controls({
  state,
  send,
  voice,
  setVoice,
  lang,
  setLang,
}: {
  state: State | null;
  send: (path: string, body?: unknown, method?: string) => Promise<boolean>;
  voice: boolean;
  setVoice: (v: boolean) => void;
  lang: string;
  setLang: (v: string) => void;
}) {
  const [settings, set] = useState<Settings | null>(null);
  useEffect(() => {
    if (state?.settings) set(state.settings);
  }, [JSON.stringify(state?.settings)]);
  const fields: [keyof Settings, string, number, number, number][] = [
    ["rate", "Simulation speed (×)", 0.5, 8, 0.5],
    ["warning_distance", "Warning distance (m)", 30, 400, 5],
    ["warning_seconds", "Time to hazard (s)", 3, 60, 1],
    ["confirmations", "Frames to confirm", 2, 12, 1],
    ["absence", "Rearm after absence (s)", 0.25, 15, 0.25],
    ["cooldown", "Detection cooldown (s)", 0, 60, 0.5],
  ];
  return (
    <div className="control-grid">
      <section className="panel form-panel">
        <h2>
          <SlidersHorizontal />
          Simulation settings
        </h2>
        {settings && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void send("/api/settings", settings, "PUT");
            }}
          >
            {fields.map(([k, title, min, max, step]) => (
              <label key={k}>
                {title}
                <input
                  type="number"
                  min={min}
                  max={max}
                  step={step}
                  required
                  value={settings[k]}
                  onChange={(e) =>
                    set({ ...settings, [k]: e.target.valueAsNumber })
                  }
                />
              </label>
            ))}
            <button className="primary">Apply settings</button>
          </form>
        )}
      </section>
      <div>
        <section className="panel form-panel">
          <h2>
            <FlaskConical />
            Manual simulation
          </h2>
          <p>Place a labeled operator event at Car A’s simulated position.</p>
          <div className="stack-actions">
            {["pothole", "speed breaker", "road clear"].map((type) => (
              <button key={type} onClick={() => send("/api/hazards", { type })}>
                Simulate {type}
              </button>
            ))}
          </div>
        </section>
        <section className="panel form-panel">
          <h2>
            <Volume2 />
            Voice warnings
          </h2>
          <label>
            Audio
            <button aria-label={voice ? "Mute" : "Enable voice"} onClick={() => setVoice(!voice)}>
              {voice ? "Mute" : "Enable voice"}
            </button>
          </label>
          <label>
            Language
            <select value={lang} onChange={(e) => setLang(e.target.value)}>
              <option value="en-IN">English</option>
              <option value="hi-IN">हिन्दी</option>
            </select>
          </label>
          <small>
            Voice availability depends on the browser and operating system.
          </small>
        </section>
        <section className="panel form-panel">
          <h2>Session data</h2>
          <div className="stack-actions">
            <button onClick={() => send("/api/simulation/reset")}>
              Reset vehicles
            </button>
            <button
              className="danger"
              onClick={() => {
                if (
                  window.confirm(
                    "Delete all hazard records, snapshots and event history?",
                  )
                )
                  void send("/api/hazards", undefined, "DELETE");
              }}
            >
              Clear hazard database
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
