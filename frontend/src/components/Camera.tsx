import { useEffect, useRef, useState } from "react";
import {
  Aperture,
  Camera as CameraIcon,
  ChevronDown,
  ScanLine,
  ImagePlus,
  Video,
  Square,
  Play,
} from "lucide-react";
import { Prediction, Model, request } from "../types";
import preview from "../../../data/sample-images/clear-road.jpg";
import sample from "../../../data/sample-images/multiple-potholes.jpg";

type Source = "standby" | "webcam" | "image" | "video";
export default function Camera({
  model,
  online,
  report,
}: {
  model?: Model;
  online: boolean;
  report: (ms: number, fps: number) => void;
}) {
  const video = useRef<HTMLVideoElement>(null),
    photo = useRef<HTMLImageElement>(null);
  const file = useRef<HTMLInputElement>(null),
    tracks = useRef<MediaStream | null>(null);
  const version = useRef(0),
    busy = useRef(false),
    thresholdRef = useRef(0.35);
  const [source, setSource] = useState<Source>("standby"),
    [url, setUrl] = useState(""),
    [cycle, restart] = useState(0);
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]),
    [device, setDevice] = useState("");
  const [error, setError] = useState(""),
    [pred, setPred] = useState<Prediction | null>(null),
    [threshold, setThreshold] = useState(0.35);
  const [analyzing, setAnalyzing] = useState(false);
  async function devices() {
    try {
      setCameras(
        (await navigator.mediaDevices.enumerateDevices()).filter(
          (d) => d.kind === "videoinput",
        ),
      );
    } catch {
      /* permission prompt on start */
    }
  }
  function stop() {
    version.current++;
    tracks.current?.getTracks().forEach((t) => t.stop());
    tracks.current = null;
    if (video.current) {
      video.current.pause();
      video.current.removeAttribute("src");
      video.current.srcObject = null;
      video.current.load();
    }
    setSource("standby");
    setUrl("");
    setPred(null);
    setError("");
    setAnalyzing(false);
    report(0, 0);
  }
  useEffect(() => {
    void devices();
    return () => {
      version.current++;
      tracks.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);
  useEffect(
    () => () => {
      if (url.startsWith("blob:")) URL.revokeObjectURL(url);
    },
    [url],
  );
  async function camera(selected = device) {
    stop();
    const generation = version.current;
    try {
      if (!navigator.mediaDevices)
        throw Error(
          "Camera access requires localhost and a supported browser.",
        );
      const media = await navigator.mediaDevices.getUserMedia({
        video: selected
          ? { deviceId: { exact: selected } }
          : { width: { ideal: 960 } },
        audio: false,
      });
      if (generation !== version.current) {
        media.getTracks().forEach((t) => t.stop());
        return;
      }
      tracks.current = media;
      setSource("webcam");
      void devices();
    } catch (e) {
      if (generation === version.current)
        setError(e instanceof Error ? e.message : "Camera unavailable");
    }
  }
  useEffect(() => {
    if (source === "webcam" && video.current) {
      video.current.srcObject = tracks.current;
      void video.current.play().catch((e) => setError(e.message));
    }
  }, [source, cycle]);
  function upload(kind: "image" | "video") {
    if (file.current) {
      file.current.accept = kind + "/*";
      file.current.value = "";
      file.current.click();
    }
  }
  function selectMedia(kind: "image" | "video", address: string) {
    stop();
    setSource(kind);
    setUrl(address);
    restart((n) => n + 1);
  }
  useEffect(() => {
    if (source === "standby" || !model?.ready || !online) return;
    const token = version.current,
      stream = crypto.randomUUID(),
      buffer = document.createElement("canvas");
    let dead = false,
      timer = 0,
      last = performance.now();
    const valid = () => !dead && token === version.current;
    function later(ms: number) {
      if (valid()) timer = window.setTimeout(run, ms);
    }
    async function run() {
      if (!valid()) return;
      const el = source === "image" ? photo.current : video.current;
      const w =
        el instanceof HTMLVideoElement ? el.videoWidth : el?.naturalWidth;
      const h =
        el instanceof HTMLVideoElement ? el.videoHeight : el?.naturalHeight;
      if (
        !el ||
        !w ||
        !h ||
        busy.current ||
        (el instanceof HTMLVideoElement && (el.readyState < 2 || el.paused))
      ) {
        later(120);
        return;
      }
      busy.current = true;
      setAnalyzing(true);
      let retry = true;
      try {
        const scale = Math.min(1, 960 / w, 720 / h);
        buffer.width = Math.round(w * scale);
        buffer.height = Math.round(h * scale);
        buffer
          .getContext("2d")!
          .drawImage(el, 0, 0, buffer.width, buffer.height);
        const blob = await new Promise<Blob | null>((r) =>
          buffer.toBlob(r, "image/jpeg", 0.9),
        );
        if (!blob || !valid()) return;
        const form = new FormData();
        form.append("file", blob, "frame.jpg");
        form.append("stream", stream);
        form.append("source", source);
        form.append("threshold", String(thresholdRef.current));
        const result = await request<Prediction>("/api/detect", {
          method: "POST",
          body: form,
        });
        if (valid()) {
          const now = performance.now();
          setPred(result);
          report(
            result.latency_ms,
            source === "image" ? 0 : 1000 / (now - last),
          );
          last = now;
          setError("");
        }
        retry = source !== "image";
      } catch (e) {
        if (valid()) setError(String(e));
        retry = source !== "image";
      } finally {
        busy.current = false;
        if (valid()) {
          setAnalyzing(false);
          if (retry) later(180);
        }
      }
    }
    later(60);
    return () => {
      dead = true;
      clearTimeout(timer);
    };
  }, [source, url, cycle, model?.ready, online, report]);
  const live = source === "webcam" || source === "video";
  return (
    <section className="panel camera-panel">
      <div className="panel-head">
        <h2>
          <ScanLine />
          Vision monitor
        </h2>
        <span className="micro">CAR A · CAM 01</span>
      </div>
      <div className={"viewfinder " + (source === "standby" ? "standby" : "")}>
        {source === "standby" ? (
          <img
            className="scenery"
            src={preview}
            alt="Sample road viewed from a vehicle"
          />
        ) : source === "image" ? (
          <img
            ref={photo}
            src={url}
            alt="Submitted test image"
            onError={() => setError("Unable to read this image")}
          />
        ) : (
          <video
            ref={video}
            src={source === "video" ? url : undefined}
            autoPlay
            muted
            playsInline
            controls={source === "video"}
            onError={() => setError("Unable to play this video")}
          />
        )}
        {pred && (
          <svg
            className="boxes"
            viewBox={"0 0 " + pred.width + " " + pred.height}
            preserveAspectRatio="xMidYMid meet"
          >
            {pred.boxes.map((box, i) => {
              const [x, y, r, b] = box.xyxy;
              return (
                <g key={i}>
                  <rect
                    x={x}
                    y={y}
                    width={r - x}
                    height={b - y}
                    fill="none"
                    stroke="#ffbe57"
                    strokeWidth="3"
                  />
                  <text
                    x={x + 3}
                    y={Math.max(21, y - 5)}
                    fill="#ffda84"
                    style={{
                      paintOrder: "stroke",
                      stroke: "#15191b",
                      strokeWidth: 3,
                      fontSize: 20,
                    }}
                  >
                    {box.type} {Math.round(box.confidence * 100)}%
                  </text>
                </g>
              );
            })}
          </svg>
        )}
        <span className="source-tag">
          <i className={live ? "dot green" : "dot"} />
          {source === "standby" ? "SAMPLE FRAME" : source.toUpperCase()}
        </span>
        {source === "standby" && (
          <>
            <div className="reticle" />
            <button className="enable" onClick={() => camera()}>
              <CameraIcon size={16} />
              Enable camera
            </button>
            <a
              className="credit"
              href="https://commons.wikimedia.org/wiki/File:Straight_and_empty_road_(6167822122).jpg"
              target="_blank"
              rel="noreferrer"
            >
              Photo · L. Enking / CC BY-SA
            </a>
          </>
        )}
      </div>
      <div className="vision-actions">
        {source !== "standby" && (
          <button onClick={stop}>
            <Square />
            Stop
          </button>
        )}
        <button onClick={() => upload("image")}>
          <ImagePlus />
          Image
        </button>
        <button onClick={() => upload("video")}>
          <Video />
          Video
        </button>
        <button onClick={() => selectMedia("image", sample)}>
          <Play />
          Test photo
        </button>
        <input
          type="file"
          ref={file}
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f)
              selectMedia(
                file.current?.accept === "video/*" ? "video" : "image",
                URL.createObjectURL(f),
              );
          }}
        />
      </div>
      <div className="camera-status">
        <Aperture size={14} />
        {error ||
          model?.error ||
          (source === "standby"
            ? "Camera on standby"
            : !online
              ? "Backend disconnected"
              : !model?.ready
                ? "Loading model"
                : analyzing
                  ? "Analyzing frame"
                  : pred
                    ? pred.boxes.length + " boxes · " + pred.latency_ms + " ms"
                    : "Waiting for frame")}
      </div>
      <details>
        <summary>
          Camera settings <ChevronDown size={14} />
        </summary>
        <label>
          Input device
          <select
            value={device}
            onChange={(e) => {
              setDevice(e.target.value);
              if (source === "webcam") void camera(e.target.value);
            }}
          >
            <option value="">Default camera</option>
            {cameras.map((d, i) => (
              <option key={d.deviceId || i} value={d.deviceId}>
                {d.label || "Camera " + (i + 1)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Confidence · {threshold.toFixed(2)}
          <input
            type="range"
            min=".05"
            max=".95"
            step=".01"
            value={threshold}
            onChange={(e) => {
              const n = Number(e.target.value);
              setThreshold(n);
              thresholdRef.current = n;
              if (source === "image") restart((v) => v + 1);
            }}
          />
        </label>
      </details>
    </section>
  );
}
