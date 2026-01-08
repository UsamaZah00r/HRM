import { useState, useCallback } from 'react';
import { mockData, createAuditLog } from '../data/mockData';

// Custom hook for CRUD operations
export const useCRUD = (entityType, user = null) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Simulate API delay
  const simulateDelay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

  const create = useCallback(async (data) => {
    setIsLoading(true);
    setError(null);
    
    try {
      await simulateDelay();
      
      const newItem = {
        ...data,
        id: Date.now(), // Simple ID generation for demo
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      // Add to mock data based on entity type
      switch (entityType) {
        case 'client':
          mockData.clients.push(newItem);
          break;
        case 'job':
          mockData.jobs.push(newItem);
          break;
        case 'candidate':
          mockData.candidates.push(newItem);
          break;
        default:
          throw new Error(`Unknown entity type: ${entityType}`);
      }

      // Create audit log
      if (user) {
        createAuditLog(
          entityType,
          newItem.id,
          'create',
          user.id,
          user.role || 'user',
          [{ field: 'entity', oldValue: null, newValue: 'created' }],
          { entityData: newItem }
        );
      }

      return newItem;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [entityType, user]);

  const update = useCallback(async (id, data) => {
    setIsLoading(true);
    setError(null);
    
    try {
      await simulateDelay();
      
      let collection;
      switch (entityType) {
        case 'client':
          collection = mockData.clients;
          break;
        case 'job':
          collection = mockData.jobs;
          break;
        case 'candidate':
          collection = mockData.candidates;
          break;
        default:
          throw new Error(`Unknown entity type: ${entityType}`);
      }

      const index = collection.findIndex(item => item.id === id);
      if (index === -1) {
        throw new Error(`${entityType} not found`);
      }

      const oldItem = { ...collection[index] };
      const updatedItem = {
        ...collection[index],
        ...data,
        updated_at: new Date().toISOString()
      };

      collection[index] = updatedItem;

      // Create audit log with changes
      if (user) {
        const changes = [];
        Object.keys(data).forEach(key => {
          if (oldItem[key] !== data[key]) {
            changes.push({
              field: key,
              oldValue: oldItem[key],
              newValue: data[key]
            });
          }
        });

        if (changes.length > 0) {
          createAuditLog(
            entityType,
            id,
            'update',
            user.id,
            user.role || 'user',
            changes,
            { entityData: updatedItem }
          );
        }
      }

      return updatedItem;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [entityType, user]);

  const remove = useCallback(async (id) => {
    setIsLoading(true);
    setError(null);
    
    try {
      await simulateDelay();
      
      let collection;
      let itemToDelete;
      
      switch (entityType) {
        case 'client':
          collection = mockData.clients;
          itemToDelete = collection.find(item => item.id === id);
          // Check for active jobs before deletion
          const activeJobs = mockData.jobs.filter(job => 
            job.client_id === id && job.status === 'active'
          );
          if (activeJobs.length > 0) {
            throw new Error(`Cannot delete client with ${activeJobs.length} active job posting(s). Please deactivate jobs first.`);
          }
          break;
        case 'job':
          collection = mockData.jobs;
          itemToDelete = collection.find(item => item.id === id);
          break;
        case 'candidate':
          collection = mockData.candidates;
          itemToDelete = collection.find(item => item.id === id);
          break;
        default:
          throw new Error(`Unknown entity type: ${entityType}`);
      }

      const index = collection.findIndex(item => item.id === id);
      if (index === -1) {
        throw new Error(`${entityType} not found`);
      }

      // Create audit log before deletion
      if (user && itemToDelete) {
        createAuditLog(
          entityType,
          id,
          'delete',
          user.id,
          user.role || 'user',
          [{ field: 'entity', oldValue: 'exists', newValue: 'deleted' }],
          { deletedEntityData: itemToDelete }
        );
      }

      // For cascading deletes
      if (entityType === 'client') {
        // Remove associated jobs and applications
        mockData.jobs = mockData.jobs.filter(job => job.client_id !== id);
        mockData.job_applications = mockData.job_applications.filter(app => {
          const job = mockData.jobs.find(j => j.id === app.job_id);
          return job && job.client_id !== id;
        });
      } else if (entityType === 'job') {
        // Remove associated applications
        mockData.job_applications = mockData.job_applications.filter(app => app.job_id !== id);
      }

      collection.splice(index, 1);
      return true;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [entityType, user]);

  const bulkUpdate = useCallback(async (ids, data) => {
    setIsLoading(true);
    setError(null);
    
    try {
      await simulateDelay(1000); // Longer delay for bulk operations
      
      let collection;
      switch (entityType) {
        case 'client':
          collection = mockData.clients;
          break;
        case 'job':
          collection = mockData.jobs;
          break;
        case 'candidate':
          collection = mockData.candidates;
          break;
        default:
          throw new Error(`Unknown entity type: ${entityType}`);
      }

      const successful = [];
      const failed = [];

      ids.forEach(id => {
        try {
          const index = collection.findIndex(item => item.id === id);
          if (index === -1) {
            failed.push({ id, error: `${entityType} not found` });
            return;
          }

          collection[index] = {
            ...collection[index],
            ...data,
            updated_at: new Date().toISOString()
          };
          successful.push(id);
        } catch (err) {
          failed.push({ id, error: err.message });
        }
      });

      return {
        successful,
        failed,
        totalProcessed: ids.length,
        summary: `Updated ${successful.length} of ${ids.length} items`
      };
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [entityType]);

  const bulkDelete = useCallback(async (ids) => {
    setIsLoading(true);
    setError(null);
    
    try {
      await simulateDelay(1000);
      
      const successful = [];
      const failed = [];

      for (const id of ids) {
        try {
          await remove(id);
          successful.push(id);
        } catch (err) {
          failed.push({ id, error: err.message });
        }
      }

      return {
        successful,
        failed,
        totalProcessed: ids.length,
        summary: `Deleted ${successful.length} of ${ids.length} items`
      };
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [entityType, remove]);

  return {
    create,
    update,
    remove,
    bulkUpdate,
    bulkDelete,
    isLoading,
    error,
    clearError: () => setError(null)
  };
};