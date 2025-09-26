import { Paper, Review, User } from '../types';

// Data storage keys
const PAPERS_KEY = 'research_papers';
const REVIEWS_KEY = 'research_reviews';
const USERS_KEY = 'research_users';

// Utility function to convert date strings back to Date objects
const convertDates = (papers: any[]): Paper[] => {
  return papers.map(paper => ({
    ...paper,
    submittedAt: paper.submittedAt ? new Date(paper.submittedAt) : null,
    reviewedAt: paper.reviewedAt ? new Date(paper.reviewedAt) : null
  }));
};

// Initialize default data if not exists
const initializeDefaultData = () => {
  if (!localStorage.getItem(USERS_KEY)) {
    const defaultUsers: User[] = [
      {
        id: '1',
        name: 'John Author',
        email: 'author@demo.com',
        role: 'author'
      },
      {
        id: '2',
        name: 'Jane Reviewer',
        email: 'reviewer@demo.com',
        role: 'reviewer'
      },
      {
        id: '3',
        name: 'Admin User',
        email: 'admin@demo.com',
        role: 'admin'
      }
    ];
    localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers));
  }

  if (!localStorage.getItem(PAPERS_KEY)) {
    const defaultPapers: Paper[] = [
      {
        id: '1',
        title: 'Machine Learning in Healthcare',
        abstract: 'A comprehensive study on the application of machine learning algorithms in healthcare systems.',
        filePath: '/uploads/paper1.pdf',
        status: 'submitted',
        authorId: '1',
        authorName: 'John Author',
        submittedAt: new Date('2024-01-15')
      },
      {
        id: '2',
        title: 'Blockchain Technology Applications',
        abstract: 'Exploring the potential of blockchain technology in various industries.',
        filePath: '/uploads/paper2.pdf',
        status: 'under_review',
        authorId: '1',
        authorName: 'John Author',
        submittedAt: new Date('2024-01-20')
      }
    ];
    localStorage.setItem(PAPERS_KEY, JSON.stringify(defaultPapers));
  }

  if (!localStorage.getItem(REVIEWS_KEY)) {
    const defaultReviews: Review[] = [
      {
        id: '1',
        reviewerId: '2',
        paperId: '2',
        feedback: 'This paper presents interesting insights but needs more experimental validation.',
        status: 'completed',
        submittedAt: new Date('2024-01-25'),
        paperTitle: 'Blockchain Technology Applications'
      }
    ];
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(defaultReviews));
  }
};

// Generic storage functions
const getFromStorage = <T>(key: string): T[] => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

const saveToStorage = <T>(key: string, data: T[]): void => {
  localStorage.setItem(key, JSON.stringify(data));
};

// Function to automatically assign papers to reviewers
const assignPaperToReviewers = (paperId: string): void => {
  const reviewers = getFromStorage<User>(USERS_KEY).filter(user => user.role === 'reviewer');
  const reviews = getFromStorage<Review>(REVIEWS_KEY);
  const papers = getFromStorage<Paper>(PAPERS_KEY);
  
  // Find the paper to get its title
  const paper = papers.find(p => p.id === paperId);
  if (!paper) return;
  
  // Assign paper to all reviewers
  reviewers.forEach(reviewer => {
    const existingReview = reviews.find(r => r.paperId === paperId && r.reviewerId === reviewer.id);
    if (!existingReview) {
      const newReview: Review = {
        id: Date.now().toString() + '-' + reviewer.id,
        paperId,
        reviewerId: reviewer.id,
        feedback: '',
        status: 'pending',
        submittedAt: null,
        paperTitle: paper.title
      };
      reviews.push(newReview);
    }
  });
  
  saveToStorage(REVIEWS_KEY, reviews);
};

// Function to ensure all papers are assigned to reviewers
const ensureAllPapersAssigned = (): void => {
  const papers = getFromStorage<Paper>(PAPERS_KEY);
  papers.forEach(paper => {
    assignPaperToReviewers(paper.id);
  });
};

// Initialize data on module load
initializeDefaultData();
ensureAllPapersAssigned();

// Paper management
export const paperService = {
  getAllPapers: (): Paper[] => {
    return convertDates(getFromStorage<Paper>(PAPERS_KEY));
  },

  getPapersByAuthor: (authorId: string): Paper[] => {
    return convertDates(getFromStorage<Paper>(PAPERS_KEY)).filter(paper => paper.authorId === authorId);
  },

  getPaperById: (id: string): Paper | undefined => {
    return convertDates(getFromStorage<Paper>(PAPERS_KEY)).find(paper => paper.id === id);
  },

  createPaper: (paper: Omit<Paper, 'id' | 'submittedAt'>): Paper => {
    const papers = getFromStorage<Paper>(PAPERS_KEY);
    const newPaper: Paper = {
      ...paper,
      id: Date.now().toString(),
      submittedAt: new Date()
    };
    papers.push(newPaper);
    saveToStorage(PAPERS_KEY, papers);
    
    // Automatically assign paper to reviewers
    assignPaperToReviewers(newPaper.id);
    
    return convertDates([newPaper])[0];
  },

  updatePaper: (id: string, updates: Partial<Paper>): Paper | null => {
    console.log('updatePaper called with id:', id, 'updates:', updates);
    const papers = getFromStorage<Paper>(PAPERS_KEY);
    console.log('Current papers before update:', papers);
    
    const index = papers.findIndex(paper => paper.id === id);
    console.log('Found paper at index:', index);
    
    if (index === -1) {
      console.log('Paper not found, returning null');
      return null;
    }
    
    papers[index] = { ...papers[index], ...updates };
    saveToStorage(PAPERS_KEY, papers);
    
    console.log('Updated paper:', papers[index]);
    console.log('Papers after update:', papers);
    return convertDates([papers[index]])[0];
  },

  deletePaper: (id: string): boolean => {
    const papers = getFromStorage<Paper>(PAPERS_KEY);
    const filteredPapers = papers.filter(paper => paper.id !== id);
    if (filteredPapers.length === papers.length) return false;
    
    saveToStorage(PAPERS_KEY, filteredPapers);
    return true;
  }
};

// Review management
export const reviewService = {
  getAllReviews: (): Review[] => {
    return getFromStorage<Review>(REVIEWS_KEY);
  },

  getReviewsByReviewer: (reviewerId: string): Review[] => {
    return getFromStorage<Review>(REVIEWS_KEY).filter(review => String(review.reviewerId) === String(reviewerId));
  },

  getReviewsByPaper: (paperId: string): Review[] => {
    return getFromStorage<Review>(REVIEWS_KEY).filter(review => String(review.paperId) === String(paperId));
  },

  createReview: (review: Omit<Review, 'id' | 'submittedAt'>): Review => {
    console.log('createReview called with:', review);
    const reviews = getFromStorage<Review>(REVIEWS_KEY);
    console.log('Current reviews before creation:', reviews);
    
    const newReview: Review = {
      ...review,
      id: Date.now().toString(),
      submittedAt: review.status === 'completed' ? new Date() : null
    };
    
    console.log('New review to be created:', newReview);
    reviews.push(newReview);
    saveToStorage(REVIEWS_KEY, reviews);
    
    console.log('Reviews after creation:', reviews);
    return newReview;
  },

  updateReview: (id: string, updates: Partial<Review>): Review | null => {
    console.log('updateReview called with id:', id, 'updates:', updates);
    const reviews = getFromStorage<Review>(REVIEWS_KEY);
    console.log('Current reviews before update:', reviews);
    
    const index = reviews.findIndex(review => review.id === id);
    console.log('Found review at index:', index);
    
    if (index === -1) {
      console.log('Review not found, returning null');
      return null;
    }
    
    reviews[index] = { ...reviews[index], ...updates };
    saveToStorage(REVIEWS_KEY, reviews);
    
    console.log('Updated review:', reviews[index]);
    console.log('Reviews after update:', reviews);
    return reviews[index];
  },

  deleteReview: (id: string): boolean => {
    const reviews = getFromStorage<Review>(REVIEWS_KEY);
    const filteredReviews = reviews.filter(review => review.id !== id);
    if (filteredReviews.length === reviews.length) return false;
    
    saveToStorage(REVIEWS_KEY, filteredReviews);
    return true;
  }
};

// User management
export const userService = {
  getAllUsers: (): User[] => {
    return getFromStorage<User>(USERS_KEY);
  },

  getUserById: (id: string): User | undefined => {
    return getFromStorage<User>(USERS_KEY).find(user => user.id === id);
  },

  createUser: (user: Omit<User, 'id'>): User => {
    const users = getFromStorage<User>(USERS_KEY);
    const newUser: User = {
      ...user,
      id: Date.now().toString()
    };
    users.push(newUser);
    saveToStorage(USERS_KEY, users);
    return newUser;
  },

  updateUser: (id: string, updates: Partial<User>): User | null => {
    const users = getFromStorage<User>(USERS_KEY);
    const index = users.findIndex(user => user.id === id);
    if (index === -1) return null;
    
    users[index] = { ...users[index], ...updates };
    saveToStorage(USERS_KEY, users);
    return users[index];
  },

  deleteUser: (id: string): boolean => {
    const users = getFromStorage<User>(USERS_KEY);
    const filteredUsers = users.filter(user => user.id !== id);
    if (filteredUsers.length === users.length) return false;
    
    saveToStorage(USERS_KEY, filteredUsers);
    return true;
  }
};

// Statistics service
export const statsService = {
  getAuthorStats: (authorId: string) => {
    const papers = paperService.getPapersByAuthor(authorId);
    return {
      submitted: papers.length,
      underReview: papers.filter(p => p.status === 'under_review').length,
      approved: papers.filter(p => p.status === 'approved').length,
      rejected: papers.filter(p => p.status === 'rejected').length
    };
  },

  getReviewerStats: (reviewerId: string) => {
    const reviews = reviewService.getReviewsByReviewer(reviewerId);
    return {
      assigned: reviews.length,
      completed: reviews.filter(r => r.status === 'completed').length,
      pending: reviews.filter(r => r.status === 'pending').length
    };
  },

  getAdminStats: () => {
    const users = userService.getAllUsers();
    const papers = paperService.getAllPapers();
    const reviews = reviewService.getAllReviews();
    
    return {
      totalUsers: users.length,
      totalPapers: papers.length,
      pendingReviews: reviews.filter(r => r.status === 'pending').length,
      needsAssignment: papers.filter(p => p.status === 'submitted').length
    };
  }
};
