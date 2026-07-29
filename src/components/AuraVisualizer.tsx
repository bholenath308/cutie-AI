import React, { useEffect, useRef } from "react";
import { AuraColor, SessionState } from "../types";

interface AuraVisualizerProps {
  auraColor: AuraColor;
  sessionState: SessionState;
  inputVolume: number;
  outputVolume: number;
  getOutputFrequencyData: () => Uint8Array;
  getInputFrequencyData: () => Uint8Array;
}

const COLOR_MAP: Record<AuraColor, { primary: string; secondary: string; glow: string }> = {
  pink: { primary: "#ec4899", secondary: "#f43f5e", glow: "rgba(236, 72, 153, 0.4)" },
  purple: { primary: "#a855f7", secondary: "#ec4899", glow: "rgba(168, 85, 247, 0.4)" },
  cyan: { primary: "#06b6d4", secondary: "#3b82f6", glow: "rgba(6, 182, 212, 0.4)" },
  rose: { primary: "#f43f5e", secondary: "#fb7185", glow: "rgba(244, 63, 94, 0.4)" },
  violet: { primary: "#8b5cf6", secondary: "#d946ef", glow: "rgba(139, 92, 246, 0.4)" },
  emerald: { primary: "#10b981", secondary: "#06b6d4", glow: "rgba(16, 185, 129, 0.4)" },
  amber: { primary: "#f59e0b", secondary: "#ef4444", glow: "rgba(245, 158, 11, 0.4)" },
  crimson: { primary: "#e11d48", secondary: "#9333ea", glow: "rgba(225, 29, 72, 0.4)" },
};

export const AuraVisualizer: React.FC<AuraVisualizerProps> = ({
  auraColor,
  sessionState,
  inputVolume,
  outputVolume,
  getOutputFrequencyData,
  getInputFrequencyData,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let rotation = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const centerY = height / 2;

      ctx.clearRect(0, 0, width, height);

      const colors = COLOR_MAP[auraColor] || COLOR_MAP.pink;
      const activeVolume = sessionState === "speaking" ? outputVolume : inputVolume;

      // 1. Background radial aura glow
      const baseRadius = Math.min(width, height) * 0.35;
      const pulseRadius = baseRadius + activeVolume * 80;

      const bgGlow = ctx.createRadialGradient(
        centerX,
        centerY,
        20,
        centerX,
        centerY,
        pulseRadius * 1.8
      );
      bgGlow.addColorStop(0, colors.primary + (sessionState === "disconnected" ? "15" : "40"));
      bgGlow.addColorStop(0.5, colors.secondary + (sessionState === "disconnected" ? "0A" : "20"));
      bgGlow.addColorStop(1, "transparent");

      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, width, height);

      // 2. Frequency Spectrum Waveform Ring
      const freqData =
        sessionState === "speaking"
          ? getOutputFrequencyData()
          : sessionState === "listening"
          ? getInputFrequencyData()
          : new Uint8Array(0);

      const numPoints = 64;
      const radius = Math.min(width, height) * 0.22;

      ctx.save();
      ctx.translate(centerX, centerY);
      rotation += 0.005;
      ctx.rotate(rotation);

      if (sessionState !== "disconnected") {
        ctx.beginPath();
        for (let i = 0; i < numPoints; i++) {
          const angle = (i / numPoints) * Math.PI * 2;
          const val = freqData[i % freqData.length] || 0;
          const amp = (val / 255) * 60 + activeVolume * 30;
          const r = radius + amp;

          const x = Math.cos(angle) * r;
          const y = Math.sin(angle) * r;

          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = colors.primary;
        ctx.lineWidth = 2.5;
        ctx.shadowBlur = 20;
        ctx.shadowColor = colors.primary;
        ctx.stroke();

        // Inner harmonic ring
        ctx.beginPath();
        for (let i = 0; i < numPoints; i++) {
          const angle = (i / numPoints) * Math.PI * 2;
          const val = freqData[(i + 10) % freqData.length] || 0;
          const amp = (val / 255) * 40 + activeVolume * 20;
          const r = radius * 0.85 - amp * 0.5;

          const x = Math.cos(angle) * r;
          const y = Math.sin(angle) * r;

          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = colors.secondary;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      ctx.restore();

      // 3. Floating Particle Stars
      const particleCount = sessionState === "speaking" ? 40 : 20;
      for (let i = 0; i < particleCount; i++) {
        const pAngle = (i / particleCount) * Math.PI * 2 + rotation * (i % 2 === 0 ? 1 : -1);
        const pDist = radius * 1.3 + Math.sin(rotation * 2 + i) * 30 + (i % 5) * 15;
        const px = centerX + Math.cos(pAngle) * pDist;
        const py = centerY + Math.sin(pAngle) * pDist;
        const pSize = 1.5 + (i % 3) + activeVolume * 2;

        ctx.beginPath();
        ctx.arc(px, py, pSize, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? colors.primary : colors.secondary;
        ctx.shadowBlur = 10;
        ctx.shadowColor = colors.primary;
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [auraColor, sessionState, inputVolume, outputVolume]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      aria-hidden="true"
    />
  );
};
