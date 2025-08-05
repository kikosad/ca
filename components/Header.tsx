
import React from 'react';
import { PolillaAvatar } from './PolillaAvatar';
import { WriteIcon, GameIcon, MusicIcon } from './IconComponents';

interface HeaderProps {
    currentView: 'writer' | 'game' | 'songwriter';
    setCurrentView: (view: 'writer' | 'game' | 'songwriter') => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, setCurrentView }) => {
    const activeClass = "bg-brand-red text-white";
    const inactiveClass = "bg-brand-ink/50 hover:bg-brand-ink text-brand-paper/70 hover:text-white";

    return (
        <header className="bg-brand-ink/30 backdrop-blur-sm sticky top-0 z-20">
            <div className="max-w-4xl mx-auto p-4 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <PolillaAvatar className="w-10 h-10 text-brand-red" />
                    <h1 className="text-xl md:text-2xl font-bold text-white tracking-wider">
                        Polilla Colorada <span className="font-light">AI</span>
                    </h1>
                </div>
                <nav className="flex items-center bg-brand-dark rounded-full p-1 shadow-lg">
                    <button
                        onClick={() => setCurrentView('writer')}
                        className={`px-3 py-1.5 md:px-4 md:py-2 text-sm md:text-base rounded-full flex items-center gap-2 transition-colors duration-300 ${currentView === 'writer' ? activeClass : inactiveClass}`}
                    >
                        <WriteIcon className="w-5 h-5" />
                        <span className="hidden md:inline">Escritor</span>
                    </button>
                    <button
                        onClick={() => setCurrentView('songwriter')}
                        className={`px-3 py-1.5 md:px-4 md:py-2 text-sm md:text-base rounded-full flex items-center gap-2 transition-colors duration-300 ${currentView === 'songwriter' ? activeClass : inactiveClass}`}
                    >
                        <MusicIcon className="w-5 h-5" />
                        <span className="hidden md:inline">Letrista</span>
                    </button>
                    <button
                        onClick={() => setCurrentView('game')}
                        className={`px-3 py-1.5 md:px-4 md:py-2 text-sm md:text-base rounded-full flex items-center gap-2 transition-colors duration-300 ${currentView === 'game' ? activeClass : inactiveClass}`}
                    >
                        <GameIcon className="w-5 h-5" />
                        <span className="hidden md:inline">Juego</span>
                    </button>
                </nav>
            </div>
            <div className="h-0.5 bg-gradient-to-r from-transparent via-brand-red to-transparent"></div>
        </header>
    );
};

export default Header;
