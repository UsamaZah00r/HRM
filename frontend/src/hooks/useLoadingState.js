import { useState, useCallback } from 'react';
import { useNotification } from '../context/NotificationContext';

export const useLoadingState = () => {
  const [loadingStates, setLoadingStates] = useState({});
  const { loading: showLoadingNotification, removeNotification } = useNotification();

  const setLoading = useCallback((key, isLoading, message = 'Loading...') => {
    setLoadingStates(prev => ({
      ...prev,
      [key]: isLoading ? { isLoading: true, message } : undefined
    }));
  }, []);

  const isLoading = useCallback((key) => {
    return loadingStates[key]?.isLoading || false;
  }, [loadingStates]);

  const getLoadingMessage = useCallback((key) => {
    return loadingStates[key]?.message || 'Loading...';
  }, [loadingStates]);

  const withLoading = useCallback(async (key, asyncFunction, options = {}) => {
    const { 
      loadingMessage = 'Processing...', 
      successMessage = null,
      errorMessage = 'An error occurred',
      showNotification = false
    } = options;

    let notificationId = null;

    try {
      setLoading(key, true, loadingMessage);
      
      if (showNotification) {
        notificationId = showLoadingNotification(loadingMessage);
      }

      const result = await asyncFunction();

      if (successMessage && showNotification) {
        if (notificationId) removeNotification(notificationId);
        // Success notification will be handled by the calling component
      }

      return result;
    } catch (error) {
      if (notificationId) removeNotification(notificationId);
      
      if (showNotification) {
        // Error notification will be handled by the calling component
      }
      
      throw error;
    } finally {
      setLoading(key, false);
      if (notificationId) {
        removeNotification(notificationId);
      }
    }
  }, [setLoading, showLoadingNotification, removeNotification]);

  const clearAllLoading = useCallback(() => {
    setLoadingStates({});
  }, []);

  return {
    setLoading,
    isLoading,
    getLoadingMessage,
    withLoading,
    clearAllLoading,
    loadingStates
  };
};