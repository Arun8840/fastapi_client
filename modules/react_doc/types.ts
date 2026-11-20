export type Category = "React" | "Next.js" | "Interview Extras";

export type Difficulty = "junior" | "mid" | "senior";

export interface DocItem {
  id: string;
  title: string;
  purpose: string;
  advantages: string[];
  disadvantages: string[];
  whenToUse: string[];
  whenNotToUse: string[];
  code: string;
  language: string;
  interviewQ: {
    question: string;
    answer: string;
  };
  difficulty: Difficulty;
}

export interface DocTopic {
  id: string;
  title: string;
  category: Category;
  summary: string;
  items: DocItem[];
}

export const CATEGORIES: Category[] = ["React", "Next.js", "Interview Extras"];
