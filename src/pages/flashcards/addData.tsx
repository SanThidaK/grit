import { useState } from "react";

// Define the type for a single card
interface CardData {
  id: string;
  front: string;
  back: string;
  category: string;
  lastReviewed: number;
  nextReview: number;
  interval: string;
}

// Define the props interface for the child component
interface Props {
  // This is the correct TypeScript type for a state setter function
  setCards: React.Dispatch<React.SetStateAction<CardData[]>>;
  length: number;
}


const CardCreator = ({ setCards, length }: Props) => {
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [message, setMessage] = useState('');

  const handleAddCard = async (e: any) => {
    e.preventDefault();
    if (!front.trim() || !back.trim()) {
      setMessage('Please fill in both the vocabulary term and the definition.');
      return;
    }

    try {
      const newCard = {
        // id: crypto.randomUUID(),
        id: length + 1,
        front: front.trim(),
        back: back.trim(),
        category: 'new',
        lastReviewed: 0,
        nextReview: 0,
        interval: 'new',
      };

      setCards(prevCards => {
        // Update state only (no persistence)
        return [...prevCards, newCard];
      });

      const response = await (await fetch('/api/update_json', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: crypto.randomUUID(), newValue: newCard }), // Send your update data
      })).json();

      // const result = await response.json();
      console.log('add data', response);

      setMessage('Card added successfully! Note: Cards are not saved on refresh.');
      setFront('');
      setBack('');

      setTimeout(() => setMessage(''), 3000);

    } catch (error) {
      console.error("Error adding new card:", error);
      setMessage('Error adding card.');
    }
  };

  return (
    <div className="p-8 border border-gray-300 rounded-xl shadow-lg w-full max-w-md mt-[55px]">
      <form onSubmit={handleAddCard} className="space-y-4">
        <div>
          <label className="block text-gray-700 font-medium mb-1">Vocabulary Term (Front)</label>
          <input
            type="text"
            value={front}
            onChange={(e) => setFront(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="e.g., numerous challenges"
          />
        </div>
        <div>
          <label className="block text-gray-700 font-medium mb-1">Definition / Meaning (Back)</label>
          <textarea
            value={back}
            onChange={(e) => setBack(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg h-24 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="e.g., Many difficult problems"
          />
        </div>
        {message && (
          <div className={`p-3 rounded-lg text-sm ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
            {message}
          </div>
        )}
        <button
          type="submit"
          className="w-full bg-indigo-600 text-white p-3 rounded-lg font-semibold hover:bg-indigo-700 transition duration-150 shadow-md cursor-pointer"
        >
          Add Card
        </button>
      </form>
    </div>
  );
};

export default CardCreator;