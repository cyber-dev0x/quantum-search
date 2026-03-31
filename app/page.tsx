"use client";

import { AnimatePresence, motion } from "framer-motion";
import { clsx } from "clsx";
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";

import { ParticleField } from "@/app/components/particle-field";
import { useAmbientHum } from "@/app/components/use-ambient-hum";
import {
  confidenceDescriptor,
  generateQuantumResult,
  getStageMessage,
  stageEnergy,
  type QuantumResult,
  type QuantumStage,
} from "@/app/lib/quantum-engine";

const GITHUB_REPO_URL = "https://github.com/cyber-dev0x/quantum-search";

const stageAccent: Record<QuantumStage, string> = {
  idle: "from-cyan-300/35 via-sky-300/30 to-indigo-300/35",
  input: "from-cyan-200/45 via-blue-200/35 to-purple-200/45",
  processing: "from-fuchsia-300/55 via-cyan-300/55 to-violet-300/55",
  collapse: "from-emerald-200/55 via-cyan-200/55 to-indigo-200/55",
  exploration: "from-cyan-200/40 via-blue-200/35 to-emerald-200/40",
};

function weightBand(weight: number): string {
  if (weight > 0.78) return "Dominant";
  if (weight > 0.64) return "Active";
  return "Peripheral";
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState<QuantumStage>("idle");
  const [result, setResult] = useState<QuantumResult | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [isSubmitLocked, setIsSubmitLocked] = useState(false);

  const { triggerPulse } = useAmbientHum(soundEnabled, stage);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, [clearTimers]);

  const energy = useMemo(() => stageEnergy(stage, query.length), [stage, query.length]);
  const stageMessage = useMemo(() => getStageMessage(stage), [stage]);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalized = query.trim();

    if (!normalized || isSubmitLocked) {
      return;
    }

    clearTimers();
    triggerPulse();

    setIsSubmitLocked(true);
    setStage("processing");

    const processingTimer = window.setTimeout(() => {
      const quantumResult = generateQuantumResult(normalized);
      setResult(quantumResult);
      setStage("collapse");

      const collapseTimer = window.setTimeout(() => {
        setStage("exploration");
        setIsSubmitLocked(false);
      }, 780);

      timersRef.current.push(collapseTimer);
    }, 1500);

    timersRef.current.push(processingTimer);
  };

  const onChange = (value: string) => {
    setQuery(value);

    if (stage === "processing" || stage === "collapse") {
      return;
    }

    if (!value.trim()) {
      setStage(result ? "exploration" : "idle");
      return;
    }

    setStage("input");
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#010204] text-slate-100">
      <div className="pointer-events-none fixed inset-0 -z-20 bg-[radial-gradient(circle_at_20%_25%,rgba(31,68,118,0.35),transparent_50%),radial-gradient(circle_at_78%_6%,rgba(22,174,192,0.2),transparent_38%),radial-gradient(circle_at_50%_90%,rgba(54,96,178,0.22),transparent_50%)]" />
      <div className="quantum-grid pointer-events-none fixed inset-0 -z-20 opacity-25" />
      <ParticleField energy={energy} stage={stage} queryLength={query.length} />

      <motion.div
        animate={{
          opacity: stage === "processing" ? 1 : stage === "collapse" ? 0.92 : 0.35,
          scale: stage === "collapse" ? 1.06 : 1,
        }}
        className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(circle_at_center,rgba(115,228,255,0.21),transparent_55%)]"
        transition={{ duration: 0.95, ease: [0.2, 0.9, 0.2, 1] }}
      />

      <header className="pointer-events-none fixed left-0 top-0 z-20 flex w-full items-center justify-between px-6 py-5 md:px-9">
        <div className="space-y-1">
          <p className="text-[11px] tracking-[0.32em] text-cyan-100/75">QUANTUM SEARCH</p>
          <p className="text-xs text-cyan-50/55">Search beyond the web.</p>
        </div>

        <div className="pointer-events-auto flex items-center gap-3">
          <button
            className={clsx(
              "rounded-full border px-3 py-1.5 text-[11px] uppercase tracking-[0.18em] transition",
              soundEnabled
                ? "border-cyan-300/60 bg-cyan-400/15 text-cyan-100"
                : "border-slate-300/25 bg-slate-500/10 text-slate-200/70 hover:border-cyan-200/50 hover:text-cyan-100",
            )}
            onClick={() => setSoundEnabled((previous) => !previous)}
            type="button"
          >
            {soundEnabled ? "Hum On" : "Hum Off"}
          </button>

          <a
            className="rounded-full border border-cyan-200/30 bg-white/5 px-3 py-1.5 text-[11px] uppercase tracking-[0.18em] text-cyan-100/80 transition hover:border-cyan-100/55 hover:text-cyan-50"
            href={GITHUB_REPO_URL}
            rel="noreferrer"
            target="_blank"
          >
            GitHub
          </a>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col items-center px-5 pb-20 pt-28 md:px-8 md:pt-32">
        <motion.section
          animate={{ y: stage === "exploration" ? -12 : 0 }}
          className="w-full"
          transition={{ duration: 0.8, ease: [0.19, 1, 0.22, 1] }}
        >
          <motion.div
            animate={{ boxShadow: `0 0 ${18 + energy * 44}px rgba(117, 232, 255, ${0.15 + energy * 0.2})` }}
            className="mx-auto w-full max-w-4xl rounded-[2rem] border border-cyan-200/20 bg-black/45 p-5 backdrop-blur-xl md:p-8"
            transition={{ duration: 0.6 }}
          >
            <div className="mb-7 text-center">
              <h1 className="text-4xl font-semibold tracking-[0.08em] text-cyan-50 md:text-6xl">Quantum Search</h1>
              <p className="mt-3 text-sm tracking-[0.26em] text-cyan-100/55">CLASSIFIED PROBABILITY INTERFACE</p>
            </div>

            <form onSubmit={onSubmit}>
              <label className="sr-only" htmlFor="quantum-input">
                Enter query
              </label>

              <div className="group relative overflow-hidden rounded-3xl border border-cyan-200/30 bg-slate-950/70 px-5 py-4 shadow-[inset_0_0_45px_rgba(91,194,255,0.09)]">
                <motion.div
                  className={clsx(
                    "pointer-events-none absolute inset-0 bg-gradient-to-r blur-2xl",
                    stageAccent[stage],
                  )}
                  transition={{ duration: 0.55 }}
                />
                <input
                  autoComplete="off"
                  autoFocus
                  className="relative z-10 h-16 w-full bg-transparent pr-16 text-xl tracking-[0.02em] text-slate-100 outline-none placeholder:text-slate-400/70 md:text-3xl"
                  id="quantum-input"
                  onChange={(event) => onChange(event.target.value)}
                  placeholder="Inject a signal..."
                  spellCheck={false}
                  type="text"
                  value={query}
                />

                <button
                  className={clsx(
                    "absolute right-4 top-1/2 z-10 -translate-y-1/2 rounded-2xl border px-4 py-2 text-xs uppercase tracking-[0.22em] transition",
                    query.trim() && !isSubmitLocked
                      ? "border-cyan-100/60 bg-cyan-300/20 text-cyan-50 hover:bg-cyan-200/30"
                      : "border-slate-500/30 bg-slate-700/20 text-slate-300/40",
                  )}
                  disabled={!query.trim() || isSubmitLocked}
                  type="submit"
                >
                  Collapse
                </button>
              </div>
            </form>

            <div className="mt-5 flex items-center justify-between text-xs uppercase tracking-[0.2em] text-cyan-100/55">
              <p>{stageMessage}</p>
              <p>{query.length > 0 ? `${Math.min(query.length, 128)} qubits` : "No active signal"}</p>
            </div>
          </motion.div>
        </motion.section>

        <AnimatePresence mode="wait">
          {result && (stage === "collapse" || stage === "exploration") ? (
            <motion.section
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              className="mt-10 w-full max-w-6xl space-y-6"
              exit={{ opacity: 0, y: 40, filter: "blur(8px)" }}
              initial={{ opacity: 0, y: 34, filter: "blur(8px)" }}
              key={result.createdAt}
              transition={{ duration: 0.9, ease: [0.19, 1, 0.22, 1] }}
            >
              <div className="grid gap-4 md:grid-cols-3">
                {result.insightBlocks.map((insight, index) => (
                  <motion.article
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-3xl border border-cyan-100/20 bg-slate-950/70 p-5 backdrop-blur-lg"
                    initial={{ opacity: 0, y: 16 }}
                    key={insight.id}
                    transition={{ delay: index * 0.09 + 0.05, duration: 0.55 }}
                  >
                    <p className="text-[10px] uppercase tracking-[0.24em] text-cyan-200/65">Insight Block</p>
                    <h2 className="mt-2 text-sm uppercase tracking-[0.15em] text-cyan-100">{insight.vector}</h2>
                    <p className="mt-3 text-sm leading-relaxed text-slate-200/85">{insight.signal}</p>
                  </motion.article>
                ))}
              </div>

              <motion.section
                animate={{ opacity: 1, y: 0 }}
                className="rounded-3xl border border-cyan-100/20 bg-slate-950/70 p-6 backdrop-blur-lg"
                initial={{ opacity: 0, y: 24 }}
                transition={{ delay: 0.18, duration: 0.6 }}
              >
                <p className="text-[10px] uppercase tracking-[0.24em] text-cyan-200/65">Probability Layers</p>
                <div className="mt-4 space-y-4">
                  {result.probabilityLayers.map((layer) => (
                    <article className="space-y-2" key={layer.id}>
                      <div className="flex items-center justify-between text-sm">
                        <h3 className="uppercase tracking-[0.13em] text-cyan-50">{layer.layer}</h3>
                        <span className="rounded-full border border-cyan-100/25 px-2 py-0.5 text-[10px] uppercase tracking-[0.2em] text-cyan-100/70">
                          {weightBand(layer.weight)}
                        </span>
                      </div>
                      <p className="text-sm text-slate-200/75">{layer.interpretation}</p>
                      <div className="h-1.5 overflow-hidden rounded-full bg-slate-700/45">
                        <motion.div
                          animate={{ width: `${Math.round(layer.weight * 100)}%` }}
                          className="h-full rounded-full bg-gradient-to-r from-cyan-200/85 via-sky-300/80 to-indigo-200/85 shadow-[0_0_20px_rgba(136,230,255,0.8)]"
                          initial={{ width: 0 }}
                          transition={{ duration: 0.95, ease: [0.19, 1, 0.22, 1] }}
                        />
                      </div>
                    </article>
                  ))}
                </div>
              </motion.section>

              <div className="grid gap-4 md:grid-cols-3">
                {result.confidenceSignals.map((signal, index) => (
                  <motion.article
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-3xl border border-cyan-100/20 bg-slate-950/70 p-5 backdrop-blur-lg"
                    initial={{ opacity: 0, y: 20 }}
                    key={signal.id}
                    transition={{ delay: index * 0.12 + 0.22, duration: 0.58 }}
                  >
                    <p className="text-[10px] uppercase tracking-[0.24em] text-cyan-200/65">Confidence Signal</p>
                    <h3 className="mt-2 text-sm uppercase tracking-[0.14em] text-cyan-50">{signal.channel}</h3>

                    <div className="mt-5 flex items-end justify-between">
                      <span className="text-xs uppercase tracking-[0.26em] text-cyan-100/70">
                        {confidenceDescriptor(signal.tone)}
                      </span>
                      <span className="text-[10px] uppercase tracking-[0.2em] text-slate-300/60">Phase {index + 1}</span>
                    </div>

                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800/70">
                      <motion.div
                        animate={{ width: `${Math.round(signal.intensity * 100)}%` }}
                        className={clsx(
                          "h-full rounded-full shadow-[0_0_18px_rgba(117,232,255,0.7)]",
                          signal.tone === "anchored"
                            ? "bg-gradient-to-r from-emerald-200/85 to-cyan-200/90"
                            : signal.tone === "dynamic"
                              ? "bg-gradient-to-r from-cyan-200/85 to-indigo-200/85"
                              : "bg-gradient-to-r from-violet-200/80 to-fuchsia-200/80",
                        )}
                        initial={{ width: 0 }}
                        transition={{ duration: 0.8, delay: 0.28 + index * 0.1 }}
                      />
                    </div>
                  </motion.article>
                ))}
              </div>
            </motion.section>
          ) : null}
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {(stage === "processing" || stage === "collapse") && (
          <motion.div
            animate={{ opacity: 1 }}
            className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <motion.div
              animate={{
                scale: stage === "collapse" ? [0.55, 1.1, 0.9] : [0.7, 0.95, 0.72],
                opacity: stage === "collapse" ? [0.55, 0.95, 0.18] : [0.24, 0.58, 0.24],
              }}
              className="absolute h-[34vmin] w-[34vmin] rounded-full border border-cyan-200/35 bg-cyan-300/8 blur-[1px]"
              transition={{
                duration: stage === "collapse" ? 0.85 : 2.2,
                repeat: stage === "processing" ? Number.POSITIVE_INFINITY : 0,
                ease: [0.16, 1, 0.3, 1],
              }}
            />
            <motion.div
              animate={{
                rotate: stage === "processing" ? 360 : 0,
                scale: stage === "collapse" ? [0.4, 1.4] : [0.88, 1.08, 0.88],
                opacity: stage === "collapse" ? [0.75, 0] : [0.12, 0.38, 0.12],
              }}
              className="absolute h-[54vmin] w-[54vmin] rounded-full border border-cyan-100/20"
              transition={{
                duration: stage === "collapse" ? 0.95 : 3.5,
                repeat: stage === "processing" ? Number.POSITIVE_INFINITY : 0,
                ease: "easeInOut",
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
