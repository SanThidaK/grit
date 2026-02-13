// src/utils/parseTranscript.ts
export type Turn = {
  id: number;
  speaker: string;
  text: string;
};

/**
 * parseTranscript
 * Accepts pasted transcript in the form:
 * "Todd: I'm here... \nRachel: Fairly regularly.\nTodd: ..."
 * Returns Turn[]
 */
export const parseTranscript = (input: string): Turn[] => {
  const lines = input
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const turns: Turn[] = lines.map((line, index) => {
    const m = line.match(/^([^:]+):\s*(.+)$/);
    if (m) {
      return { 
        id: index++,
        speaker: m[1].trim(), 
        // speaker: index % 2 + 1, // assign speaker 1 and 2 based on line index (alternating)
        text: m[2].trim() 
      };
    }
    return { id: index++, speaker: "Unknown", text: line };
  });

  return turns;
}
