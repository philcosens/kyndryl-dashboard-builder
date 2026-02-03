/**
 * Agent UI Component
 * 
 * A complete UI for interacting with the agent API to generate UIPlans.
 * Includes input form, loading states, error handling, and plan rendering.
 */

'use client';

import { useState } from 'react';
import { useAgent } from '../hooks/useAgent';
import { UIPlanRenderer } from '@kyndryl-design/component-library';
import type { PlanResponse } from '@kyndryl-design/component-library';

interface AgentUIProps {
  defaultClientId?: string;
  onPlanGenerated?: (plan: PlanResponse) => void;
}

export function AgentUI({ defaultClientId, onPlanGenerated }: AgentUIProps) {
  const [userIntent, setUserIntent] = useState('');
  const [clientId, setClientId] = useState(defaultClientId || '');
  
  const { requestPlan, loading, error, lastPlan, clearError } = useAgent({
    onSuccess: (plan) => {
      onPlanGenerated?.(plan);
    },
    onError: (err) => {
      console.error('Agent error:', err);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userIntent.trim()) return;
    
    await requestPlan(userIntent, clientId || undefined);
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6 space-y-6">
      {/* Input Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="userIntent" className="block text-sm font-medium mb-2">
            What would you like to create?
          </label>
          <textarea
            id="userIntent"
            value={userIntent}
            onChange={(e) => setUserIntent(e.target.value)}
            placeholder="e.g., Create a dashboard section showing monthly revenue by category for client amex"
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows={3}
            disabled={loading}
          />
        </div>

        <div>
          <label htmlFor="clientId" className="block text-sm font-medium mb-2">
            Client ID (optional)
          </label>
          <input
            id="clientId"
            type="text"
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            placeholder="e.g., amex, default"
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={loading}
          />
        </div>

        <button
          type="submit"
          disabled={loading || !userIntent.trim()}
          className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Generating...' : 'Generate UI Plan'}
        </button>
      </form>

      {/* Error Display */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <p className="text-sm text-red-600 mt-1">{error.message}</p>
            </div>
            <button
              onClick={clearError}
              className="text-red-600 hover:text-red-800"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-md">
          <p className="text-sm text-blue-600">Generating UI plan...</p>
        </div>
      )}

      {/* Plan Display */}
      {lastPlan && !loading && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">Generated Plan</h2>
            <span className="text-sm text-gray-500">
              Type: {lastPlan.type}
            </span>
          </div>
          {/* Debug: Show raw plan data */}
          {lastPlan.type === 'UIPlan' && (
            <details className="border border-gray-300 rounded-md p-2 bg-gray-50">
              <summary className="cursor-pointer text-sm font-medium text-gray-700">
                Debug: View Raw Plan Data
              </summary>
              <pre className="mt-2 text-xs overflow-auto max-h-96 p-2 bg-white rounded border">
                {JSON.stringify(lastPlan, null, 2)}
              </pre>
            </details>
          )}
          <div className="border border-gray-200 rounded-md p-4 bg-white">
            <UIPlanRenderer plan={lastPlan} />
          </div>
        </div>
      )}
    </div>
  );
}
