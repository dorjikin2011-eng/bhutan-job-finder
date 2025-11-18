import React from 'react';

interface HeaderProps {
  lastUpdated: Date | null;
  onRefresh: () => void;
  isLoading: boolean;
}

const RefreshIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 ${className}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M20 20v-5h-5M4 4l1.5 1.5A9 9 0 0120.5 15M20 20l-1.5-1.5A9 9 0 013.5 9" />
    </svg>
);


const Header: React.FC<HeaderProps> = ({ lastUpdated, onRefresh, isLoading }) => {
  return (
    <header className="bg-brand-surface shadow-md sticky top-0 z-10 p-4">
      <div className="container mx-auto flex justify-between items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-brand-secondary">
            <span role="img" aria-label="Bhutan flag" className="mr-2">🇧🇹</span>
            Job Vacancies in Thimphu
          </h1>
          {lastUpdated && (
            <p className="text-xs text-gray-500 mt-1">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          )}
        </div>
        <button
          onClick={onRefresh}
          disabled={isLoading}
          className="flex items-center justify-center bg-brand-primary text-white font-bold py-2 px-4 rounded-lg shadow-lg hover:bg-orange-600 transition-colors duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          <RefreshIcon className={isLoading ? 'animate-spin' : ''} />
          <span className="ml-2 hidden sm:inline">{isLoading ? 'Checking...' : 'Refresh'}</span>
        </button>
      </div>
    </header>
  );
};

export default Header;