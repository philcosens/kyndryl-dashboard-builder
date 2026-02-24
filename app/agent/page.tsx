/**
 * Agent UI Page
 *
 * Example page demonstrating the agent API integration and full dashboard building.
 * Restrict which components the agent can use by setting allowedComponentIds.
 */

import { AgentUI } from '../../src/components/AgentUI';

/** Components the agent may use for dashboard sections. Omit or leave empty to allow all. */
const DASHBOARD_ALLOWED_COMPONENTS: string[] = [
  'BarChart',
  'Button',
  'TextField',
  'Link',
  'Tabs',
  'Pagination',
  'PaginatedContent',
  'PersonCard',
];

export default function AgentPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-center">
          Kyndryl Dashboard Builder - Agent UI
        </h1>
        <AgentUI
          defaultClientId="amex"
          allowedComponentIds={DASHBOARD_ALLOWED_COMPONENTS}
        />
      </div>
    </div>
  );
}
