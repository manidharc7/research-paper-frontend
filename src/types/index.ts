export interface User {
  id: string;
  name: string;
  email: string;
  role: 'author' | 'reviewer' | 'admin';
}

export interface Paper {
  id: string;
  title: string;
  abstract: string;
  filePath: string;
  status: 'submitted' | 'under_review' | 'approved' | 'rejected';
  authorId: string;
  authorName: string;
  submittedAt: Date;
  reviewedAt?: Date;
}

export interface Review {
  id: string;
  reviewerId: string;
  paperId: string;
  feedback: string;
  status: 'pending' | 'completed';
  submittedAt?: Date | null;
  paperTitle: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}