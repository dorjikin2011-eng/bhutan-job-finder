export interface Job {
  id: string;
  title: string;
  company: string;
  description: string;
  postedDate: string;
  isNew?: boolean;
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface ChatMessage {
  sender: 'user' | 'ai' | 'error';
  text: string;
}