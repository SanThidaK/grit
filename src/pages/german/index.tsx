"use client";

import AccordionList from "./accordion";
import { verbs } from "@/data/verbs.json";
import { nouns } from "@/data/nouns.json";
import { adjectives } from "@/data/adj.json";
import { adverbs } from "@/data/adverbs.json";
import { prepositions } from "@/data/prep.json";
import { conjunctions } from "@/data/conj.json";
import { phrases } from "@/data/phrase.json";
import { pronouns_possessives } from "@/data/pro_poss.json";
import { wh_words } from "@/data/wh_words.json";
import { days } from "@/data/days.json";
import { numbers } from "@/data/numbers.json";
import Wrapper from "@/components/layout/wrapper";
import Button from "@/components/ui/button";
import { useEffect, useState } from "react";
import { List, Table } from "lucide-react";
import TableView from "./tableView";

const types = [
  {
    label: "Nouns",
    type: "noun"
  },
  {
    label: "Verbs",
    type: "verb"
  },
  {
    label: "Pronouns & Possessives",
    type: "pro_poss"
  },
  {
    label: "Adjective",
    type: "adj"
  },
  {
    label: "Adverb",
    type: "adv"
  },
  {
    label: "Prep",
    type: "prep"
  },
  {
    label: "Conj",
    type: "conj"
  },
  {
    label: "WH-words",
    type: "wh"
  },
  {
    label: "Phrase",
    type: "phrase"
  },
  {
    label: "Number",
    type: "number"
  },
  {
    label: "Days",
    type: "days"
  },
]

const GermanWords = () => {

  const [type, setType] = useState<string>("noun");
  const [data, setData] = useState<any>(null);
  const [view, setView] = useState<string>("list");

  useEffect(() => {
    type === "noun" ? setData(nouns) 
      : type === "pro_poss" ? setData(pronouns_possessives)
      : type === "verb" ? setData(verbs)
      : type === "adj" ? setData(adjectives)
      : type === "adv" ? setData(adverbs)
      : type === "prep" ? setData(prepositions)
      : type === "conj" ? setData(conjunctions)
      : type === "phrase" ? setData(phrases)
      : type === "wh" ? setData(wh_words)
      : type === "number" ? setData(numbers)
      : type === "days" ? setData(days)
      : null
  }, [type])

  return (
    <Wrapper>
      <div className="mt-[70px]">
        <div className="flex flex-wrap gap-3 mb-8">
          {
            types.map((data, index) =>
              <button 
                onClick={() => setType(data.type)} key={index} className={`border border-gray-300 rounded text-base px-3 py-1.5 text-white hover:text-white hover:bg-gray-800 cursor-pointer ${type === data.type ? 'bg-gray-800' : ''}`}
              >
                {data.label}
              </button>
            )
          }
        </div>

        <div className="flex items-center justify-between my-8">
          <div className="flex items-center justify-between gap-3">
            <List size={ 30 } className={`cursor-pointer ${view === "list" ? "text-white" : "text-gray-500"}`} onClick={() => setView("list")} />
            <Table size={ 30 } className={`cursor-pointer ${view === "table" ? "text-white" : "text-gray-500"}`} onClick={() => setView("table")} />
          </div>
          <div className="w-fit h-fit p-3 border border-gray-300 rounded-full">
            Words: {data && data.length}
          </div>
        </div>

        {
          view === "list" ?
          <AccordionList data={ data } />
          : 
          <TableView type={ type } data={ data } />
        }
      </div>
    </Wrapper>
  );
}

export default GermanWords;