import React from 'react';

const Spinner: React.FC = () => {
  return (
    <div className="flex justify-center items-center p-8">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
    </div>
  );
};

export const SkeletonLoader: React.FC = () => {
    return (
        <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-gray-200">
                    <div className="h-6 bg-gray-200 rounded w-3/4 animate-pulse-fast mb-3"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse-fast mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded animate-pulse-fast"></div>
                    <div className="h-4 bg-gray-200 rounded w-5/6 animate-pulse-fast mt-2"></div>
                </div>
            ))}
        </div>
    );
};