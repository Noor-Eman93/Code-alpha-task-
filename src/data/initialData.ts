import type { Flashcard } from "../types";

export const initialData: Flashcard[] = [
  {
    id: "1",
    question: "What is React?",
    answer: "A JavaScript library developed by Facebook for building fast and interactive user interfaces using components.",
    category: "React",
    mastered: false,
  },
  {
    id: "2",
    question: "What is a React Component?",
    answer: "A reusable, self-contained building block of UI that defines how a section of the user interface should look and behave.",
    category: "React",
    mastered: false,
  },
  {
    id: "3",
    question: "What is State in React?",
    answer: "An internal object that stores data that can change over time, triggering a re-render of the component when updated.",
    category: "React",
    mastered: false,
  },
  {
    id: "4",
    question: "What is a Closure in JavaScript?",
    answer: "A feature where an inner function has access to the outer (enclosing) function's variables even after the outer function has returned.",
    category: "JavaScript",
    mastered: false,
  },
  {
    id: "5",
    question: "What is the difference between == and ===?",
    answer: "== compares value after type conversion (loose equality), whereas === compares both value and type without conversion (strict equality).",
    category: "JavaScript",
    mastered: false,
  },
  {
    id: "6",
    question: "What is CSS Flexbox?",
    answer: "A one-dimensional layout model that makes it easy to design flexible and responsive layouts, aligning and distributing space among items.",
    category: "CSS",
    mastered: false,
  },
  {
    id: "7",
    question: "What does semantic HTML mean?",
    answer: "Using HTML tags that clearly describe their meaning and purpose to both the browser and the developer (e.g., <header>, <article>, <footer>).",
    category: "HTML",
    mastered: false,
  },
];
