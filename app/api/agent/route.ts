import { NextRequest, NextResponse } from 'next/server';
import { requestUIPlanFromLLM } from '../../../src/utils/agentBackend';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userIntent, clientId, allowedComponentIds } = body;

    if (!userIntent) {
      return NextResponse.json(
        { error: 'userIntent is required' },
        { status: 400 }
      );
    }

    // Check if LLM_API_KEY is set
    const apiKey = process.env.LLM_API_KEY;
    if (!apiKey) {
      console.error('LLM_API_KEY environment variable is not set');
      console.error('Available env vars:', Object.keys(process.env).filter(k => k.includes('LLM')));
      return NextResponse.json(
        { error: 'LLM_API_KEY environment variable is required. Please set it in .env.local and restart the dev server.' },
        { status: 500 }
      );
    }

    // Debug logging
    if (process.env.NODE_ENV === 'development') {
      console.log('LLM_API_KEY is set:', !!apiKey);
      console.log('LLM_API_KEY length:', apiKey.length);
      console.log('LLM_PROVIDER:', process.env.LLM_PROVIDER || 'openai');
    }

    const uiPlan = await requestUIPlanFromLLM(userIntent, clientId, allowedComponentIds);
    return NextResponse.json(uiPlan);
  } catch (err) {
    console.error('Agent API error:', err);
    const errorMessage = err instanceof Error ? err.message : 'Internal server error';
    const errorStack = err instanceof Error ? err.stack : undefined;
    
    // Log full error for debugging
    console.error('Full error details:', { errorMessage, errorStack });
    
    return NextResponse.json(
      { 
        error: errorMessage,
        ...(process.env.NODE_ENV === 'development' && errorStack ? { stack: errorStack } : {})
      },
      { status: 500 }
    );
  }
}
