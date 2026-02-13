/* ----- helpers ----- */

export const computeWordDiff = (spoken: string, expected: string) => {
  const spokenWords = normalizeWords(spoken);
  const expectedWords = normalizeWords(expected);
  // console.log('Normalized words -- ', { spokenWords, expectedWords });
  // Map each expected word to whether user matched it at same position
  const diff: { word: string; match: boolean; spokenWord?: string }[] = [];
  let score: any = 0;

  expectedWords.forEach((word, i) => {
    score += spokenWords.includes(word) ? 1 : 0;
    diff.push({
      word,
      match: spokenWords.includes(word) ? true : false,
      spokenWord: spokenWords[i] ?? null,
    });
  });
  return { wordDiff: diff, wordScore: ((score / expectedWords.length) * 100).toFixed(1) };
}

const normalizeWords = (s: string) => {
  return s
    .toLowerCase()
    .replace(/[^\w\s']/g, "")
    .split(/\s+/)
    .filter(Boolean);
}

// Utility function to clean and tokenize the text
// const normalizeWords = (text: string): string[] => {
//   // Convert to lowercase, remove punctuation (keeping only letters and spaces),
//   // and split by whitespace, filtering out empty strings.
//   return text
//     .toLowerCase()
//     .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "")
//     .split(/\s+/)
//     .filter(word => word.length > 0);
// };




// Pronunciation scoring can be more complex, involving phonetic analysis.
export const checkPronunciation = (aiBase64: any, userBase64: any) => {
  try {
    if (!aiBase64 || !userBase64) {
      console.log("Missing audio data");
    }

    // Convert base64 to Float32 waveform arrays
    const aiArray = decodeAudioBase64(aiBase64);
    const userArray = decodeAudioBase64(userBase64);

    // Compute cosine similarity
    const score = cosineSimilarity(aiArray, userArray);

    return score;
  } catch (err: any) {
    console.error("pronunciation error:", err);
    // return { error: err.message };
  }
}

/** Decode base64 PCM-ish data into Float32Array (rough energy extraction) */
const decodeAudioBase64 = (base64: string): Float32Array => {
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  // Simple normalization 0-1 (you can replace with full PCM decode if needed)
  const step = Math.floor(bytes.length / 1000) || 1;
  const result = new Float32Array(Math.ceil(bytes.length / step));
  for (let i = 0, j = 0; i < bytes.length; i += step, j++) {
    result[j] = (bytes[i] - 128) / 128;
  }
  return result;
}

/** Cosine similarity of two Float32Arrays */
const cosineSimilarity = (a: Float32Array, b: Float32Array): number => {
  console.log('Cosine similarity inputs:', { a, b });
  const len = Math.min(a.length, b.length);
  let dot = 0,
    magA = 0,
    magB = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  return dot / (Math.sqrt(magA) * Math.sqrt(magB) || 1);
}

export const audioToB64 = async (urlOrBlob: string | Blob | any, type: 'audio' | 'blob'): Promise<string> => {
  // Convert both audios to base64 strings
  let blob: any = null;
  if (type === 'audio') {
    const src = urlOrBlob.src;
    if (!src) throw new Error("Audio element has no src.");
    const response = await fetch(src);
    blob = await response.blob();
    if (!blob) throw new Error("Audio element has no src.");
  } else {
    blob = typeof urlOrBlob === "string" ? await fetch(urlOrBlob).then(r => r.blob()) : urlOrBlob;
  }
  const arrayBuffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

// export const audioTagToB64 = (audioUrl: string): Promise<string> => {
//   return new Promise((resolve, reject) => {
//     const audio = new Audio(audioUrl);
//     audio.crossOrigin = "Anonymous";
//     audio.addEventListener("canplaythrough", () => {
//       const canvas = document.createElement("canvas");
//       const ctx = canvas.getContext("2d");
//       if (!ctx) {
//         reject("Could not get canvas context");
//         return;
//       }
//       canvas.width = audio.duration * 100; // arbitrary width
//       canvas.height = 1; // height of 1 pixel
//       ctx.drawImage(audio, 0, 0, canvas.width, canvas.height);
//       const dataUrl = canvas.toDataURL("image/png");
//       const base64 = dataUrl.split(",")[1];
//       resolve(base64);
//     });
//     audio.addEventListener("error", (e) => {
//       reject("Error loading audio");
//     });
//     audio.load();
//   });
// }
// ----- end helpers -----