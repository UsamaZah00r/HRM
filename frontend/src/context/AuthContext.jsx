import { createContext, useContext, useState, useEffect } from 'react';
import { authenticateUser } from '../data/mockData';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in on app start
    const savedUser = localStorage.getItem('hrm_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error('Error parsing saved user:', error);
        localStorage.removeItem('hrm_user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password, userType) => {
    try {
      const authenticatedUser = authenticateUser(email, password, userType);
      
      if (authenticatedUser) {
        const userWithRole = {
          ...authenticatedUser,
          role: userType.toUpperCase(),
          userType
        };
        
        setUser(userWithRole);
        localStorage.setItem('hrm_user', JSON.stringify(userWithRole));
        return { success: true, user: userWithRole };
      } else {
        return { success: false, error: 'Invalid credentials' };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'Login failed' };
    }
  };

  const register = async (userData, userType) => {
    try {
      // For demo purposes, we'll simulate registration success
      // In a real app, this would create a new user in the database
      
      if (userType === 'candidate') {
        // Simulate candidate registration
        const newCandidate = {
          id: Date.now(), // Simple ID generation for demo
          email: userData.email,
          first_name: userData.name.split(' ')[0] || userData.name,
          last_name: userData.name.split(' ').slice(1).join(' ') || '',
          profile_completed: false,
          is_active: true,
          created_at: new Date().toISOString()
        };

        const userWithRole = {
          ...newCandidate,
          role: 'CANDIDATE',
          userType: 'candidate'
        };

        setUser(userWithRole);
        localStorage.setItem('hrm_user', JSON.stringify(userWithRole));
        return { success: true, user: userWithRole };
      } else if (userType === 'company') {
        // For company registration, we'll show a message that admin approval is needed
        return { 
          success: false, 
          error: 'Company registration requires admin approval. Please contact support.',
          requiresApproval: true 
        };
      }
      
      return { success: false, error: 'Invalid user type' };
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, error: 'Registration failed' };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('hrm_user');
  };

  const isAuthenticated = () => {
    return !!user;
  };

  const hasRole = (role) => {
    return user?.role === role;
  };

  const value = {
    user,
    login,
    register,
    logout,
    isAuthenticated,
    hasRole,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};