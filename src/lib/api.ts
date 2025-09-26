const API_BASE_URL = 'http://localhost:8080/api';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: 'AUTHOR' | 'REVIEWER' | 'ADMIN';
}

export interface AuthResponse {
  token: string;
  type: string;
  id: number;
  email: string;
  name: string;
  role: 'AUTHOR' | 'REVIEWER' | 'ADMIN';
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'AUTHOR' | 'REVIEWER' | 'ADMIN';
}

class ApiService {
  private getAuthHeaders() {
    const token = localStorage.getItem('authToken');
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }

  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Login failed');
    }

    return response.json();
  }

  async register(userData: RegisterRequest): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Registration failed');
    }

    return response.json();
  }

  async getPapers(): Promise<any[]> {
    const response = await fetch(`${API_BASE_URL}/papers`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch papers');
    }

    return response.json();
  }

  async getMyPapers(): Promise<any[]> {
    const response = await fetch(`${API_BASE_URL}/papers/my-papers`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch papers');
    }

    return response.json();
  }

  async createPaper(paperData: any, file?: File): Promise<any> {
    const formData = new FormData();
    formData.append('paper', JSON.stringify(paperData));
    if (file) {
      formData.append('file', file);
    }

    const response = await fetch(`${API_BASE_URL}/papers`, {
      method: 'POST',
      headers: {
        ...(file ? {} : { 'Content-Type': 'application/json' }),
        ...this.getAuthHeaders(),
      },
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Failed to create paper');
    }

    return response.json();
  }

  async getReviews(): Promise<any[]> {
    const response = await fetch(`${API_BASE_URL}/reviews/my-reviews`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch reviews');
    }

    return response.json();
  }

  async createReview(paperId: number, reviewData: any): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/reviews/paper/${paperId}`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(reviewData),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Failed to create review');
    }

    return response.json();
  }

  async getUsers(): Promise<User[]> {
    const response = await fetch(`${API_BASE_URL}/admin/users`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch users');
    }

    return response.json();
  }

  async deleteUser(userId: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Failed to delete user');
    }
  }

  async getStats(): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/stats/admin`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch stats');
    }

    return response.json();
  }
}

export const apiService = new ApiService();
