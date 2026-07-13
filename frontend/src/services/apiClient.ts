import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Centralized error handling
export class APIError extends Error {
  public status?: number;
  public data?: any;

  constructor(message: string, status?: number, data?: any) {
    super(message);
    this.name = 'APIError';
    this.status = status;
    this.data = data;
  }
}

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (axios.isCancel(error)) {
      return Promise.reject(error);
    }
    
    let errorMessage = 'An unexpected error occurred.';
    let statusCode;
    let errorData;

    if (error.response) {
      statusCode = error.response.status;
      errorData = error.response.data;
      
      // Handle known backend errors (from exceptions.py)
      if (errorData?.detail) {
        errorMessage = errorData.detail;
      } else if (errorData?.error) {
        errorMessage = errorData.error;
      } else if (statusCode === 404) {
        errorMessage = 'Resource not found.';
      } else if (statusCode === 422) {
        errorMessage = 'Validation error. Please check your inputs.';
      } else if (statusCode === 503) {
        errorMessage = 'Service unavailable. Models or Dataset might be missing.';
      } else if (statusCode >= 500) {
        errorMessage = 'Server error. Please try again later.';
      }
    } else if (error.request) {
      // The request was made but no response was received
      errorMessage = 'Network error. Please check your connection.';
      if (error.code === 'ECONNABORTED') {
        errorMessage = 'Request timed out.';
      }
    } else {
      // Something happened in setting up the request that triggered an Error
      errorMessage = error.message;
    }

    console.error(`[API Error] ${statusCode || 'Network'}:`, errorMessage, errorData || error);
    return Promise.reject(new APIError(errorMessage, statusCode, errorData));
  }
);

export const api = {
  get: async (url: string, config?: any): Promise<any> => {
    return apiClient.get(url, config);
  },
  post: async (url: string, data?: any, config?: any): Promise<any> => {
    return apiClient.post(url, data, config);
  }
};
