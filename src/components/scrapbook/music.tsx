import { useEffect, useRef, useState } from "react";
import { Music2, Pause } from "lucide-react";
import { Button } from "@/components/ui/button";

// An original, softly synthesized instrumental. No recording or third-party music license is used.
export function MusicControl() {
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");
  const audio = useRef<AudioContext | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const step = useRef(0);
  const notes = [
    261.63, 329.63, 392, 523.25, 440, 392, 329.63, 293.66, 261.63, 349.23, 440, 523.25, 493.88, 392,
    329.63, 293.66,
  ];
  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
      void audio.current?.close();
    },
    [],
  );
  async function toggle() {
    try {
      if (playing) {
        if (timer.current) clearInterval(timer.current);
        timer.current = null;
        await audio.current?.suspend();
        setPlaying(false);
        sessionStorage.setItem("rae-music", "off");
        return;
      }
      const context = audio.current ?? new AudioContext();
      audio.current = context;
      await context.resume();
      const chime = () => {
        const frequency = notes[step.current % notes.length];
        if (!frequency) return;
        const now = context.currentTime;
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.055, now + 0.045);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 2.2);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(now);
        oscillator.stop(now + 2.3);
        step.current += 1;
      };
      chime();
      timer.current = setInterval(chime, 800);
      setPlaying(true);
      setError("");
      sessionStorage.setItem("rae-music", "on");
    } catch {
      setError("Music couldn’t start. Please try again.");
      setPlaying(false);
    }
  }
  return (
    <div className="music-control">
      <Button
        variant="tool"
        onClick={() => void toggle()}
        aria-label={playing ? "Pause music" : "Play gentle music"}
        title={playing ? "Pause gentle music" : "Play gentle music"}
      >
        {playing ? <Pause size={15} /> : <Music2 size={15} />}
        <span>{playing ? "Music on" : "A little music"}</span>
      </Button>
      {error && <span role="status">{error}</span>}
    </div>
  );
}
