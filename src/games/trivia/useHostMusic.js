import React from "react";

const MUSIC_PREF_KEY = "phone-party-host-music";
const NOTES = [261.63, 329.63, 392, 523.25, 392, 329.63, 293.66, 349.23];

export function useHostMusic() {
  const [enabled, setEnabled] = React.useState(false);
  const [volume, setVolume] = React.useState(() => readPrefs().volume);
  const [error, setError] = React.useState("");
  const audioRef = React.useRef(null);

  React.useEffect(() => {
    writePrefs({ volume });
  }, [volume]);

  React.useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.gain.gain.setTargetAtTime(enabled ? volume : 0, audio.context.currentTime, 0.08);
  }, [enabled, volume]);

  React.useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.stop();
        audioRef.current = null;
      }
    };
  }, []);

  const toggle = async () => {
    try {
      if (!audioRef.current) {
        audioRef.current = createLoop();
      }

      if (audioRef.current.context.state === "suspended") {
        await audioRef.current.context.resume();
      }

      setError("");
      setEnabled((current) => !current);
    } catch {
      setError("Audio is not available in this browser.");
    }
  };

  return {
    enabled,
    volume,
    error,
    toggle,
    setVolume
  };
}

function createLoop() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    throw new Error("Web Audio is not supported.");
  }

  const context = new AudioContextClass();
  const gain = context.createGain();
  gain.gain.value = 0;
  gain.connect(context.destination);

  let step = 0;
  const playNote = () => {
    const oscillator = context.createOscillator();
    const noteGain = context.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.value = NOTES[step % NOTES.length];
    noteGain.gain.setValueAtTime(0, context.currentTime);
    noteGain.gain.linearRampToValueAtTime(0.55, context.currentTime + 0.03);
    noteGain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.38);
    oscillator.connect(noteGain);
    noteGain.connect(gain);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.42);
    step += 1;
  };

  playNote();
  const timer = setInterval(playNote, 420);

  return {
    context,
    gain,
    stop() {
      clearInterval(timer);
      context.close();
    }
  };
}

function readPrefs() {
  try {
    return {
      volume: 0.35,
      ...JSON.parse(localStorage.getItem(MUSIC_PREF_KEY) || "{}")
    };
  } catch {
    return { volume: 0.35 };
  }
}

function writePrefs(prefs) {
  localStorage.setItem(MUSIC_PREF_KEY, JSON.stringify(prefs));
}
