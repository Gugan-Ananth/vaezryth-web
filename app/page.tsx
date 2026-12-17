"use client";

import { useEffect, useRef, useState } from "react";

type Session = { title: string; start: number; end?: number; note?: string };
type Panel = "Start" | "Note";
const key = "vaezryth.sessions";
const time = (date: number) =>
  new Date(date).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
const day = (date: number) =>
  new Date(date).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

function Petals() {
  return (
    <div className="petals" aria-hidden="true">
      {Array.from({ length: 40 }, (_, i) => (
        <div
          key={i}
          style={{
            left: ((i * 37) % 110) - 7 + "%",
            animationDelay: -((i * 13.71) % 24) + "s",
            animationDuration: 16 + ((i * 7) % 13) + "s",
            width: 7 + ((i * 7) % 11) + "px",
            opacity: 0.35 + (i % 6) * 0.09,
          }}
        >
          <i
            style={{
              animationDelay: -i * 0.73 + "s",
              animationDuration: 4 + (i % 5) + "s",
            }}
          />
        </div>
      ))}
    </div>
  );
}

function Companion() {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // The poster remains visible if autoplay is unavailable.
      video.current?.play().catch(() => {});
    }
  }, []);

  return (
    <video
      className="companion"
      aria-hidden="true"
      ref={video}
      muted
      playsInline
      poster="/wave.webp"
      src="/wave.webm"
      preload="none"
    />
  );
}
export default function Home() {
  const [rows, setRows] = useState<Session[]>([]);
  const [now, setNow] = useState<number>();

  const [preview, setPreview] = useState(true);
  const [panel, setPanel] = useState<Panel>();
  const [error, setError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const latest = rows[0];
  const working = latest && !latest.end;

  useEffect(() => {
    function load() {
      try {
        setRows(JSON.parse(localStorage.getItem(key) || "[]"));
        setPreview(localStorage.getItem("vaezryth.preview") !== "false");
      } catch {
        setError("Unable to read saved sessions. Check browser storage.");
      }
      setNow(Date.now());
    }
    load();
    window.addEventListener("storage", load);
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearInterval(timer);
      window.removeEventListener("storage", load);
    };
  }, []);

  function show(next: Panel) {
    setPanel(next);
    dialog.current?.showModal();
    requestAnimationFrame(() =>
      dialog.current
        ?.querySelector<HTMLElement>("form input, textarea")
        ?.focus(),
    );
  }
  function save(next: Session[]) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setRows(next);
      setError("");
      dialog.current?.close();
      return true;
    } catch {
      setError("Could not save. Check browser storage and try again.");
      return false;
    }
  }
  function start(title: string) {
    if (title.trim() && !working)
      save([{ title: title.trim(), start: Date.now() }, ...rows]);
  }
  function act() {
    if (!latest) show("Start");
    else if (!working) start(latest.title);
    else if (save([{ ...latest, end: Date.now() }, ...rows.slice(1)]))
      show("Note");
  }
  return (
    <main>
      <div className="tree" aria-hidden="true" />
      <Petals />
      <header>Vaezryth</header>
      <Companion />

      <div className="clock">
        {now && (
          <>
            <time>{time(now)}</time>
            <div>{day(now)}</div>
          </>
        )}
      </div>
      <section>
        {latest && (
          <div className="eyebrow">
            {working ? "In session" : "Last session"}
          </div>
        )}
        {latest ? (
          <>
            <h1>{latest.title}</h1>
            {!working && preview && latest.note && <p>{latest.note}</p>}
            <div className="actions">
              <button className="primary" onClick={act}>
                {working ? "Stop" : "Continue"}
              </button>
              {!working && (
                <button onClick={() => show("Start")}>New task</button>
              )}
            </div>
          </>
        ) : (
          <div className="greeting">
            <h1>
              Hey there~ <br />
              come, let&apos;s start working <br />
              on our dream goal!
            </h1>
            <div className="prompt">
              Are you ready?
              <button
                className="start"
                disabled={!now}
                onClick={act}
                aria-label="Start"
              />
            </div>
          </div>
        )}{" "}
        {error && !panel && <p role="alert">{error}</p>}
      </section>
      <dialog
        onClose={() => setPanel(undefined)}
        ref={dialog}
        aria-labelledby="panel-title"
      >
        <button
          className="close"
          aria-label="Close"
          onClick={() => dialog.current?.close()}
        >
          ×
        </button>
        <h2 id="panel-title">
          {panel === "Start"
            ? "What are you working on?"
            : panel === "Note"
              ? "Leave a note for next time?"
              : panel}
        </h2>
        {(panel === "Start" || panel === "Note") && (
          <form
            key={panel + latest?.start}
            onSubmit={(e) => {
              e.preventDefault();
              const value = String(
                new FormData(e.currentTarget).get("text"),
              ).trim();
              if (panel === "Start") start(value);
              else save([{ ...latest, note: value }, ...rows.slice(1)]);
            }}
          >
            {panel === "Start" ? (
              <input
                name="text"
                required
                pattern=".*\S.*"
                maxLength={120}
                aria-label="Task"
                placeholder="Review conditional probability"
              />
            ) : (
              <textarea
                name="text"
                maxLength={600}
                aria-label="Note"
                placeholder="Where should you pick up?"
              />
            )}
            <div className="actions">
              <button className="primary">
                {panel === "Start" ? "Start working" : "Save & finish"}
              </button>
              {panel === "Note" && (
                <button type="button" onClick={() => dialog.current?.close()}>
                  Skip
                </button>
              )}
            </div>
          </form>
        )}
        {error && <p role="alert">{error}</p>}
      </dialog>
    </main>
  );
}
