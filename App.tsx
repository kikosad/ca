
import React, { useState } from 'react';
import Header from './components/Header';
import ChatInterface from './components/ChatInterface';
import GameMode from './components/GameMode';
import SongwriterInterface from './components/SongwriterInterface';

type View = 'writer' | 'game' | 'songwriter';

const App: React.FC = () => {
    const [currentView, setCurrentView] = useState<View>('writer');
    const [generatedContent, setGeneratedContent] = useState<string>('');

    const renderContent = () => {
        switch (currentView) {
            case 'writer':
                return <ChatInterface setGeneratedContentForGame={setGeneratedContent} />;
            case 'songwriter':
                return <SongwriterInterface setGeneratedContentForGame={setGeneratedContent} />;
            case 'game':
                return <GameMode generatedContent={generatedContent} />;
            default:
                return <ChatInterface setGeneratedContentForGame={setGeneratedContent} />;
        }
    };

    return (
        <div className="min-h-screen bg-brand-dark text-brand-paper font-sans">
            <Header currentView={currentView} setCurrentView={setCurrentView} />
            <main className="p-4 sm:p-6 md:p-8 max-w-4xl mx-auto">
                {renderContent()}
            </main>
        </div>
    );
};

export default App;
