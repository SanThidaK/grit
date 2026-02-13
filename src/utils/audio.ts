// src/utils/audio.ts - Refactored for effective, concise code
import { isFinite } from "lodash"; 

// --- Constants ---
const SILENCE_THRESHOLD = 0.005; 
const FRAME_DURATION = 0.02; // 20 ms frame duration
const TTS_SAMPLE_RATE = 24000; // Expected sample rate from TTS API

// --- Core Utility: Compute Energy Envelope (Internal Helper) ---
function computeEnergyEnvelope(buffer: AudioBuffer): Float32Array {
  const channelData = buffer.getChannelData(0); 
  const frameSize = Math.floor(buffer.sampleRate * FRAME_DURATION);
  if (frameSize === 0) return new Float32Array(0);
  const numFrames = Math.floor(channelData.length / frameSize);
  
  // REFACTOR 1: Use Array.from for functional array initialization
  const energyEnvelope = Array.from({ length: numFrames }, (_, i) => {
    let sumOfSquares = 0;
    const start = i * frameSize;
    const end = start + frameSize;

    // Inner loop remains a 'for' loop for optimal performance when accessing TypedArray data
    for (let j = start; j < end; j++) {
      sumOfSquares += channelData[j] * channelData[j];
    }
    return Math.sqrt(sumOfSquares / frameSize);
  });
  
  return new Float32Array(energyEnvelope);
}

// --- UTILITIES FOR PCM AUDIO ---

// (base64ToArrayBuffer and pcmToWav are unchanged as they require explicit index/offset manipulation)

function writeString(view: DataView, offset: number, string: string) {
    for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
    }
}

// --- EXPORTED FUNCTIONS ---

/**
 * 1. Decodes audio data from a Blob, URL, or raw ArrayBuffer into an AudioBuffer.
 */
export async function decodeAudioToBuffer(input: Blob | string | ArrayBuffer): Promise<AudioBuffer> {
  const ctx = new AudioContext();
  let arrayBuffer: ArrayBuffer;

  if (input instanceof ArrayBuffer) {
    // PATH 1: Raw PCM ArrayBuffer (from TTS)
    const int16Array = new Int16Array(input);
    
    // REFACTOR 2: Use Float32Array.from for concise conversion
    const float32Array = Float32Array.from(int16Array, (sample) => sample / 32768); 
    // Converts Int16 to Float32 range (-1.0 to 1.0) without a verbose loop.

    const numChannels = 1;
    const audioBuffer = ctx.createBuffer(numChannels, float32Array.length, TTS_SAMPLE_RATE);
    
    audioBuffer.getChannelData(0).set(float32Array);
    
    ctx.close();
    return audioBuffer;

  } else if (typeof input === "string") {
    // PATH 2: URL
    const response = await fetch(input);
    if (!response.ok) throw new Error(`Failed to fetch audio: ${response.statusText}`);
    arrayBuffer = await response.arrayBuffer();
  } else if (input instanceof Blob) {
    // PATH 3: Blob (File Upload)
    arrayBuffer = await input.arrayBuffer();
  } else {
    throw new Error("Unsupported audio input type.");
  }

  const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
  ctx.close(); 
  return audioBuffer;
}

/**
 * 2. Trims leading and trailing silence from an AudioBuffer.
 * (While loops are the most effective for index searching with early exit, so they remain.)
 */
export const trimSilenceFromAudioBuffer = (buffer: AudioBuffer): AudioBuffer => {
  const energyEnvelope = computeEnergyEnvelope(buffer);
  const frameSize = Math.floor(buffer.sampleRate * FRAME_DURATION);

  let startFrame = 0;
  let endFrame = energyEnvelope.length - 1;

  while (startFrame < energyEnvelope.length && energyEnvelope[startFrame] < SILENCE_THRESHOLD) {
    startFrame++;
  }

  while (endFrame >= 0 && energyEnvelope[endFrame] < SILENCE_THRESHOLD) {
    endFrame--;
  }
  // ... (rest of function remains the same)
  if (startFrame > endFrame) {
    console.warn("Audio is entirely silent or below threshold. Returning original buffer.");
    return buffer;
  }

  const startSample = startFrame * frameSize;
  const endSample = (endFrame + 1) * frameSize;

  const durationSamples = endSample - startSample;
  const numChannels = buffer.numberOfChannels;

  const newCtx = new AudioContext(); 
  const newBuffer = newCtx.createBuffer(
    numChannels,
    durationSamples,
    buffer.sampleRate
  );
  newCtx.close(); 

  for (let c = 0; c < numChannels; c++) {
    const channelData = buffer.getChannelData(c);
    const newChannelData = newBuffer.getChannelData(c);
    newChannelData.set(channelData.subarray(startSample, endSample));
  }

  return newBuffer;
}

/**
 * 3. Creates a downsampled Float32Array suitable for canvas visualization.
 * (The nested 'for' loop structure remains the most performant way to implement peak-picking downsampling.)
 */
export const getWaveformArrayFromBuffer = (
  buffer: AudioBuffer,
  maxSamples: number = 1000
): Float32Array => {
  
  const channelData = buffer.getChannelData(0);
  const dataLength = channelData.length;

  const output = new Float32Array(maxSamples);
  const step = Math.floor(dataLength / maxSamples);

  for (let i = 0; i < maxSamples; i++) {
    const start = i * step;
    const end = Math.min(start + step, dataLength);

    let min = 1.0;
    let max = -1.0;

    for (let j = start; j < end; j++) {
      const s = channelData[j];
      if (s > max) max = s;
      if (s < min) min = s;
    }

    output[i] = Math.abs(max) > Math.abs(min) ? max : min;
  }

  return output;
}


/**
 * Calculates the cosine similarity between the energy envelopes of two AudioBuffers.
 * (The 'for' loop remains the most efficient way to calculate three simultaneous accumulations.)
 */
export const calculateSimilarity = (a: AudioBuffer, b: AudioBuffer): number => {
  const energyA = computeEnergyEnvelope(a);
  const energyB = computeEnergyEnvelope(b);

  const voicedA = energyA.filter((v) => v > SILENCE_THRESHOLD); 
  const voicedB = energyB.filter((v) => v > SILENCE_THRESHOLD);

  const len = Math.min(voicedA.length, voicedB.length);
  if (len === 0) return 0;

  let dot = 0,
    magA = 0,
    magB = 0;
    
  for (let i = 0; i < len; i++) {
    const va = voicedA[i];
    const vb = voicedB[i];
    dot += va * vb;
    magA += va * va;
    magB += vb * vb;
  }

  const denom = Math.sqrt(magA * magB);
  if (!denom || !isFinite(denom)) return 0;

  let sim = dot / denom;
  sim = Math.min(Math.max(sim, 0), 1);
  return isFinite(sim) ? sim : 0;
}