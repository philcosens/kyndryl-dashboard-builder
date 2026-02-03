# Kyndryl Dashboard Builder

A Next.js application that demonstrates how to use the **Kyndryl Design System** component library with an **LLM-powered UI Composition Agent** to generate interactive dashboards and UI components from natural language descriptions.

## Overview

This project showcases the integration of:
- **Kyndryl Design System Component Library** - A comprehensive React component library with MCP (Model Context Protocol) support
- **LLM Agent Backend** - An AI agent that generates structured UI plans from natural language using OpenAI or Anthropic Claude
- **UIPlan Renderer** - Automatically renders UI components from JSON-based UI plans
- **Client Theming** - Support for client-specific themes and palettes

## Features

- 🤖 **AI-Powered UI Generation** - Describe what you want in natural language, and the agent generates a complete UI plan
- 🎨 **Component Library Integration** - Uses the full Kyndryl Design System component library
- 🎯 **Client-Specific Theming** - Apply different themes for different clients (e.g., Amex, Default)
- ✅ **Automatic Validation** - Validates generated UI plans against component registry rules
- 🔧 **MCP Support** - Components are discoverable via Model Context Protocol for LLM tool calling

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn
- An OpenAI or Anthropic API key

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   Create a `.env.local` file in the project root:
   ```bash
   LLM_API_KEY=your-api-key-here
   LLM_PROVIDER=anthropic  # or 'openai'
   ANTHROPIC_MODEL=claude-3-5-sonnet-20240229  # optional
   OPENAI_MODEL=gpt-4o  # optional
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to [http://localhost:3000/agent](http://localhost:3000/agent) to access the agent UI.

## Usage

### Using the Agent UI

1. Navigate to `/agent` in your browser
2. Enter your UI request in natural language (e.g., "Create a dashboard section showing monthly revenue by category for client amex")
3. Optionally specify a client ID for theming
4. Click "Generate UI Plan"
5. The agent will generate a UI plan and render it automatically

### Example Prompts

- "Create a dashboard section showing monthly revenue by category for client amex"
- "Show a bar chart with subscription, transaction, and fee data"
- "Create a form with a text field and submit button"

## Project Structure

```
kyndryl-dashboard-builder/
├── app/
│   ├── api/
│   │   └── agent/
│   │       └── route.ts          # API endpoint for agent
│   ├── agent/
│   │   └── page.tsx              # Agent UI page
│   └── layout.tsx                # Root layout with styles
├── public/
│   ├── themes.json               # Client theme definitions
│   └── palettes.json             # Client palette definitions
└── src/
    ├── components/
    │   └── AgentUI.tsx           # Agent UI component
    ├── hooks/
    │   └── useAgent.ts           # React hook for agent API
    └── utils/
        ├── agentAPI.ts           # Frontend API client
        └── agentBackend.ts       # Backend LLM integration
```

## Key Components

### Agent Backend (`src/utils/agentBackend.ts`)
- Integrates with OpenAI/Anthropic APIs
- Uses function calling to discover components from the registry
- Generates structured UI plans (UIPlan JSON)
- Handles tool execution and multi-turn conversations

### Agent API (`src/utils/agentAPI.ts`)
- Frontend client for calling the agent API
- Handles errors and network issues

### useAgent Hook (`src/hooks/useAgent.ts`)
- React hook for managing agent state
- Provides loading, error, and plan state
- Auto-validates generated plans

### AgentUI Component (`src/components/AgentUI.tsx`)
- Complete UI for interacting with the agent
- Input form, loading states, error handling
- Renders generated UI plans

## Integration with Component Library

This project demonstrates how to:
- Install and use `@kyndryl-design/component-library`
- Set up the LLM agent backend
- Create API routes for agent communication
- Use the `UIPlanRenderer` to render generated plans
- Apply client-specific themes

For detailed setup instructions, see:
- [SETUP_LLM_AGENT.md](../component-library/SETUP_LLM_AGENT.md) - Complete setup guide
- [ADDING_NEW_COMPONENT.md](../component-library/ADDING_NEW_COMPONENT.md) - How to add new components

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `LLM_API_KEY` | Yes | Your OpenAI or Anthropic API key |
| `LLM_PROVIDER` | No | `'openai'` or `'anthropic'` (default: `'openai'`) |
| `OPENAI_MODEL` | No | OpenAI model (default: `'gpt-4o'`) |
| `ANTHROPIC_MODEL` | No | Anthropic model (default: `'claude-3-5-sonnet-20240229'`) |
| `NODE_TLS_REJECT_UNAUTHORIZED` | No | Set to `'0'` to accept self-signed certificates (corporate environments) |

## Learn More

- [Kyndryl Design System Component Library](../component-library/README.md)
- [MCP Registry Documentation](../component-library/src/utils/README-MCP-REGISTRY.md)
- [Setting Up LLM Agent in New Projects](../component-library/SETUP_LLM_AGENT.md)
- [Adding New Components](../component-library/ADDING_NEW_COMPONENT.md)

## Deploy

This is a standard Next.js application and can be deployed to:
- [Vercel](https://vercel.com) (recommended)
- Any platform that supports Next.js

Make sure to set your environment variables in your deployment platform's settings.
