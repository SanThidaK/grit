"use client";

import { useState } from "react";

interface AccordionListProps {
  data: Array<{
    word: string;
    forms: Array<{
      ipa: string;
      meaning: string;
      example: string;
    }>;
    tenses: {
      praesens: Array<{
        form: string;
        ipa: string;
        meaning: string;
        example: string;
      }>,
      praeteritum: Array<{
        form: string;
        ipa: string;
        meaning: string;
        example: string;
      }>,
      perfekt: Array<{
        form: string;
        ipa: string;
        meaning: string;
        example: string;
      }>,
      konjunktiv_ii: Array<{
        form: string;
        ipa: string;
        meaning: string;
        example: string;
      }>,
      // plusquamperfekt: Array<{
      //   ipa: string;
      //   meaning: string;
      //   example: string;
      // }>,
    }
  }>;
}

const AccordionList = ({ data }: { data: AccordionListProps['data'] }) => {
  return (
    data !== null &&
    <div className="w-full max-w-2xl mx-auto space-y-4">
      {data.map((words, idx) => (
        words.forms ? 
        <AccordionItem key={idx} type="forms" word={words.word} data={words.forms} />
        :
        <AccordionItem key={idx} type="tenses" word={words.word} data={words.tenses} />
      ))}
    </div>
  );
}

const AccordionItem = ({ type, word, data }: { type: string; word: string; data: any }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex justify-between items-center px-4 py-3 border border-gray-100 hover:bg-gray-900 transition font-semibold cursor-pointer"
      >
        { word }
        <span className="text-gray-500">{open ? "−" : "+"}</span>
      </button>

      {open && (
        <div className="px-4 py-3">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b">
                <th className="py-2 text-center font-medium">IPA</th>
                <th className="py-2 text-center font-medium">Meaning</th>
                <th className="py-2 text-center font-medium">Example</th>
              </tr>
            </thead>

            <tbody>
              {
                type === 'forms' && data.map((f, i) => (
                  <tr key={i} className="border-b">
                    <td className="py-2">{f.ipa}</td>
                    <td className="py-2">{f.meaning}</td>
                    <td className="py-2">{f.example}</td>
                  </tr>
                ))
              }
              { type === 'tenses' && 
                data.praesens && 
                <>
                  <tr className="bg-indigo-50">
                    <td colSpan={3} className="px-4 py-2 font-bold text-indigo-700">praesens</td>
                  </tr>
                  { data.praesens.map((form: any, idx: number) => 
                    <tr key={idx} className="border-b">
                      <td className="py-2">{form.ipa}</td>
                      <td className="py-2">{form.meaning}</td>
                      <td className="py-2">{form.example}</td>
                    </tr>
                  )}
                </>
              }
              { type === 'tenses' &&
                data.praeteritum && 
                <>
                  <tr className="bg-indigo-50">
                    <td colSpan={3} className="px-4 py-2 font-bold text-indigo-700">praeteritum</td>
                  </tr>
                  { data.praeteritum.map((form: any, idx: number) => 
                    <tr key={idx} className="border-b">
                      <td className="py-2">{form.ipa}</td>
                      <td className="py-2">{form.meaning}</td>
                      <td className="py-2">{form.example}</td>
                    </tr>
                  )}
                </>
              }
              { type === 'tenses' &&
                data.perfekt && 
                <>
                  <tr className="bg-indigo-50">
                    <td colSpan={3} className="px-4 py-2 font-bold text-indigo-700">perfekt</td>
                  </tr>
                  { data.perfekt.map((form: any, idx: number) => 
                    <tr key={idx} className="border-b">
                      <td className="py-2">{form.ipa}</td>
                      <td className="py-2">{form.meaning}</td>
                      <td className="py-2">{form.example}</td>
                    </tr>
                  )}
                </>
              }
              { type === 'tenses' &&
                data.konjunktiv_ii && 
                <>
                  <tr className="bg-indigo-50">
                    <td colSpan={3} className="px-4 py-2 font-bold text-indigo-700">konjunktiv_ii</td>
                  </tr>
                  { data.konjunktiv_ii.map((form: any, idx: number) => 
                    <tr key={idx} className="border-b">
                      <td className="py-2">{form.ipa}</td>
                      <td className="py-2">{form.meaning}</td>
                      <td className="py-2">{form.example}</td>
                    </tr>
                  )}
                </>
              }
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AccordionList;