export type QuantumStage =
  | "idle"
  | "input"
  | "processing"
  | "collapse"
  | "exploration";

export type ConfidenceTone = "anchored" | "dynamic" | "speculative";

export interface InsightBlock {
  id: string;
  vector: string;
  signal: string;
}

export interface ProbabilityLayer {
  id: string;
  layer: string;
  interpretation: string;
  weight: number;
}

export interface ConfidenceSignal {
  id: string;
  channel: string;
  tone: ConfidenceTone;
  intensity: number;
}

export interface QuantumResult {
  query: string;
  createdAt: string;
  insightBlocks: InsightBlock[];
  probabilityLayers: ProbabilityLayer[];
  confidenceSignals: ConfidenceSignal[];
}

const vectors = [
  "Signal Drift",
  "Context Shear",
  "Intent Echo",
  "Pattern Gravity",
  "Cognitive Refraction",
  "Semantic Turbulence",
  "Latent Alignment",
] as const;

const pressurePoints = [
  "resource concentration",
  "silent coordination",
  "narrative arbitrage",
  "systems latency",
  "institutional inertia",
  "algorithmic leverage",
  "distributed trust",
] as const;

const evolutions = [
  "is moving from observation to orchestration",
  "is shifting from static data to living signals",
  "behaves like an emergent network, not a topic",
  "compresses many weak indicators into one strong pattern",
  "is most useful at the edge where models disagree",
  "reveals power through what stays unspoken",
] as const;

const probabilityFrames = [
  "Operational Layer",
  "Strategic Layer",
  "Behavioral Layer",
  "Temporal Layer",
  "Anomaly Layer",
] as const;

const operationalAxes = [
  "efficiency",
  "control",
  "coordination",
  "resilience",
  "attention",
  "resource flow",
] as const;

const strategicOutcomes = [
  "new gatekeepers",
  "hidden dependency loops",
  "faster strategic pivots",
  "decentralized decision pressure",
  "higher variance outcomes",
  "narrower execution windows",
] as const;

function hashString(input: string): number {
  let hash = 0;

  for (let i = 0; i < input.length; i += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }

  return Math.abs(hash) || 7;
}

function createRng(seed: number) {
  let state = seed >>> 0;

  return () => {
    state = (1664525 * state + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

function pick<T>(rng: () => number, items: readonly T[]): T {
  return items[Math.floor(rng() * items.length)];
}

function normalizeToken(query: string): string {
  const cleaned = query
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[^\w\s-]/g, "")
    .toLowerCase();

  if (!cleaned) {
    return "this signal";
  }

  const [firstWord] = cleaned.split(" ");
  return firstWord.length > 2 ? firstWord : cleaned;
}

function buildInsights(seed: number, anchor: string): InsightBlock[] {
  const rng = createRng(seed ^ 0x8f3a3);

  return Array.from({ length: 3 }, (_, index) => {
    const vector = pick(rng, vectors);
    const point = pick(rng, pressurePoints);
    const evolution = pick(rng, evolutions);

    return {
      id: `insight-${index + 1}`,
      vector,
      signal: `${anchor} behaves like a pressure surface around ${point} and ${evolution}.`,
    };
  });
}

function buildProbabilityLayers(seed: number, anchor: string): ProbabilityLayer[] {
  const rng = createRng(seed ^ 0x1ce11);

  return Array.from({ length: 4 }, (_, index) => {
    const frame = pick(rng, probabilityFrames);
    const axis = pick(rng, operationalAxes);
    const outcome = pick(rng, strategicOutcomes);
    const rawWeight = 0.46 + rng() * 0.47;

    return {
      id: `layer-${index + 1}`,
      layer: frame,
      interpretation: `If interpreted through ${axis}, ${anchor} points toward ${outcome}.`,
      weight: rawWeight,
    };
  }).sort((a, b) => b.weight - a.weight);
}

function buildConfidenceSignals(seed: number): ConfidenceSignal[] {
  const rng = createRng(seed ^ 0x7a224);

  const channels = [
    { id: "signal-coherence", channel: "Signal Coherence", tone: "anchored" as const },
    { id: "model-tension", channel: "Model Tension", tone: "dynamic" as const },
    {
      id: "frontier-uncertainty",
      channel: "Frontier Uncertainty",
      tone: "speculative" as const,
    },
  ];

  return channels.map((entry, index) => ({
    ...entry,
    intensity:
      entry.tone === "anchored"
        ? 0.58 + rng() * 0.33
        : entry.tone === "dynamic"
          ? 0.42 + rng() * 0.4
          : 0.28 + rng() * 0.46 + index * 0.01,
  }));
}

export function generateQuantumResult(query: string): QuantumResult {
  const anchor = normalizeToken(query);
  const seed = hashString(query);

  return {
    query: query.trim(),
    createdAt: new Date().toISOString(),
    insightBlocks: buildInsights(seed, anchor),
    probabilityLayers: buildProbabilityLayers(seed, anchor),
    confidenceSignals: buildConfidenceSignals(seed),
  };
}

export function getStageMessage(stage: QuantumStage): string {
  switch (stage) {
    case "idle":
      return "System idle · awaiting wave input";
    case "input":
      return "Signal coupling detected";
    case "processing":
      return "Collapsing probability lattice";
    case "collapse":
      return "Wavefunction collapse complete";
    case "exploration":
      return "Exploration channel unlocked";
    default:
      return "Quantum field stable";
  }
}

export function stageEnergy(stage: QuantumStage, queryLength: number): number {
  const textEnergy = Math.min(queryLength / 80, 1);

  switch (stage) {
    case "idle":
      return 0.18 + textEnergy * 0.1;
    case "input":
      return 0.35 + textEnergy * 0.32;
    case "processing":
      return 0.9;
    case "collapse":
      return 1;
    case "exploration":
      return 0.58 + textEnergy * 0.16;
    default:
      return 0.25;
  }
}

export function confidenceDescriptor(tone: ConfidenceTone): string {
  switch (tone) {
    case "anchored":
      return "Locked";
    case "dynamic":
      return "Flux";
    case "speculative":
      return "Edge";
    default:
      return "Unknown";
  }
}
