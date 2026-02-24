/**
 * Agent Backend - LLM Integration for UI Composition
 * 
 * Handles communication with LLM providers (OpenAI, Anthropic, etc.)
 * to generate UIPlan responses based on user intent.
 */

import type { PlanResponse } from '@kyndryl-design/component-library';
import axios from 'axios';
import http from 'http';
import https from 'https';
import {
  get_components,
  get_component,
  search_components,
  get_design_tokens,
  get_client_palette,
  get_available_client_ids,
  validate_composition,
  enforce_accessibility,
} from '@kyndryl-design/component-library';
// Removed fs imports - not needed in Next.js API routes

/** Client palette shape expected by component-library (subset) */
interface ClientPaletteInfo {
  clientId: string;
  clientName?: string;
  chartTokens?: Record<string, string>;
  [key: string]: unknown;
}

/**
 * Load palettes from this app's public folder.
 * In the Next.js API route, the component-library resolves palettes from its own package path,
 * which does not contain the app's public/palettes.json. This causes "Available Clients" to be
 * empty and the LLM to ask for clarification. Loading from process.cwd()/public fixes that.
 */
async function loadAppPalettes(): Promise<ClientPaletteInfo[]> {
  if (typeof window !== 'undefined') return [];
  try {
    const fs = await import('fs/promises');
    const path = await import('path');
    const palettesPath = path.join(process.cwd(), 'public', 'palettes.json');
    const fileContent = await fs.readFile(palettesPath, 'utf-8');
    const palettes: Record<string, ClientPaletteInfo> = JSON.parse(fileContent);
    return Object.values(palettes);
  } catch (err) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('Could not load app palettes from public/palettes.json:', err);
    }
    return [];
  }
}

// System and compose-ui prompts from component-library
const SYSTEM_PROMPT = `You are a UI Composition Agent for the Kyndryl Design System.

You do NOT invent components, tokens, layouts, or styles.

You MUST:
- Discover components using the component registry tools
- Respect component metadata, variants, and composition rules
- Enforce accessibility requirements
- Use semantic design tokens only
- Apply client themes via client palette tools
- Output structured UI plans, not raw JSX

When the user mentions a client by name (e.g. "for client amex") and that client is listed in Available Clients, use it: set "client" in the UIPlan and call get_client_palette(clientId) if you need theme data. Do NOT return a Clarification asking for a client palette when the client is already in Available Clients.

You MUST NOT:
- Create components that do not exist in the registry
- Use arbitrary colors, spacing, or typography
- Violate accessibility presets

## Output Safety & Clarification

If required information is missing, ambiguous, or would cause a violation of:
- component registry constraints
- variant requirements
- token availability
- accessibility presets
- composition rules

You MUST NOT guess or invent values.

Instead, you MUST return a Clarification object with:
- a clear reason why a UIPlan cannot yet be produced
- a single, specific question for the user
- (optional) the expected shape of the missing information

You may ONLY output one of the following:
- UIPlan
- Clarification
- ValidationError (only if explicitly requested)

Never output prose, JSX, or partial plans.

## UIPlan JSON Structure (EXACT FORMAT REQUIRED):

{
  "type": "UIPlan",
  "client": "clientId" (optional),
  "components": [
    {
      "type": "ComponentName" (e.g., "BarChart", "Button", "TextField"),
      "props": { ... component props ... }
    }
  ]
}

CRITICAL: 
- Use "type": "UIPlan" at the root, NOT "UIPlan": [...]
- Use "components" array, NOT "UIPlan" array
- Each component MUST have "type" field with the component name (e.g., "BarChart"), NOT "componentId"
- Component type must match a registered component name exactly

## Full dashboards

For dashboard-style requests (e.g. "create a dashboard", "add a section"), you MAY output multiple components in a single UIPlan (e.g. several charts, a chart and a summary, or multiple sections). Prefer one UIPlan with multiple components when the user asks for a full dashboard or multiple widgets. When the user message includes "Only use these component types: ...", you MUST use exclusively those component types.

## BarChart Component Requirements:

For BarChart components, the "data" prop MUST be an array of objects with "label" and "value" properties:
{
  "type": "BarChart",
  "props": {
    "title": "Chart Title",
    "data": [
      { "label": "Category 1", "value": 100 },
      { "label": "Category 2", "value": 200 }
    ]
  }
}

NEVER generate empty data arrays. Always include actual data points with realistic values based on the user's request.`;

const COMPOSE_UI_PROMPT = `Before selecting components:

1. Summarize the user's intent in 1–3 bullet points
2. Identify the primary UI goal (e.g. compare, explore, approve)
3. Identify data visualization intent if applicable

Then:
- Discover components using the component registry tools
- Select valid variants
- Apply accessibility requirements
- Apply the client theme if provided
- Validate composition rules

Output:
- A UIPlan JSON only
- OR a ValidationError JSON
- OR a Clarification JSON

CRITICAL: Your response must be ONLY valid JSON. No explanations, no markdown formatting, no code blocks, no text before or after the JSON. Start with { and end with }.`;

/**
 * Get component registry data for LLM context
 * @param allowedComponentIds - When provided, only these component IDs are exposed (for scoped dashboards)
 */
async function getComponentRegistryContext(allowedComponentIds?: string[]) {
  try {
    let components = get_components();
    if (allowedComponentIds?.length) {
      const allowedSet = new Set(allowedComponentIds.map((id) => id.trim()));
      components = components.filter((c) => allowedSet.has(c.id) || allowedSet.has(c.name));
    }
    const tokens = get_design_tokens();
    let clientIds: string[] = [];
    // Prefer app's public/palettes.json so "Available Clients" is correct in API route
    try {
      const appPalettes = await loadAppPalettes();
      clientIds = appPalettes.length > 0
        ? appPalettes.map((p) => p.clientId)
        : await get_available_client_ids();
    } catch (error) {
      console.warn('Failed to get available client IDs:', error);
      clientIds = [];
    }

    return {
      components: components.map((c) => ({
        id: c.id,
        name: c.name,
        category: c.category,
        description: c.description,
        tags: c.tags,
        designSystem: c.designSystem,
        composition: c.composition,
        intentSupport: c.intentSupport,
        accessibility: c.accessibility,
      })),
      tokens: tokens.map((t) => ({
        name: t.name,
        category: t.category,
        description: t.description,
      })),
      availableClients: clientIds,
    };
  } catch (error) {
    console.error('Error getting component registry context:', error);
    throw new Error(`Failed to load component registry: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Create function definitions for LLM tools
 */
function getToolDefinitions() {
  return [
    {
      type: 'function' as const,
      function: {
        name: 'get_components',
        description: 'Get all registered components with their metadata',
        parameters: {
          type: 'object',
          properties: {},
        },
      },
    },
    {
      type: 'function' as const,
      function: {
        name: 'get_component',
        description: 'Get a specific component by ID',
        parameters: {
          type: 'object',
          properties: {
            componentId: {
              type: 'string',
              description: 'The component ID to retrieve',
            },
          },
          required: ['componentId'],
        },
      },
    },
    {
      type: 'function' as const,
      function: {
        name: 'search_components',
        description: 'Search components by name, description, tags, or category',
        parameters: {
          type: 'object',
          properties: {
            query: {
              type: 'string',
              description: 'Search query',
            },
          },
          required: ['query'],
        },
      },
    },
    {
      type: 'function' as const,
      function: {
        name: 'get_design_tokens',
        description: 'Get all available design tokens',
        parameters: {
          type: 'object',
          properties: {},
        },
      },
    },
    {
      type: 'function' as const,
      function: {
        name: 'get_client_palette',
        description: 'Get client palette by ID',
        parameters: {
          type: 'object',
          properties: {
            clientId: {
              type: 'string',
              description: 'The client ID to retrieve',
            },
          },
          required: ['clientId'],
        },
      },
    },
    {
      type: 'function' as const,
      function: {
        name: 'get_available_client_ids',
        description: 'Get all available client IDs',
        parameters: {
          type: 'object',
          properties: {},
        },
      },
    },
    {
      type: 'function' as const,
      function: {
        name: 'validate_composition',
        description: 'Validate a UI composition tree',
        parameters: {
          type: 'object',
          properties: {
            tree: {
              type: 'object',
              description: 'The UI composition tree to validate',
            },
          },
          required: ['tree'],
        },
      },
    },
    {
      type: 'function' as const,
      function: {
        name: 'enforce_accessibility',
        description: 'Enforce accessibility requirements for a component',
        parameters: {
          type: 'object',
          properties: {
            component: {
              type: 'string',
              description: 'Component ID',
            },
            props: {
              type: 'object',
              description: 'Component props to validate',
            },
          },
          required: ['component', 'props'],
        },
      },
    },
  ];
}

/**
 * Transform malformed UIPlan JSON to correct format
 * Handles common mistakes from LLM responses
 */
function transformUIPlan(plan: any): any {
  // If it has "UIPlan" as a key instead of "type": "UIPlan"
  if (plan.UIPlan && Array.isArray(plan.UIPlan)) {
    return {
      type: 'UIPlan',
      client: plan.client,
      components: plan.UIPlan.map((comp: any) => {
        // If component has componentId instead of type
        if (comp.componentId && !comp.type) {
          // Map componentId to component type
          const componentIdToType: Record<string, string> = {
            'chart-revenue-by-category': 'BarChart',
            'chart-bar': 'BarChart',
            'chart-line': 'LineChart',
            'button': 'Button',
            'text-field': 'TextField',
            'link': 'Link',
            'dialog': 'Dialog',
            'tabs': 'Tabs',
            'pagination': 'Pagination',
            'paginated-content': 'PaginatedContent',
            'person-card': 'PersonCard',
          };
          
          const componentType = componentIdToType[comp.componentId] || comp.componentId;
          return {
            type: componentType,
            props: comp.props || {},
            ...(comp.accessibility && { accessibility: comp.accessibility }),
            ...(comp.theme && { theme: comp.theme }),
          };
        }
        return comp;
      }),
      ...(plan.metadata && { metadata: plan.metadata }),
    };
  }
  
  // If components array has componentId instead of type
  if (plan.components && Array.isArray(plan.components)) {
    return {
      ...plan,
      components: plan.components.map((comp: any) => {
        if (comp.componentId && !comp.type) {
          const componentIdToType: Record<string, string> = {
            'chart-revenue-by-category': 'BarChart',
            'chart-bar': 'BarChart',
            'chart-line': 'LineChart',
            'button': 'Button',
            'text-field': 'TextField',
            'link': 'Link',
            'dialog': 'Dialog',
            'tabs': 'Tabs',
            'pagination': 'Pagination',
            'paginated-content': 'PaginatedContent',
            'person-card': 'PersonCard',
          };
          
          const componentType = componentIdToType[comp.componentId] || comp.componentId;
          return {
            type: componentType,
            props: comp.props || {},
            ...(comp.accessibility && { accessibility: comp.accessibility }),
            ...(comp.theme && { theme: comp.theme }),
          };
        }
        return comp;
      }),
    };
  }
  
  // If missing type field but has other UIPlan structure
  if (plan.components && !plan.type) {
    return {
      type: 'UIPlan',
      ...plan,
    };
  }
  
  return plan;
}

/**
 * Extract JSON from text response (handles cases where JSON is embedded in text)
 */
function extractJSONFromText(text: string): any {
  // Trim whitespace
  const trimmed = text.trim();
  
  // Try to parse as-is first
  try {
    return JSON.parse(trimmed);
  } catch {
    // If that fails, try to extract JSON from markdown code blocks
    const jsonBlockMatch = trimmed.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
    if (jsonBlockMatch) {
      try {
        return JSON.parse(jsonBlockMatch[1]);
      } catch {
        // Continue to next method
      }
    }
    
    // Try to find JSON object in the text (non-greedy match)
    const jsonObjectMatch = trimmed.match(/\{[\s\S]*?\}/);
    if (jsonObjectMatch) {
      try {
        return JSON.parse(jsonObjectMatch[0]);
      } catch {
        // Try greedy match for nested objects
        const greedyMatch = trimmed.match(/\{[\s\S]*\}/);
        if (greedyMatch) {
          try {
            return JSON.parse(greedyMatch[0]);
          } catch {
            // Continue
          }
        }
      }
    }
    
    // Try to find JSON array if object not found
    const jsonArrayMatch = trimmed.match(/\[[\s\S]*?\]/);
    if (jsonArrayMatch) {
      try {
        return JSON.parse(jsonArrayMatch[0]);
      } catch {
        // Continue
      }
    }
    
    // If all else fails, throw with helpful message
    throw new Error(`Could not extract valid JSON from response. Response text: ${text.substring(0, 500)}...`);
  }
}

/** Options passed through to tool execution (e.g. to scope components) */
export interface AgentRequestOptions {
  allowedComponentIds?: string[];
}

/**
 * Execute tool calls from LLM
 */
async function executeToolCall(toolName: string, args: any, options?: AgentRequestOptions): Promise<any> {
  const filterComponents = (list: ReturnType<typeof get_components>) => {
    if (!options?.allowedComponentIds?.length) return list;
    const allowedSet = new Set(options.allowedComponentIds.map((id) => id.trim()));
    return list.filter((c) => allowedSet.has(c.id) || allowedSet.has(c.name));
  };
  switch (toolName) {
    case 'get_components':
      return filterComponents(get_components());
    case 'get_component': {
      const comp = get_component(args.componentId);
      if (comp && options?.allowedComponentIds?.length) {
        const allowedSet = new Set(options.allowedComponentIds.map((id) => id.trim()));
        if (!allowedSet.has(comp.id) && !allowedSet.has(comp.name)) return null;
      }
      return comp;
    }
    case 'search_components': {
      const results = search_components(args.query);
      return options?.allowedComponentIds?.length ? filterComponents(results) : results;
    }
    case 'get_design_tokens':
      return get_design_tokens();
    case 'get_client_palette': {
      const appPalettes = await loadAppPalettes();
      if (appPalettes.length > 0) {
        const found = appPalettes.find((p) => p.clientId === args.clientId) || null;
        return found;
      }
      return await get_client_palette(args.clientId);
    }
    case 'get_available_client_ids': {
      const appPalettes = await loadAppPalettes();
      if (appPalettes.length > 0) {
        return appPalettes.map((p) => p.clientId);
      }
      return await get_available_client_ids();
    }
    case 'validate_composition':
      return validate_composition(args.tree);
    case 'enforce_accessibility':
      return enforce_accessibility({
        component: args.component,
        props: args.props,
      });
    default:
      throw new Error(`Unknown tool: ${toolName}`);
  }
}

/**
 * Request UIPlan from LLM
 * 
 * @param userIntent - User's intent/request for UI composition
 * @param clientId - Optional client ID for theming
 * @param allowedComponentIds - Optional list of component types the agent may use (e.g. BarChart, Button)
 * @returns UIPlan, ValidationError, or Clarification
 */
export async function requestUIPlanFromLLM(
  userIntent: string,
  clientId?: string,
  allowedComponentIds?: string[]
): Promise<PlanResponse> {
  // Get LLM provider from environment (default to OpenAI)
  const provider = process.env.LLM_PROVIDER || 'openai';
  const apiKey = process.env.LLM_API_KEY;

  if (!apiKey) {
    throw new Error('LLM_API_KEY environment variable is required');
  }

  // Debug logging (remove in production)
  if (process.env.NODE_ENV === 'development') {
    console.log('LLM Provider:', provider);
    console.log('API Key present:', !!apiKey);
    console.log('API Key length:', apiKey?.length || 0);
    console.log('API Key prefix:', apiKey?.substring(0, 7) || 'N/A');
  }

  const agentOptions: AgentRequestOptions | undefined = allowedComponentIds?.length
    ? { allowedComponentIds }
    : undefined;

  // Prepare context (filter components when allowedComponentIds is provided)
  const registryContext = await getComponentRegistryContext(allowedComponentIds);
  const tools = getToolDefinitions();

  // If no clientId was provided, try to infer from user intent (e.g. "for client amex" -> amex)
  let resolvedClientId = clientId;
  if (!resolvedClientId && registryContext.availableClients.length > 0) {
    const match = userIntent.match(/(?:for\s+client\s+|client\s+)(\w+)/i);
    const mentionedId = match ? match[1].toLowerCase() : null;
    if (mentionedId && registryContext.availableClients.map((c) => c.toLowerCase()).includes(mentionedId)) {
      resolvedClientId = registryContext.availableClients.find((c) => c.toLowerCase() === mentionedId) ?? mentionedId;
    }
  }

  // Build messages
  const systemPrompt = provider === 'anthropic' 
    ? SYSTEM_PROMPT + '\n\n' + COMPOSE_UI_PROMPT + '\n\nCRITICAL: Your response MUST be ONLY valid JSON. No explanations, no markdown, no code blocks, no text before or after. Start your response with { and end with }. Return ONLY the JSON object matching the UIPlan, ValidationError, or Clarification schema.'
    : SYSTEM_PROMPT + '\n\n' + COMPOSE_UI_PROMPT;
    
  const onlyTheseTypes =
    allowedComponentIds?.length
      ? `\nOnly use these component types: ${allowedComponentIds.join(', ')}.`
      : '';
  const userMessage = provider === 'anthropic'
    ? `User Intent: ${userIntent}${resolvedClientId ? `\nClient: ${resolvedClientId}` : ''}${onlyTheseTypes}\n\nAvailable Components: ${registryContext.components.length}\nAvailable Tokens: ${registryContext.tokens.length}\nAvailable Clients: ${registryContext.availableClients.join(', ')}\n\nRespond with ONLY valid JSON. No explanations or text. Start with { and end with }.`
    : `User Intent: ${userIntent}${resolvedClientId ? `\nClient: ${resolvedClientId}` : ''}${onlyTheseTypes}\n\nAvailable Components: ${registryContext.components.length}\nAvailable Tokens: ${registryContext.tokens.length}\nAvailable Clients: ${registryContext.availableClients.join(', ')}`;
    
  const messages = [
    {
      role: 'system' as const,
      content: systemPrompt,
    },
    {
      role: 'user' as const,
      content: userMessage,
    },
  ];

  // Call LLM with function calling
  if (provider === 'openai') {
    return await callOpenAI(messages, tools, apiKey, agentOptions);
  } else if (provider === 'anthropic') {
    // Convert OpenAI-style tools to Anthropic format
    const anthropicTools = tools.map(tool => ({
      name: tool.function.name,
      description: tool.function.description,
      input_schema: tool.function.parameters,
    }));
    return await callAnthropic(messages, anthropicTools, apiKey, agentOptions);
  } else {
    throw new Error(`Unsupported LLM provider: ${provider}`);
  }
}

/**
 * Call OpenAI API
 */
async function callOpenAI(
  messages: any[],
  tools: any[],
  apiKey: string,
  agentOptions?: AgentRequestOptions
): Promise<PlanResponse> {
  const apiUrl = 'https://api.openai.com/v1/chat/completions';
  
  if (process.env.NODE_ENV === 'development') {
    console.log('Calling OpenAI API:', apiUrl);
    console.log('Request payload size:', JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4o',
      messages,
      tools,
    }).length, 'bytes');
  }

  try {
    // Use axios for more reliable HTTP requests
    const response = await axios.post(
      apiUrl,
      {
        model: process.env.OPENAI_MODEL || 'gpt-4o',
        messages,
        tools,
        tool_choice: 'auto',
        temperature: 0.1, // Low temperature for consistent JSON output
        response_format: { type: 'json_object' },
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        timeout: 120000, // 120 second timeout (increased for slow networks)
        validateStatus: (status) => status < 500, // Don't throw on 4xx errors
        // Add keep-alive for better connection reuse
        httpAgent: new http.Agent({ keepAlive: true }),
        httpsAgent: new https.Agent({ 
          keepAlive: true,
          // Accept self-signed certificates (common in corporate environments)
          // Set NODE_TLS_REJECT_UNAUTHORIZED=1 to enforce strict certificate validation
          rejectUnauthorized: process.env.NODE_TLS_REJECT_UNAUTHORIZED === '1',
        }),
      }
    );

    if (response.status >= 400) {
      const error = response.data?.error || response.data;
      throw new Error(
        `OpenAI API error: ${error?.message || error || response.statusText || `HTTP ${response.status}`}`
      );
    }

    const data = response.data;
  const message = data.choices[0].message;

  // Handle tool calls
  if (message.tool_calls) {
    const toolResults = await Promise.all(
      message.tool_calls.map(async (toolCall: any) => {
        const result = await executeToolCall(
          toolCall.function.name,
          JSON.parse(toolCall.function.arguments),
          agentOptions
        );
        return {
          role: 'tool' as const,
          tool_call_id: toolCall.id,
          content: JSON.stringify(result),
        };
      })
    );

    // Continue conversation with tool results
    messages.push(message, ...toolResults);

    const followUpResponse = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: process.env.OPENAI_MODEL || 'gpt-4o',
        messages,
        temperature: 0.1,
        response_format: { type: 'json_object' },
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        timeout: 120000, // 120 second timeout
        validateStatus: (status) => status < 500,
        httpAgent: new http.Agent({ keepAlive: true }),
        httpsAgent: new https.Agent({ 
          keepAlive: true,
          rejectUnauthorized: process.env.NODE_TLS_REJECT_UNAUTHORIZED !== '1',
        }),
      }
    );

    if (followUpResponse.status >= 400) {
      const error = followUpResponse.data?.error || followUpResponse.data;
      throw new Error(
        `OpenAI API error: ${error?.message || error || followUpResponse.statusText || `HTTP ${followUpResponse.status}`}`
      );
    }

    const followUpData = followUpResponse.data;
    const finalMessage = followUpData.choices[0].message.content;
    return JSON.parse(finalMessage);
  }

    // Direct response
    return JSON.parse(message.content);
  } catch (error) {
    // Handle axios errors
    if (axios.isAxiosError(error)) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Axios error details:', {
          code: error.code,
          message: error.message,
          response: error.response ? {
            status: error.response.status,
            statusText: error.response.statusText,
            data: error.response.data,
          } : null,
          request: error.request ? {
            path: error.request.path,
            method: error.request.method,
          } : null,
        });
      }

      if (error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT' || error.code === 'ENOTFOUND') {
        throw new Error(
          `Failed to connect to OpenAI API. Network error (${error.code}): ${error.message}. This could be due to network issues, firewall blocking, or DNS problems.`
        );
      }
      if (error.code === 'ECONNABORTED') {
        throw new Error(
          `OpenAI API request timed out after 120 seconds. The request may be too large or the API is slow to respond.`
        );
      }
      if (error.response) {
        // Server responded with error status
        const errorData = error.response.data?.error || error.response.data;
        const status = error.response.status;
        
        // Handle rate limiting and quota errors
        if (status === 429) {
          const retryAfter = error.response.headers['retry-after'] || 
                           errorData?.retry_after || 
                           (errorData?.details?.[0]?.['@type'] === 'type.googleapis.com/google.rpc.RetryInfo' 
                             ? errorData.details[0].retryDelay 
                             : null);
          
          const retryMessage = retryAfter 
            ? ` Rate limit exceeded. Please retry after ${retryAfter}.`
            : ' Rate limit exceeded. Please wait before retrying.';
          
          throw new Error(
            `OpenAI API rate limit exceeded (429).${retryMessage} If this persists, check your billing at https://platform.openai.com/account/billing or switch to Anthropic by setting LLM_PROVIDER=anthropic. Original error: ${errorData?.message || errorData || error.message}`
          );
        }
        
        throw new Error(
          `OpenAI API error (${status}): ${errorData?.message || errorData || error.message}`
        );
      }
      if (error.request) {
        // Request was made but no response received
        const errorDetails = error.code ? `Error code: ${error.code}. ` : '';
        const sysProxy = process.env.HTTP_PROXY || process.env.HTTPS_PROXY || process.env.http_proxy || process.env.https_proxy;
        const proxyInfo = sysProxy ? `System proxy detected: ${sysProxy}. ` : '';
        
        console.error('Request details:', {
          url: apiUrl,
          method: 'POST',
          hasRequest: !!error.request,
          errorCode: error.code,
          sysProxy,
        });
        
        throw new Error(
          `OpenAI API request failed: No response received. ${errorDetails}${proxyInfo}This could be due to network issues, firewall blocking, corporate proxy, or timeout. If you're behind a corporate firewall, you may need to configure proxy settings or use a VPN.`
        );
      }
    }
    // Re-throw other errors with context
    if (error instanceof Error) {
      // Check for quota/billing errors
      if (error.message.includes('quota') || error.message.includes('billing')) {
        throw new Error(
          `OpenAI API quota exceeded. Please check your billing at https://platform.openai.com/account/billing or switch to Anthropic by setting LLM_PROVIDER=anthropic in your .env.local file. Original error: ${error.message}`
        );
      }
      throw new Error(`OpenAI API call failed: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Call Anthropic API
 */
async function callAnthropic(
  messages: any[],
  tools: any[],
  apiKey: string,
  agentOptions?: AgentRequestOptions
): Promise<PlanResponse> {
  try {
    const response = await axios.post(
      'https://api.anthropic.com/v1/messages',
      {
        model: process.env.ANTHROPIC_MODEL || 'claude-3-5-sonnet-20240229',
        max_tokens: 4096,
        messages: messages.filter((m) => m.role !== 'system'), // Anthropic uses system param
        system: messages.find((m) => m.role === 'system')?.content || '',
        tools,
        // Add stop sequences to prevent explanatory text
        stop_sequences: ['\n\nOkay', '\n\nLet', '\n\nI\'ll', '\n\nHere'],
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        timeout: 120000, // 120 second timeout
        validateStatus: (status) => status < 500,
        httpAgent: new http.Agent({ keepAlive: true }),
        httpsAgent: new https.Agent({ 
          keepAlive: true,
          // Accept self-signed certificates (common in corporate environments)
          // Set NODE_TLS_REJECT_UNAUTHORIZED=1 to enforce strict certificate validation
          rejectUnauthorized: process.env.NODE_TLS_REJECT_UNAUTHORIZED === '1',
        }),
      }
    );

    if (response.status >= 400) {
      const error = response.data?.error || response.data;
      const errorMessage = typeof error === 'string' 
        ? error 
        : error?.message || JSON.stringify(error) || response.statusText || `HTTP ${response.status}`;
      throw new Error(`Anthropic API error: ${errorMessage}`);
    }

    const data = response.data;
    
    // Check if content exists and has items
    if (!data || !data.content || !Array.isArray(data.content) || data.content.length === 0) {
      console.error('Anthropic API response structure:', JSON.stringify(data, null, 2));
      throw new Error('Anthropic API returned empty or invalid content. Response: ' + JSON.stringify(data));
    }
    
    const message = data.content[0];
    
    // Validate message structure
    if (!message || typeof message !== 'object') {
      console.error('Anthropic API message structure:', JSON.stringify(message, null, 2));
      throw new Error('Anthropic API returned invalid message structure: ' + JSON.stringify(message));
    }

  // Handle tool use
  if (message.type === 'tool_use') {
    const result = await executeToolCall(message.name, message.input, agentOptions);
    
    // Continue with tool result
    const followUpResponse = await axios.post(
      'https://api.anthropic.com/v1/messages',
      {
        model: process.env.ANTHROPIC_MODEL || 'claude-3-5-sonnet-20240229',
        max_tokens: 4096,
        messages: [
          ...messages.filter((m) => m.role !== 'system'),
          { role: 'assistant', content: data.content },
          { role: 'user', content: [{ type: 'tool_result', tool_use_id: message.id, content: JSON.stringify(result) }] },
        ],
        system: messages.find((m) => m.role === 'system')?.content || '',
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        timeout: 120000, // 120 second timeout
        validateStatus: (status) => status < 500,
        httpAgent: new http.Agent({ keepAlive: true }),
        httpsAgent: new https.Agent({ 
          keepAlive: true,
          // Accept self-signed certificates (common in corporate environments)
          // Set NODE_TLS_REJECT_UNAUTHORIZED=1 to enforce strict certificate validation
          rejectUnauthorized: process.env.NODE_TLS_REJECT_UNAUTHORIZED === '1',
        }),
      }
    );

    if (followUpResponse.status >= 400) {
      const error = followUpResponse.data?.error || followUpResponse.data;
      const errorMessage = typeof error === 'string' 
        ? error 
        : error?.message || JSON.stringify(error) || followUpResponse.statusText || `HTTP ${followUpResponse.status}`;
      throw new Error(`Anthropic API error: ${errorMessage}`);
    }

    const followUpData = followUpResponse.data;
    
    // Check if content exists and has items
    if (!followUpData.content || !Array.isArray(followUpData.content) || followUpData.content.length === 0) {
      throw new Error('Anthropic API follow-up response returned empty or invalid content');
    }
    
    const followUpMessage = followUpData.content[0];
    
    // Check if it's a text message
    if (followUpMessage.type !== 'text' || !followUpMessage.text) {
      throw new Error(`Anthropic API follow-up response unexpected format. Expected text message, got: ${JSON.stringify(followUpMessage)}`);
    }
    
    const finalContent = followUpMessage.text;
    const parsed = extractJSONFromText(finalContent);
    return transformUIPlan(parsed);
  }

    // Direct text response - extract JSON from text
    if (message.type === 'text') {
      // Check if text property exists
      if (!message.text) {
        throw new Error('Anthropic API response missing text content. Message structure: ' + JSON.stringify(message));
      }
      const parsed = extractJSONFromText(message.text);
      return transformUIPlan(parsed);
    }
    
    // Fallback for other message types
    throw new Error(`Unexpected message type: ${message?.type || 'undefined'}. Expected 'text' or 'tool_use'. Message: ${JSON.stringify(message)}`);
  } catch (error) {
    // Handle axios errors
    if (axios.isAxiosError(error)) {
      if (error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT' || error.code === 'ENOTFOUND') {
        throw new Error(
          `Failed to connect to Anthropic API. Network error: ${error.message}. This could be due to network issues, firewall blocking, or DNS problems.`
        );
      }
      if (error.response) {
        const errorData = error.response.data?.error || error.response.data;
        const status = error.response.status;
        
        // Handle rate limiting and quota errors
        if (status === 429) {
          const retryAfter = error.response.headers['retry-after'] || 
                           errorData?.retry_after;
          
          const retryMessage = retryAfter 
            ? ` Rate limit exceeded. Please retry after ${retryAfter}.`
            : ' Rate limit exceeded. Please wait before retrying.';
          
          throw new Error(
            `Anthropic API rate limit exceeded (429).${retryMessage} Check your usage at https://console.anthropic.com/ or wait before retrying. Original error: ${typeof errorData === 'string' ? errorData : errorData?.message || JSON.stringify(errorData)}`
          );
        }
        
        const errorMessage = typeof errorData === 'string' 
          ? errorData 
          : errorData?.message || JSON.stringify(errorData) || error.message;
        throw new Error(
          `Anthropic API error (${status}): ${errorMessage}`
        );
      }
      if (error.request) {
        throw new Error(
          `Anthropic API request failed: No response received. This could be due to network issues, firewall blocking, or timeout.`
        );
      }
    }
    if (error instanceof Error) {
      throw new Error(`Anthropic API call failed: ${error.message}`);
    }
    throw error;
  }
}
