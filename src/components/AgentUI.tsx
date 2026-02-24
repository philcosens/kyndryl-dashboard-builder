/**
 * Agent UI Component
 *
 * A complete UI for interacting with the agent API to generate UIPlans
 * and build a full dashboard by adding multiple sections.
 *
 * All rendered dashboard components come from @kyndryl-design/component-library
 * (via UIPlanRenderer). New components added to the library are used here once
 * they are registered and added to UIPlanRenderer in the library.
 */

'use client';

import { useState, useCallback } from 'react';
import { useAgent } from '../hooks/useAgent';
import { UIPlanRenderer } from '@kyndryl-design/component-library';
import type { PlanResponse, UIPlan } from '@kyndryl-design/component-library';

export interface DashboardSection {
  id: string;
  plan: UIPlan;
  title?: string;
}

interface AgentUIProps {
  defaultClientId?: string;
  /** Component types the agent is allowed to use (e.g. BarChart, Button). Omit for all. */
  allowedComponentIds?: string[];
  onPlanGenerated?: (plan: PlanResponse) => void;
  /** Callback when a section is added to the dashboard */
  onDashboardChange?: (sections: DashboardSection[]) => void;
}

function getSectionTitle(plan: UIPlan, index: number): string {
  if (plan.metadata?.intent) return plan.metadata.intent;
  const firstChart = plan.components.find((c) => c.type === 'BarChart' || c.type === 'LineChart');
  if (firstChart?.props?.title && typeof firstChart.props.title === 'string') {
    return firstChart.props.title;
  }
  return `Section ${index + 1}`;
}

export function AgentUI({
  defaultClientId,
  allowedComponentIds,
  onPlanGenerated,
  onDashboardChange,
}: AgentUIProps) {
  const [userIntent, setUserIntent] = useState('');
  const [clientId, setClientId] = useState(defaultClientId || '');
  const [dashboardSections, setDashboardSections] = useState<DashboardSection[]>([]);
  /** When true, only the dashboard grid is shown (single-window view) */
  const [dashboardOnlyView, setDashboardOnlyView] = useState(false);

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
    await requestPlan(userIntent, clientId || undefined, allowedComponentIds);
  };

  const addToDashboard = useCallback(() => {
    if (!lastPlan || lastPlan.type !== 'UIPlan') return;
    const section: DashboardSection = {
      id: `section-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      plan: lastPlan,
      title: getSectionTitle(lastPlan, dashboardSections.length),
    };
    const next = [...dashboardSections, section];
    setDashboardSections(next);
    onDashboardChange?.(next);
  }, [lastPlan, dashboardSections.length, onDashboardChange]);

  const removeFromDashboard = useCallback(
    (id: string) => {
      const next = dashboardSections.filter((s) => s.id !== id);
      setDashboardSections(next);
      onDashboardChange?.(next);
    },
    [dashboardSections, onDashboardChange]
  );

  const clearDashboard = useCallback(() => {
    setDashboardSections([]);
    onDashboardChange?.([]);
  }, [onDashboardChange]);

  const canAddToDashboard = lastPlan?.type === 'UIPlan';
  const hasSections = dashboardSections.length > 0;

  // Single-window dashboard view: only the grid, full width
  if (dashboardOnlyView) {
    return (
      <div className="w-full min-h-screen bg-gray-50 p-6">
        <div className="max-w-[1600px] mx-auto">
          <header className="flex items-center justify-between mb-6">
            <h1 className="text-xl font-semibold text-gray-800">Dashboard</h1>
            <div className="flex items-center gap-3">
              {hasSections && (
                <button
                  type="button"
                  onClick={clearDashboard}
                  className="text-sm text-gray-500 hover:text-gray-700 underline"
                >
                  Clear dashboard
                </button>
              )}
              <button
                type="button"
                onClick={() => setDashboardOnlyView(false)}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                ← Back to builder
              </button>
            </div>
          </header>
          {hasSections ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {dashboardSections.map((section) => (
                <div
                  key={section.id}
                  className="border border-gray-200 rounded-lg bg-white shadow-sm overflow-hidden flex flex-col"
                >
                  <div className="px-4 py-2 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700 truncate">
                      {section.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFromDashboard(section.id)}
                      className="text-gray-400 hover:text-red-600 p-1 rounded"
                      aria-label={`Remove ${section.title}`}
                    >
                      ×
                    </button>
                  </div>
                  <div className="p-4 flex-1 min-h-0">
                    <UIPlanRenderer plan={section.plan} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-gray-300 bg-white p-12 text-center text-gray-500">
              <p className="mb-4">No dashboard sections yet.</p>
              <button
                type="button"
                onClick={() => setDashboardOnlyView(false)}
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                Go to builder to add sections
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto p-6 space-y-8">
      {/* Optional: show allowed components when scoped */}
      {allowedComponentIds && allowedComponentIds.length > 0 && (
        <p className="text-sm text-gray-500">
          Allowed components: {allowedComponentIds.join(', ')}
        </p>
      )}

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
            placeholder="e.g. Create a dashboard section showing monthly revenue by category for client amex"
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

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={loading || !userIntent.trim()}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Generating...' : 'Generate UI Plan'}
          </button>
          {canAddToDashboard && (
            <button
              type="button"
              onClick={addToDashboard}
              className="px-6 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700 transition-colors"
            >
              Add to dashboard
            </button>
          )}
        </div>
      </form>

      {/* Error Display */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <p className="text-sm text-red-600 mt-1">{error.message}</p>
            </div>
            <button onClick={clearError} className="text-red-600 hover:text-red-800">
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

      {/* Full dashboard: grid of sections */}
      {dashboardSections.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-800">Dashboard</h2>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDashboardOnlyView(true)}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                View dashboard in single window
              </button>
              <button
                type="button"
                onClick={clearDashboard}
                className="text-sm text-gray-500 hover:text-gray-700 underline"
              >
                Clear dashboard
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {dashboardSections.map((section) => (
              <div
                key={section.id}
                className="border border-gray-200 rounded-lg bg-white shadow-sm overflow-hidden flex flex-col"
              >
                <div className="px-4 py-2 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700 truncate">
                    {section.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFromDashboard(section.id)}
                    className="text-gray-400 hover:text-red-600 p-1 rounded"
                    aria-label={`Remove ${section.title}`}
                  >
                    ×
                  </button>
                </div>
                <div className="p-4 flex-1 min-h-0">
                  <UIPlanRenderer plan={section.plan} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Latest generated plan (preview) */}
      {lastPlan && !loading && (
        <section className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">Generated Plan</h2>
            <span className="text-sm text-gray-500">Type: {lastPlan.type}</span>
          </div>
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
        </section>
      )}
    </div>
  );
}
