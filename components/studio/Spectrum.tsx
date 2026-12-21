"use client";
import { useEffect, useRef, useState } from "react";
import { AudioLines, FileAudio, Pause, Play, RotateCcw } from "lucide-react";
import preview from "./spectrum.json";
import "./signal.css";

function clock(t: number) {
  return Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
}

export default function Spectrum() {
  const player = useRef<HTMLAudioElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const graph = useRef<HTMLCanvasElement>(null);
  const engine = useRef<AnalyserNode | null>(null);
  const [source, setSource] = useState<File | null>(null);
  const [playing, setPlaying] = useState(false);
  const [wave, setWave] = useState(false);
  const [duration, setDuration] = useState(0);
  const [time, setTime] = useState(0);
  const [peak, setPeak] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    const audio = player.current!;
    const url = source ? URL.createObjectURL(source) : "/videos/redshift-score.mp3";
    audio.src = url;
    audio.load();
    return () => {
      audio.pause();
      audio.removeAttribute("src");
      if (source) URL.revokeObjectURL(url);
    };
  }, [source]);

  useEffect(() => () => {
    if (engine.current) void (engine.current.context as AudioContext).close();
    engine.current = null;
  }, []);

  async function toggle() {
    const audio = player.current!;
    if (!audio.paused) return audio.pause();
    setError("");
    try {
      if (!engine.current) {
        const context = new AudioContext();
        const analyser = context.createAnalyser();
        analyser.fftSize = 4096;
        analyser.maxDecibels = -12;
        analyser.smoothingTimeConstant = 0.77;
        context.createMediaElementSource(audio).connect(analyser).connect(context.destination);
        engine.current = analyser;
      }
      await (engine.current.context as AudioContext).resume();
      await audio.play();
    } catch {
      setError("Playback failed. Try an MP3 or WAV file.");
    }
  }

  useEffect(() => {
    const canvas = graph.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const analyser = engine.current;
    const bins = new Uint8Array(2048);
    const trace = new Uint8Array(4096);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let id = 0;
    let last = -Infinity;
    let readout = -Infinity;
    function draw(now: number) {
      if (playing) id = requestAnimationFrame(draw);
      if (now - last < (reduced ? 250 : 32)) return;
      last = now;
      const c = ctx!;
      const {width, height} = canvas;
      c.clearRect(0, 0, width, height);
      const color = c.createLinearGradient(0, height, 0, 0);
      color.addColorStop(0, "#3688ab");
      color.addColorStop(.4, "#76eff1");
      color.addColorStop(.78, "#ffae79");
      color.addColorStop(1, "#ff643a");
      c.fillStyle = color;
      if (analyser) {
        analyser.getByteFrequencyData(bins);
        if (now - readout > 130) {
          const max = bins.reduce((best, v, i) => v > bins[best] ? i : best, 1);
          setPeak(bins[max] ? Math.round(max * analyser.context.sampleRate / analyser.fftSize) : 0);
          readout = now;
        }
      }
      if (wave) {
        if (analyser) analyser.getByteTimeDomainData(trace);
        else trace.fill(128);
        c.beginPath();
        trace.forEach((v,i) => c.lineTo(i * width / trace.length, height * (1 - v / 256)));
        c.strokeStyle = "#71e6ed";
        c.lineWidth = 3;
        c.stroke();
      } else {
        const step = width / preview.length;
        const limit = analyser ? Math.min(bins.length, 20000 * analyser.fftSize / analyser.context.sampleRate) : 1700;
        const boundary = (i: number) => Math.floor(2 * (limit / 2) ** (i / preview.length));
        preview.forEach((sample, i) => {
          const a = boundary(i);
          const b = Math.max(a+1, boundary(i+1));
          const value = analyser ? Math.max(...bins.subarray(a,b)) / 255 : source ? 0 : sample;
          const h = Math.max(3, height * value);
          c.fillRect(i * step, height-h, step * .65, h);
        });
      }
    }
    draw(performance.now());
    return () => cancelAnimationFrame(id);
  }, [playing, wave, source]);

  function change(next: File | null) {
    player.current?.pause();
    setError("");
    setPeak(0);
    setTime(0);
    setDuration(0);
    setSource(next);
  }

  return <div className="signal">
    <audio ref={player} preload="metadata" onPlaying={() => setPlaying(true)}
      onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
      onTimeUpdate={e => setTime(e.currentTarget.currentTime)}
      onLoadedMetadata={e => setDuration(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)}
      onError={() => setError("Couldn’t load this audio. Try an MP3 or WAV file.")} />
    <div className="signal-head">
      <div><h3>Sound in motion</h3><p>Explore the REDSHIFT score or analyze your own audio on this device.</p></div>
      <div className="signal-switch" role="group" aria-label="Visualization">
        <button aria-pressed={!wave} onClick={() => setWave(false)}>Spectrum</button>
        <button aria-pressed={wave} onClick={() => setWave(true)}>Waveform</button>
      </div>
    </div>
    <div className="signal-display">
      <div className="signal-line"><span><AudioLines size={16}/> {playing ? "Live" : time ? "Paused" : source ? "Ready" : "Score preview"}</span>
        <output>{peak ? peak.toLocaleString("en-US") + " Hz" : "—"} <small>Peak</small></output></div>
      <canvas width="1176" height="228" ref={graph} aria-label={wave ? "Audio waveform" : "Frequency spectrum"} role="img"/>
      <div className="signal-line">{(wave ? ["Earlier","Latest"] : ["Bass","Midrange","Treble"]).map(x => <small key={x}>{x}</small>)}</div>
    </div>
    <div className="signal-play">
      <button aria-label={playing ? "Pause audio" : "Play audio"} onClick={toggle}>{playing ? <Pause/> : <Play/>}</button>
      <div className="signal-seek">
        <div className="signal-line"><strong>{source?.name || "REDSHIFT · Original score"}</strong><small>{clock(time)} / {clock(duration)}</small></div>
        <input aria-label="Seek audio" type="range" min="0" max={duration || 1} step=".01" disabled={!duration}
          value={time} onChange={e => {player.current!.currentTime = +e.target.value; setTime(+e.target.value)}}/>
      </div>
      <div className="rs-row">
        {source && <button onClick={() => change(null)}><RotateCcw/> Use score</button>}
        <button onClick={() => file.current?.click()}><FileAudio/> Open audio</button>
        <input ref={file} type="file" hidden accept="audio/*" onChange={e => {
          const next = e.target.files?.[0];
          if (next) change(next);
          e.target.value = "";
        }}/>
      </div>
    </div>
    {error && <p role="alert">{error}</p>}
  </div>;
}
