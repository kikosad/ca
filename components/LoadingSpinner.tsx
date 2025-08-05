
import React from 'react';

const LoadingSpinner: React.FC = () => {
    return (
        <div className="flex items-center justify-center space-x-2">
            <div className="w-2 h-2 bg-brand-red rounded-full animate-pulse"></div>
            <div className="w-2 h-2 bg-brand-red rounded-full animate-pulse [animation-delay:0.2s]"></div>
            <div className="w-2 h-2 bg-brand-red rounded-full animate-pulse [animation-delay:0.4s]"></div>
            <span className="ml-2 text-brand-ink/70 font-serif text-sm">La polilla está escribiendo...</span>
        </div>
    );
};

export default LoadingSpinner;
