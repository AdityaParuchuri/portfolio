"use client";

interface StarterChipsProps {
  questions: readonly string[];
  onPick: (question: string) => void;
  disabled?: boolean;
  className?: string;
}

export default function StarterChips({
  questions,
  onPick,
  disabled = false,
  className = "",
}: StarterChipsProps) {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {questions.map((question) => (
        <button
          key={question}
          type="button"
          disabled={disabled}
          onClick={() => onPick(question)}
          className="px-3 py-1.5 text-sm rounded-full glass border border-fg/10 text-fg/85 hover-accent-border hover:bg-fg/10 hover:text-fg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {question}
        </button>
      ))}
    </div>
  );
}
