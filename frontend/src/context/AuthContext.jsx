import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const API_URL = 'http://localhost:5000/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Helper function to get auth data from localStorage
const getStoredAuth = () => {
  try {
    const token = localStorage.getItem('hrm_token');
    const userStr = localStorage.getItem('hrm_user');
    const user = userStr && userStr !== 'undefined' ? JSON.parse(userStr) : null;
    return { token, user };
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    localStorage.removeItem('hrm_token');
    localStorage.removeItem('hrm_user');
    return { token: null, user: null };
  }
};

export const AuthProvider = ({ children }) => {
  // Initialize state directly from localStorage
  const [authState, setAuthState] = useState(() => {
    const { token, user } = getStoredAuth();
    return { token, user, loading: true, error: null };
  });

  // Extract values from state for easier access
  const { token, user, loading, error } = authState;

  // Function to validate token
  const validateToken = useCallback(async (tokenToValidate) => {
    if (!tokenToValidate) return { success: false };
    
    try {
      console.log('🔐 Validating token...');
      const response = await fetch(`${API_URL}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${tokenToValidate}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.user) {
          console.log('✅ Token valid');
          return { success: true, user: data.user };
        }
      }
      console.log('❌ Token invalid');
      return { success: false };
    } catch (error) {
      console.error('❌ Token validation error:', error);
      return { success: false };
    }
  }, []);

  // Function to update auth state
  const setAuth = useCallback((newState) => {
    setAuthState(prev => ({ ...prev, ...newState }));
  }, []);

  // Initialize auth - runs on mount and when token changes
  useEffect(() => {
    const initAuth = async () => {
      console.log('🚀 AuthProvider initializing...');
      
      const { token: storedToken, user: storedUser } = getStoredAuth();
      
      if (storedToken) {
        // Validate the token
        const validation = await validateToken(storedToken);
        
        if (validation.success) {
          // Token is valid
          setAuth({ 
            token: storedToken, 
            user: validation.user, 
            loading: false,
            error: null 
          });
          localStorage.setItem('hrm_user', JSON.stringify(validation.user));
        } else {
          // Token is invalid, clear everything
          console.log('🧹 Clearing invalid auth data');
          localStorage.removeItem('hrm_token');
          localStorage.removeItem('hrm_user');
          setAuth({ token: null, user: null, loading: false, error: null });
        }
      } else {
        // No token
        setAuth({ token: null, user: null, loading: false, error: null });
      }
    };
    
    initAuth();
  }, [validateToken, setAuth]);

  // Listen for storage changes
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'hrm_token' || e.key === 'hrm_user') {
        console.log('📦 Storage changed, updating auth...');
        const { token: newToken, user: newUser } = getStoredAuth();
        setAuth({ token: newToken, user: newUser });
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [setAuth]);

  const login = async (email, password, userType) => {
    try {
      setAuth({ loading: true, error: null });
      
      console.log('🔐 Attempting login...');
      
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, userType }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      if (!data.success) {
        throw new Error(data.message || 'Login failed');
      }

      // Save to localStorage
      localStorage.setItem('hrm_token', data.token);
      localStorage.setItem('hrm_user', JSON.stringify(data.user));
      
      console.log('✅ Login successful');
      
      // Update state
      setAuth({ 
        token: data.token, 
        user: data.user, 
        loading: false, 
        error: null 
      });
      
      return { 
        success: true, 
        user: data.user,
        token: data.token 
      };
    } catch (error) {
      console.error('❌ Login error:', error.message);
      setAuth({ loading: false, error: error.message });
      return { 
        success: false, 
        error: error.message || 'Login failed' 
      };
    }
  };

  const logout = useCallback(() => {
    console.log('🚪 Logging out');
    localStorage.removeItem('hrm_token');
    localStorage.removeItem('hrm_user');
    setAuth({ token: null, user: null, loading: false, error: null });
    return '/';
  }, [setAuth]);

  // Add register function to AuthContext
  const register = async (data, type) => {
    try {
      setAuth({ loading: true, error: null });
      
      console.log(`📝 Registering ${type}...`);
      
      const endpoint = type === 'company' 
        ? `${API_URL}/auth/register/company`
        : `${API_URL}/auth/register/candidate`;
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.message || 'Registration failed');
      }

      setAuth({ loading: false, error: null });
      
      return { 
        success: true,
        ...result 
      };
    } catch (error) {
      console.error('❌ Registration error:', error.message);
      setAuth({ loading: false, error: error.message });
      return { 
        success: false, 
        error: error.message || 'Registration failed' 
      };
    }
  };

  // Simplified isAuthenticated check
  const isAuthenticated = useCallback(() => {
    const { token, user: storedUser } = getStoredAuth();
    return !!(token && storedUser);
  }, []);

  const getToken = useCallback(() => {
    return token || localStorage.getItem('hrm_token');
  }, [token]);

  const value = {
    user,
    token,
    login,
    logout,
    register, // Add register function to context
    isAuthenticated,
    getToken,
    loading,
    error,
    setError: (errorMsg) => setAuth({ error: errorMsg }),
    clearAuthData: logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};