"use client";

import Ambience from "./ambience";
import { useEffect, useRef, useState } from "react";

type Session = { title: string; start: number; end?: number; note?: string };
type Panel = "Start" | "Note" | "Resume";
const panelVoice = { Start: "gonna_do", Note: "note", Resume: undefined };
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

const messages = [
  {
    headline: "You are doing great! Keep going!!",
    body: "Believe yourself and believe in the process!",
  },
];
const messageDuration = 30000;

function Companion({ clip }: { clip: "study" | "wave" | "clap" }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // The poster remains visible if autoplay is unavailable.
      video.current?.play().catch(() => {});
    }
  }, [clip]);

  return (
    <video
      key={clip}
      className="companion"
      data-clip={clip}
      aria-hidden="true"
      ref={video}
      muted
      playsInline
      loop={clip === "study"}
      poster={clip === "study" ? "/study.webp" : "/wave.webp"}
      src={clip === "clap" ? "/clap_clip.mp4" : `/${clip}.webm`}
      preload="none"
    />
  );
}
function TaskHistory({ rows, onStart }: {
  rows: Session[];
  onStart: (title: string) => void;
}) {
  const [selected, setSelected] = useState(rows[0]?.title);
  const titles = [...new Set(rows.filter((row) => row.end).map((row) => row.title))];
  const notes = rows.filter((row) => row.title === selected && row.note);

  return (
    <div className="history">
      <div className="task-list" role="group" aria-label="Previous tasks">
        {titles.map((title) => (
          <button
            key={title}
            aria-pressed={title === selected}
            onClick={() => setSelected(title)}
          >
            {title}
          </button>
        ))}
      </div>
      <div className="task-notes" aria-live="polite">
        {notes.length ? notes.map((row) => (
          <div key={row.start}>
            <time dateTime={new Date(row.start).toISOString()}>
              {new Date(row.start).toLocaleDateString()} · {time(row.start)}
            </time>
            {row.note}
          </div>
        )) : "No notes yet."}
      </div>
      <button className="start" aria-label="Start" onClick={() => onStart(selected)} />
    </div>
  );
}

export default function Home() {
  const [rows, setRows] = useState<Session[]>([]);
  const [now, setNow] = useState<number>();

  const [celebratedStart, setCelebratedStart] = useState<number>();
  const [panel, setPanel] = useState<Panel>();
  const [error, setError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const latest = rows[0];
  const working = Boolean(latest && !latest.end);
  const celebrating = latest?.end != null && latest.start === celebratedStart;
  const elapsed = working && now ? Math.max(0, now - latest.start) : 0;
  const message =
    messages[Math.floor(elapsed / messageDuration) % messages.length];

  const voice = useRef<HTMLAudioElement>(null);
  const clip = !now ? undefined
    : panel ? panelVoice[panel]
    : working ? "believe"
    : celebrating ? "best"
    : "ready";

  useEffect(() => {
    if (!clip) return;
    const player = voice.current!;
    player.src = `/tts/${clip}.mp3`;
    player.play().catch(() => {});
    return () => player.pause();
  }, [clip]);

  useEffect(() => {
    function load() {
      try {
        setRows(JSON.parse(localStorage.getItem(key) || "[]"));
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
    if (!dialog.current?.open) dialog.current?.showModal();
    requestAnimationFrame(() =>
      dialog.current
        ?.querySelector<HTMLElement>(
          next === "Resume" ? ".task-list [aria-pressed=true]" : "form input, textarea",
        )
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
  function endSession() {
    if (save([{ ...latest, end: Date.now() }, ...rows.slice(1)]))
      show("Note");
  }
  const startButton = (
    <button
      className="start"
      disabled={!now}
      onClick={() => show("Start")}
      aria-label="Start"
    />
  );
  return (
    <main className={working ? "studying" : undefined}>
      <audio ref={voice} />
      {working ? (
        <Ambience>
          <Petals />
        </Ambience>
      ) : (
        <>
          <div className="tree" aria-hidden="true" />
          <Petals />
        </>
      )}
      <header>Vaezryth</header>
      {now && (
        <Companion clip={working ? "study" : celebrating ? "clap" : "wave"} />
      )}

      <div className="clock">
        {now && (
          <>
            <time>{time(now)}</time>
            <div>{day(now)}</div>
          </>
        )}
      </div>
      <section>
        {working ? (
          <div className="greeting encouragement">
            <h1>
              <span className="prompt">{message.headline}</span>{" "}
              <span>{message.body}</span>
            </h1>
            <button className="stop" onClick={endSession} aria-label="End session" />
          </div>
        ) : celebrating ? (
          <div className="greeting celebration">
            <div role="status">
              <h1>
                Hey, you did a really good job today! I&apos;m very happy you
                did all this! <span className="prompt">Keep continuing your best!</span>
              </h1>
            </div>
            {startButton}
          </div>
        ) : (
          <div className="greeting">
            <h1>
              Hey there~ <br />
              come, let&apos;s start working <br />
              on our dream goal!
            </h1>
            <div className="prompt">
              Are you ready?
              {startButton}
            </div>
          </div>
        )}
        {error && !panel && <p role="alert">{error}</p>}
      </section>
      <dialog
        className="task-dialog"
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
        {panel === "Resume" && (
          <button className="back" aria-label="Back" onClick={() => show("Start")}>
            ←
          </button>
        )}
        <h2 id="panel-title">
          {panel === "Start"
            ? "so, what you gonna do now?"
            : panel === "Note"
              ? "Hey, I know you are tired now, but just leave a small note for the next time!"
              : "So, which one is it?"}
        </h2>
        {panel === "Resume" && <TaskHistory rows={rows} onStart={start} />}
        {panel && (
          <form
            hidden={panel === "Resume"}
            key={panel === "Note" ? "note" : "task"}
            onSubmit={(e) => {
              e.preventDefault();
              const value = String(
                new FormData(e.currentTarget).get("text"),
              ).trim();
              if (panel === "Start") start(value);
              else if (save([{ ...latest, note: value }, ...rows.slice(1)])) {
                setCelebratedStart(latest.start);
              }
            }}
          >
            {panel !== "Note" ? (
              <input
                name="text"
                required
                pattern=".*\S.*"
                maxLength={120}
                aria-label="Task"
                placeholder="chapter 4, human anatomy"
              />
            ) : (
              <textarea
                name="text"
                maxLength={600}
                aria-label="Note"
                placeholder="Page 42"
              />
            )}
            {panel !== "Note" ? (
              <>
                <button type="submit" className="start" aria-label="Start" />
                {latest?.end && (
                  <button
                    type="button"
                    className="resume"
                    aria-label="Resume old task"
                    onClick={() => show("Resume")}
                  />
                )}
              </>
            ) : (
              <div className="actions">
                <button type="button" onClick={() => dialog.current?.close()}>
                  Skip
                </button>
                <button type="submit" className="save" aria-label="Save" />
              </div>
            )}
          </form>
        )}
        {error && <p role="alert">{error}</p>}
      </dialog>
    </main>
  );
}
