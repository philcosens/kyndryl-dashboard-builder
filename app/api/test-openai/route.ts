import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

/**
 * Test endpoint to verify OpenAI API connectivity
 */
export async function GET(req: NextRequest) {
  const apiKey = process.env.LLM_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ error: 'LLM_API_KEY not set' }, { status: 500 });
  }

  try {
    // Simple test request - just list models
    const response = await axios.get('https://api.openai.com/v1/models', {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      timeout: 30000,
      httpsAgent: new (await import('https')).Agent({ 
        rejectUnauthorized: process.env.NODE_TLS_REJECT_UNAUTHORIZED !== '1',
      }),
    });

    return NextResponse.json({
      success: true,
      modelCount: response.data.data?.length || 0,
      firstModel: response.data.data?.[0]?.id || 'N/A',
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: error.message,
      code: error.code,
      details: axios.isAxiosError(error) ? {
        hasResponse: !!error.response,
        hasRequest: !!error.request,
        status: error.response?.status,
      } : null,
    }, { status: 500 });
  }
}
