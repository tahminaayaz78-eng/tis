import React from 'react';

interface CardProps {
  children?: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({ children, className = '', onClick }) => (
  <div onClick={onClick} className={`bg-app-surface rounded-xl p-4 shadow-lg border border-gray-800 ${className}`}>
    {children}
  </div>
);

interface ButtonProps {
  children?: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  onClick?: () => void;
  className?: string;
  type?: 'button' | 'submit';
  disabled?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  onClick, 
  className = '',
  type = 'button',
  disabled = false
}) => {
  const base = "px-4 py-3 rounded-lg font-semibold transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed";
  const styles = {
    primary: "bg-app-accent text-black hover:bg-app-accentHover",
    secondary: "bg-gray-700 text-white hover:bg-gray-600",
    danger: "bg-app-danger text-white hover:bg-red-600",
    ghost: "bg-transparent text-app-textDim hover:text-white"
  };

  return (
    <button type={type} disabled={disabled} onClick={onClick} className={`${base} ${styles[variant]} ${className}`}>
      {children}
    </button>
  );
};

export const Input = ({ label, value, onChange, placeholder, type = "text", autoFocus = false, onKeyDown }: any) => (
  <div className="flex flex-col gap-1 w-full">
    {label && <label className="text-xs font-bold text-app-textDim uppercase tracking-wider">{label}</label>}
    <input 
      type={type}
      value={value}
      onChange={onChange}
      onKeyDown={onKeyDown}
      placeholder={placeholder}
      autoFocus={autoFocus}
      className="bg-black border border-gray-700 rounded-lg p-3 text-white focus:border-app-accent focus:outline-none transition-colors"
    />
  </div>
);

export const Select = ({ label, value, onChange, options }: any) => (
  <div className="flex flex-col gap-1 w-full">
    {label && <label className="text-xs font-bold text-app-textDim uppercase tracking-wider">{label}</label>}
    <select 
      value={value}
      onChange={onChange}
      className="bg-black border border-gray-700 rounded-lg p-3 text-white focus:border-app-accent focus:outline-none transition-colors appearance-none"
    >
      {options.map((opt: any) => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  </div>
);

interface BadgeProps {
  children?: React.ReactNode;
  color?: 'green' | 'red' | 'yellow';
}

export const Badge: React.FC<BadgeProps> = ({ children, color = 'green' }) => {
  const colors = {
    green: 'bg-green-900/30 text-green-400 border-green-800',
    red: 'bg-red-900/30 text-red-400 border-red-800',
    yellow: 'bg-yellow-900/30 text-yellow-400 border-yellow-800',
  };
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium border ${colors[color]}`}>
      {children}
    </span>
  );
}