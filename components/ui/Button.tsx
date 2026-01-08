'use client';

type ButtonProps = {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
};

export function Button({ children, onClick, disabled }: ButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="
        px-6 py-3 
        bg-blue-600 
        text-white 
        rounded-lg
        hover:bg-blue-700
        disabled:bg-gray-400
        disabled:cursor-not-allowed
        transition-colors
      "
    >
      {children}
    </button>
  );
}