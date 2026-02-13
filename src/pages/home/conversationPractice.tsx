"use client";

import React, { useEffect, useRef, useState } from "react";
import { Turn } from "@/utils/parseTranscript";
import { calculateSimilarity, decodeAudioToBuffer, getWaveformArrayFromBuffer, trimSilenceFromAudioBuffer } from "@/utils/audio";
import WordComparison from "./wordComparison";
import WaveformCanvas from "./waveformCanvas";
import { Download, Ear, EqualApproximately, Loader, Mic, Music, Pause } from "lucide-react";
// import GradientIcon, { GradientInlineIcon } from "./gradientIcon";
import { computeWordDiff } from "@/utils/comparison";
import ModalComponent from "@/components/ui/modalComponent";
import TooltipToast from "@/components/ui/tooltipToast";
import { useDictionaryUrl } from "@/hooks/useDictionaryUrl";

type Props = {
  turns: Turn[];
  userRole: string; // the speaker name user chose
};

/**
 * Per-turn recording state
 */
type RecState = {
  blobUrl?: any;
  recording?: boolean;
  similarity?: number;
  aiWave?: any;
  userWave?: any;
  wordDiff?: any;
  wordScore?: any;
  pronunciationScore?: any;
};

type D = {
  audio_base64: string;
  format: string;
  id: number;
  speaker: string;
  text: string;
  voice: string;
}

const ConversationPractice = ({ turns, userRole }: Props) => {

  const [recStates, setRecStates] = useState<Record<number, RecState>>({});
  const [isComparing, setIsComparing] = useState<boolean>(false);
  const [toneComparing, setToneComparing] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [currentAudioId, setCurrentAudioId] = useState<number | null>(null);
  const [customDictionaryUrl, setCustomDictionaryUrl] = useDictionaryUrl();
  const [dialogue, setDialogue] = useState<Array<D>>([]);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const currentRecordingIdRef = useRef<number | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const hasCalled = useRef(false);

  const getAudios = async (turns: any) => {
    setDialogue([]);
    const res = await(await fetch("/api/tts_edge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dialogue: turns }),
    })).json();
    
    setDialogue(res.dialogue)
  }

  useEffect(() => {
    if (!hasCalled.current && turns) {
      getAudios(turns);
      hasCalled.current = true;
    }
  }, [turns]);

  useEffect(() => {
    !isOpen && (isComparing || toneComparing) && (() => {
      setIsComparing(false);
      setToneComparing(false);
    })()
  }, [isOpen])

  // Start recording for a given turn id
  const startRecording = async (id: number) => {
    if (!navigator.mediaDevices?.getUserMedia) return alert("Microphone not supported.");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;
      audioChunksRef.current = [];
      currentRecordingIdRef.current = id;

      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      mr.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        // Create temporary download link
        const url = URL.createObjectURL(blob);
        setRecStates((prev) => ({ ...prev, [id]: { ...prev[id], blobUrl: url, recording: false } }));
        // stop tracks to release mic
        stream.getTracks().forEach((t) => t.stop());
      };

      setRecStates((prev) => ({ ...prev, [id]: { ...prev[id], recording: true } }));
      mr.start();
    } catch (err) {
      console.error(err);
      alert("Microphone access denied or error.");
    }
  };

  const stopRecording = (id: number) => {
    const mr = mediaRecorderRef.current;
    if (mr && mr.state !== "inactive") {
      mr.stop();
      mediaRecorderRef.current = null;
      currentRecordingIdRef.current = null;
    } else {
      // ensure we clear the flag
      setRecStates((prev) => ({ ...prev, [id]: { ...prev[id], recording: false } }));
    }
  };

  // Play the AI line
  const playAiLine = async (audio_base64: string, format: string) => {
    
    // Convert base64 to blob
    const audioBytes = Uint8Array.from(atob(audio_base64), c => c.charCodeAt(0));
    const blob = new Blob([audioBytes], { type: `audio/${format}` });
    const url = URL.createObjectURL(blob);

    const a = new Audio(`${url}`);
    await a.play();
  };

  const playUserRecording = (id: number) => {
    const rec = recStates[id];
    if (!rec?.blobUrl) return alert("No recording for this line yet.");
    const a = new Audio(rec.blobUrl);
    a.play();
  };

  // Compare AI audio with user's recorded version
  const compareWithAIVoice = async (id: number, audio_base64: string, format: string) => {
    const rec = recStates[id];

    try {

      // 1. Get AI Audio (URL or Base64/ArrayBuffer)
      // const aiVoice: string | ArrayBuffer = audio_base64;
      const buffer = Buffer.from(audio_base64, "base64");
      // decode to Buffer
      const aiVoice: ArrayBuffer = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);

      // Convert base64 to blob
      const audioBytes = Uint8Array.from(atob(audio_base64), c => c.charCodeAt(0));
      const aiBlob = new Blob([audioBytes], { type: `audio/${format}` });
      const aiUrl = URL.createObjectURL(aiBlob);
      if (!aiUrl) throw new Error("No audio url returned from TTS");

      // Sequential playback
      await new Promise<void>((resolve) => {
        const aiAudio = new Audio(aiUrl);
        aiAudio.onended = () => resolve();
        aiAudio.play();
      });
      await new Promise<void>((resolve) => {
        const userAudio = new Audio(rec.blobUrl);
        userAudio.onended = () => resolve();
        userAudio.play();
      });

      // 1. Decode all audio into an AudioBuffer (REQUIRED before trimming/comparison)
      const [aiBuffer, userBuffer] = await Promise.all([
        decodeAudioToBuffer(aiVoice),
        decodeAudioToBuffer(rec.blobUrl),
      ]);

      // 2. Trim silence from both AudioBuffers
      const trimmedAiBuffer = trimSilenceFromAudioBuffer(aiBuffer);
      const trimmedUserBuffer = trimSilenceFromAudioBuffer(userBuffer);

      // 3. Calculate similarity on the trimmed buffers
      const score = calculateSimilarity(trimmedAiBuffer, trimmedUserBuffer);
      console.log('Similarity score:', score);

      // 4. Generate waveforms for visualization from the TRIMMED buffers
      const [aiWave, userWave] = await Promise.all([
        getWaveformArrayFromBuffer(trimmedAiBuffer, 600),
        getWaveformArrayFromBuffer(trimmedUserBuffer, 600),
      ]);

      // Store results
      setRecStates((prev) => ({
        ...prev,
        [id]: { ...prev[id], similarity: score, aiWave, userWave },
      }));

    } catch (err) {
      console.error("Comparison failed:", err);
      alert("Comparison failed. Please try again.");
      // Clear loading state on failure
      setRecStates((prev) => ({
        ...prev,
        [id]: { ...prev[id], similarity: 0, aiWave: null, userWave: null },
      }));
    }
    finally {
      setToneComparing(false); // End loading state
    }
  };

  const compareWithCurrentWord = async (id: number, audio_base64: string, text: string) => {

    const rec = recStates[id];

    const response = await fetch(rec?.blobUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch blob URL: ${response.statusText}`);
    }

    const audioBlob = await response.blob();
    const arrayBuffer = await audioBlob.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    let binary = "";
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    const base64 = btoa(binary);

    const fileType = audioBlob.type || 'audio/webm';

    try {

      let transcriptionText = "";      
      const transcriptionRes = await(await fetch("/api/transcribe_sg", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: id, mime: fileType, base64: audio_base64 }),
      })).json();

      // adapt this depending on real response shape
      transcriptionText = transcriptionRes?.text ?? transcriptionRes?.transcript ?? "";

      const { wordDiff, wordScore } = computeWordDiff(transcriptionText, text);

      // Store for rendering
      setRecStates((prev) => ({
        ...prev,
        [id]: { ...prev[id], wordDiff, wordScore },
      }));

    } catch (err) {
      console.error("Word Comparison failed:", err);
      // alert("Comparison failed. Please try again.");
    }
    finally {
      setIsComparing(false);
    }
  };

  const checkSimilarity = async (id: number, audio_base64: string, format: string, text: string) => {
    const rec = recStates[id];
    if (!rec?.blobUrl) return alert("Please record your voice first.");

    setCurrentAudioId(id);
    setIsOpen(true);
    setIsComparing(true);
    setToneComparing(true);

    // Set loading state and reset scores
    setRecStates((prev) => ({
      ...prev,
      [id]: { ...prev[id], similarity: 0, aiWave: null, userWave: null, wordDiff: null, wordScore: null },
    }));

    compareWithAIVoice(id, audio_base64, format);
    compareWithCurrentWord(id, audio_base64, text);
  }

  const handleWordClick = (word: string) => {
    const cleanedWord = word.replace(/[.,!?'":;()]/g, '').trim();

    if (cleanedWord) {
      const dictionary = `${customDictionaryUrl}${encodeURIComponent(cleanedWord)}`;

      // 3. Open the link in a new browser tab
      window.open(dictionary, '_blank');
    }
  };

  // Render chat bubble either left (AI/other) or right (user role)
  return (
    <div className="mt-6 space-y-4">
      {dialogue?.length !== 0 ? 
        dialogue.map((t) => {
          const isUser = t.speaker === userRole;
          const rec = recStates[t.id] ?? {};
          const words = t.text.split(/(\s+)/);
          return (
            <div key={t.id} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
              <div className={`${isUser ? "bg-[#238636] text-white" : "bg-[#30363D] text-gray-900 dark:text-gray-50"} rounded-lg p-3 max-w-[80%]`}>
                <div className="text-xs font-semibold mb-1">
                  Speaker: {t.speaker}
                </div>
                <div className="whitespace-pre-wrap font-medium">
                  {words.map((part, index) => {
                    // If the part is just a space or empty, return it as is
                    if (part.trim() === '') {
                      return part;
                    }

                    // If it's a word, make it clickable
                    return (
                      <span
                        key={index}
                        onClick={() => handleWordClick(part)}
                        // Added styles for visual feedback and cursor
                        className={`cursor-pointer hover:text-blue-600 hover:underline transition-colors ${isUser ? 'dark:hover:text-yellow-300' : 'dark:hover:text-blue-400'}`}
                      >
                        {part}
                      </span>
                    );
                  })}
                </div>

                <div className="mt-3 flex items-center gap-4 md:gap-6 text-[#C9D1D9] md:text-[25px] text-[20px] h-[30px]">
                  <div
                    onClick={() => playAiLine(t.audio_base64, t.format)}
                    className="py-1 cursor-pointer"
                  >
                    <TooltipToast
                      text="Listen to AI Voice"
                    >
                      <Ear />
                    </TooltipToast>
                  </div>
                  {
                    isUser &&
                    <>
                      {!rec.recording ? (
                        <div
                          onClick={() => startRecording(t.id)}
                          className="py-1 cursor-pointer"
                        >
                          <TooltipToast
                            text="Record Your Voice"
                          >
                            <Mic />
                          </TooltipToast>
                        </div>
                      ) : (
                        <div
                          onClick={() => stopRecording(t.id)}
                          className="py-1 cursor-pointer"
                        >
                          <Pause />
                        </div>
                      )}

                      {/* inside user bubble actions */}
                      { rec.blobUrl &&
                        <>
                        <div
                          onClick={() => playUserRecording(t.id)}
                          className="py-1 cursor-pointer"
                        >
                          <TooltipToast
                            text="Play Your Recording"
                          >
                            <Music />
                          </TooltipToast>
                        </div>
                        <div
                          onClick={() => checkSimilarity(t.id, t.audio_base64, t.format, t.text)}
                          className="py-1 cursor-pointer flex items-center justify-center"
                        >
                          <TooltipToast
                            text="Check Similarity with AI"
                          >
                            <EqualApproximately />
                          </TooltipToast>
                        </div>
                        <a href={rec.blobUrl} download={`line-${t.id}.webm`} className="py-1 cursor-pointer">
                          <TooltipToast
                            text="Download Your Recording"
                          >
                            <Download />
                          </TooltipToast>
                        </a>
                        </>
                      }
                    </>
                  }
                </div>

                {
                  isUser && isOpen && t.id === currentAudioId &&
                  <ModalComponent isOpen={isOpen} onClose={setIsOpen}>
                    {
                      !isComparing && rec.wordDiff ?
                        <WordComparison wordDiff={rec.wordDiff} wordScore={rec.wordScore} />
                        :
                        <div className="flex justify-center items-center">
                          <Loader className="me-2 animate-spin text-gray-500" size={20} /> Word Similarity . . .
                        </div>
                    }
                    {
                      !toneComparing && rec.similarity ?
                        <>
                          <div className="mt-4 text-sm text-purple-600 dark:text-purple-400">
                            🎯 Similarity: {(rec.similarity * 100).toFixed(1)}%
                          </div>
                          <WaveformCanvas aiWave={rec.aiWave} userWave={rec.userWave} />
                        </>
                        :
                        <div className="flex justify-center items-center mt-3">
                          <Loader className="me-2 animate-spin text-gray-500" size={20} /> Tone Similarity . . .
                        </div>
                    }
                  </ModalComponent>
                }
              </div>
            </div>
          );
        })
        :
        <div className="flex justify-center items-center mt-3">
          <Loader className="me-2 animate-spin text-gray-500" size={20} /> Loading . . .
        </div>
      }
    </div>
  );
}
export default ConversationPractice;