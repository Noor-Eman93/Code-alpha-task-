export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  category: string;
  mastered: boolean;
  choices?: string[];        // Shuffled list of choices (for quiz/trivia cards)
  selectedAnswer?: string;   // The option selected by the user
}
