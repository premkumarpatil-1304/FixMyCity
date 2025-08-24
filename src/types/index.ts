export interface User {
  id: string;
  email: string;
  full_name: string;
  is_admin: boolean;
  created_at: string;
}

export interface Idea {
  id: string;
  title: string;
  description: string;
  category: IdeaCategory;
  location?: string;
  creator_id: string;
  creator_name: string;
  status: string;
  vote_score: number;
  created_at: string;
}

export type IdeaCategory = 
  | 'waste'
  | 'potholes'
  | 'health'
  | 'transport'
  | 'parks'
  | 'safety'
  | 'environment'
  | 'infrastructure';

export interface CreateIdeaData {
  title: string;
  description: string;
  category: IdeaCategory;
  location?: string;
}