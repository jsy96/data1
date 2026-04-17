import { NextRequest, NextResponse } from 'next/server';
import { createHSCode, clearHSCodes } from '@/lib/db';
import { ImportResult } from '@/lib/types';

// POST: 导入TSV数据
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    if (!file.name.endsWith('.txt') && !file.name.endsWith('.tsv')) {
      return NextResponse.json(
        { error: 'File must be a .txt or .tsv file' },
        { status: 400 }
      );
    }

    // 读取文件内容
    const text = await file.text();
    const lines = text.split('\n').filter(line => line.trim() !== '');

    if (lines.length < 2) {
      return NextResponse.json(
        { error: 'File must contain at least header row and one data row' },
        { status: 400 }
      );
    }

    // 跳过标题行
    const dataLines = lines.slice(1);
    const result: ImportResult = {
      imported: 0,
      skipped: 0,
      errors: []
    };

    // 清空现有数据（可选）
    const clearExisting = formData.get('clearExisting') === 'true';
    if (clearExisting) {
      await clearHSCodes();
    }

    // 解析并导入每一行
    for (let i = 0; i < dataLines.length; i++) {
      const line = dataLines[i];
      const lineNumber = i + 2; // 标题行是第1行

      try {
        // 解析TSV行
        const columns = line.split('\t').map(col => col.trim());

        // 检查列数
        if (columns.length < 5) {
          result.skipped++;
          result.errors.push(`Line ${lineNumber}: Insufficient columns (expected 5, got ${columns.length})`);
          continue;
        }

        // 提取数据（根据HScode.txt格式）
        // 列顺序：索引, 序号, HS编码, 英文品名, 中文备注
        const [, serial_number_str, hs_code, english_name, chinese_notes] = columns;

        const serial_number = parseInt(serial_number_str, 10);
        if (isNaN(serial_number)) {
          result.skipped++;
          result.errors.push(`Line ${lineNumber}: Invalid serial number "${serial_number_str}"`);
          continue;
        }

        if (!hs_code || !english_name) {
          result.skipped++;
          result.errors.push(`Line ${lineNumber}: Missing required fields (HS code or English name)`);
          continue;
        }

        // 插入数据库
        await createHSCode(
          serial_number,
          hs_code,
          english_name,
          chinese_notes || ''
        );

        result.imported++;
      } catch (error) {
        result.skipped++;
        result.errors.push(`Line ${lineNumber}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    return NextResponse.json({
      ...result,
      message: `Import completed. Imported: ${result.imported}, Skipped: ${result.skipped}`
    });
  } catch (error) {
    console.error('Import failed:', error);
    return NextResponse.json(
      { error: 'Import failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// GET: 提供导入模板或说明
export async function GET(request: NextRequest) {
  return NextResponse.json({
    message: 'Use POST method to upload a TSV file',
    format: 'TSV (tab-separated values)',
    required_columns: ['Index', 'Serial Number', 'HS Code', 'English Name', 'Chinese Notes'],
    example: "1\t1\t39206200\tSTRAPPING MATERIAL\t打包带 / 捆扎材料",
    note: 'First row should be header row'
  });
}