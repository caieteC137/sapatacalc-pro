
import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const Input: React.FC<InputProps> = ({ label, id, className, error, ...props }) => {
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-text-muted mb-1.5">
          {label}
        </label>
      )}
      <input
        id={id}
        className={`block w-full px-3 py-2 bg-white text-text-main border rounded-md shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary sm:text-sm ${error ? 'border-red-300 focus:border-red-500 focus:ring-red-200' : 'border-gray-300'
          } ${className}`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
};

export default Input;
