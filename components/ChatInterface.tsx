import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { Message, FileData } from '../types';
import { LITERARY_GENRES } from '../constants';
import { generateChapterStream } from '../services/geminiService';
import { PolillaAvatar } from './PolillaAvatar';
import { SendIcon, UploadIcon, PaperclipIcon } from './IconComponents';
import LoadingSpinner from './LoadingSpinner';

interface ChatInterfaceProps {
    setGeneratedContentForGame: (content: string) => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ setGeneratedContentForGame }) => {
    const [messages, setMessages] = useState<Message[]>([
        { id: 'init', text: '¡Hola! Soy la Polilla Colorada. Dame una idea, un tema o sube un archivo y escribiré un capítulo para ti. ¿Qué historia creamos hoy?', sender: 'ai' }
    ]);
    const [input, setInput] = useState('');
    const [genre, setGenre] = useState(LITERARY_GENRES[0]);
    const [isLoading, setIsLoading] = useState(false);
    const [fileData, setFileData] = useState<FileData | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading]);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const base64 = (e.target?.result as string).split(',')[1];
                setFileData({ base64, mimeType: file.type, name: file.name });
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleSubmit = useCallback(async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            text: input,
            sender: 'user',
            file: fileData ? { name: fileData.name, type: fileData.mimeType } : undefined,
        };
        
        const currentInput = input;
        const currentFileData = fileData;

        setInput('');
        setFileData(null);
        setIsLoading(true);

        const aiMessageId = (Date.now() + 1).toString();
        const aiMessage: Message = {
            id: aiMessageId,
            text: '', // Start with empty text for streaming
            sender: 'ai',
        };

        setMessages(prev => [...prev, userMessage, aiMessage]);

        try {
            const stream = await generateChapterStream(currentInput, genre, currentFileData);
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
            console.error("Error generating chapter stream:", error);
            const errorMessage = "Lo siento, la polilla se distrajo con una luz y no pudo terminar de escribir. Por favor, inténtalo de nuevo.";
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

    }, [input, genre, fileData, isLoading, setGeneratedContentForGame]);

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
                            {msg.file && (
                                <div className="mt-2 pt-2 border-t border-white/20 flex items-center gap-2 text-sm">
                                    <PaperclipIcon className="w-4 h-4" />
                                    <span>{msg.file.name}</span>
                                </div>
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
                                placeholder="Escribe tu idea aquí..."
                                className="w-full bg-brand-ink text-white placeholder-gray-400 p-3 rounded-full pl-5 pr-12 transition-all focus:ring-2 focus:ring-brand-red focus:outline-none"
                                disabled={isLoading}
                            />
                            <button type="button" onClick={() => fileInputRef.current?.click()} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-brand-red transition-colors" title="Subir archivo">
                                <UploadIcon className="w-6 h-6" />
                            </button>
                            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*, .txt, .pdf" />
                        </div>
                        <button type="submit" disabled={isLoading || !input.trim()} className="bg-brand-red hover:bg-brand-red-dark disabled:bg-gray-500 disabled:cursor-not-allowed text-white rounded-full p-3 transition-colors">
                            <SendIcon className="w-6 h-6" />
                        </button>
                    </div>
                     <div className="flex items-center justify-between gap-3 px-2">
                        <select value={genre} onChange={e => setGenre(e.target.value)} className="bg-brand-ink text-white rounded-full px-4 py-1.5 text-sm focus:ring-2 focus:ring-brand-red focus:outline-none cursor-pointer">
                            {LITERARY_GENRES.map(g => <option key={g} value={g}>{g}</option>)}
                        </select>
                        {fileData && (
                            <div className="flex items-center gap-2 text-sm bg-brand-red/20 text-brand-red px-3 py-1 rounded-full">
                                <PaperclipIcon className="w-4 h-4"/>
                                <span>{fileData.name}</span>
                                <button onClick={() => setFileData(null)} className="font-bold text-lg leading-none">&times;</button>
                            </div>
                        )}
                     </div>
                </form>
            </div>
        </div>
    );
};

export default ChatInterface;