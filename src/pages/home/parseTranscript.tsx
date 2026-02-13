"use client";

import React, { useEffect, useState } from "react";
import { parseTranscript, Turn } from "@/utils/parseTranscript";
import { Eraser, Loader, Podcast, Pointer, Upload } from "lucide-react";
// import GradientIcon, { GradientInlineIcon } from "./gradientIcon";
import TooltipToast from "@/components/ui/tooltipToast";

interface GradientStop {
  offset: string; // e.g., "0%", "50%"
  color: string;  // e.g., "#FF0000", "blue-500" (use hex or standard color names)
}

type Props = {
  onParsed: (turns: Turn[], speakers: string[]) => void;
};

const ParseTranscript = ({ onParsed }: Props) => {
  const [value, setValue] = useState<string>(
    `Todd: I'm here with Rachel. We were talking about expiration dates. You were saying that you throw out your clothes regularly.
Rachel: Fairly regularly.
Todd: Yeah. Do you donate them or just toss them?
Rachel: I put them in the recycling.`
  );
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);

  const handleParse = () => {
    const turns = parseTranscript(value);
    const speakers = Array.from(new Set(turns.map((t) => t.speaker)));
    onParsed(turns, speakers);
  };

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setResults(null);
    
    // 1. Create FormData object to send the file
    const formData = new FormData();
    formData.append('audioFile', file);

    try {
      // 2. Call your new Next.js API route
      const response = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData, // The file is in the body
      });

      if (!response.ok) {
        throw new Error(`Transcription failed: ${response.statusText}`);
      }
      
      // 3. The API route returns the clean WhisperX JSON output
      const whisperxJsonOutput = await response.json(); 

      // 4. Process the results and update the parent state
      const turns = parseTranscript(whisperxJsonOutput.segments);
      const speakers = Array.from(
        new Set(whisperxJsonOutput.segments.map((s: any) => s.speaker))
      );

      setResults(whisperxJsonOutput);
      onParsed(turns, speakers);

    } catch (error) {
      console.error("Error during transcription:", error);
      alert("Failed to transcribe audio. Check the console for details.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-4 bg-white dark:bg-slate-800 rounded-lg shadow">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
        Paste transcript (format: <code>Speaker: text</code>)
      </label>

      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        rows={6}
        className="w-full p-3 rounded border dark:border-slate-600 bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-gray-50"
      />

      <div className="mt-3 pt-4 flex gap-6 text-[#C9D1D9]">
        <span
          onClick={handleParse}
          className="cursor-pointer ps-4"
        >
          <TooltipToast text="Get Started">
            <Pointer size={30} />
          </TooltipToast>
        </span>
        <span className="cursor-pointer"
          onClick={() => { setValue(""); }}
        >
          <TooltipToast text="Clear">
            <Eraser size={30} />
          </TooltipToast>
          {/* <GradientInlineIcon
            icon={Eraser}
            size={30}
            className="drop-shadow-lg cursor-pointer"
          /> */}
        </span>

        <label className="block flex flex-auto justify-end items-center">
          <input
            type="file"
            accept="audio/*"
            onChange={handleUpload}
            className="hidden"
          />
          <span className="text-sm font-medium">
            Upload an audio file:
          </span>
          {
            !loading ?
            <TooltipToast text="Choose" position="left" className="ps-2 cursor-pointer">
              <Podcast size={30} />
            </TooltipToast>
            :
            <Loader size={30} className="ps-2 animate-spin" />
          }
        </label>
      </div>
    </div>
  );
}
export default ParseTranscript;