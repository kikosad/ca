
import React, { useState, useEffect, useCallback } from 'react';
import type { TriviaQuestion } from '../types';
import { generateTriviaQuestion } from '../services/geminiService';
import LoadingSpinner from './LoadingSpinner';
import { PolillaAvatar } from './PolillaAvatar';

interface GameModeProps {
    generatedContent: string;
}

type GameState = 'idle' | 'loading' | 'playing' | 'answered';

const GameMode: React.FC<GameModeProps> = ({ generatedContent }) => {
    const [gameState, setGameState] = useState<GameState>('idle');
    const [question, setQuestion] = useState<TriviaQuestion | null>(null);
    const [score, setScore] = useState(0);
    const [feedback, setFeedback] = useState('');
    const [selectedOption, setSelectedOption] = useState<string | null>(null);

    const getNewQuestion = useCallback(async (useGeneratedContent: boolean) => {
        setGameState('loading');
        setFeedback('');
        setSelectedOption(null);
        
        const context = useGeneratedContent ? generatedContent : undefined;
        const newQuestion = await generateTriviaQuestion(context);
        
        if (newQuestion) {
            setQuestion(newQuestion);
            setGameState('playing');
        } else {
            setFeedback('La polilla no encontró una buena pregunta. ¡Inténtalo de nuevo!');
            setGameState('idle');
        }
    }, [generatedContent]);

    const handleAnswer = (option: string) => {
        if (gameState !== 'playing') return;

        setSelectedOption(option);
        setGameState('answered');
        if (option === question?.answer) {
            setScore(s => s + 10);
            setFeedback('¡Correcto! ¡Eres tan brillante como una bombilla de 100 vatios!');
        } else {
            setFeedback(`Casi... La respuesta correcta era "${question?.answer}". ¡Sigue intentando!`);
        }
    };
    
    const getButtonClass = (option: string) => {
        if (gameState !== 'answered') {
            return 'bg-brand-ink hover:bg-brand-ink/70';
        }
        if (option === question?.answer) {
            return 'bg-green-600';
        }
        if (option === selectedOption && option !== question?.answer) {
            return 'bg-red-700';
        }
        return 'bg-brand-ink opacity-50';
    };

    if (gameState === 'idle' || gameState === 'loading') {
        return (
            <div className="text-center p-8 bg-brand-ink/30 rounded-lg shadow-2xl animate-fadeIn">
                <PolillaAvatar className="w-24 h-24 mx-auto text-brand-red mb-4" />
                <h2 className="text-3xl font-bold font-serif mb-2">El Polilla te Pregunta</h2>
                <p className="text-brand-paper/80 mb-6 max-w-md mx-auto">Pon a prueba tus conocimientos literarios. ¿Quieres una pregunta sobre el último capítulo que creaste o una de cultura general?</p>
                {gameState === 'loading' ? <LoadingSpinner /> : (
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <button onClick={() => getNewQuestion(false)} className="bg-brand-red hover:bg-brand-red-dark text-white font-bold py-3 px-6 rounded-full transition-transform transform hover:scale-105">
                            Pregunta General
                        </button>
                         <button onClick={() => getNewQuestion(true)} disabled={!generatedContent} className="bg-brand-ink hover:bg-brand-paper hover:text-brand-ink disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-full transition-transform transform hover:scale-105">
                            Sobre mi Capítulo
                        </button>
                    </div>
                )}
                 {feedback && <p className="mt-6 text-brand-red font-semibold">{feedback}</p>}
            </div>
        );
    }

    return (
        <div className="p-8 bg-brand-ink/30 rounded-lg shadow-2xl animate-fadeIn">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-brand-red font-serif">Puntaje: {score}</h2>
                <PolillaAvatar className="w-12 h-12 text-brand-red" />
            </div>

            {question && (
                <div>
                    <p className="text-xl md:text-2xl font-serif text-brand-paper mb-8 text-center">{question.question}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {question.options.map((option, index) => (
                             <button 
                                key={index} 
                                onClick={() => handleAnswer(option)}
                                disabled={gameState === 'answered'}
                                className={`p-4 rounded-lg text-white font-semibold text-left transition-all duration-300 transform hover:scale-105 disabled:cursor-not-allowed ${getButtonClass(option)}`}
                            >
                                <span className="font-sans font-bold text-brand-red mr-3">{String.fromCharCode(65 + index)}.</span>
                                {option}
                            </button>
                        ))}
                    </div>
                </div>
            )}
            
            {gameState === 'answered' && (
                 <div className="mt-8 text-center animate-fadeIn">
                    <p className={`text-xl font-bold mb-4 ${selectedOption === question?.answer ? 'text-green-400' : 'text-brand-red'}`}>{feedback}</p>
                    <button onClick={() => getNewQuestion(false)} className="bg-brand-red hover:bg-brand-red-dark text-white font-bold py-3 px-8 rounded-full transition-transform transform hover:scale-105">
                        Siguiente Pregunta
                    </button>
                 </div>
            )}
        </div>
    );
};

export default GameMode;
