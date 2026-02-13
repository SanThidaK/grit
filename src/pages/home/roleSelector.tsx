// src/components/RoleSelector.tsx
"use client";

import ModalComponent from "@/components/ui/modalComponent";
import TooltipToast from "@/components/ui/tooltipToast";
import { BookOpen, Globe } from "lucide-react";
import React, { useState } from "react";
import DictionaryContent from "./dictionaryContent";
import Link from "next/link";
import sites from "@/data/eng_learning_websites.json"

type Props = {
  speakers: string[];
  selected: string;
  onSelect: (s: string) => void;
};

const RoleSelector = ({ speakers, selected, onSelect }: Props) => {

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [site, setSite] = useState<boolean>(false);

  return (
    <div className="flex flex-col">
      <div className="p-4 flex justify-between content-center items-center bg-white dark:bg-slate-800 rounded-lg shadow">
        <div className="flex gap-2 content-center items-center ">
          <label className="block text-md font-bold text-gray-700 dark:text-gray-200">
            Speaker
          </label>

          <select
            value={selected}
            onChange={(e) => onSelect(e.target.value)}
            className="w-[150px] p-2 rounded border dark:border-slate-600 bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-gray-50 cursor-pointer"
          >
            <option value="">-- choose --</option>
            {speakers.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="flex justify-center items-center justify-center gap-4">
          <TooltipToast text="Choose Dictionary" position="top" 
            className={`cursor-pointer`}
            toggle={isOpen}
            toggleOnClick={() => {
              setIsOpen((prev) => !prev);
              setSite(false);
            }}
          >
            <BookOpen size={27} className="font-bold" />
          </TooltipToast>

          <TooltipToast text="Sample Websites" position="left" 
            className={`cursor-pointer transition-colors`}
            toggle={site}
            toggleOnClick={() => {
              setSite((prev) => !prev);
              setIsOpen(false);
            }}
          >
            <Globe size={27} className="font-bold" />
          </TooltipToast>
        </div>
      </div>
      {
        isOpen &&
        <ModalComponent isOpen={isOpen} onClose={setIsOpen}>
          <DictionaryContent />
        </ModalComponent>
      }

      {
        site &&
        <ModalComponent isOpen={site} onClose={setSite}>
          <p className="font-bold mb-2">
            Get transcripts from these sample websites: 
          </p>
          { sites.map((s) => 
            <Link target="_blank" key={s.id}
              href={s.href} 
              className="text-blue-500 hover:underline w-full block py-1"
            >
              {s.name}
            </Link>
          )}
        </ModalComponent>
      }
    </div>
  );
}
export default RoleSelector;