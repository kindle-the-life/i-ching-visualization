import React, { useEffect, useRef } from 'react';
import { Bit, Locale, Trigram } from '../types/iching';
import { computeDiffractionProfile } from '../utils/ichingMath';

interface OpticalWaveCanvasProps {
  lines: readonly Bit[];
  upperTrigram: Trigram;
  lowerTrigram: Trigram;
  locale: Locale;
  height?: number;
}

export const OpticalWaveCanvas: React.FC<OpticalWaveCanvasProps> = ({
  lines,
  upperTrigram,
  lowerTrigram,
  locale,
  height = 176
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { profile, coherence } = computeDiffractionProfile(lines, 72);
    const upperFreq = upperTrigram.optics.freqMultiplier;
    const lowerFreq = lowerTrigram.optics.freqMultiplier;
    const upperPhase = upperTrigram.optics.phaseOffset;
    const lowerPhase = lowerTrigram.optics.phaseOffset;
    const upperColor = upperTrigram.optics.colorHex;
    const lowerColor = lowerTrigram.optics.colorHex;

    // Count spatial alternations for subtle harmonic ripple realism
    let alternations = 0;
    for (let i = 0; i < 5; i++) {
      if (lines[i] !== lines[i + 1]) alternations++;
    }

    let rafId = 0;
    let time = 0;

    const render = () => {
      rafId = requestAnimationFrame(render);
      time += 0.032;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 360;
      const h = height;
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Background obsidian chamber
      ctx.fillStyle = '#070A12';
      ctx.fillRect(0, 0, w, h);

      // Subtle laboratory calibration grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
      ctx.lineWidth = 1;
      const midY = h * 0.5;
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(w, midY);
      for (let gx = 40; gx < w - 70; gx += 40) {
        ctx.moveTo(gx, 12);
        ctx.lineTo(gx, h - 12);
      }
      ctx.stroke();

      // Zone layout:
      // [0 .. 34]: 6-bit Optical Aperture Slits
      // [36 .. w - 76]: Wave Interference Chamber
      // [w - 72 .. w - 8]: Live Fraunhofer Diffraction Fringe Screen + I(θ) Curve
      const slitX = 18;
      const waveStartX = 38;
      const waveEndX = w - 78;
      const waveW = Math.max(80, waveEndX - waveStartX);
      const screenX = w - 66;
      const screenW = 14;
      const curveX = w - 48;
      const curveMaxW = 38;

      // 1. Draw 6-Bit Optical Aperture Mask on Left
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.moveTo(slitX, 12);
      ctx.lineTo(slitX, h - 12);
      ctx.stroke();

      for (let i = 0; i < 6; i++) {
        // Render Line 6 at top, Line 1 at bottom
        const bit = lines[5 - i];
        const y = 24 + i * ((h - 48) / 5);
        if (bit === 1) {
          ctx.fillStyle = '#F5D38E';
          ctx.shadowColor = '#E8B866';
          ctx.shadowBlur = 8;
          ctx.fillRect(slitX - 6, y - 3.2, 12, 6.4);
        } else {
          ctx.fillStyle = '#6AD3CC';
          ctx.shadowColor = '#4FA9A4';
          ctx.shadowBlur = 7;
          ctx.fillRect(slitX - 6, y - 5.2, 12, 3.2);
          ctx.fillRect(slitX - 6, y + 2.0, 12, 3.2);
        }
        ctx.shadowBlur = 0;

        // Faint wave ray emitted from each slit into the chamber
        ctx.strokeStyle = bit === 1 ? 'rgba(232,184,102,0.12)' : 'rgba(79,169,164,0.12)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(slitX + 7, y);
        ctx.lineTo(waveEndX, midY + (y - midY) * 0.45);
        ctx.stroke();
      }

      // 2. Wave Interference Chamber: Lower Source Wave + Upper Field Wave + Superposition
      const steps = 120;
      const ampLower = h * 0.145;
      const ampUpper = h * 0.145;

      // Lower Trigram Wave (dashed translucent)
      ctx.save();
      ctx.strokeStyle = lowerColor;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1.25;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const x = waveStartX + u * waveW;
        const y =
          midY +
          Math.sin(u * Math.PI * 3.2 * lowerFreq - time * 1.45 + lowerPhase) *
            ampLower *
            (0.65 + 0.35 * Math.sin(u * Math.PI));
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Upper Trigram Wave
      ctx.strokeStyle = upperColor;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const x = waveStartX + u * waveW;
        const y =
          midY +
          Math.sin(u * Math.PI * 3.2 * upperFreq + time * 1.15 + upperPhase) *
            ampUpper *
            (0.65 + 0.35 * Math.sin(u * Math.PI));
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // Superposed Interference Wave (bright luminous hero curve)
      const gradWave = ctx.createLinearGradient(waveStartX, 0, waveEndX, 0);
      gradWave.addColorStop(0, lowerColor);
      gradWave.addColorStop(0.5, '#F8E3B5');
      gradWave.addColorStop(1, upperColor);

      ctx.save();
      ctx.strokeStyle = gradWave;
      ctx.lineWidth = 2.2;
      ctx.shadowColor = '#F5D38E';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const x = waveStartX + u * waveW;
        const env = 0.55 + 0.45 * Math.sin(u * Math.PI);
        const w1 = Math.sin(u * Math.PI * 3.2 * lowerFreq - time * 1.45 + lowerPhase);
        const w2 = Math.sin(u * Math.PI * 3.2 * upperFreq + time * 1.15 + upperPhase);
        const harm =
          0.18 * Math.sin(u * Math.PI * (2 + alternations) - time * 2.0);
        const y = midY + (w1 + w2 + harm) * (h * 0.145) * env;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // 3. Computed Fraunhofer Optical Diffraction Fringe Screen
      const padTop = 14;
      const usableH = h - padTop * 2;
      for (let i = 0; i < profile.length; i++) {
        const intensity = profile[i];
        const y0 = padTop + (i / profile.length) * usableH;
        const segH = usableH / profile.length + 0.6;
        // Blend between celadon and warm gold with intensity
        const alpha = 0.08 + intensity * 0.92;
        const r = Math.round(79 + intensity * (245 - 79));
        const g = Math.round(169 + intensity * (215 - 169));
        const b = Math.round(164 + intensity * (140 - 164));
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
        ctx.fillRect(screenX, y0, screenW, segH);
      }

      // Subtle bezel around fringe screen
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1;
      ctx.strokeRect(screenX, padTop, screenW, usableH);

      // Diffraction Intensity Graph I(θ)
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(245, 211, 142, 0.85)';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < profile.length; i++) {
        const y = padTop + (i / (profile.length - 1)) * usableH;
        const x = curveX + profile[i] * curveMaxW;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Fill softly under I(θ)
      ctx.lineTo(curveX, padTop + usableH);
      ctx.lineTo(curveX, padTop);
      ctx.closePath();
      ctx.fillStyle = 'rgba(232, 184, 102, 0.14)';
      ctx.fill();

      // Crisp micro-telemetry labels inside chamber
      ctx.font = '500 9.5px "JetBrains Mono", "Noto Sans SC", monospace';
      ctx.fillStyle = 'rgba(220, 226, 238, 0.56)';
      ctx.fillText(
        locale === 'zh' ? '六爻光栅' : '6-BIT SLITS',
        4,
        10
      );
      ctx.fillText(
        locale === 'zh'
          ? `合波干涉 · 相干度 ${Math.round(coherence * 100)}%`
          : `INTERFERENCE · COHERENCE ${Math.round(coherence * 100)}%`,
        waveStartX + 4,
        10
      );
      ctx.fillText(
        locale === 'zh' ? '衍射光谱 I(θ)' : 'DIFFRACTION I(θ)',
        screenX - 6,
        10
      );

      ctx.restore();
    };

    render();
    return () => cancelAnimationFrame(rafId);
  }, [lines, upperTrigram, lowerTrigram, locale, height]);

  return (
    <canvas
      ref={canvasRef}
      style={{ height: `${height}px` }}
      className="w-full rounded-xl border border-white/10 block"
      aria-label="Live optical wave interference and diffraction spectrum"
    />
  );
};
