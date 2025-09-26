// Database service to handle user registration and login with MySQL backend
const API_BASE_URL = 'http://localhost:8080/api';

export interface DatabaseUser {
  id: number;
  name: string;
  email: string;
  password: string;
  role: 'author' | 'reviewer' | 'admin';
  joined_date: string;
  status: 'active' | 'inactive';
}

export interface DatabaseAuthResponse {
  jwtToken: string;
  user: DatabaseUser;
}

class DatabaseService {
  async register(name: string, email: string, password: string, role: string): Promise<DatabaseAuthResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          password,
          role: role.toLowerCase()
        })
      });

      if (!response.ok) {
        // If it's a 500 error, fall back to localStorage immediately
        if (response.status >= 500) {
          console.warn('Backend server error, using localStorage fallback');
          return this.fallbackRegister(name, email, password, role);
        }
        const errorData = await response.json().catch(() => ({ message: 'Registration failed' }));
        throw new Error(errorData.message || 'Registration failed');
      }

      const data = await response.json();
      // Convert backend response format to expected format
      return {
        jwtToken: data.token,
        user: {
          id: data.id.toString(),
          name: data.name,
          email: data.email,
          password: '', // Backend doesn't return password
          role: data.role.toLowerCase(),
          joined_date: new Date().toISOString(),
          status: 'active'
        }
      };
    } catch (error) {
      // If backend is not available, fall back to localStorage
      console.warn('Backend not available, using localStorage fallback:', error);
      return this.fallbackRegister(name, email, password, role);
    }
  }

  async login(email: string, password: string): Promise<DatabaseAuthResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password
        })
      });

      if (!response.ok) {
        // If it's a 500 error, fall back to localStorage immediately
        if (response.status >= 500) {
          console.warn('Backend server error, using localStorage fallback');
          return this.fallbackLogin(email, password);
        }
        const errorData = await response.json().catch(() => ({ message: 'Login failed' }));
        throw new Error(errorData.message || 'Login failed');
      }

      const data = await response.json();
      // Convert backend response format to expected format
      return {
        jwtToken: data.token,
        user: {
          id: data.id.toString(),
          name: data.name,
          email: data.email,
          password: '', // Backend doesn't return password
          role: data.role.toLowerCase(),
          joined_date: new Date().toISOString(),
          status: 'active'
        }
      };
    } catch (error) {
      // If backend is not available, fall back to localStorage
      console.warn('Backend not available, using localStorage fallback:', error);
      return this.fallbackLogin(email, password);
    }
  }

  private fallbackRegister(name: string, email: string, password: string, role: string): DatabaseAuthResponse {
    // Check if user already exists
    const existingUsers = JSON.parse(localStorage.getItem('research_users') || '[]');
    const existingUser = existingUsers.find((u: any) => u.email === email);
    
    if (existingUser) {
      throw new Error('User with this email already exists. Please use a different email or login instead.');
    }

    // Create new user
    const newUser: DatabaseUser = {
      id: Date.now(),
      name,
      email,
      password, // Store the password
      role: role.toLowerCase() as 'author' | 'reviewer' | 'admin',
      joined_date: new Date().toISOString(),
      status: 'active'
    };

    // Add user to localStorage
    existingUsers.push(newUser);
    localStorage.setItem('research_users', JSON.stringify(existingUsers));

    return {
      jwtToken: 'mock-jwt-token-' + Math.random().toString(36),
      user: newUser
    };
  }

  private fallbackLogin(email: string, password: string): DatabaseAuthResponse {
    // Get users from localStorage
    const users = JSON.parse(localStorage.getItem('research_users') || '[]');
    const user = users.find((u: any) => u.email === email);
    
    if (!user) {
      throw new Error('User not found. Please register first.');
    }
    
    // Verify the password matches
    if (!password || password !== user.password) {
      throw new Error('Invalid password. Please check your credentials.');
    }

    return {
      jwtToken: 'mock-jwt-token-' + Math.random().toString(36),
      user: user
    };
  }

  async checkBackendStatus(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: 'Health Check',
          email: 'health@check.com',
          password: 'health123',
          role: 'author'
        })
      });
      return response.ok;
    } catch (error) {
      return false;
    }
  }
}

export const databaseService = new DatabaseService();
