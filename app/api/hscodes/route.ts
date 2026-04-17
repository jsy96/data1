import { NextRequest, NextResponse } from 'next/server';
import {
  getAllHSCodes,
  createHSCode,
  getHSCodesCount
} from '@/lib/db';
import { HSCodeCreateInput, PaginatedResponse } from '@/lib/types';
import { z } from 'zod';

// 验证schema
const createSchema = z.object({
  serial_number: z.number().int().positive(),
  hs_code: z.string().min(1).max(20),
  english_name: z.string().min(1).max(255),
  chinese_notes: z.string().max(500).optional().default(''),
});

// GET: 获取所有HS编码记录
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';

    const offset = (page - 1) * limit;

    // 如果有搜索词，添加搜索逻辑（这里简化，实际需要更复杂的查询）
    let query = 'SELECT * FROM hscodes';
    const params: any[] = [];

    if (search) {
      query += ' WHERE hs_code ILIKE $1 OR english_name ILIKE $1 OR chinese_notes ILIKE $1';
      params.push(`%${search}%`);
    }

    query += ' ORDER BY serial_number LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
    params.push(limit, offset);

    // 这里简化，实际应该使用更灵活的查询函数
    // 暂时使用getAllHSCodes
    const data = await getAllHSCodes(limit, offset);
    const total = await getHSCodesCount();

    const response: PaginatedResponse<any> = {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Failed to fetch HS codes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch HS codes' },
      { status: 500 }
    );
  }
}

// POST: 创建新记录
export async function POST(request: NextRequest) {
  try {
    const body: HSCodeCreateInput = await request.json();

    // 验证输入
    const validationResult = createSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.issues },
        { status: 400 }
      );
    }

    const { serial_number, hs_code, english_name, chinese_notes } = validationResult.data;

    // 检查HS编码是否已存在
    // 这里简化，实际应该查询数据库

    const newRecord = await createHSCode(
      serial_number,
      hs_code,
      english_name,
      chinese_notes || ''
    );

    return NextResponse.json(newRecord, { status: 201 });
  } catch (error) {
    console.error('Failed to create HS code:', error);
    return NextResponse.json(
      { error: 'Failed to create HS code' },
      { status: 500 }
    );
  }
}