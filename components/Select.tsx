import React from 'react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: string[];
}

export const Select: React.FC<SelectProps> = ({ label, options, ...props }) => {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label className="text-zinc-400 text-sm font-medium uppercase tracking-wider pl-1">
        {label}
      </label>
      <div className="relative">
        <select 
          className="appearance-none w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-zinc-100 text-lg font-medium focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-colors"
          {...props}
        >
          {options.map((opt) => (
            <option key={opt} value={opt} className="bg-zinc-800 py-2">
              {opt}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-zinc-400">
          <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
            <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
          </svg>
        </div>
      </div>
    </div>
  );
};