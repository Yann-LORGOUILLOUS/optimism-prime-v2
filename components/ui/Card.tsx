'user client';

type CardProps = {
  children: React.ReactNode;
  className?: string;  // Permet d'ajouter des classes custom
};

export function Card({ children, className = '' }: CardProps) {
  return (
    <div 
      className={`
        bg-black/90 
        backdrop-blur-sm
        border border-white/10
        rounded-xl 
        p-6
        shadow-xl
        ${className}
      `}
    >
      {children}
    </div>
  );
}