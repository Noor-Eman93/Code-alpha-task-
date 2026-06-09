import { useState, useEffect } from "react";
import type { Flashcard } from "./types";
import { initialData } from "./data/initialData";
import { Flashcard as FlashcardComponent } from "./components/Flashcard";
import { CardForm } from "./components/CardForm";
import { Button } from "./components/Button";
import { TriviaImporter } from "./components/TriviaImporter";
import "./styles/App.css";

const LOCAL_STORAGE_KEY = "playful-flashcards";
const THEME_STORAGE_KEY = "playful-flashcards-theme";

export default function App() {
  // --- STATE ---
  const [cards, setCards] = useState<Flashcard[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Error parsing saved flashcards", e);
      }
    }
    return initialData;
  });

  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [index, setIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  
  // Modals / forms
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editCard, setEditCard] = useState<Flashcard | null>(null);
  const [isTriviaOpen, setIsTriviaOpen] = useState<boolean>(false);

  // Theme
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme) {
      return savedTheme === "dark";
    }
    // fallback to media query
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  // --- EFFECTS ---
  // Save cards to LocalStorage whenever they change
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cards));
  }, [cards]);

  // Sync dark mode class on document element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem(THEME_STORAGE_KEY, "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem(THEME_STORAGE_KEY, "light");
    }
  }, [darkMode]);

  // Get filtered cards
  const filteredCards = selectedCategory === "All"
    ? cards
    : cards.filter((c) => c.category === selectedCategory);

  // Correct index bounds if cards are deleted or filtered
  useEffect(() => {
    if (index >= filteredCards.length && filteredCards.length > 0) {
      setIndex(filteredCards.length - 1);
    } else if (index < 0) {
      setIndex(0);
    }
  }, [filteredCards, index]);

  // Get list of categories
  const categories = ["All", ...Array.from(new Set(cards.map((c) => c.category)))].filter(Boolean);

  // --- ACTIONS ---
  const handleNext = () => {
    if (filteredCards.length <= 1) return;
    setIsFlipped(false);
    // Add a slight delay for flipping back before slide
    setTimeout(() => {
      setIndex((prev) => (prev + 1) % filteredCards.length);
    }, 150);
  };

  const handlePrev = () => {
    if (filteredCards.length <= 1) return;
    setIsFlipped(false);
    setTimeout(() => {
      setIndex((prev) => (prev - 1 + filteredCards.length) % filteredCards.length);
    }, 150);
  };

  const handleToggleMastered = (cardId: string) => {
    setCards((prevCards) =>
      prevCards.map((c) => (c.id === cardId ? { ...c, mastered: !c.mastered } : c))
    );
  };

  const handleSaveCard = (cardData: { question: string; answer: string; category: string; id?: string }) => {
    if (cardData.id) {
      // Edit mode
      setCards((prevCards) =>
        prevCards.map((c) =>
          c.id === cardData.id
            ? { ...c, question: cardData.question, answer: cardData.answer, category: cardData.category }
            : c
        )
      );
    } else {
      // Add mode
      const newCard: Flashcard = {
        id: Date.now().toString(),
        question: cardData.question,
        answer: cardData.answer,
        category: cardData.category,
        mastered: false,
      };
      setCards((prevCards) => [newCard, ...prevCards]);
      // Switch category to new card's category or "All"
      setSelectedCategory("All");
      setIndex(0);
    }
  };

  const handleDeleteCard = (cardId: string) => {
    if (window.confirm("Are you sure you want to delete this flashcard?")) {
      setIsFlipped(false);
      setCards((prevCards) => prevCards.filter((c) => c.id !== cardId));
      if (index > 0 && index >= filteredCards.length - 1) {
        setIndex((prev) => prev - 1);
      }
    }
  };

  const handleShuffle = () => {
    if (filteredCards.length <= 1) return;
    setIsFlipped(false);
    
    // Simple shuffle (Fisher-Yates) on the filtered deck
    setTimeout(() => {
      const shuffled = [...filteredCards];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      // Re-map the rest of the main cards list keeping unshuffled ones
      const shuffledIds = shuffled.map(c => c.id);
      const remainingCards = cards.filter(c => !shuffledIds.includes(c.id));
      setCards([...shuffled, ...remainingCards]);
      setIndex(0);
    }, 150);
  };

  const handleSelectAnswer = (cardId: string, answer: string) => {
    setCards((prevCards) =>
      prevCards.map((c) =>
        c.id === cardId ? { ...c, selectedAnswer: answer } : c
      )
    );
  };

  const handleImportCards = (newCards: Flashcard[]) => {
    setCards((prevCards) => [...newCards, ...prevCards]);
    if (newCards.length > 0) {
      setSelectedCategory(newCards[0].category);
      setIndex(0);
    }
  };

  const handleResetMastery = () => {
    if (window.confirm("Reset mastery progress for all cards in this category?")) {
      setCards((prevCards) =>
        prevCards.map((c) =>
          selectedCategory === "All" || c.category === selectedCategory
            ? { ...c, mastered: false, selectedAnswer: undefined }
            : c
        )
      );
    }
  };

  const handleResetApp = () => {
    if (window.confirm("Reset all cards back to the default list? This deletes custom cards.")) {
      setIsFlipped(false);
      setCards(initialData);
      setSelectedCategory("All");
      setIndex(0);
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    }
  };

  // Stats
  const totalInDeck = filteredCards.length;
  const masteredInDeck = filteredCards.filter((c) => c.mastered).length;
  const masteryPercentage = totalInDeck > 0 ? Math.round((masteredInDeck / totalInDeck) * 100) : 0;
  const isDeckCompleted = totalInDeck > 0 && masteredInDeck === totalInDeck;

  return (
    <div className="app-layout">
      {/* HEADER SECTION */}
      <header className="app-header">
        <div className="brand">
          <span className="logo-emoji">🧠</span>
          <div>
            <h1>FlashyQuiz</h1>
            <p className="subtitle">Learn smart, play hard!</p>
          </div>
        </div>
        
        <div className="header-actions">
          {/* Import Trivia Button */}
          <Button
            variant="secondary"
            onClick={() => setIsTriviaOpen(true)}
          >
            🌐 Import Trivia
          </Button>

          {/* Add Card Button */}
          <Button
            variant="primary"
            onClick={() => {
              setEditCard(null);
              setIsFormOpen(true);
            }}
          >
            ✨ Add Card
          </Button>

          {/* Theme Toggle */}
          <button
            className="theme-toggle"
            onClick={() => setDarkMode(!darkMode)}
            aria-label="Toggle Dark Mode"
          >
            {darkMode ? "☀️" : "🌙"}
          </button>
        </div>
      </header>

      {/* CORE CONTENT */}
      <main className="app-main">
        {/* Category Filters */}
        <section className="category-section">
          <label className="section-label">Categories</label>
          <div className="category-scroll-container">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`category-chip ${selectedCategory === cat ? "active" : ""}`}
                onClick={() => {
                  setSelectedCategory(cat);
                  setIndex(0);
                  setIsFlipped(false);
                }}
              >
                {cat === "All" ? "🏷️ All Decks" : `# ${cat}`}
              </button>
            ))}
          </div>
        </section>

        {/* Progress Bar */}
        {totalInDeck > 0 && (
          <section className="progress-section">
            <div className="progress-label-row">
              <span>🏆 Mastery Progress</span>
              <span className="progress-fraction">
                {masteredInDeck} / {totalInDeck} Cards ({masteryPercentage}%)
              </span>
            </div>
            <div className="progress-bar-track">
              <div
                className="progress-bar-fill"
                style={{ width: `${masteryPercentage}%` }}
              ></div>
            </div>
          </section>
        )}

        {/* Deck Completed Celebration Panel */}
        {isDeckCompleted ? (
          <div className="deck-celebration-card animate-bounce-slow">
            <div className="celebration-emoji">🎉 🥳 🏆</div>
            <h2>Deck Completed!</h2>
            <p>Outstanding work! You've mastered all cards in <strong>{selectedCategory}</strong>.</p>
            <div className="celebration-buttons">
              <Button variant="ghost" onClick={handleResetMastery}>
                Study Again 🔄
              </Button>
              {selectedCategory !== "All" && (
                <Button variant="primary" onClick={() => setSelectedCategory("All")}>
                  Try All Decks 🏷️
                </Button>
              )}
            </div>
          </div>
        ) : filteredCards.length > 0 ? (
          /* Main Flashcard view */
          <div className="flashcard-section">
            <FlashcardComponent
              card={filteredCards[index]}
              isFlipped={isFlipped}
              onFlip={() => setIsFlipped(!isFlipped)}
              onToggleMastered={() => handleToggleMastered(filteredCards[index].id)}
              cardIndex={index}
              totalCards={totalInDeck}
              onSelectAnswer={handleSelectAnswer}
            />

            {/* Pagination Controls */}
            <div className="navigation-controls">
              <Button
                variant="ghost"
                onClick={handlePrev}
                disabled={totalInDeck <= 1}
                aria-label="Previous card"
              >
                ← Prev
              </Button>
              
              <Button
                variant="primary"
                className="flip-helper-btn"
                onClick={() => setIsFlipped(!isFlipped)}
              >
                🔄 Flip Card
              </Button>

              <Button
                variant="ghost"
                onClick={handleNext}
                disabled={totalInDeck <= 1}
                aria-label="Next card"
              >
                Next →
              </Button>
            </div>

            {/* Individual Card Utility Buttons */}
            <div className="card-utility-actions">
              <Button
                variant="ghost"
                size="sm"
                className="btn-edit"
                onClick={() => {
                  setEditCard(filteredCards[index]);
                  setIsFormOpen(true);
                }}
              >
                ✏️ Edit
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="btn-delete"
                onClick={() => handleDeleteCard(filteredCards[index].id)}
              >
                🗑️ Delete
              </Button>
            </div>
          </div>
        ) : (
          /* Empty State */
          <div className="empty-deck-card">
            <div className="empty-emoji">📭</div>
            <h2>No Cards Found</h2>
            <p>There are no flashcards in the <strong>{selectedCategory}</strong> category.</p>
            <div className="empty-buttons">
              <Button
                variant="primary"
                onClick={() => {
                  setEditCard(null);
                  setIsFormOpen(true);
                }}
              >
                ✨ Create First Card
              </Button>
              <Button variant="ghost" onClick={handleResetApp}>
                Load Defaults 🔄
              </Button>
            </div>
          </div>
        )}

        {/* Global Deck Actions */}
        {filteredCards.length > 0 && !isDeckCompleted && (
          <section className="deck-management-section">
            <Button variant="ghost" size="sm" onClick={handleShuffle}>
              🔀 Shuffle Decks
            </Button>
            <Button variant="ghost" size="sm" onClick={handleResetMastery}>
              🔄 Reset Progress
            </Button>
            <Button variant="ghost" size="sm" className="danger-text" onClick={handleResetApp}>
              ⚠️ Reset App
            </Button>
          </section>
        )}
      </main>

      {/* FOOTER */}
      <footer className="app-footer">
        <p>Made with ❤️ for learning • {cards.length} cards total</p>
      </footer>

      {/* FORM MODAL */}
      {isFormOpen && (
        <CardForm
          onSave={handleSaveCard}
          onClose={() => {
            setIsFormOpen(false);
            setEditCard(null);
          }}
          editCard={editCard}
          categories={categories.filter((c) => c !== "All")}
        />
      )}

      {/* TRIVIA IMPORTER MODAL */}
      {isTriviaOpen && (
        <TriviaImporter
          onImport={handleImportCards}
          onClose={() => setIsTriviaOpen(false)}
        />
      )}
    </div>
  );
}
