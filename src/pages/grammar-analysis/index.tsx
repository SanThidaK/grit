"use client";
import Wrapper from "@/components/layout/wrapper";
import Accordion from "@/components/ui/accordion";
import CollapsibleList from "@/components/ui/collapsibleList";
import { Loader } from "lucide-react";
import { use, useState } from "react";

type Item = Array<{
  text: string;
  subject: string;
  verb: string;
  object: string;
  adjective: string;
  adverb: string;
  pronouns: string;
  determiners: string;
  prepositions: string;
  conjunctions: string;
  interjections: string;
  noun_phrases: string;
  verb_phrases: string;
  adjective_phrases: string;
  adverb_phrases: string;
  prepositional_phrase: string;
  other_phrases: string;
  noun_clauses: string;
  adjective_clauses: string;
  adverb_clauses: string;
  explanation: string;
}>

type Token = { text: string; pos: string; dep: string };
// type Analysis = {
//   sentence_type?: string;

//   subject?: string | null;
//   verb?: string | null;
//   object?: string | null;

//   noun_phrases: string | null,
//   verb_phrases: string | null,
//   prepositional_phrases: string | null,
//   adjective_phrases: string | null,
//   adverb_phrases: string | null,

//   noun_clauses: string | null,
//   adjective_clauses: string | null,
//   adverb_clauses: string | null,

//   modifiers: string | null,
//   conjunctions: string | null,

//   pos_tags?: Token[];
// };

type Phrases = {
  noun_phrases: string[];
  verb_phrases: string[];
  prepositional_phrases: string[];
  adjective_phrases: string[];
  adverb_phrases: string[];
};
type Clauses = {
  noun_clauses: string[];
  adjective_clauses: string[];
  adverb_clauses: string[];
};
type SentenceAnalysis = {
  sentence: string;
  subject?: string | null;
  verb?: string | null;
  object?: string | null;
  sentence_type?: string;
  sentence_complexity?: string;
  grammar_errors?: any[];
  corrected_sentence?: string;
  svo_tree?: string;
  explanation?: string;
  phrases?: Phrases;
  clauses?: Clauses;

  noun_phrases?: string[];
  adjective_phrases?: string[];
  adverb_phrases?: string[];
  prepositional_phrases?: string[];
  other_phrases?: string[];

  pos_tags?: Token[];
};

const GrammarAnalyzer = () => {
  const [sentence, setSentence] = useState('');
  const [analysis, setAnalysis] = useState<SentenceAnalysis[] | null>(null);
  const [result, setResult] = useState<Item>([]);
  const [isPhrase, setIsPhrase] = useState<boolean>(false);
  const [isClause, setIsClause] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const analyze = async () => {
    try {
      setLoading(true);
      setAnalysis(null);
      
      const res = await fetch("/api/grammar_analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sentence }),
      });

      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      const data = await res.json();

      // backend returns { input: "...", analysis: { subject, verb, object, pos_tags } }
      setAnalysis(data.analysis ?? []);
      console.log(data.analysis)
    } catch (err) {
      console.log(err)
    } finally {
      setLoading(false);
    }
  }

  return (
    <Wrapper>
      <div className="p-6 max-w-xl space-y-4">
        <textarea rows={5}
          placeholder="Enter a sentence..."
          value={sentence}
          onChange={(e) => setSentence(e.target.value)}
          className="border p-2 rounded w-full"
        />
        <button
          onClick={analyze}
          className="bg-blue-500 text-white px-4 py-2 rounded cursor-pointer hover:bg-blue-600"
        >
          {loading ? 'Analyzing...' : 'Analyze Grammar'}
        </button>

        {/* { !loading ?
            result.length > 0 &&
            result.map((item: any, index: number) => (
              <div className="mt-4 p-4 rounded space-y-2 border border-gray-600 rounded-md" key={`item-${index}`}>
                <p className="font-bold mb-6">{item.text}</p>
                { item.subject !== "" &&
                  <p>
                    <strong>Subject: </strong> 
                    { item.subject }
                  </p>
                }
                { item.verb !== "" &&
                  <p>
                    <strong>Verb: </strong> 
                    { item.verb }
                  </p>
                }
                { item.object !== "" &&
                  <p>
                    <strong>Object: </strong> 
                    { item.object }
                  </p>
                }
                
                { item.adjective !== "" &&
                  <p>
                    <strong>Adjective: </strong> 
                    { item.adjective }
                  </p>
                }

                { item.adverb !== "" &&
                  <p>
                    <strong>Adverb: </strong> 
                    { item.adverb }
                  </p>
                }

                <Accordion>
                  <CollapsibleList title="Phrases" uniqueId={`item-${index}`} isOpen={isPhrase} onToggle={setIsPhrase}>
                    { item.noun_phrases !== "" &&
                      <p>
                        <strong>Noun Phrase: </strong> 
                        { item.noun_phrases }
                      </p>
                    }
                    { item.verb_phrases !== "" &&
                      <p>
                        <strong>Verb Phrase: </strong>
                        { item.verb_phrases }
                      </p>
                    }
                    { item.adjective_phrases !== "" &&
                      <p>
                        <strong>Adjective Prases: </strong>
                        { item.adjective_phrases }
                      </p>
                    }
                    { item.adverb_phrases !== "" &&
                      <p>
                        <strong>Adverb phrases: </strong>
                        { item.adverb_phrases }
                      </p>
                    }
                    { item.prepositional_phrase !== "" &&
                      <p>
                        <strong>Prepositional Phrase: </strong>
                        { item.prepositional_phrase }
                      </p>
                    }
                    <p>
                      <strong>Other Phrases: </strong> 
                      {item.other_phrases !== "" && item.other_phrases}
                    </p>
                  </CollapsibleList>
                </Accordion>

                <Accordion>
                  <CollapsibleList title="Clauses" uniqueId={`item-${index}`} isOpen={isClause} onToggle={setIsClause}>
                    { item.noun_clauses !== "" &&
                      <p>
                        <strong>Noun Clause: </strong> 
                        { item.noun_clauses }
                      </p>
                    }
                    { item.adjective_clauses !== "" &&
                      <p>
                        <strong>Adjective (Relative) Clause: </strong>
                        { item.adjective_clauses }
                      </p>
                    }
                    { item.adverb_clauses !== "" &&
                      <p>
                        <strong>Adverb (Adverbial) Clause: </strong>
                        { item.adverb_clauses }
                      </p>
                    }
                    <p>
                      <strong>Other Clauses: </strong> 
                      {item.other_clauses !== "" && item.other_clauses}
                    </p>
                  </CollapsibleList>
                </Accordion>

                <p className="pt-4 border-t border-gray-600">
                  <strong>Explanation:</strong>
                </p>
                <p>{item.explanation}</p>
              </div>
            ))
          :
          <div className="flex items-center justify-center mt-3">
            <Loader className="animate-spin text-gray-500" size={30} />
          </div>
        } */}

        {analysis &&
          analysis.map((s, idx) => (
            <div key={idx} className="border rounded p-4 space-y-3 border-gray-400">
              <div className="text-gray-500 text-sm mb-2">Sentence {idx + 1}:</div>

              {/* Highlighted sentence */}
              <div className="leading-relaxed flex flex-wrap gap-1">
                {s.pos_tags?.map((t, i) => (
                  <span
                    key={i}
                    className={`inline-block px-1 py-0.5 rounded`}
                    title={`${t.text} — ${t.pos} / ${t.dep}`}
                  >
                    {t.text}
                  </span>
                ))}
              </div>

              {/* SVO and type */}
              <div className="text-sm mt-2 space-y-1">
                <div>
                  <strong>Subject:</strong>{' '}
                  <span className="text-green-800">{s.subject ?? '—'}</span>
                </div>
                <div>
                  <strong>Verb:</strong>{' '}
                  <span className="text-blue-800">{s.verb ?? '—'}</span>
                </div>
                <div>
                  <strong>Object:</strong>{' '}
                  <span className="text-red-800">{s.object ?? '—'}</span>
                </div>
                <div>
                  <strong>Complement:</strong>{' '}
                  <span className="text-red-800">{s.complement ?? '—'}</span>
                </div>
                <div>
                  <strong>Type:</strong> {s.sentence_type ?? '—'}
                </div>
                <div>
                  <strong>Complexity:</strong> {s.sentence_complexity ?? '—'}
                </div>
                <div>
                  <strong>Corrected:</strong>{' '}
                  <span className="italic">{s.corrected_sentence ?? '—'}</span>
                </div>
              </div>

              {/* SVO Tree */}
              {s.svo_tree && (
                <pre className="border border-gray-400 p-2 rounded text-xs">{s.svo_tree}</pre>
              )}

              {/* Grammar Errors */}
              {s.grammar_errors && s.grammar_errors.length > 0 && (
                <details className="text-sm border border-red-50 p-2 rounded border">
                  <summary className="cursor-pointer font-medium text-red-600">
                    Grammar Errors ({s.grammar_errors.length})
                  </summary>
                  <ul className="list-disc list-inside mt-1">
                    {s.grammar_errors.map((err, i) => (
                      <li key={i}>
                        {err.error} (suggestions: {err.suggestions.join(', ')})
                      </li>
                    ))}
                  </ul>
                </details>
              )}

              <Accordion>
                <CollapsibleList title="Phrases" uniqueId={`item-${idx}`} isOpen={isPhrase} onToggle={setIsPhrase}>
                  { s.noun_phrases !== "" &&
                    <p>
                      <strong>Noun Phrase: </strong> 
                      { s.noun_phrases }
                    </p>
                  }
                  { s.verb_phrases !== "" &&
                    <p>
                      <strong>Verb Phrase: </strong>
                      { s.verb_phrases }
                    </p>
                  }
                  { s.adjective_phrases !== "" &&
                    <p>
                      <strong>Adjective Prases: </strong>
                      { s.adjective_phrases }
                    </p>
                  }
                  { s.adverb_phrases !== "" &&
                    <p>
                      <strong>Adverb phrases: </strong>
                      { s.adverb_phrases }
                    </p>
                  }
                  { s.prepositional_phrases !== "" &&
                    <p>
                      <strong>Prepositional Phrase: </strong>
                      { s.prepositional_phrases }
                    </p>
                  }
                  <p>
                    <strong>Other Phrases: </strong> 
                    {s.other_phrases !== "" && s.other_phrases}
                  </p>
                </CollapsibleList>
              </Accordion>


              {/* Phrases */}
              {s.phrases && (
                <details className="text-sm border border-yellow-50 p-2 rounded border">
                  <summary className="cursor-pointer font-medium">Phrases</summary>
                  <pre className="mt-1 whitespace-pre-wrap">{JSON.stringify(s.phrases, null, 2)}</pre>
                </details>
              )}

              {/* Clauses */}
              {s.clauses && (
                <details className="text-sm border border-purple-50 p-2 rounded border">
                  <summary className="cursor-pointer font-medium">Clauses</summary>
                  <pre className="mt-1 whitespace-pre-wrap">{JSON.stringify(s.clauses, null, 2)}</pre>
                </details>
              )}

              {/* IELTS Explanation */}
              {s.explanation && (
                <details className="text-sm border border-gray-50 p-2 rounded border">
                  <summary className="cursor-pointer font-medium">
                    IELTS Explanation
                  </summary>
                  <pre className="mt-1 whitespace-pre-wrap">{s.explanation}</pre>
                </details>
              )}
            </div>
          ))}

        {!analysis && !loading && <div className="text-sm text-gray-500">No analysis yet — press Analyze.</div>}

        <div className="mt-4 text-xs text-gray-500">
          Legend:&nbsp;
          <span className="px-1 bg-green-200 rounded border border-green-400 text-green-900">Subject</span>&nbsp;
          <span className="px-1 bg-blue-200 rounded border border-blue-400 text-blue-900">Verb</span>&nbsp;
          <span className="px-1 bg-red-200 rounded border border-red-400 text-red-900">Object</span>
        </div>

      </div>
    </Wrapper>
  );
}

export default GrammarAnalyzer;