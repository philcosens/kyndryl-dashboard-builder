/**
 * React Hook for Agent API
 * 
 * Provides a convenient way to request UIPlans from the agent backend
 * with loading states, error handling, and automatic validation.
 */

import { useState, useCallback } from 'react';
import type { PlanResponse } from '@kyndryl-design/component-library';
import { requestUIPlan } from '../utils/agentAPI';
import { validateUIPlan } from '@kyndryl-design/component-library';

interface UseAgentOptions {
  onSuccess?: (plan: PlanResponse) => void;
  onError?: (error: Error) => void;
  autoValidate?: boolean;
}

interface UseAgentReturn {
  requestPlan: (userIntent: string, clientId?: string, allowedComponentIds?: string[]) => Promise<PlanResponse | null>;
  loading: boolean;
  error: Error | null;
  lastPlan: PlanResponse | null;
  clearError: () => void;
}

/**
 * Hook for interacting with the agent API
 * 
 * @param options - Configuration options
 * @returns Object with requestPlan function, loading state, error, and lastPlan
 * 
 * @example
 * ```tsx
 * const { requestPlan, loading, error, lastPlan } = useAgent();
 * 
 * const handleGenerate = async () => {
 *   const plan = await requestPlan(
 *     "Create a dashboard showing revenue by category",
 *     "amex"
 *   );
 * };
 * ```
 */
export function useAgent(options: UseAgentOptions = {}): UseAgentReturn {
  const { onSuccess, onError, autoValidate = true } = options;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [lastPlan, setLastPlan] = useState<PlanResponse | null>(null);

  const requestPlan = useCallback(
    async (userIntent: string, clientId?: string, allowedComponentIds?: string[]): Promise<PlanResponse | null> => {
      if (!userIntent.trim()) {
        const err = new Error('userIntent is required');
        setError(err);
        onError?.(err);
        return null;
      }

      setLoading(true);
      setError(null);

      try {
        const plan = await requestUIPlan(userIntent, clientId, allowedComponentIds);

        // Auto-validate if enabled and plan is a UIPlan
        if (autoValidate && plan.type === 'UIPlan') {
          const validationError = validateUIPlan(plan);
          if (validationError) {
            setLastPlan(validationError);
            onSuccess?.(validationError);
            return validationError;
          }
        }

        setLastPlan(plan);
        onSuccess?.(plan);
        return plan;
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Unknown error');
        setError(error);
        onError?.(error);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [onSuccess, onError, autoValidate]
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    requestPlan,
    loading,
    error,
    lastPlan,
    clearError,
  };
}
