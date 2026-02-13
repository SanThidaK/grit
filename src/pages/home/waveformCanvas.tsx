"use client";

import React, { useEffect, useRef } from "react";

type Props = {
  aiWave?: Float32Array;
  userWave?: Float32Array;
};

export default function WaveformCanvas({ aiWave, userWave }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !aiWave || !userWave) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Ensure canvas internal size matches CSS size and DPR
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor((canvas.getAttribute("height") ? Number(canvas.getAttribute("height")) : 120) * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Helper: resample data to the number of horizontal pixels for smooth plotting
    const resample = (data: Float32Array, targetLength: number) => {
      if (data.length === 0 || targetLength <= 0) return new Float32Array(0);
      if (data.length === targetLength) return data;
      const out = new Float32Array(targetLength);
      const step = data.length / targetLength;
      for (let i = 0; i < targetLength; i++) {
        // Average over window to reduce aliasing
        const start = Math.floor(i * step);
        const end = Math.min(Math.floor((i + 1) * step), data.length);
        let sum = 0;
        let count = 0;
        for (let j = start; j < end; j++) {
          const v = data[j];
          if (!Number.isFinite(v)) continue;
          sum += v;
          count++;
        }
        out[i] = count ? sum / count : 0;
      }
      return out;
    };

    // Compute horizontal samples equal to CSS pixel width
    const widthPx = Math.max(1, Math.floor(rect.width));
    const ai = resample(aiWave, widthPx);
    const user = resample(userWave, widthPx);

    // Determine amplitude scale (assuming input in [-1, 1])
    // Use a dynamic scale based on observed max to avoid clipping if values > 1
    const maxAbs = (arr: Float32Array) => {
      let m = 0;
      for (let i = 0; i < arr.length; i++) {
        const v = Math.abs(arr[i]);
        if (v > m) m = v;
      }
      return m || 1;
    };
    const aiMax = maxAbs(ai);
    const userMax = maxAbs(user);

    // Vertical layout
    const mid = canvas.height / dpr / 2; // use CSS px
    const gap = 18; // separation between baselines
    const aiBaseline = mid - gap;
    const userBaseline = mid + gap;

    // Scale amplitude to a comfortable height, leaving padding
    const amplitude = Math.max(20, (canvas.height / dpr / 2) - 30);
    const aiScale = amplitude / aiMax;
    const userScale = amplitude / userMax;

    // Draw helper function
    const drawWave = (data: Float32Array, color: string, baseline: number, scale: number) => {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      const stepX = (canvas.width / dpr) / Math.max(1, data.length - 1);
      for (let i = 0; i < data.length; i++) {
        const x = i * stepX;
        const y = baseline - (data[i] * scale); // invert so positive goes up
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    // Optional: baseline lines for reference
    ctx.strokeStyle = "rgba(0,0,0,0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, aiBaseline);
    ctx.lineTo(canvas.width / dpr, aiBaseline);
    ctx.moveTo(0, userBaseline);
    ctx.lineTo(canvas.width / dpr, userBaseline);
    ctx.stroke();

    // Draw AI (purple) and User (green)
    drawWave(ai, "#8B5CF6", aiBaseline, aiScale);
    drawWave(user, "#10B981", userBaseline, userScale);
  }, [aiWave, userWave]);

  return (
    <div className="mt-3">
      <canvas
        ref={canvasRef}
        className="w-full rounded bg-gray-100 dark:bg-slate-700"
        height={120}
      ></canvas>
      <div className="flex justify-between text-xs text-gray-500 mt-1">
        <span className="text-purple-500">AI voice</span>
        <span className="text-green-500">Your voice</span>
      </div>
    </div>
  );
}
