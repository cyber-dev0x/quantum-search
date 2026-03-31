"use client";

import { useCallback, useEffect, useRef } from "react";

import type { QuantumStage } from "@/app/lib/quantum-engine";

type HumNodes = {
  context: AudioContext;
  masterGain: GainNode;
  humGain: GainNode;
  shimmerGain: GainNode;
  filter: BiquadFilterNode;
  humOsc: OscillatorNode;
  shimmerOsc: OscillatorNode;
  lfo: OscillatorNode;
  lfoGain: GainNode;
};

const stageGain: Record<QuantumStage, number> = {
  idle: 0.008,
  input: 0.014,
  processing: 0.03,
  collapse: 0.034,
  exploration: 0.018,
};

const stageFilter: Record<QuantumStage, number> = {
  idle: 320,
  input: 430,
  processing: 760,
  collapse: 920,
  exploration: 520,
};

export function useAmbientHum(enabled: boolean, stage: QuantumStage) {
  const nodesRef = useRef<HumNodes | null>(null);

  const ensureNodes = useCallback(() => {
    if (typeof window === "undefined") {
      return null;
    }

    if (nodesRef.current) {
      return nodesRef.current;
    }

    const context = new window.AudioContext();

    const masterGain = context.createGain();
    const humGain = context.createGain();
    const shimmerGain = context.createGain();
    const filter = context.createBiquadFilter();

    filter.type = "lowpass";
    filter.frequency.value = stageFilter.idle;
    filter.Q.value = 0.8;

    masterGain.gain.value = 0;
    humGain.gain.value = 0.7;
    shimmerGain.gain.value = 0.25;

    const humOsc = context.createOscillator();
    humOsc.type = "sine";
    humOsc.frequency.value = 55;

    const shimmerOsc = context.createOscillator();
    shimmerOsc.type = "triangle";
    shimmerOsc.frequency.value = 111;

    const lfo = context.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.08;

    const lfoGain = context.createGain();
    lfoGain.gain.value = 14;

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    humOsc.connect(humGain);
    shimmerOsc.connect(shimmerGain);

    humGain.connect(filter);
    shimmerGain.connect(filter);
    filter.connect(masterGain);
    masterGain.connect(context.destination);

    humOsc.start();
    shimmerOsc.start();
    lfo.start();

    nodesRef.current = {
      context,
      masterGain,
      humGain,
      shimmerGain,
      filter,
      humOsc,
      shimmerOsc,
      lfo,
      lfoGain,
    };

    return nodesRef.current;
  }, []);

  const triggerPulse = useCallback(() => {
    if (!enabled) {
      return;
    }

    const nodes = ensureNodes();

    if (!nodes) {
      return;
    }

    const { context } = nodes;
    const osc = context.createOscillator();
    const gain = context.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(420, context.currentTime);
    osc.frequency.exponentialRampToValueAtTime(180, context.currentTime + 0.24);

    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.02, context.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.28);

    osc.connect(gain);
    gain.connect(context.destination);

    osc.start();
    osc.stop(context.currentTime + 0.3);
  }, [enabled, ensureNodes]);

  useEffect(() => {
    const nodes = ensureNodes();

    if (!nodes) {
      return;
    }

    const { context, masterGain, filter } = nodes;

    if (enabled && context.state === "suspended") {
      void context.resume();
    }

    const now = context.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    filter.frequency.cancelScheduledValues(now);

    masterGain.gain.setTargetAtTime(enabled ? stageGain[stage] : 0.0001, now, 0.25);
    filter.frequency.setTargetAtTime(stageFilter[stage], now, 0.2);
  }, [enabled, stage, ensureNodes]);

  useEffect(() => {
    return () => {
      const nodes = nodesRef.current;

      if (!nodes) {
        return;
      }

      nodes.humOsc.stop();
      nodes.shimmerOsc.stop();
      nodes.lfo.stop();
      void nodes.context.close();
      nodesRef.current = null;
    };
  }, []);

  return { triggerPulse };
}
