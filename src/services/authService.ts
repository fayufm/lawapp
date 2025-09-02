import { API_ENDPOINTS, buildApiUrl, getTimeout } from '../utils/apiConfig';
import { User, LawyerProfile } from '../types';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  phone?: string;
  userType: 'lawyer' | 'client';
  // 律师特有字段
  licenseNumber?: string;
  specialties?: string[];
  experience?: number;
  education?: string;
  firm?: string;
}

export interface AuthResponse {
  user: User | LawyerProfile;
  token: string;
  refreshToken: string;
}

class AuthService {
  private async makeRequest<T>(
    url: string,
    options: RequestInit = {}
  ): Promise<T> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), getTimeout());

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error('请求超时，请检查网络连接');
        }
        throw error;
      }
      throw new Error('网络请求失败');
    }
  }

  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const url = buildApiUrl(API_ENDPOINTS.AUTH.LOGIN);
    
    return this.makeRequest<AuthResponse>(url, {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async register(userData: RegisterRequest): Promise<AuthResponse> {
    const url = buildApiUrl(API_ENDPOINTS.AUTH.REGISTER);
    
    return this.makeRequest<AuthResponse>(url, {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async logout(token: string): Promise<void> {
    const url = buildApiUrl(API_ENDPOINTS.AUTH.LOGOUT);
    
    await this.makeRequest(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
  }

  async refreshToken(refreshToken: string): Promise<{ token: string; refreshToken: string }> {
    const url = buildApiUrl(API_ENDPOINTS.AUTH.REFRESH);
    
    return this.makeRequest(url, {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });
  }

  async forgotPassword(email: string): Promise<void> {
    const url = buildApiUrl(API_ENDPOINTS.AUTH.FORGOT_PASSWORD);
    
    await this.makeRequest(url, {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const url = buildApiUrl(API_ENDPOINTS.AUTH.RESET_PASSWORD);
    
    await this.makeRequest(url, {
      method: 'POST',
      body: JSON.stringify({ token, password: newPassword }),
    });
  }

  async verifyEmail(token: string): Promise<void> {
    const url = buildApiUrl(API_ENDPOINTS.AUTH.VERIFY_EMAIL);
    
    await this.makeRequest(url, {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  }
}

export const authService = new AuthService();
