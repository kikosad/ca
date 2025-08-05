
import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { Message } from '../types';
import { MUSIC_GENRES } from '../constants';
import { generateLyricsStream } from '../services/geminiService';
import { PolillaAvatar } from './PolillaAvatar';
import { SendIcon } from './IconComponents';
import LoadingSpinner from './LoadingSpinner';

interface SongwriterInterfaceProps {
    setGeneratedContentForGame: (content: string) => void;
}

const SongwriterInterface: React.FC<SongwriterInterfaceProps> = ({ setGeneratedContentForGame }) => {
    const [messages, setMessages] = useState<Message[]>([
        { id: 'init', text: '¡Hola! Soy la Polilla Colorada, lista para encontrar la inspiración. Dame un tema, un sentimiento o una idea y compondré una canción para ti. ¿Qué música creamos hoy?', sender: 'ai' }
    ]);
    const [input, setInput] = useState('');
    const [genre, setGenre] = useState(MUSIC_GENRES[0]);
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading]);
    
    const handleSubmit = useCallback(async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            text: input,
            sender: 'user',
        };
        
        const currentInput = input;
        const currentGenre = genre;
        
        setInput('');
        setIsLoading(true);

        const aiMessageId = (Date.now() + 1).toString();
        const aiMessage: Message = {
            id: aiMessageId,
            text: '', // Start with empty text for streaming
            sender: 'ai',
        };

        setMessages(prev => [...prev, userMessage, aiMessage]);

        try {
            const stream = await generateLyricsStream(currentInput, currentGenre);
            let fullResponse = "";

            for await (const chunk of stream) {
                const chunkText = chunk.text;
                if (chunkText) {
                    fullResponse += chunkText;
                    setMessages(prevMessages => 
                        prevMessages.map(msg => 
                            msg.id === aiMessageId 
                                ? { ...msg, text: fullResponse } 
                                : msg
                        )
                    );
                }
            }
            
            setGeneratedContentForGame(fullResponse);

        } catch (error) {
            console.error("Error generating lyrics stream:", error);
            const errorMessage = "Lo siento, la polilla perdió el ritmo y no pudo terminar la canción. Por favor, inténtalo de nuevo.";
            setMessages(prevMessages => 
                prevMessages.map(msg => 
                    msg.id === aiMessageId 
                        ? { ...msg, text: errorMessage } 
                        : msg
                )
            );
        } finally {
            setIsLoading(false);
        }

    }, [input, genre, isLoading, setGeneratedContentForGame]);

    return (
        <div className="flex flex-col h-[calc(100vh-150px)] max-h-[800px] bg-brand-ink/30 rounded-lg shadow-2xl animate-fadeIn">
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex items-end gap-3 animate-fadeIn ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {msg.sender === 'ai' && <PolillaAvatar className="w-8 h-8 text-brand-red self-start flex-shrink-0" />}
                        <div className={`max-w-xl p-4 rounded-xl ${msg.sender === 'user' ? 'bg-brand-red text-white rounded-br-none' : 'bg-brand-paper text-brand-ink rounded-bl-none'}`}>
                            {msg.sender === 'ai' ? (
                                !msg.text && isLoading ? <LoadingSpinner /> : <p className="font-serif whitespace-pre-wrap">{msg.text}</p>
                            ) : (
                                <p>{msg.text}</p>
                            )}
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            <div className="p-4 bg-brand-dark/50 border-t border-brand-ink/50">
                 <form onSubmit={handleSubmit} className="space-y-3">
                    <div className="flex items-center gap-3">
                        <div className="relative flex-1">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Escribe tu idea para la canción..."
                                className="w-full bg-brand-ink text-white placeholder-gray-400 p-3 rounded-full pl-5 pr-12 transition-all focus:ring-2 focus:ring-brand-red focus:outline-none"
                                disabled={isLoading}
                            />
                        </div>
                        <button type="submit" disabled={isLoading || !input.trim()} className="bg-brand-red hover:bg-brand-red-dark disabled:bg-gray-500 disabled:cursor-not-allowed text-white rounded-full p-3 transition-colors">
                            <SendIcon className="w-6 h-6" />
                        </button>
                    </div>
                     <div className="flex items-center justify-start gap-3 px-2">
                        <select value={genre} onChange={e => setGenre(e.target.value)} className="bg-brand-ink text-white rounded-full px-4 py-1.5 text-sm focus:ring-2 focus:ring-brand-red focus:outline-none cursor-pointer">
                            {MUSIC_GENRES.map(g => <option key={g} value={g}>{g}</option>)}
                        </select>
                     </div>
                </form>
            </div>
        </div>
    );
};

export default SongwriterInterface;
