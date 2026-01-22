
import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export const DebugAuth = () => {
  const { user, loading, getToken } = useAuth();
  
  useEffect(() => {
    console.log('=== DEBUG AUTH ===');
    console.log('Component mounted/updated');
    console.log('User state:', user);
    console.log('Loading:', loading);
    console.log('Token in localStorage:', getToken());
    console.log('Full localStorage:', {
      hrm_token: localStorage.getItem('hrm_token'),
      hrm_user: localStorage.getItem('hrm_user')
    });
    console.log('==================');
  }, [user, loading, getToken]);
  
  return null;
};
