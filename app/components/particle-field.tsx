"use client";

import { useEffect, useRef } from "react";

import type { QuantumStage } from "@/app/lib/quantum-engine";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
}

interface ParticleFieldProps {
  energy: number;
  stage: QuantumStage;
  queryLength: number;
}

const BASE_PARTICLES = 90;

export function ParticleField({ energy, stage, queryLength }: ParticleFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const energyRef = useRef(energy);
  const pointerRef = useRef({ x: 0, y: 0, active: false });

  useEffect(() => {
    energyRef.current = energy;
  }, [energy]);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const context = canvas.getContext("2d");

    if (!context) {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;

    const particles: Particle[] = [];
    const particleCount = BASE_PARTICLES + Math.round(Math.min(queryLength, 80) * 0.35);

    const seedParticle = (): Particle => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18,
      size: 0.6 + Math.random() * 2.4,
      phase: Math.random() * Math.PI * 2,
    });

    const resetCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      particles.length = 0;
      for (let i = 0; i < particleCount; i += 1) {
        particles.push(seedParticle());
      }
    };

    resetCanvas();

    let frame = 0;
    let raf = 0;

    const render = () => {
      frame += 1;
      const localEnergy = energyRef.current;

      context.clearRect(0, 0, width, height);
      context.fillStyle = "rgba(2, 5, 16, 0.35)";
      context.fillRect(0, 0, width, height);

      const pointer = pointerRef.current;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        const phasePulse = Math.sin(frame * 0.008 + p.phase);
        const drag = 0.992 - localEnergy * 0.01;

        p.vx *= drag;
        p.vy *= drag;

        p.vx += (Math.random() - 0.5) * (0.01 + localEnergy * 0.03);
        p.vy += (Math.random() - 0.5) * (0.01 + localEnergy * 0.03);

        if (pointer.active) {
          const dx = pointer.x - p.x;
          const dy = pointer.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const pull = Math.max(0, 120 - dist) / 120;

          p.vx += (dx / dist) * pull * 0.012;
          p.vy += (dy / dist) * pull * 0.012;
        }

        p.x += p.vx * (1 + localEnergy * 0.8);
        p.y += p.vy * (1 + localEnergy * 0.8);

        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        const alpha = 0.15 + localEnergy * 0.5 + (phasePulse + 1) * 0.08;
        const hue = 184 + Math.sin(p.phase + frame * 0.002) * 28 + localEnergy * 24;

        context.beginPath();
        context.arc(p.x, p.y, p.size + phasePulse * 0.35, 0, Math.PI * 2);
        context.fillStyle = `hsla(${hue}, 100%, 72%, ${alpha})`;
        context.shadowBlur = 12 + localEnergy * 20;
        context.shadowColor = `hsla(${hue}, 95%, 65%, 0.95)`;
        context.fill();
      }

      context.shadowBlur = 0;

      for (let i = 0; i < particles.length; i += 1) {
        for (let j = i + 1; j < particles.length; j += 1) {
          const a = particles[i];
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 80 + localEnergy * 50) {
            const opacity = (1 - distance / (80 + localEnergy * 50)) * (0.1 + localEnergy * 0.2);

            context.strokeStyle = `rgba(130, 180, 255, ${opacity})`;
            context.lineWidth = 0.6;
            context.beginPath();
            context.moveTo(a.x, a.y);
            context.lineTo(b.x, b.y);
            context.stroke();
          }
        }
      }

      if (stage === "processing" || stage === "collapse") {
        const radius = Math.min(width, height) * (stage === "collapse" ? 0.34 : 0.24);
        const pulse = Math.sin(frame * (stage === "collapse" ? 0.045 : 0.025));

        const gradient = context.createRadialGradient(
          width / 2,
          height / 2,
          radius * 0.2,
          width / 2,
          height / 2,
          radius * 1.2,
        );

        gradient.addColorStop(0, `rgba(120, 200, 255, ${0.2 + pulse * 0.08})`);
        gradient.addColorStop(1, "rgba(120, 200, 255, 0)");

        context.fillStyle = gradient;
        context.beginPath();
        context.arc(width / 2, height / 2, radius + pulse * 26, 0, Math.PI * 2);
        context.fill();
      }

      raf = window.requestAnimationFrame(render);
    };

    raf = window.requestAnimationFrame(render);

    const onPointerMove = (event: PointerEvent) => {
      pointerRef.current.x = event.clientX;
      pointerRef.current.y = event.clientY;
      pointerRef.current.active = true;
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };

    const onResize = () => {
      resetCanvas();
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("resize", onResize);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", onResize);
    };
  }, [queryLength, stage]);

  return <canvas aria-hidden className="pointer-events-none fixed inset-0 -z-10 opacity-80" ref={canvasRef} />;
}
