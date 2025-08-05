
export interface Message {
    id: string;
    text: string;
    sender: 'user' | 'ai';
    file?: {
        name: string;
        type: string;
    };
}

export interface TriviaQuestion {
    question: string;
    options: string[];
    answer: string;
}

export interface FileData {
    base64: string;
    mimeType: string;
    name: string;
}
