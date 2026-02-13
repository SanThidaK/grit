import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Loader2, Play, User, Volume2, Mic, Check } from 'lucide-react';

// Assuming these types are available from textToSpeech.tsx
interface ScriptLine {
  id: number;
  speaker: string;
  text: string;
  startTime: number;
  endTime: number;
  audioUrl?: string; // Generated AI audio
}

enum AppMode {
  SingleTTS = 'SINGLE_TTS',
  ScriptUpload = 'SCRIPT_UPLOAD',
  PracticeSetup = 'PRACTICE_SETUP', // Role selected, generating AI audio
  PracticeActive = 'PRACTICE_ACTIVE', // Ready for line-by-line interaction
}


interface PracticeDialogueProps {
  script: ScriptLine[];
  userRole: string;
  setStatus: React.Dispatch<React.SetStateAction<string>>;
  setScript: React.Dispatch<React.SetStateAction<ScriptLine[]>>;
  onFinish: () => void;
  onBack: () => void;
  generateTTS: (prompt: string, langCode: string) => Promise<string | null>;
  appMode: AppMode;
  setAppMode: React.Dispatch<React.SetStateAction<AppMode>>;
}

const PracticeDialogue: React.FC<PracticeDialogueProps> = ({
  script,
  userRole,
  setStatus,
  setScript,
  onFinish,
  onBack,
  generateTTS,
  appMode,
  setAppMode,
}) => {
  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  // --- SETUP LOGIC: GENERATE AI AUDIO FOR OTHER ROLES ---
  useEffect(() => {
    if (appMode !== AppMode.PracticeSetup) return;

    let isMounted = true;
    const fullyPreparedScript: ScriptLine[] = [...script];
    const linesToGenerate = script.filter(line => line.speaker !== userRole && !line.audioUrl).length;
    let generatedCount = 0;

    const generateAudioForNonUserLines = async () => {
      for (let i = 0; i < fullyPreparedScript.length; i++) {
        const line = fullyPreparedScript[i];
        if (line.speaker !== userRole && !line.audioUrl) {
          if (!isMounted) return;

          setStatus(`Generating line ${++generatedCount}/${linesToGenerate} for ${line.speaker}...`);

          try {
            // Assuming the script is in English for the language code
            const audioUrl = await generateTTS(line.text, 'en-US');
            fullyPreparedScript[i] = { ...line, audioUrl };
          } catch (error) {
            console.error(`Failed to generate audio for ${line.speaker}:`, error);
            fullyPreparedScript[i] = { ...line, audioUrl: undefined };
            setStatus(`Error generating audio for ${line.speaker}. Skipping line.`);
          }
        }
      }

      if (isMounted) {
        setScript(fullyPreparedScript); // Save the script with new URLs
        setAppMode(AppMode.PracticeActive); // Move to active practice
        setStatus(`Audio preparation complete! Start practicing.`);
      }
    };

    generateAudioForNonUserLines();

    return () => {
      isMounted = false;
    };
  }, [appMode, script, userRole, setAppMode, setScript, setStatus, generateTTS]);

  // --- ACTIVE PRACTICE LOGIC ---

  const handleNextLine = useCallback(() => {
    if (currentLineIndex < script.length - 1) {
      setCurrentLineIndex(prev => prev + 1);
    } else {
      onFinish();
    }
  }, [currentLineIndex, script.length, onFinish]);

  // Auto-play AI lines
  useEffect(() => {
    if (appMode !== AppMode.PracticeActive) return;

    const currentLine = script[currentLineIndex];
    if (!currentLine) return;

    if (currentLine.speaker !== userRole) {
      // AI Character's turn: Play generated audio
      if (audioRef.current && currentLine.audioUrl) {
        audioRef.current.src = currentLine.audioUrl;
        audioRef.current.play();
        setStatus(`AI (${currentLine.speaker}) is speaking...`);
      } else {
        // Skip if audio failed to generate
        handleNextLine();
      }
    } else {
      // User's turn: Prompt user action
      setStatus(`YOUR TURN (${userRole})! Click 'Done' when you finish reading the line.`);
    }
  }, [appMode, currentLineIndex, script, userRole, handleNextLine, setStatus]);


  if (appMode === AppMode.PracticeSetup) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl shadow-lg">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-4" />
        <p className="text-xl font-semibold text-indigo-700 dark:text-indigo-300">
          Preparing the stage... Generating {script.filter(l => l.speaker !== userRole).length} lines of AI audio.
        </p>
        <p className="mt-2 text-sm text-indigo-500 dark:text-indigo-400">{status}</p>
      </div>
    );
  }

  if (appMode !== AppMode.PracticeActive) return null;

  const line = script[currentLineIndex];
  const isUserTurn = line.speaker === userRole;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 sm:p-8 shadow-2xl border-4 border-indigo-500/50">
      <div className="flex justify-between items-center mb-6 border-b dark:border-gray-700 pb-4">
        <h3 className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 flex items-center">
          <User className="w-6 h-6 mr-2" />
          Practicing as: {userRole}
        </h3>
        <button
          onClick={onBack}
          className="text-sm px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
        >
          Change Role
        </button>
      </div>

      <div className="text-center mb-6">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Line {currentLineIndex + 1} of {script.length}
        </p>
      </div>

      {/* Dialogue Box */}
      <div className={`p-4 rounded-xl transition-all duration-300 
                ${isUserTurn
          ? 'bg-yellow-100 dark:bg-yellow-900/50 border-2 border-yellow-400 shadow-md'
          : 'bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600'}`}>

        <p className={`font-bold mb-1 flex items-center ${isUserTurn ? 'text-yellow-700 dark:text-yellow-300' : 'text-indigo-600 dark:text-indigo-400'}`}>
          {isUserTurn ? <Mic className="w-4 h-4 mr-2" /> : <Volume2 className="w-4 h-4 mr-2" />}
          {line.speaker}:
        </p>
        <p className={`text-lg ${isUserTurn ? 'text-yellow-900 dark:text-white' : 'text-gray-900 dark:text-gray-200'}`}>
          {line.text}
        </p>
      </div>

      {/* Controls */}
      <div className="mt-6 flex justify-center">
        <button
          onClick={handleNextLine}
          className={`flex items-center px-6 py-3 text-lg font-bold rounded-xl shadow-lg transition-all duration-300 transform 
                        ${isUserTurn
              ? 'bg-green-500 text-white hover:bg-green-600 focus:ring-green-500'
              : 'bg-indigo-500 text-white hover:bg-indigo-600 focus:ring-indigo-500'}`}
          disabled={!isUserTurn && audioRef.current?.currentTime === 0}
        >
          {isUserTurn ? (
            <>
              <Check className="w-5 h-5 mr-2" />
              I'm Done Speaking! (Next)
            </>
          ) : (
            <>
              <Play className="w-5 h-5 mr-2 fill-white" />
              Wait for AI...
            </>
          )}
        </button>
      </div>

      {/* Hidden Audio Player for AI Dialogue */}
      <audio
        ref={audioRef}
        onEnded={handleNextLine} // Automatically go to the next line after AI finishes speaking
        onError={(e) => {
          console.error("Audio playback error:", e);
          setStatus(`Error playing audio for ${line.speaker}. Skipping.`);
          handleNextLine();
        }}
        className="hidden" // Keep this hidden as it controls the flow
      />
    </div>
  );
};

export default PracticeDialogue;