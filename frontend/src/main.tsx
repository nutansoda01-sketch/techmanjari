import { useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  AudioLines,
  ChevronRight,
  Cpu,
  Database,
  Download,
  Flag,
  Focus,
  History,
  LayoutDashboard,
  MapPin,
  Maximize,
  Pause,
  Play,
  Radio,
  Route,
  ScanLine,
  Settings2,
  ShieldAlert,
  Timer,
  TriangleAlert,
  VolumeX,
  Waypoints,
} from "lucide-react";
import Camera from "./components/Camera";
import RoadMap from "./components/RoadMap";
import Fleet from "./components/Fleet";
import Controls from "./components/Controls";
import { State, request } from "./types";
import "./style.css";

function App() {
  const [state, setState] = useState<State | null>(null),
    [online, connected] = useState(false),
    [page, tab] = useState("Overview");
  const [voice, setVoice] = useState(false),
    [lang, setLang] = useState("en-IN"),
    [notice, msg] = useState("");
  const [metrics, setMetrics] = useState([0, 0]);
  const report = useCallback(
    (ms: number, fps: number) => setMetrics([ms, fps]),
    [],
  );
  const last = useRef<number | null>(null);
  useEffect(() => {
    let dead = false,
      retry = 0,
      ws: WebSocket;
    function connect() {
      ws = new WebSocket(
        (location.protocol === "https:" ? "wss://" : "ws://") +
          location.host +
          "/ws",
      );
      ws.onmessage = (e) => {
        if (!dead) {
          setState(JSON.parse(e.data));
          connected(true);
        }
      };
      ws.onclose = () => {
        if (!dead) {
          connected(false);
          last.current = null;
          retry = window.setTimeout(connect, 1400);
        }
      };
    }
    connect();
    return () => {
      dead = true;
      clearTimeout(retry);
      ws.close();
    };
  }, []);
  useEffect(() => {
    if (!state?.events.length) return;
    const entries = state.events,
      newest = entries[0].id;
    if (last.current !== null && voice && "speechSynthesis" in window) {
      for (const e of [...entries]
        .reverse()
        .filter(
          (e) =>
            e.id > last.current! && ["warning", "cleared"].includes(e.kind),
        )) {
        const clear = e.kind === "cleared",
          bump = e.message.toLowerCase().includes("speed breaker");
        const utterance = new SpeechSynthesisUtterance(
          lang === "hi-IN"
            ? clear
              ? "सड़क साफ है। सामान्य गति बहाल हो रही है।"
              : bump
                ? "आगे स्पीड ब्रेकर है। गति कम हो रही है।"
                : "चेतावनी। आगे गड्ढा है।"
            : clear
              ? "Road hazard cleared. Returning to normal speed."
              : e.message + ". Reducing vehicle speed.",
        );
        utterance.lang = lang;
        const voiceMatch = speechSynthesis
          .getVoices()
          .find((v) => v.lang.startsWith(lang.slice(0, 2)));
        if (voiceMatch) utterance.voice = voiceMatch;
        speechSynthesis.speak(utterance);
      }
    }
    last.current = newest;
  }, [state, voice, lang]);
  function audioChange(value: boolean) {
    if (!("speechSynthesis" in window)) {
      msg("Speech synthesis unavailable in this browser");
      return;
    }
    speechSynthesis.cancel();
    setVoice(value);
  }
  async function send(path: string, body?: unknown, method = "POST") {
    try {
      await request(path, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      msg(path.includes("settings") ? "Settings applied" : "Command received");
      return true;
    } catch (e) {
      msg(String(e));
      return false;
    }
  }
  useEffect(() => {
    if (notice) {
      const t = setTimeout(() => msg(""), 3500);
      return () => clearTimeout(t);
    }
  }, [notice]);
  const confirmed =
    state?.hazards.filter((h) =>
      ["confirmed", "resolved"].includes(h.status),
    ) ?? [];
  const alerts = state?.events.filter((e) => e.kind === "warning") ?? [];
  const pages = [
    ["Overview", LayoutDashboard],
    ["Event history", History],
    ["Controls", Settings2],
  ] as const;
  const clock = new Date((state?.clock ?? 0) * 1000)
    .toISOString()
    .slice(11, 19);
  const counts = [
    {
      label: "Registered hazards",
      n: confirmed.length,
      icon: ShieldAlert,
      color: "orange",
      sub: confirmed.filter((h) => h.status === "confirmed").length + " currently active",
    },
    {
      label: "Potholes",
      n: confirmed.filter((h) => h.type === "pothole").length,
      icon: Focus,
      color: "cyan",
      sub: sourceCounts("pothole"),
    },
    {
      label: "Speed breakers",
      n: confirmed.filter((h) => h.type === "speed breaker").length,
      icon: Activity,
      color: "violet",
      sub: sourceCounts("speed breaker"),
    },
    {
      label: "Connected vehicles",
      n: state?.vehicles.length ?? 0,
      icon: Waypoints,
      color: "green",
      sub: "Across 2 simulated routes",
    },
  ];
  function sourceCounts(kind: string) {
    const matching = confirmed.filter((h) => h.type === kind);
    const manual = matching.filter((h) => h.source === "manual").length;
    return (matching.length - manual) + " AI · " + manual + " manual";
  }
  return (
    <>
      <header className="topbar">
        <div className="bar-inner">
          <a
            className="brand"
            href="#"
            onClick={(e) => {
              e.preventDefault();
              tab("Overview");
            }}
          >
            <span className="brandmark">
              <Route />
            </span>
            RoadSense <em>AI</em>
          </a>
          <nav>
            {pages.map(([name, Icon]) => (
              <button
                key={name}
                className={page === name ? "selected" : ""}
                onClick={() => tab(name)}
              >
                <Icon />
                {name}
              </button>
            ))}
          </nav>
          <span className={"network " + (online ? "good" : "")}>
            <i className={"dot " + (online ? "green" : "")} />
            {online ? "System online" : "Connecting"}
          </span>
          <button
            className="icon-button"
            aria-label="Toggle fullscreen"
            onClick={() => {
              void (
                document.fullscreenElement
                  ? document.exitFullscreen()
                  : document.documentElement.requestFullscreen()
              ).catch((e) => msg(e.message));
            }}
          >
            <Maximize />
          </button>
        </div>
      </header>
      <main>
        <div className="heading">
          <div>
            <div className="eyeline">
              <i className="line" />
              CONNECTED VEHICLE SYSTEM
            </div>
            <h1>
              {page === "Overview"
                ? "Operations overview"
                : page === "Controls"
                  ? "Exhibition controls"
                  : "Event history"}
            </h1>
            <p>
              {page === "Overview"
                ? "Road hazard detection and vehicle telemetry in Bhavnagar."
                : page === "Controls"
                  ? "Configure the simulation and run manual demonstrations."
                  : "Review hazard encounters and vehicle warnings."}
            </p>
          </div>
          <div className="heading-actions">
            <span className="run-clock">
              <Timer size={15} />
              {clock}
            </span>
            <button
              disabled={!online}
              className="primary"
              onClick={() =>
                send("/api/simulation/" + (state?.running ? "pause" : "start"))
              }
            >
              {state?.running ? <Pause /> : <Play />}
              {state?.running ? "Pause simulation" : "Start simulation"}
            </button>
          </div>
        </div>
        <div hidden={page !== "Overview"}>
          <div className="stats">
            {counts.map(({ label, n, icon: Icon, color, sub }) => (
              <article className="stat panel" key={label}>
                <div>
                  <small>{label}</small>
                  <span className={"stat-icon " + color}>
                    <Icon />
                  </span>
                </div>
                <strong>{online ? String(n).padStart(2, "0") : "—"}</strong>
                <span>{sub}</span>
              </article>
            ))}
          </div>
          <div className="monitors">
            <Camera online={online} model={state?.model} report={report} />
            <RoadMap state={state} />
          </div>
          <Fleet state={state} />
          <div className="lower">
            <section className="panel">
              <div className="panel-head">
                <h2>
                  <Activity />
                  System activity
                </h2>
                <button
                  className="text-button"
                  onClick={() => tab("Event history")}
                >
                  View history
                  <ChevronRight />
                </button>
              </div>
              {state?.events.slice(0, 3).map((e) => (
                <div className="log" key={e.id}>
                  <i
                    className={
                      "dot " + (e.kind === "warning" ? "amber" : "blue")
                    }
                  />
                  <span>{e.message}</span>
                  <time>{new Date(e.time).toLocaleTimeString()}</time>
                </div>
              ))}
            </section>
            <section className="panel">
              <div className="panel-head">
                <h2>
                  <Cpu />
                  Inference engine
                </h2>
                <span className="micro">
                  {state?.model.ready
                    ? "READY"
                    : state?.model.error
                      ? "UNAVAILABLE"
                      : "LOADING"}
                </span>
              </div>
              <div className="engine">
                <span>
                  {state?.model.name ?? "RoadModel YOLOv8m"}
                  <small>
                    {state?.model.device.toUpperCase() ?? "—"} · threshold set
                    in camera settings
                  </small>
                </span>
                <span>
                  {metrics[0] ? metrics[0].toFixed(0) : "—"} ms
                  <small>{metrics[1] ? metrics[1].toFixed(1) : "—"} FPS</small>
                </span>
              </div>
            </section>
          </div>
        </div>
        {page === "Controls" && (
          <Controls
            state={state}
            send={send}
            voice={voice}
            setVoice={audioChange}
            lang={lang}
            setLang={setLang}
          />
        )}
        {page === "Event history" && (
          <>
            <section className="panel">
              <div className="panel-head">
                <h2>
                  <Flag />
                  Hazard encounters
                </h2>
                <a className="button" href="/api/export" download>
                  <Download />
                  Export CSV
                </a>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      {[
                        "Detected",
                        "Hazard",
                        "Source",
                        "Status",
                        "Confidence",
                        "Frames",
                        "Snapshot",
                      ].map((s) => (
                        <th key={s}>{s}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {state?.hazards.map((h) => (
                      <tr key={h.id}>
                        <td>{new Date(h.time).toLocaleTimeString()}</td>
                        <td>{h.type}</td>
                        <td>
                          {h.source === "manual"
                            ? "Manual simulation"
                            : "AI · " + h.source}
                        </td>
                        <td>{h.status}</td>
                        <td>
                          {h.confidence === null
                            ? "—"
                            : Math.round(h.confidence * 100) + "%"}
                        </td>
                        <td>{h.confirmations}</td>
                        <td>
                          {h.snapshot ? (
                            <a
                              href={"/api/snapshots/" + h.id}
                              target="_blank"
                              rel="noreferrer"
                            >
                              View frame
                            </a>
                          ) : (
                            "—"
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!state?.hazards.length && (
                  <p className="empty">No hazard encounters recorded.</p>
                )}
              </div>
            </section>
            <section className="panel history">
              <div className="panel-head">
                <h2>
                  <Radio />
                  System events
                </h2>
                <small>{alerts.length} warnings in recent history</small>
              </div>
              {state?.events.map((e) => (
                <div className="log" key={e.id}>
                  {e.kind === "warning" ? (
                    <TriangleAlert size={14} />
                  ) : (
                    <ScanLine size={14} />
                  )}
                  <span>{e.message}</span>
                  <small>{e.kind}</small>
                  <time>{new Date(e.time).toLocaleTimeString()}</time>
                </div>
              ))}
            </section>
          </>
        )}
        <footer className="global-footer">
          <span>
            <MapPin />
            Bhavnagar, Gujarat · Simulated GPS
          </span>
          <span>
            <Database />
            SQLite {online ? state?.database : "disconnected"}
            <button
              aria-label="Toggle voice warnings"
              onClick={() => audioChange(!voice)}
            >
              {voice ? <AudioLines /> : <VolumeX />}
              {voice ? "Voice on" : "Voice off"}
            </button>
          </span>
        </footer>
      </main>
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
