import { useEffect, useRef, useState } from "react";

const scenes = ["Beach", "Sakura", "Snow", "Rain"] as const;

const particles = {
  Beach: { count: 36, seconds: 5, size: 9 },
  Rain: { count: 68, seconds: 1.5, size: 4 },
  Snow: { count: 70, seconds: 10, size: 6 },
};

function Weather({ scene }: { scene: keyof typeof particles }) {
  const { count, seconds, size } = particles[scene];
  return (
    <div className="weather" data-effect={scene} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 61.8) % 110) - 5 + "%",
            top: scene === "Beach" ? 44 + ((i * 37.3) % 58) + "%" : undefined,
            width: 2 + ((i * 3.73) % size) + "px",
            animationDelay: -(i * 1.37 + 1) * seconds + "s",
            animationDuration: seconds * (1 + ((i * 17) % 29) / 40) + "s",
          }}
        />
      ))}
    </div>
  );
}

export default function Ambience({ children }: { children: React.ReactNode }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(3);
  const [failed, setFailed] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const scene = scenes[index];
  const next = (index + 1) % scenes.length;

  useEffect(() => {
    const player = audio.current!;
    return () => player.pause();
  }, []);

  function play(name: string) {
    const player = audio.current!;
    const track = "/" + name.toLowerCase() + ".mp3";
    if (player.getAttribute("src") !== track) player.src = track;
    player.volume = volume / 10;
    setFailed(false);
    setPlaying(true);
    player.play().catch((error) => {
      if (error.name === "AbortError") return;
      setPlaying(false);
      setFailed(true);
    });
  }

  function changeScene() {
    setIndex(next);
    setFailed(false);
    if (playing) play(scenes[next]);
  }

  function toggleMusic() {
    if (!playing) return play(scene);
    audio.current!.pause();
    setPlaying(false);
  }

  const switchLabel = scene + " · Switch to " + scenes[next];
  const soundLabel = playing
    ? "Mute background audio"
    : "Play background audio";
  return (
    <>
      <div className="scenery" aria-hidden="true" data-scene={scene} />
      {scene === "Sakura" ? children : <Weather key={scene} scene={scene} />}
      <div className="ambience" role="group" aria-label="Study atmosphere">
        <audio ref={audio} loop preload="none" />
        <button
          className="cloud"
          title={switchLabel}
          aria-label={switchLabel}
          onClick={changeScene}
        />
        <span className="sr-only" role="status">
          {scene}
        </span>
        <div className="music-control">
          <button
            className="music"
            aria-label={soundLabel}
            aria-pressed={playing}
            onClick={toggleMusic}
          />
          <label className="volume">
            <input
              type="range"
              min="1"
              max="10"
              step="1"
              aria-label="Volume"
              aria-valuetext={volume + " out of 10"}
              value={volume}
              onChange={(event) => {
                const level = event.currentTarget.valueAsNumber;
                setVolume(level);
                audio.current!.volume = level / 10;
              }}
            />
            <span>{volume}</span>
          </label>
        </div>
        {failed && (
          <span role="alert">Audio unavailable. Tap the note to retry.</span>
        )}
      </div>
    </>
  );
}
