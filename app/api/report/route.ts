import { generateAccessReport } from '@/lib/github';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { organization, token } = await request.json();

    if (!organization || !token) {
      return NextResponse.json(
        { error: 'Missing organization or token' },
        { status: 400 }
      );
    }

    // Validate that token is a string
    if (typeof token !== 'string' || typeof organization !== 'string') {
      return NextResponse.json(
        { error: 'Invalid input types' },
        { status: 400 }
      );
    }

    // Generate the access report
    const report = await generateAccessReport(organization, token);

    return NextResponse.json(report);
  } catch (error) {
    console.error('Report generation error:', error);

    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    if (errorMessage.includes('401') || errorMessage.includes('Unauthorized')) {
      return NextResponse.json(
        { error: 'Invalid GitHub token. Please verify your Personal Access Token is still valid.' },
        { status: 401 }
      );
    }

    if (errorMessage.includes('404') || errorMessage.includes('Not Found')) {
      return NextResponse.json(
        { error: 'Organization not found. Please verify the organization name is correct.' },
        { status: 404 }
      );
    }

    if (errorMessage.includes('API rate limit')) {
      return NextResponse.json(
        { error: 'GitHub API rate limit exceeded. Please try again later.' },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { error: `Failed to generate report: ${errorMessage}` },
      { status: 500 }
    );
  }
}
