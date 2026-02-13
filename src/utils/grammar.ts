// src/utils/grammar.ts

// Define the required structured output for type safety
export interface GrammarCorrection {
  correctedText: string;
  suggestions: {
    error: string;
    correction: string;
    title: string;
    explanation: string;
  }[];
}

export async function checkGrammar(text: string): Promise<GrammarCorrection> {
  const puter = (window as any).puter;
  // ... (puter checks and chatFunction definition remain the same) ...
  const chatFunction = puter.ai.chat.create || puter.ai.chat;

  // const SYSTEM_PROMPT = `You are a text processing API. Your sole function is to analyze the user's input and return a JSON object that strictly adheres to the following structure. 

  // **STRICT COMPLIANCE MANDATE:** The 'correctedText' field MUST be the final, revised version. For every single difference, change, insertion, deletion, or correction between the user's input and the final 'correctedText', there MUST be a corresponding, explicit entry in the 'suggestions' array. Do not omit any correction from the 'suggestions' array. The unnecessary blank space (e.g., typing space twice) between words should be ignored.

  // Identify all grammatical errors and all instances of informal or colloquial style.

  // The JSON structure MUST be:
  // {
  //   "correctedText": string,
  //   "suggestions": [{
  //     "error": "The informal or incorrect phrase from the original text (e.g., 'wit', 'share with you')",
  //     "correction": "The suggested formal/correct replacement (e.g., 'with', 'share it with you')",
  //     "title": "A brief title for the type of correction (e.g., 'Grammar Error', 'Spelling Error', 'Informal Style', 'Missing Pronoun')",
  //     "explanation": "Brief explanation of the correction or style improvement."
  //   }]
  // }

  // Return ONLY the JSON object. Do not include any introductory or concluding text.`;

  const SYSTEM_PROMPT = `You are a text processing API. Your sole function is to analyze the user's input and return a JSON object that strictly adheres to the following structure. 

  STRICT COMPLIANCE MANDATE: The 'correctedText' field MUST be the final, revised version. For every single difference, change, insertion, deletion, or correction between the user's input and the final 'correctedText', there MUST be a corresponding, explicit entry in the 'suggestions' array. Do not omit any correction from the 'suggestions' array. The unnecessary blank space (e.g., typing space twice) between words should be ignored.

  **CRITICAL SYNCHRONIZATION RULE:** If a word is inserted (e.g., 'it'), the 'error' field MUST be the phrase that immediately precedes and follows the insertion point. For instance, if you change 'share with you' to 'share it with you', the suggestion MUST be: {"error": "share with you", "correction": "share it with you"}.

  Identify all grammatical errors and all instances of informal or colloquial style.

  The JSON structure MUST be:
  {
    "correctedText": string,
    "suggestions": [{
      "error": "The informal or incorrect phrase from the original text (e.g., 'cak', 'wit you', 'share with you')",
      "correction": "The suggested formal/correct replacement (e.g., 'cake', 'with you', 'share it with you')",
      "title": "A brief title for the type of correction",
      "explanation": "Brief extra explanation of the correction or style improvement."
    }]
  }

  Return ONLY the JSON object. Do not include any introductory or concluding text.`;

  try {
    const checkText = `Please correct the formal grammar and spelling, missing pronoun (adj, adv), enhancing clarity and formality in the following text: "${text}" Provide extra explanation or formatting. and return like this json format ${SYSTEM_PROMPT}`;
    const response = await chatFunction(checkText, {
      model: 'gpt-4o-mini',
    });

    // CRITICAL FIX: Explicitly check for Puter's internal error structure
    if (response.success === false) {
      // If Puter returns a failed response object, throw it to the outer catch block
      throw new Error(response.error || "Puter API call failed with a non-success response.");
    }

    const jsonString = response?.message?.content?.trim();

    // ... (JSON cleanup and parsing logic from previous step remains the same) ...
    const jsonMatch = jsonString.match(/\{[\s\S]*\}/);

    if (!jsonMatch) {
      throw new Error(`AI returned text that is not a parsable JSON object. Output: ${jsonString.substring(0, 100)}...`);
    }

    const cleanJsonString = jsonMatch[0];
    let correction = JSON.parse(cleanJsonString) as GrammarCorrection;

    if (!Array.isArray(correction.suggestions)) {
      correction.suggestions = [];
    }

    return correction;

  } catch (error) {
    // This catch block now handles Puter internal errors AND JSON parsing errors.
    const errorMessage = typeof error === 'object' && error !== null && 'message' in error ? error.message : String(error);

    console.error("Puter Grammar Check Failed:", error);

    // Ensure a structured error object is ALWAYS returned, even on failure.
    // This prevents the upstream component from trying to read 'undefined'.
    return {
      correctedText: "",
      suggestions: [{
        error: "Service Failure",
        correction: "Analysis failed.",
        title: "Puter Service Error",
        explanation: `AI service error detected. Details: ${errorMessage}`
      }]
    };
  }
}

/**
 * Compares original and corrected text by content (ignoring space variations) 
 * and wraps inserted/changed words in a span tag for highlighting.
 * Uses a nested loop/lookahead to correctly account for words deleted from the original text.
 */
export const highlightDifferences = (original: string, corrected: string): string => {
  if (!original || !corrected) return corrected;

  // Helper to normalize text: replace all sequences of whitespace with a single space, then trim.
  const normalizeSpacing = (text: string) => text.replace(/\s+/g, ' ').trim();

  const originalWordsClean = normalizeSpacing(original).split(' ');
  const correctedWordsClean = normalizeSpacing(corrected).split(' ');

  const insertedWordsClean = new Set<string>();
  let oIndex = 0; // Pointer for originalWordsClean

  correctedWordsClean.forEach((cWord) => {
    let matchFound = false;
    let tempOIndex = oIndex;

    // Nested loop: Look ahead in the original array for the next match.
    // This implicitly skips any deleted words in the original array.
    while (tempOIndex < originalWordsClean.length) {
      if (cWord === originalWordsClean[tempOIndex]) {
        // Match found! Advance original pointer past the match
        oIndex = tempOIndex + 1;
        matchFound = true;
        break;
      }
      tempOIndex++;
    }

    if (!matchFound) {
      // Word was not found in the remainder of the original text -> It's an insertion/change.
      insertedWordsClean.add(cWord);
    }
    // Note: oIndex is ONLY advanced on a match, which is the key to ignoring deletions.
  });

  if (insertedWordsClean.size === 0) {
    return corrected;
  }

  let highlightedText = corrected;
  const highlightClass = 'underline decoration-pink-400 cursor-pointer clickable-correction';

  // Apply the wrap using the same reliable ES6 iteration logic
  insertedWordsClean.forEach((word: string) => {
    // Regex to match the word while avoiding re-wrapping an already existing span.
    const regex = new RegExp(`\\b${word}\\b(?!([^<]*>)|[^<>]*</span)`, 'gi');
    let count = 0;

    highlightedText = highlightedText.replace(regex, (match) => {
      // Only highlight the word once (for simplicity, assuming unique insertions)
      if (count < 1) {
        count++;
        return `<span class="${highlightClass}" data-word="${match.toLowerCase()}">${match}</span>`;
      }
      return match;
    });
  });

  return highlightedText;
}

// Define this function in page.tsx or import it from a new utility file.

/**
 * Performs a word-level diff between the full original and corrected texts 
 * to identify all inserted/changed words for VISUAL highlighting.
 * (This ignores the suggestions array, fixing the AI's synchronization issue).
 */
function findInsertedWordsGlobally(original: string, corrected: string): Set<string> {
  const normalize = (text: string) => text.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, '').replace(/\s+/g, ' ').trim();

  const originalWords = normalize(original).split(' ').filter(w => w);
  const correctedWords = normalize(corrected).split(' ').filter(w => w);

  const insertedWords = new Set<string>();
  let oIndex = 0; // Pointer for originalWords

  correctedWords.forEach(cWord => {
    let matchFound = false;
    let tempOIndex = oIndex;

    // Look ahead in original to find the next matching word (skips deleted words)
    while (tempOIndex < originalWords.length) {
      if (cWord === originalWords[tempOIndex]) {
        oIndex = tempOIndex + 1;
        matchFound = true;
        break;
      }
      tempOIndex++;
    }

    if (!matchFound) {
      // Word was not found in the remainder of the original text -> It's an insertion/change.
      insertedWords.add(cWord);
    }
  });

  return insertedWords;
}

/**
 * Generates the highlighted HTML by finding the entire corrected phrase (s.correction) 
 * in the full correctedText and wrapping it with the suggestion index.
 */
export const generateHighlightedHtml = (
  correctedText: string,
  suggestions: GrammarCorrection['suggestions']
): { __html: string } => {

  let html = correctedText;
  const highlightClass = 'underline decoration-pink-400 cursor-pointer clickable-correction';
  const totalLength = suggestions.length;

  // Iterate backward to avoid indexing issues during replacements.
  // We reverse a shallow copy and use forEach.
  [...suggestions].reverse().forEach((s, index) => {

    // Calculate the original index 'i' (for data-suggestion-index)
    const originalIndex = totalLength - 1 - index;

    const correctionPhrase = s.correction;

    if (correctionPhrase) {
      // CRITICAL: Create a regex to find the ENTIRE correction phrase in the HTML string.
      // Using a simple string literal replacement within the regex pattern.
      // The 'i' flag ensures case-insensitivity.
      const regex = new RegExp(correctionPhrase.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'), 'i');
      // Check if the phrase exists in the current HTML state.
      if (html.match(regex)) {

        // Replace the entire phrase with the span tag.
        // We use a replacement function to ensure the case from the original match is preserved.
        // NOTE: This will only replace the FIRST occurrence, which is generally desired 
        // for accepting a targeted correction.
        html = html.replace(regex, (match) => {
          // Embed the suggestion index into the data attribute
          return `<span class="${highlightClass}" data-suggestion-index="${originalIndex}" data-word="${match.toLowerCase()}">${match}</span>`;
        });
      }
    }
  });

  return { __html: html };
}