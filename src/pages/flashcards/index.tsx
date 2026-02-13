import Wrapper from '@/components/layout/wrapper';
import { getLocalData } from '@/utils/localData';
import { GetStaticProps } from 'next';
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import CardCreator from './addData';

// --- Spaced Repetition (Anki) Logic ---

const getNextReviewTime = (difficulty: string) => {
  const dayInMs = 24 * 60 * 60 * 1000;
  const now = Date.now();

  // Simplified scheduling logic:
  switch (difficulty) {
    // 'again' should repeat quickly, using seconds/minutes for demonstration speed.
    case 'again': return now + (10 * 1000);   // Repeat in 10 seconds (for quick testing)
    case 'hard': return now + (dayInMs * 0.1);  // Repeat in 2.4 hours
    case 'good': return now + (dayInMs * 1);    // Repeat in 1 day
    case 'easy': return now + (dayInMs * 5);    // Repeat in 5 days
    default: return now; // For 'new' cards
  }
};

type cardProps = {
  id: number;
  front: string;
  back: string;
  category: string;
  lastReviewed: number;
  nextReview: number;
  interval: string;
}

type localData = {
  data: any
}

// NOTE: Local storage functions are REMOVED as requested.
// This application is now stateless and resets on refresh.

// --- Main Application Component ---

const FlashCards = ({ data }: localData) => {
  const [cards, setCards] = useState<Array<cardProps>>([]);
  const [currentView, setCurrentView] = useState('anki');
  const [isFlipped, setIsFlipped] = useState(false);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);

  const [isLoading, setIsLoading] = useState(true);

  // --- Initial Data Loading (Fetch from JSON) ---
  // Loads sample data from data/index.json on component mount.

  useEffect(() => {
    const loadInitialData = async () => {
      setIsLoading(true);
      try {
        // Fetch data from the specified local JSON file
        const initialCards = data;

        // Ensure all cards have a unique ID, essential for React keys and updating
        const cardsWithIds = initialCards.map((card: object) => ({
          ...card,
          id: card.id || crypto.randomUUID(), // Use existing ID or generate new one
        }));

        setCards(cardsWithIds);

      } catch (error) {
        console.error("Failed to load initial data from JSON:", error);
        // Start with an empty array if loading fails
        setCards([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialData();
  }, []); // Runs only once on mount to load initial state

  // --- Helper Function to Update State (No Persistence) ---

  const updateCardAndPersist = useCallback(async (updatedCard: any) => {
    // const response = setLocalData(updatedCard);
    const response = await (await fetch("/api/update_json", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        id: updatedCard.id, 
        updatedFields: updatedCard 
      }),
    })).json();
    console.log(response, '----')

    setCards(prevCards => {
      // Update the card in memory, no call to save to external storage
      const newCards = prevCards.map(c =>
        c.id === updatedCard.id ? updatedCard : c
      );
      return newCards;
    });
  }, []);

  // Filter cards ready for review (Anki Mode)
  const reviewCards = useMemo(() => {
    // Only show cards if they are marked for review or are new, and their review time is now or past
    return cards.filter(card => card.nextReview <= Date.now())
      .sort((a, b) => a.nextReview - b.nextReview); // Sort by oldest review first
  }, [cards]);

  const currentCard = currentView === 'anki'
    ? reviewCards[currentCardIndex]
    : (cards.length > 0 ? cards[currentCardIndex % cards.length] : null); // Prevent error if cards are empty

  // --- Handlers ---

  // Handles the rating of a card in Anki mode
  const handleAnkiReview = useCallback((difficulty: string) => {
    if (!currentCard || currentView !== 'anki') return;

    const now = Date.now();
    const nextReview = getNextReviewTime(difficulty);

    const updatedCardData = {
      ...currentCard,
      category: difficulty === 'easy' ? 'mastered' : 'review',
      lastReviewed: now,
      nextReview: nextReview,
      interval: difficulty, // Save the chosen difficulty/interval
    };

    // Update state (stateless session update)
    updateCardAndPersist(updatedCardData);

    // Move to the next card in the review queue
    setIsFlipped(false);
    if (currentCardIndex < reviewCards.length - 1) {
      setCurrentCardIndex(prev => prev + 1);
    } else {
      setCurrentCardIndex(0); // Loop back or signal end of review
    }
  }, [currentCard, currentCardIndex, reviewCards.length, updateCardAndPersist, currentView]);

  // Handles moving to the next card in Quizlet mode
  const handleQuizletNext = useCallback(() => {
    setIsFlipped(false);
    if (cards.length > 0) {
      const nextIndex = (currentCardIndex + 1) % cards.length;
      setCurrentCardIndex(nextIndex);
    }
  }, [currentCardIndex, cards.length]);

  // Handles marking a card as mastered in Quizlet mode
  const handleQuizletMastered = useCallback(() => {
    if (!currentCard || currentView !== 'quizlet') return;

    const updatedCardData = {
      ...currentCard,
      category: 'mastered',
      lastReviewed: Date.now(),
      nextReview: Date.now() + (365 * 24 * 60 * 60 * 1000), // Far future
      interval: 'mastered',
    };

    // Update state (stateless session update)
    updateCardAndPersist(updatedCardData);

    handleQuizletNext();
  }, [currentCard, handleQuizletNext, updateCardAndPersist, currentView]);

  // Reset card index when view changes
  useEffect(() => {
    setCurrentCardIndex(0);
    setIsFlipped(false);
  }, [currentView]);

  // --- Status and Progress Calculation ---

  const stats = useMemo(() => ({
    total: cards.length,
    new: cards.filter(c => c.category === 'new').length,
    review: cards.filter(c => c.category === 'review' && c.nextReview <= Date.now()).length,
    mastered: cards.filter(c => c.category === 'mastered').length,
    dueToday: reviewCards.length,
  }), [cards, reviewCards.length]);

  // --- Component Rendering ---

  const renderCard = (card, mode) => (
    <div
      className={`w-full max-w-lg h-64 md:h-80 flex gap-3`}
      // onClick={() => setIsFlipped(!isFlipped)}
      // style={{ transformStyle: 'preserve-3d' }}
    >
      <div
        className={`w-full h-64 md:h-80 perspective-1000 cursor-pointer transition-transform duration-500 rounded-xl shadow-2xl relative ${isFlipped ? 'flip' : ''}`}
        onClick={() => setIsFlipped(!isFlipped)}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Front of Card */}
        <div className="absolute w-full h-full backface-hidden bg-white p-8 flex items-center justify-center text-center text-3xl font-bold text-gray-800 rounded-xl">
          {card.front}
        </div>

        {/* Back of Card */}
        <div className="absolute w-full h-full backface-hidden bg-gray-600 transform rotateY-180 p-8 flex items-center justify-center text-center text-xl text-white rounded-xl">
          <p className="font-light">{card.back}</p>
          {/* {mode === 'anki' && ( */}
            <div className="absolute bottom-4 right-4 text-xs opacity-70">
              Next Review: {new Date(card.nextReview).toLocaleDateString()}
            </div>
          {/* )} */}
        </div>
      </div>
      {
        mode === 'anki' &&
        <div className="flex flex-col items-center justify-between">
          <button className="cursor-pointer w-[100px] p-3 rounded-md bg-white border border-gray-300 text-gray-800 hover:bg-gray-100"
            onClick={() => handleAnkiReview('again')}>
            Again
          </button>

          <button className="cursor-pointer w-[100px] p-3 rounded-md bg-white border border-gray-300 text-gray-800 hover:bg-gray-100"
            onClick={() => handleAnkiReview('hard')}>
            Hard
          </button>

          <button className="cursor-pointer w-[100px] p-3 rounded-md bg-white border border-gray-300 text-gray-800 hover:bg-gray-100"
            onClick={() => handleAnkiReview('good')}>
            Good
          </button>

          <button className="cursor-pointer w-[100px] p-3 rounded-md bg-white border border-gray-300 text-gray-800 hover:bg-gray-100"
            onClick={() => handleAnkiReview('easy')}>
            Easy
          </button>
        </div>
      }
    </div>
  );

  const CardControls = ({ mode }) => {
    if (mode !== "quizlet") return;
    if (!currentCard) {
      return (
        <div className="text-center mt-8 p-4 bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 rounded">
          {cards.length === 0 ?
            'No cards available. Please add new cards.' :
            'No cards due for review! Check back later or add new cards.'
          }
        </div>
      );
    }

    // Quizlet Controls
    return (
      <div className="flex space-x-4 mt-8 w-full max-w-lg justify-center">
        <button
          className="cursor-pointer border border-gray-300 text-gray-300 p-3 rounded-md hover:bg-gray-900 transition flex-1"
          onClick={handleQuizletNext}
        >
          Next Card
        </button>
        <button
          className="cursor-pointer border border-gray-300 text-gray-300 p-3 rounded-md hover:bg-gray-900 transition flex-1"
          onClick={handleQuizletMastered}
        >
          Mark as Mastered (Move to Done)
        </button>
      </div>
    );
  };

  const renderView = () => {
    if (isLoading) {
      return <p className="text-center text-lg text-gray-600 mt-20">Loading initial vocabulary data...</p>;
    }

    if (currentView === 'anki') {
      return (
        <div className="w-full flex flex-col items-center p-4">
          <h2 className="text-2xl font-bold mb-6 text-gray-100">Anki (Spaced Repetition) Review</h2>
          <p className="mb-4 text-gray-100">Cards Due Today: **{stats.dueToday}**</p>
          {currentCard && renderCard(currentCard, 'anki')}
        </div>
      );
    } else if (currentView === 'quizlet') {
      return (
        <div className="flex flex-col items-center p-4">
          <h2 className="text-2xl font-bold mb-6 text-gray-100">Quizlet (Flashcard) Mode</h2>
          <p className="mb-4 text-gray-100">Card {currentCardIndex + 1} of {cards.length}</p>
          {currentCard && renderCard(currentCard, 'quizlet')}
          <CardControls mode="quizlet" />
        </div>
      );
    } else if (currentView === 'progress') {
      return (
        <div className="mt-8 p-8 bg-white rounded-xl shadow-lg w-full max-w-md">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">Learning Progress</h2>
          <div className="space-y-4">
            <ProgressStat label="Total Vocabulary" count={stats.total} color="bg-indigo-500" />
            <ProgressStat label="New Cards" count={stats.new} color="bg-red-500" />
            <ProgressStat label="Due for Review" count={stats.review} color="bg-yellow-500" />
            <ProgressStat label="Mastered Vocabulary" count={stats.mastered} color="bg-green-500" />
          </div>
        </div>
      );
    } else if (currentView === 'create') {
      return (
        <CardCreator setCards={setCards} length={cards.length} />
      );
    }
  };

  return (
    <Wrapper>
      <div className="p-4 font-sans flex flex-col items-center">
        <style>
          {`
            /* Card Flip CSS */
            .perspective-1000 { perspective: 1000px; }
            .backface-hidden { backface-visibility: hidden; }
            .rotateY-180 { transform: rotateY(180deg); }
            .flip .absolute:nth-child(1) { transform: rotateY(180deg); }
            .flip .absolute:nth-child(2) { transform: rotateY(0deg); }
          `}
        </style>

        <div className="flex justify-center space-x-2 mt-4 flex-wrap">
          <NavButton label="Anki Review" view="anki" currentView={currentView} onClick={setCurrentView} />
          <NavButton label="Quizlet Flashcards" view="quizlet" currentView={currentView} onClick={setCurrentView} />
          <NavButton label="Add New Card" view="create" currentView={currentView} onClick={setCurrentView} />
          <NavButton label="Progress" view="progress" currentView={currentView} onClick={setCurrentView} />
        </div>

        <main className="w-full max-w-4xl flex justify-center">
          {renderView()}
        </main>
      </div>
    </Wrapper>
  );
}

export const getStaticProps: GetStaticProps = async () => {
  const data = await getLocalData();

  return {
    props: {
      data,
    },
  };
};


// --- Sub-Components ---

const NavButton = ({ label, view, currentView, onClick }) => (
  <button
    className={`cursor-pointer px-4 py-2 text-sm font-medium rounded-md transition-all border
      ${currentView === view
        ? 'bg-gray-200 border-gray-400 text-gray-800 shadow-sm'
        : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-100'
      }`}
    onClick={() => onClick(view)}
  >
    {label}
  </button>
);

const ProgressStat = ({ label, count, color }) => (
  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-200">
    <span className="text-gray-700 font-medium">{label}</span>
    <span className={`px-4 py-1 text-lg font-bold text-white rounded-full ${color}`}>
      {count}
    </span>
  </div>
);

export default FlashCards;