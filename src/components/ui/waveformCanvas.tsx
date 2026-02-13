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

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Helper draw
    const drawWave = (data: Float32Array, color: string, yOffset: number) => {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      const step = canvas.width / data.length;
      for (let i = 0; i < data.length; i++) {
        const x = i * step;
        const y = yOffset + data[i] * 40;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    // Draw AI (purple) + User (green)
    drawWave(aiWave, "#8B5CF6", canvas.height / 2 - 20);
    drawWave(userWave, "#10B981", canvas.height / 2 + 20);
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
