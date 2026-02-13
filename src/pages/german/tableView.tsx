"use client";

import { useState } from "react";

interface ListProps {
  type: string;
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


const TableView = ({ type, data }: { type: ListProps['type'], data: ListProps['data'] }) => {
  return (
    <table className="w-full text-left border-collapse">
      <thead className="sticky top-0 bg-gray-500 shadow-md">
        <tr className="border-b">
          <th className="py-2 text-center font-medium">Word</th>
          <th className="py-2 text-center font-medium">IPA</th>
          <th className="py-2 text-center font-medium">Meaning</th>
          <th className="py-2 text-center font-medium">Example</th>
        </tr>
      </thead>

      <tbody>
        {
          data.map((words, index) =>
            words.forms ? words.forms.map((f, i) => (
              <tr key={i} className="border-b hover:bg-gray-500 cursor-pointer">
                <td className="py-3 ps-2">{words.word}</td>
                <td className="py-3 px-2 text-center">
                  {f.ipa}
                </td>
                <td className="py-3">{f.meaning}</td>
                <td className="py-3">{f.example}</td>
              </tr>
            ))
            :
            words.tenses ? words.tenses.praesens.map((f, i) => 
              <>
                <tr className="bg-indigo-50">
                  <td colSpan={4} className="px-4 py-2 font-bold text-indigo-700">
                    Praesens
                  </td>
                </tr>
                <tr key={i} className="border-b hover:bg-gray-500 cursor-pointer">
                  <td className="py-3 ps-2">{words.word}</td>
                  <td className="py-3 px-2 text-center">
                    {f.ipa}
                  </td>
                  <td className="py-3">{f.meaning}</td>
                  <td className="py-3">{f.example}</td>
                </tr>
              </>
            )
            : null
        )}
      </tbody>
    </table>
  )
}

export default TableView;