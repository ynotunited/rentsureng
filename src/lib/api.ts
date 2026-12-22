import { API_ROUTES, type ApiResponse, type PaginatedResponse } from './constants';

class ApiClient {
  private baseUrl: string;
  private defaultHeaders: HeadersInit;

  constructor(baseUrl: string = '') {
    this.baseUrl = baseUrl;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
    };
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      ...this.defaultHeaders,
      ...options.headers,
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        credentials: 'include',
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.error || data.message || 'An error occurred',
        };
      }

      return {
        success: true,
        data,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error',
      };
    }
  }

  async get<T>(endpoint: string, params?: Record<string, unknown>): Promise<ApiResponse<T>> {
    let url = endpoint;
    if (params) {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          if (Array.isArray(value)) {
            value.forEach((v) => searchParams.append(key, String(v)));
          } else {
            searchParams.set(key, String(value));
          }
        }
      });
      const queryString = searchParams.toString();
      if (queryString) {
        url += `?${queryString}`;
      }
    }
    return this.request<T>(url, { method: 'GET' });
  }

  async post<T>(endpoint: string, data?: unknown): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: unknown): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async patch<T>(endpoint: string, data?: unknown): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }

  async upload<T>(
    endpoint: string,
    formData: FormData,
    onProgress?: (progress: number) => void
  ): Promise<ApiResponse<T>> {
    return new Promise((resolve) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `${this.baseUrl}${endpoint}`);
      xhr.withCredentials = true;

      if (onProgress) {
        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) {
            onProgress(Math.round((event.loaded / event.total) * 100));
          }
        });
      }

      xhr.onload = () => {
        try {
          const data = JSON.parse(xhr.responseText);
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve({ success: true, data });
          } else {
            resolve({ success: false, error: data.error || data.message || 'Upload failed' });
          }
        } catch {
          resolve({ success: false, error: 'Invalid response' });
        }
      };

      xhr.onerror = () => {
        resolve({ success: false, error: 'Network error' });
      };

      xhr.send(formData);
    });
  }
}

export const api = new ApiClient();

// Auth API
export const authApi = {
  login: (email: string, password: string, rememberMe?: boolean) =>
    api.post<{ user: unknown; accessToken: string }>(API_ROUTES.AUTH.LOGIN, { email, password, rememberMe }),

  signup: (data: {
    email: string;
    password: string;
    name: string;
    role: string;
    phone?: string;
  }) => api.post<{ user: unknown; accessToken: string }>(API_ROUTES.AUTH.SIGNUP, data),

  logout: () => api.post(API_ROUTES.AUTH.LOGOUT),

  me: () => api.get<{ user: unknown }>(API_ROUTES.AUTH.ME),

  refresh: () => api.post<{ accessToken: string }>(API_ROUTES.AUTH.REFRESH),

  forgotPassword: (email: string) =>
    api.post(API_ROUTES.AUTH.FORGOT_PASSWORD, { email }),

  resetPassword: (token: string, password: string) =>
    api.post(API_ROUTES.AUTH.RESET_PASSWORD, { token, password }),

  verifyEmail: (token: string) =>
    api.post(API_ROUTES.AUTH.VERIFY_EMAIL, { token }),
};

// Properties API
export const propertiesApi = {
  list: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<unknown>>(API_ROUTES.PROPERTIES.LIST, params),

  get: (id: string) => api.get<unknown>(API_ROUTES.PROPERTIES.DETAIL(id)),

  create: (data: unknown) => api.post<unknown>(API_ROUTES.PROPERTIES.CREATE, data),

  update: (id: string, data: unknown) =>
    api.put<unknown>(API_ROUTES.PROPERTIES.UPDATE(id), data),

  delete: (id: string) => api.delete(API_ROUTES.PROPERTIES.DELETE(id)),

  favorite: (id: string) => api.post<{ isFavorited: boolean }>(API_ROUTES.PROPERTIES.FAVORITE(id)),

  uploadImages: (id: string, formData: FormData, onProgress?: (p: number) => void) =>
    api.upload<unknown>(API_ROUTES.PROPERTIES.IMAGES(id), formData, onProgress),
};

// Applications API
export const applicationsApi = {
  list: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<unknown>>(API_ROUTES.APPLICATIONS.LIST, params),

  get: (id: string) => api.get<unknown>(API_ROUTES.APPLICATIONS.DETAIL(id)),

  create: (data: unknown) => api.post<unknown>(API_ROUTES.APPLICATIONS.CREATE, data),

  update: (id: string, data: unknown) =>
    api.put<unknown>(API_ROUTES.APPLICATIONS.UPDATE(id), data),

  withdraw: (id: string) => api.post(API_ROUTES.APPLICATIONS.WITHDRAW(id)),

  uploadDocument: (id: string, formData: FormData, onProgress?: (p: number) => void) =>
    api.upload<unknown>(API_ROUTES.APPLICATIONS.DOCUMENTS(id), formData, onProgress),
};

// Messages API
export const messagesApi = {
  getConversations: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<unknown>>(API_ROUTES.MESSAGES.CONVERSATIONS, params),

  createConversation: (data: unknown) =>
    api.post<unknown>(API_ROUTES.MESSAGES.CREATE_CONVERSATION, data),

  getConversation: (id: string) => api.get<unknown>(API_ROUTES.MESSAGES.CONVERSATION(id)),

  getMessages: (conversationId: string, params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<unknown>>(API_ROUTES.MESSAGES.MESSAGES(conversationId), params),

  sendMessage: (conversationId: string, data: unknown) =>
    api.post<unknown>(API_ROUTES.MESSAGES.SEND(conversationId), data),

  markAsRead: (conversationId: string, through?: number) =>
    api.patch(API_ROUTES.MESSAGES.READ(conversationId), { through }),

  archiveConversation: (conversationId: string, archived: boolean) =>
    api.patch(API_ROUTES.MESSAGES.ARCHIVE(conversationId), { archived }),

  getRecipients: (query: string) =>
    api.get<unknown[]>(API_ROUTES.MESSAGES.RECIPIENTS, { q: query }),
};

// Notifications API
export const notificationsApi = {
  list: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<unknown>>(API_ROUTES.NOTIFICATIONS.LIST, params),

  markAsRead: (id: string) => api.patch(API_ROUTES.NOTIFICATIONS.MARK_READ(id)),

  markAllAsRead: () => api.patch(API_ROUTES.NOTIFICATIONS.MARK_ALL_READ),
};

// Rent Score API
export const rentScoreApi = {
  get: () => api.get<unknown>(API_ROUTES.RENT_SCORE.GET),

  purchase: (data: unknown) => api.post<unknown>(API_ROUTES.RENT_SCORE.PURCHASE, data),

  share: (data: unknown) => api.post<unknown>(API_ROUTES.RENT_SCORE.SHARE, data),

  getReport: (id: string) => api.get<unknown>(API_ROUTES.RENT_SCORE.REPORT(id)),
};

// Documents API
export const documentsApi = {
  list: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<unknown>>(API_ROUTES.DOCUMENTS.LIST, params),

  upload: (formData: FormData, onProgress?: (p: number) => void) =>
    api.upload<unknown>(API_ROUTES.DOCUMENTS.UPLOAD, formData, onProgress),

  get: (id: string) => api.get<unknown>(API_ROUTES.DOCUMENTS.DETAIL(id)),

  delete: (id: string) => api.delete(API_ROUTES.DOCUMENTS.DELETE(id)),

  verify: (id: string) => api.post(API_ROUTES.DOCUMENTS.VERIFY(id)),
};

// Payments API
export const paymentsApi = {
  list: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<unknown>>(API_ROUTES.PAYMENTS.LIST, params),

  createIntent: (data: unknown) =>
    api.post<{ clientSecret: string }>(API_ROUTES.PAYMENTS.CREATE_INTENT, data),

  confirm: (paymentIntentId: string) =>
    api.post(API_ROUTES.PAYMENTS.CONFIRM, { paymentIntentId }),
};

// Users API
export const usersApi = {
  getProfile: () => api.get<unknown>(API_ROUTES.USERS.PROFILE),

  updateProfile: (data: unknown) => api.patch<unknown>(API_ROUTES.USERS.UPDATE_PROFILE, data),

  uploadAvatar: (formData: FormData, onProgress?: (p: number) => void) =>
    api.upload<unknown>(API_ROUTES.USERS.AVATAR, formData, onProgress),

  getPreferences: () => api.get<unknown>(API_ROUTES.USERS.PREFERENCES),

  updatePreferences: (data: unknown) =>
    api.patch<unknown>(API_ROUTES.USERS.PREFERENCES, data),
};

// Saved Searches API
export const savedSearchesApi = {
  list: () => api.get<unknown[]>(API_ROUTES.SAVED_SEARCHES.LIST),

  create: (data: unknown) => api.post<unknown>(API_ROUTES.SAVED_SEARCHES.CREATE, data),

  update: (id: string, data: unknown) =>
    api.put<unknown>(API_ROUTES.SAVED_SEARCHES.UPDATE(id), data),

  delete: (id: string) => api.delete(API_ROUTES.SAVED_SEARCHES.DELETE(id)),
};