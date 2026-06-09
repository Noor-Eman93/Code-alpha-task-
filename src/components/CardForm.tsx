import React, { useState, useEffect } from "react";
import type { Flashcard } from "../types";
import { Button } from "./Button";

interface CardFormProps {
  onSave: (card: { question: string; answer: string; category: string; id?: string }) => void;
  onClose: () => void;
  editCard: Flashcard | null;
  categories: string[];
}

export const CardForm: React.FC<CardFormProps> = ({
  onSave,
  onClose,
  editCard,
  categories,
}) => {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [category, setCategory] = useState("General");
  const [error, setError] = useState("");

  // Popular category suggestions
  const presetCategories = Array.from(
    new Set(["React", "JavaScript", "CSS", "HTML", ...categories])
  ).filter(Boolean);

  useEffect(() => {
    if (editCard) {
      setQuestion(editCard.question);
      setAnswer(editCard.answer);
      setCategory(editCard.category);
    } else {
      setQuestion("");
      setAnswer("");
      setCategory("React");
    }
    setError("");
  }, [editCard]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim() || !category.trim()) {
      setError("Please fill in all fields!");
      return;
    }
    onSave({
      question: question.trim(),
      answer: answer.trim(),
      category: category.trim(),
      id: editCard?.id,
    });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{editCard ? "✏️ Edit Flashcard" : "✨ Create New Flashcard"}</h3>
          <button className="close-btn" onClick={onClose} aria-label="Close">
            &times;
          </button>
        </div>
        <form onSubmit={handleSubmit} className="card-form">
          {error && <div className="form-error">{error}</div>}

          <div className="form-group">
            <label htmlFor="card-question">Question</label>
            <textarea
              id="card-question"
              rows={3}
              placeholder="What is the capital of France?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="card-answer">Answer</label>
            <textarea
              id="card-answer"
              rows={3}
              placeholder="Paris"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="card-category">Category</label>
            <input
              id="card-category"
              type="text"
              placeholder="e.g., Geography, React, History"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            />
            {/* preset chips */}
            <div className="preset-chips">
              {presetCategories.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`preset-chip ${category === preset ? "selected" : ""}`}
                  onClick={() => setCategory(preset)}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="form-actions">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editCard ? "Save Changes" : "Create Card"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CardForm;
