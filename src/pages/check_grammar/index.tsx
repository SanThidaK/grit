"use client";

import React, { useEffect, useRef, useState } from 'react';

import { checkGrammar, generateHighlightedHtml, GrammarCorrection, highlightDifferences } from '@/utils/grammar';
import { CheckCircle, Info, Loader, SpellCheck } from 'lucide-react';
import Wrapper from '@/components/layout/wrapper';
import ModalComponent from '@/components/ui/modalComponent';
import TooltipToast from '@/components/ui/tooltipToast';

interface GrammarResultsDisplayProps {
  originalText: string;
  result: GrammarCorrection | null | undefined;
  onAcceptCorrection: (suggestionIndex: number) => void;
}

// --- Helper Component for Display ---
const GrammarResultsDisplay = ({ originalText, result, onAcceptCorrection }: GrammarResultsDisplayProps) => {

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [explanationText, setExplanationText] = useState<string>("");

  const containerRef = useRef<HTMLDivElement>(null);

  // CRITICAL FIX: Use optional chaining on the entire result object
  const suggestions = Array.isArray(result?.suggestions) ? result.suggestions : [];
  const correctedText = result?.correctedText || '';

  // Use the client-side utility to generate the highlighted HTML
  // const highlightedHtmlString = highlightDifferences(originalText, correctedText);
  // const correctedHtml = { __html: highlightedHtmlString }; 
  const correctedHtml = generateHighlightedHtml(correctedText, suggestions);

  // useEffect(() => {
  //   const container = containerRef.current;
  //   if (!container) return;

  //   // The SINGLE Event Delegation Listener
  //   const delegationListener = (e: MouseEvent) => {
  //     const target = e.target as HTMLElement;
  //     const clickable = target.closest('.clickable-correction');

  //     if (clickable) {
  //       e.preventDefault();

  //       // CRITICAL: Get the index from the data attribute
  //       const indexAttr = clickable.getAttribute('data-suggestion-index');
  //       console.log("Clicked correction with index attribute:", indexAttr);

  //       if (indexAttr !== null) {
  //         const index = parseInt(indexAttr, 10);
  //         // Call the parent function with the index to apply the correction
  //         // onAcceptCorrection(index);

  //         const word = clickable.getAttribute('data-word');
  //         console.log(`Word clicked: ${word}. Applying correction for suggestion index ${index}.`);
  //       }
  //     }
  //   };

  //   container.addEventListener('click', delegationListener as EventListener);

  //   // Apply cursor style
  //   container.querySelectorAll('.clickable-correction').forEach(element => {
  //     (element as HTMLElement).style.cursor = 'pointer';
  //   });

  //   return () => {
  //     container.removeEventListener('click', delegationListener as EventListener);
  //   };

  //   // Dependencies: Re-run when correctedText or the function prop changes.
  // }, [correctedText, onAcceptCorrection]);

  const showExplanation = (explanation: string) => {
    setIsOpen(true);
    setExplanationText(explanation);
  };

  return (
    <div className="space-y-4 pt-4">
      {/* Check for a specific service failure message to render a clear error state */}
      {suggestions.length === 1 && suggestions[0].error === "Service Failure" ? (
        <div className="flex items-center justify-center p-4 bg-red-100 dark:bg-red-800 rounded-lg">
          <SpellCheck className="w-5 h-5 text-red-600 mr-2" />
          <p className="text-red-800 dark:text-red-200 font-medium">Error: {suggestions[0].explanation}</p>
        </div>
      ) : suggestions.length > 0 ? (
        // ... (Show Corrections/Suggestions) ...
        <>
          <div ref={containerRef} className="bg-green-100 dark:bg-green-900 p-3 rounded-lg border border-green-200 dark:border-green-700">
            <p className="text-sm font-semibold text-green-700 dark:text-green-300 mb-1">Corrected Text:</p>
            <p
              className="text-green-900 dark:text-green-100 font-medium"
              // Render the client-generated highlighted HTML
              dangerouslySetInnerHTML={correctedHtml}
            />
          </div>
          {/* ... (Show Suggestions list) ... */}
          <div className="space-y-3 pt-2">
            <h4 className="text-md font-bold text-gray-800 dark:text-gray-200">Suggestions ({suggestions.length})</h4>
            {suggestions.map((s, index) => (
              <div key={index}
                className="border-l-4 border-green-500 pl-3 bg-white dark:bg-slate-800 p-2 rounded shadow-sm"
              >
                <p className="text-sm text-green-600 dark:text-green-400 flex items-center justify-between cursor-pointer">
                  <span className="font-semibold">{s.title}</span>
                  <span onClick={() => showExplanation(s.explanation)}>
                    <TooltipToast text="View Explanation">
                      <Info size={15} />
                    </TooltipToast>
                  </span>
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 cursor-pointer"
                  onClick={() => onAcceptCorrection(index)}
                >
                  <TooltipToast text="Accept">
                    {s.correction}  
                  </TooltipToast>
                </p>
              </div>
            ))}
          </div>
        </>
      ) : (
        // ... (No Errors Found) ...
        <div className="flex items-center justify-center p-4 bg-green-100 dark:bg-green-800 rounded-lg">
          <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
          <p className="text-green-800 dark:text-green-200 font-medium">Perfect grammar! No errors found.</p>
        </div>
      )}

      {/* Explanation Modal */}
      {
        isOpen &&
        <ModalComponent isOpen={isOpen} onClose={setIsOpen}>
          <p>{explanationText}</p>
        </ModalComponent>
      }
    </div>
  );
};
// --- End Helper Component ---


export default function GrammarCheckModal() {
  const [inputText, setInputText] = useState<string>('');
  const [result, setResult] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isChecked, setIsChecked] = useState<boolean>(true);

  const handleCheck = async () => {
    if (!inputText.trim()) {
      setError("Please enter text to check.");
      return;
    }

    setIsLoading(true);
    setIsChecked(true);
    setError(null);
    setResult(null);

    try {
      const correction = await checkGrammar(inputText);
      setResult(correction);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
      setIsChecked(false);
    }
  };

  const handleAcceptCorrection = (suggestionIndex: number) => {
    if (!inputText || !result || !result.suggestions) return;

    const suggestion = result.suggestions[suggestionIndex];
    if (!suggestion) return;

    const newSuggestions = result.suggestions.filter((_, idx) => idx !== suggestionIndex);
    setResult({ ...result, suggestions: newSuggestions });

    const errorPhrase = suggestion.error;
    const correctionPhrase = suggestion.correction;

    // 1. Find the first occurrence of the 'errorPhrase' in the current input text.
    const originalText = inputText;
    const startIndex = originalText.indexOf(errorPhrase);

    if (startIndex === -1) {
      console.error(`Could not find phrase to replace: "${errorPhrase}"`);
      return;
    }

    // 2. Perform the targeted string replacement
    const newText = originalText.substring(0, startIndex) +
      correctionPhrase +
      originalText.substring(startIndex + errorPhrase.length);

    setInputText(newText);
  };

  console.log('ischecked:', isChecked, 'result:', result);

  return (
    <Wrapper>
      <div className="p-4">
        <div className='grid grid-cols-8 gap-4'>
          <div className='col-span-8 lg:col-span-5'>
            <textarea
              className="w-full p-3 mb-4 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white resize-none focus:ring-purple-500 focus:border-purple-500"
              rows={5}
              placeholder="Enter the text you want the AI to analyze and correct..."
              value={inputText}
              onChange={(e) => {
                setInputText(e.target.value);
                setIsChecked(true);
              }}
              disabled={isLoading}
            />

            <div className="flex justify-between items-center">
              {error && <p className="text-sm text-red-500">{error}</p>}
              {!error && !isChecked && <p className="text-sm text-gray-500 dark:text-gray-400">Analysis complete!</p>}

              <button
                onClick={handleCheck}
                disabled={isLoading || inputText.trim().length === 0}
                className="flex items-center px-4 py-2 font-medium rounded-lg bg-gray-200 text-gray-800 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-white disabled:opacity-50 transition-colors duration-200 cursor-pointer"
              >
                {isLoading ? (
                  <Loader className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <SpellCheck className="w-4 h-4 mr-2" />
                )}
                {isLoading ? 'Analyzing...' : 'Check Grammar'}
              </button>
            </div>
          </div>
          {
            !isChecked && !isLoading &&
            <div className='col-span-8 lg:col-span-3'>
              <GrammarResultsDisplay originalText={inputText} result={result}
                onAcceptCorrection={handleAcceptCorrection}
              />
            </div>
          }
        </div>

        {isLoading && (
          <div className="mt-4 flex justify-center items-center h-24">
            <Loader className="animate-spin text-purple-500 mr-2" />
            <span className="text-gray-600 dark:text-gray-400">Consulting...</span>
          </div>
        )}
      </div>
    </Wrapper>
  );
}