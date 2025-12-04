
import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  noPadding?: boolean;
}

const Card: React.FC<CardProps> = ({ children, className, noPadding = false }) => {
  return (
    <div className={`bg-bg-paper border border-gray-200 rounded-lg shadow-sm ${className}`}>
      {children}
    </div>
  );
};

export const CardHeader: React.FC<CardProps> = ({ children, className }) => {
  return <div className={`px-5 py-4 border-b border-gray-100 ${className}`}>{children}</div>;
};

export const CardContent: React.FC<CardProps> = ({ children, className }) => {
  return <div className={`p-5 ${className}`}>{children}</div>;
};

export const CardFooter: React.FC<CardProps> = ({ children, className }) => {
  return <div className={`px-5 py-4 bg-gray-50 border-t border-gray-100 rounded-b-lg ${className}`}>{children}</div>;
}

export default Card;
