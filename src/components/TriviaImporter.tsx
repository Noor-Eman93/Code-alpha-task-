import React, { useState } from "react";
import type { Flashcard } from "../types";
import { Button } from "./Button";

interface TriviaImporterProps {
  onImport: (cards: Flashcard[]) => void;
  onClose: () => void;
}

const CATEGORIES = [
  { id: "any", name: "Any Category" },
  { id: "9", name: "General Knowledge" },
  { id: "10", name: "Entertainment: Books" },
  { id: "11", name: "Entertainment: Film" },
  { id: "12", name: "Entertainment: Music" },
  { id: "15", name: "Entertainment: Video Games" },
  { id: "17", name: "Science & Nature" },
  { id: "18", name: "Science: Computers" },
  { id: "19", name: "Science: Mathematics" },
  { id: "21", name: "Sports" },
  { id: "22", name: "Geography" },
  { id: "23", name: "History" },
  { id: "27", name: "Animals" },
  { id: "28", name: "Vehicles" },
  { id: "30", name: "Science: Gadgets" },
];

const DIFFICULTIES = [
  { value: "any", name: "Any Difficulty" },
  { value: "easy", name: "Easy" },
  { value: "medium", name: "Medium" },
  { value: "hard", name: "Hard" },
];

export const TriviaImporter: React.FC<TriviaImporterProps> = ({ onImport, onClose }) => {
  const [category, setCategory] = useState("any");
  const [difficulty, setDifficulty] = useState("any");
  const [amount, setAmount] = useState(10);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Helper to decode HTML entities returned by Open Trivia DB
  const decodeHtml = (html: string): string => {
    try {
      const txt = document.createElement("textarea");
      txt.innerHTML = html;
      return txt.value || html;
    } catch (e) {
      // Fallback simple regex decoder for most common entities if document isn't available (e.g. testing)
      return html
        .replace(/&quot;/g, '"')
        .replace(/&#039;/g, "'")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&deg;/g, "°");
    }
  };

  // Fisher-Yates shuffle algorithm
  const shuffleArray = <T,>(array: T[]): T[] => {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  const handleFetch = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const categoryParam = category !== "any" ? `&category=${category}` : "";
    const difficultyParam = difficulty !== "any" ? `&difficulty=${difficulty}` : "";
    
    // We fetch questions with multiple-choices (or True/False) from OpenTDB
    const url = `https://opentdb.com/api.php?amount=${amount}${categoryParam}${difficultyParam}`;

    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      
      const data = await response.json();
      
      if (data.response_code === 0 && data.results && data.results.length > 0) {
        const parsedCards: Flashcard[] = data.results.map((item: any, idx: number) => {
          const decodedQuestion = decodeHtml(item.question);
          const decodedAnswer = decodeHtml(item.correct_answer);
          const decodedIncorrect = item.incorrect_answers.map((ans: string) => decodeHtml(ans));
          
          // Combine correct and incorrect answers and shuffle them
          const choices = shuffleArray([decodedAnswer, ...decodedIncorrect]);

          return {
            id: `trivia-${Date.now()}-${idx}`,
            question: decodedQuestion,
            answer: decodedAnswer,
            // Prefix category to group imported trivia together nicely
            category: `Trivia: ${item.category.replace("Entertainment: ", "").replace("Science: ", "")}`,
            mastered: false,
            choices,
          };
        });

        onImport(parsedCards);
        onClose();
      } else if (data.response_code === 1) {
        setError("No results found. Try matching with different categories or difficulty!");
      } else if (data.response_code === 5) {
        setError("Too many requests. Open Trivia DB has limited requests. Please wait a few seconds.");
      } else {
        setError("An error occurred while fetching quiz questions. Please try again.");
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setError("Failed to connect to the trivia service. Check your internet connection.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>🌐 Import Online Quiz Cards</h3>
          <button className="close-btn" onClick={onClose} aria-label="Close" disabled={isLoading}>
            &times;
          </button>
        </div>
        <form onSubmit={handleFetch} className="card-form">
          <p className="modal-description-text">
            Fetch real-time trivia questions from the Open Trivia Database. They will be added as interactive multiple-choice cards in your categories!
          </p>

          {error && <div className="form-error">{error}</div>}

          <div className="form-group">
            <label htmlFor="trivia-category">Topic Category</label>
            <select
              id="trivia-category"
              className="select-custom"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={isLoading}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="trivia-difficulty">Difficulty Level</label>
            <select
              id="trivia-difficulty"
              className="select-custom"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              disabled={isLoading}
            >
              {DIFFICULTIES.map((diff) => (
                <option key={diff.value} value={diff.value}>
                  {diff.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="trivia-amount">Number of Flashcards</label>
            <input
              id="trivia-amount"
              type="number"
              min={1}
              max={30}
              value={amount}
              onChange={(e) => setAmount(Math.min(30, Math.max(1, parseInt(e.target.value) || 1)))}
              disabled={isLoading}
              required
            />
            <span className="input-helper-text">Max 30 cards per download</span>
          </div>

          <div className="form-actions">
            <Button type="button" variant="ghost" onClick={onClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={isLoading}>
              {isLoading ? (
                <>
                  <span className="spinner"></span> Fetching...
                </>
              ) : (
                "⚡ Fetch Cards"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TriviaImporter;
