
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect, useState } from 'react';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, loading, isAuthenticated, getToken } = useAuth();
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    console.log('🛡️ ProtectedRoute - Checking auth...');
    console.log('Loading:', loading);
    console.log('User:', user);
    console.log('isAuthenticated():', isAuthenticated());
    console.log('Token exists:', !!getToken());
    
    
    // Give auth system time to initialize
    const timer = setTimeout(() => {
      setCheckingAuth(false);
    }, 100);
    
    return () => clearTimeout(timer);
  }, [user, loading, isAuthenticated, getToken]);

  if (checkingAuth || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  // Check if authenticated (check both state and localStorage)
  const token = getToken();
  const storedUser = localStorage.getItem('hrm_user');
  const hasValidAuth = !!(token && (user || storedUser));
  
  console.log('🛡️ Final auth check:', {
    hasToken: !!token,
    hasUser: !!user,
    hasStoredUser: !!storedUser,
    hasValidAuth,
    requiredRole
  });

  if (!hasValidAuth) {
    console.log('🛡️ Not authenticated, redirecting to home');
    return <Navigate to="/" replace />;
  }

  // Get current user from state or localStorage
  const currentUser = user || (storedUser ? JSON.parse(storedUser) : null);
  
  if (requiredRole && currentUser && currentUser.role !== requiredRole) {
    console.log('🛡️ Wrong role. User role:', currentUser?.role, 'Required:', requiredRole);
    
    // Redirect based on user role
    if (currentUser.role === 'ADMIN') {
      return <Navigate to="/admin/dashboard" replace />;
    } else if (currentUser.role === 'CLIENT') {
      return <Navigate to="/client/dashboard" replace />;
    } else if (currentUser.role === 'CANDIDATE') {
      return <Navigate to="/candidate/dashboard" replace />;
    }
    
    return <Navigate to="/" replace />;
  }

  console.log('🛡️ Access granted');
  return children;
};

export default ProtectedRoute;
