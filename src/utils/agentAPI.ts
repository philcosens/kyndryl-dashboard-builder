import type { PlanResponse } from '@kyndryl-design/component-library';

/**
 * Request a UIPlan from the agent API
 * 
 * @param userIntent - User's intent/request for UI composition
 * @param clientId - Optional client ID for theming
 * @param allowedComponentIds - Optional list of component types to allow (e.g. ['BarChart', 'Button'])
 * @returns UIPlan, ValidationError, or Clarification
 */
export async function requestUIPlan(
  userIntent: string,
  clientId?: string,
  allowedComponentIds?: string[]
): Promise<PlanResponse> {
  try {
    const response = await fetch('/api/agent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userIntent, clientId, allowedComponentIds }),
    });

    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      try {
        const error = await response.json();
        errorMessage = error.error || errorMessage;
      } catch (e) {
        // If response isn't JSON, use status text
        errorMessage = response.statusText || errorMessage;
      }
      throw new Error(errorMessage);
    }

    return await response.json();
  } catch (error) {
    // Re-throw with more context if it's a network error
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error(
        `Failed to connect to agent API. Make sure the server is running and the API route exists at /api/agent. Original error: ${error.message}`
      );
    }
    throw error;
  }
}
