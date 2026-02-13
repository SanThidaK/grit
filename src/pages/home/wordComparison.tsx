"use client";

type Props = {
  wordDiff?: any;
  wordScore?: any;
};

const WordComparison = ({ wordDiff, wordScore }: Props) => {

  return (
    <>
      <div className="text-sm text-blue-600 dark:text-blue-400">
        🧩 Word match: {wordScore !== 0 ? wordScore : 0}%
      </div>

      { wordDiff && 
        <p className="mt-1 text-sm flex flex-wrap gap-1">
          {wordDiff.map((w: any, i: number) => {
            return (
              <span
                key={i}
                className={`px-1 rounded font-semibold ${
                  w.match ? "text-green-200 dark:text-green-600" : "text-red-200 dark:text-red-600"
                }`}
              >
                {w.word}
              </span>
            )
          })}
        </p>
      }
    </>
  )
}

export default WordComparison;