import React from "react";
import type { Flashcard as FlashcardType } from "../types";
import { Button } from "./Button";

interface FlashcardProps {
  card: FlashcardType;
  isFlipped: boolean;
  onFlip: () => void;
  onToggleMastered: () => void;
  cardIndex: number;
  totalCards: number;
  onSelectAnswer?: (cardId: string, answer: string) => void;
}

export const Flashcard: React.FC<FlashcardProps> = ({
  card,
  isFlipped,
  onFlip,
  onToggleMastered,
  cardIndex,
  totalCards,
  onSelectAnswer,
}) => {
  return (
    <div className="flashcard-wrapper">
      {/* Top Header Card Info */}
      <div className="flashcard-header-info">
        <span className="category-badge">{card.category}</span>
        <span className="card-number">
          Card {cardIndex + 1} of {totalCards}
        </span>
      </div>

      {/* 3D Flashcard Container */}
      <div
        className={`flashcard-container ${isFlipped ? "flipped" : ""} ${card.choices ? "with-choices-container" : ""}`}
        onClick={onFlip}
      >
        <div className="flashcard-inner">
          {/* Front Face (Question) */}
          <div className={`flashcard-face flashcard-front ${card.choices ? "has-choices" : ""}`}>
            <div className="card-indicator">Question</div>
            <p className={`card-text ${card.choices ? "text-with-choices" : ""}`}>{card.question}</p>
            
            {card.choices && (
              <div className="choices-list">
                {card.choices.map((choice) => {
                  const isSelected = card.selectedAnswer === choice;
                  const isCorrect = choice === card.answer;
                  const hasAnswered = card.selectedAnswer !== undefined;

                  let btnClass = "choice-btn";
                  if (hasAnswered) {
                    if (isCorrect) {
                      btnClass += " correct";
                    } else if (isSelected) {
                      btnClass += " incorrect";
                    } else {
                      btnClass += " disabled";
                    }
                  }

                  return (
                    <button
                      key={choice}
                      className={btnClass}
                      onClick={(e) => {
                        e.stopPropagation(); // prevent flipping the card
                        if (!hasAnswered && onSelectAnswer) {
                          onSelectAnswer(card.id, choice);
                        }
                      }}
                      disabled={hasAnswered}
                    >
                      {hasAnswered && (isCorrect || isSelected) && (
                        <span className="choice-status-icon">
                          {isCorrect ? "✓" : "✗"}
                        </span>
                      )}
                      {choice}
                    </button>
                  );
                })}
              </div>
            )}

            {!card.choices && (
              <div className="tap-hint">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m12 19-7-7 7-7" />
                  <path d="m19 19-7-7 7-7" />
                </svg>
                Click card to reveal answer
              </div>
            )}

            {card.choices && !card.selectedAnswer && (
              <div className="tap-hint font-medium text-brand">
                💡 Select an answer option, or click card to bypass
              </div>
            )}

            {card.choices && card.selectedAnswer && (
              <div className="tap-hint font-bold">
                {card.selectedAnswer === card.answer 
                  ? "🎉 Correct! Click card to flip" 
                  : "❌ Incorrect! Click card to flip"}
              </div>
            )}

            {card.mastered && <div className="mastered-corner-badge">🎉 Mastered</div>}
          </div>

          {/* Back Face (Answer) */}
          <div className="flashcard-face flashcard-back">
            <div className="card-indicator">Answer</div>
            <p className="card-text">{card.answer}</p>
            <div className="tap-hint">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m12 5 7 7-7 7" />
                <path d="m5 5 7 7-7 7" />
              </svg>
              Click card to see question
            </div>
          </div>
        </div>
      </div>

      {/* Quick Mastery Controller */}
      <div className="mastery-control">
        <Button
          variant={card.mastered ? "success" : "ghost"}
          className={`mastery-toggle-btn ${card.mastered ? "active" : ""}`}
          onClick={(e) => {
            e.stopPropagation(); // prevent flipping the card when clicking the button
            onToggleMastered();
          }}
        >
          {card.mastered ? (
            <>
              <span className="btn-icon">✓</span> Mastered!
            </>
          ) : (
            <>
              <span className="btn-icon">○</span> Mark as Mastered
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

export default Flashcard;
