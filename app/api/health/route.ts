import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

export async function GET(request: NextRequest) {
  try {
    // 测试数据库连接
    let dbStatus = 'disconnected';
    try {
      await sql`SELECT 1`;
      dbStatus = 'connected';
    } catch (dbError) {
      console.error('Database connection test failed:', dbError);
      dbStatus = 'error';
    }

    const healthInfo = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'hscode-crud-api',
      version: '1.0.0',
      database: dbStatus,
      environment: process.env.NODE_ENV || 'development'
    };

    // 如果数据库连接失败，返回503
    if (dbStatus !== 'connected') {
      return NextResponse.json(healthInfo, { status: 503 });
    }

    return NextResponse.json(healthInfo);
  } catch (error) {
    console.error('Health check failed:', error);
    return NextResponse.json(
      {
        status: 'error',
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}