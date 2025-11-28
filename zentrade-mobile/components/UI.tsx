import React from 'react';
import { ThemeColor } from '../types';

export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-white rounded-3xl shadow-sm border border-slate-100 p-6 ${className}`}>
    {children}
  </div>
);

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  themeColor?: ThemeColor;
}

export const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', themeColor = 'indigo', className = '', ...props }) => {
  const baseStyle = "px-4 py-2 rounded-xl font-semibold transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed";
  
  let variantStyle = "";
  if (variant === 'primary') {
    // Note: We use style prop for dynamic colors in parent, but fallback classes here
    variantStyle = `bg-${themeColor}-600 text-white shadow-lg shadow-${themeColor}-200 hover:bg-${themeColor}-700`;
    // Since Tailwind can't interpolate class names dynamically at runtime without safelisting, 
    // we will rely on the inline style injected in App.tsx or standard colors. 
    // For this specific robust implementation, let's map colors or use style.
    // However, to keep it simple with the provided App.tsx structure which sets CSS vars:
    variantStyle = `text-white shadow-md hover:opacity-90`;
  } else if (variant === 'secondary') {
    variantStyle = "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50";
  } else if (variant === 'danger') {
    variantStyle = "bg-red-50 text-red-600 border border-red-100 hover:bg-red-100";
  }

  const dynamicStyle = variant === 'primary' 
    ? { backgroundColor: `var(--color-${themeColor}-500)` } 
    : {};

  return (
    <button className={`${baseStyle} ${variantStyle} ${className}`} style={dynamicStyle} {...props}>
      {children}
    </button>
  );
};

export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label?: string }> = ({ label, className = '', ...props }) => (
  <div className="flex flex-col gap-1.5 w-full">
    {label && <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</label>}
    <input 
      className={`px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200 focus:bg-white transition-all text-slate-800 placeholder:text-slate-400 ${className}`}
      {...props}
    />
  </div>
);

export const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }> = ({ label, children, className = '', ...props }) => (
  <div className="flex flex-col gap-1.5 w-full">
    {label && <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</label>}
    <div className="relative">
      <select 
        className={`w-full appearance-none px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200 focus:bg-white transition-all text-slate-800 ${className}`}
        {...props}
      >
        {children}
      </select>
      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
      </div>
    </div>
  </div>
);

export const Badge: React.FC<{ children: React.ReactNode; active?: boolean; onClick?: () => void; color: ThemeColor }> = ({ children, active, onClick, color }) => (
  <span 
    onClick={onClick}
    className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-all border ${
      active 
        ? `bg-${color}-50 text-${color}-700 border-${color}-200` 
        : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
    }`}
    style={active ? { 
      backgroundColor: `var(--color-${color}-500)`, 
      opacity: 0.1,
      color: `var(--color-${color}-500)`,
      borderColor: `var(--color-${color}-500)`
     } : {}}
  >
    {/* Hack to handle the opacity background with solid text if we used pure CSS vars, 
        but for simplicity we'll just use a style override for the active state to simulate the theme color 
    */}
    <span style={active ? { color: '#000', fontWeight: 'bold' } : {}} className={active ? "brightness-50 saturate-200" : ""}>
        {children}
    </span>
  </span>
);

export const SegmentedControl: React.FC<{ 
  options: { label: string; value: string }[]; 
  value: string; 
  onChange: (val: string) => void;
  label?: string;
  themeColor: ThemeColor;
}> = ({ options, value, onChange, label, themeColor }) => (
  <div className="flex flex-col gap-1.5 w-full">
    {label && <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</label>}
    <div className="flex bg-slate-100 p-1 rounded-xl">
      {options.map((opt) => {
        const isActive = value === opt.value;
        return (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
              isActive ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-600'
            }`}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  </div>
);