"use client";

import TooltipToast from "@/components/ui/tooltipToast";
import { useDictionaryUrl } from "@/hooks/useDictionaryUrl";
import { getSearchBaseUrl } from "@/utils/dictionary";
import { ClipboardPaste } from "lucide-react";
import { useEffect, useState } from "react";

const DictionaryContent = () => {

  const [currentUrl, setCurrentUrl] = useState<string>('https://dictionary.cambridge.org/dictionary/english/');
  const [customDictionaryUrl, setCustomDictionaryUrl] = useState<string>('');
  const [baseUrl, setBaseUrl] = useState<string | any>('https://dictionary.cambridge.org');
  const [dictionaryUrl, setDictionaryUrl] = useDictionaryUrl();

  const getTrimmedBaseUrl = (fullUrl: string) => {
    // if (!fullUrl) return '';
    if (!fullUrl) {
      setCurrentUrl('https://dictionary.cambridge.org/dictionary/english/');
      setBaseUrl('https://dictionary.cambridge.org');
      return '';
    };

    const _url = new URL(fullUrl);
    setBaseUrl(_url.origin); // Returns e.g., "https://dictionary.cambridge.org"

    const searchBaseUrl = getSearchBaseUrl(fullUrl);
          
    // 3. Update the global state using the hook's setter
    // This saves to localStorage AND notifies ConversationPractice!
    setDictionaryUrl(searchBaseUrl);
    // setDictionaryUrl(_url.origin);
  };

  const handlePaste = async () => {
    try {
      // Request permission and read the clipboard text
      const text = await navigator.clipboard.readText();
      setCustomDictionaryUrl(text);
      getTrimmedBaseUrl(text);
    } catch (err) {
      // Handle potential errors, e.g., permission denied
      console.error('Failed to read clipboard contents: ', err);
    }
  };

  useEffect(() => {
    if (dictionaryUrl && dictionaryUrl !== '' && dictionaryUrl !== null) {
      const _url = new URL(dictionaryUrl)
      setBaseUrl(_url.origin);
    } else {
      setBaseUrl('https://dictionary.cambridge.org');
    }

  }, []);

  return (
    <div className="space-y-4">
      <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
        Current Dictionary URL: "{baseUrl}"
      </h4>
      
      <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-0">
        Please provide your favorite dictionary link...
      </h4>

      <div className="flex items-center justify-center space-x-2 text-white">
        <textarea
          id="dictionary-url"
          rows={2}
          value={!customDictionaryUrl ? "" : customDictionaryUrl}
          onChange={(e) => {
            setCustomDictionaryUrl(e.target.value);
            getTrimmedBaseUrl(e.target.value);
          }}
          placeholder="https://dictionary.cambridge.org/dictionary/english/grit `OR` https://www.collinsdictionary.com/dictionary/english/grit"
          className="mt-1 block w-full pl-3 pr-4 py-2 text-sm border-gray-300 focus:outline-none focus:ring-purple-500 focus:border-purple-500 rounded-md dark:bg-slate-600 dark:border-slate-500 dark:text-white"
        />
        <div onClick={handlePaste}>
          <TooltipToast text="Paste" position="top"
            className={`cursor-pointer transition-colors`}
          >
            <ClipboardPaste size={27} className="font-bold" />
          </TooltipToast>
        </div>
      </div>
    </div>
  )
}

export default DictionaryContent;