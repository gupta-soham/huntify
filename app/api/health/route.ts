import { NextRequest, NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';

export async function GET(request: NextRequest) {
  try {
    // Check database connectivity directly
    const sql = neon(process.env.DATABASE_URL || '');
    const startTime = Date.now();
    await sql`SELECT 1 as health_check`;
    const latency = Date.now() - startTime;

    // Check environment variables
    const requiredEnvVars = [
      'DATABASE_URL',
      'GOOGLE_API_KEY',
      'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY',
      'CLERK_SECRET_KEY'
    ];

    const missingEnvVars = requiredEnvVars.filter(varName => !process.env[varName]);

    if (missingEnvVars.length > 0) {
      return NextResponse.json(
        {
          status: 'unhealthy',
          error: 'Missing environment variables',
          missing: missingEnvVars
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      database: 'connected',
      latency,
      environment: process.env.NODE_ENV || 'development',
      version: process.env.npm_package_version || 'unknown'
    });

  } catch (error) {
    return NextResponse.json(
      {
        status: 'unhealthy',
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
}