import { NextRequest, NextResponse } from 'next/server';
import {
  getHSCodeById,
  updateHSCode,
  deleteHSCode
} from '@/lib/db';
import { HSCodeUpdateInput } from '@/lib/types';
import { z } from 'zod';

// 验证schema
const updateSchema = z.object({
  serial_number: z.number().int().positive().optional(),
  hs_code: z.string().min(1).max(20).optional(),
  english_name: z.string().min(1).max(255).optional(),
  chinese_notes: z.string().max(500).optional(),
});

// GET: 获取单个记录
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    if (isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid ID' },
        { status: 400 }
      );
    }

    const record = await getHSCodeById(id);
    if (!record) {
      return NextResponse.json(
        { error: 'HS code not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(record);
  } catch (error) {
    console.error('Failed to fetch HS code:', error);
    return NextResponse.json(
      { error: 'Failed to fetch HS code' },
      { status: 500 }
    );
  }
}

// PUT: 更新记录
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    if (isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid ID' },
        { status: 400 }
      );
    }

    const body: Partial<HSCodeUpdateInput> = await request.json();

    // 验证输入
    const validationResult = updateSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.issues },
        { status: 400 }
      );
    }

    // 检查记录是否存在
    const existingRecord = await getHSCodeById(id);
    if (!existingRecord) {
      return NextResponse.json(
        { error: 'HS code not found' },
        { status: 404 }
      );
    }

    // 更新记录
    const updatedRecord = await updateHSCode(
      id,
      validationResult.data.serial_number || existingRecord.serial_number,
      validationResult.data.hs_code || existingRecord.hs_code,
      validationResult.data.english_name || existingRecord.english_name,
      validationResult.data.chinese_notes || existingRecord.chinese_notes
    );

    return NextResponse.json(updatedRecord);
  } catch (error) {
    console.error('Failed to update HS code:', error);
    return NextResponse.json(
      { error: 'Failed to update HS code' },
      { status: 500 }
    );
  }
}

// DELETE: 删除记录
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    if (isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid ID' },
        { status: 400 }
      );
    }

    // 检查记录是否存在
    const existingRecord = await getHSCodeById(id);
    if (!existingRecord) {
      return NextResponse.json(
        { error: 'HS code not found' },
        { status: 404 }
      );
    }

    await deleteHSCode(id);
    return NextResponse.json({ message: 'HS code deleted successfully' });
  } catch (error) {
    console.error('Failed to delete HS code:', error);
    return NextResponse.json(
      { error: 'Failed to delete HS code' },
      { status: 500 }
    );
  }
}