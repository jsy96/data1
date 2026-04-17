#!/usr/bin/env node

import { createHSCode, clearHSCodes, initTable } from '@/lib/db';
import fs from 'fs';
import path from 'path';
import readline from 'readline';

async function importTSV(filePath: string, clearExisting: boolean = false) {
  console.log('Starting TSV import...');
  console.log(`File: ${filePath}`);
  console.log(`Clear existing data: ${clearExisting}`);

  try {
    // 初始化表
    await initTable();
    console.log('Table initialized.');

    // 清空现有数据（如果指定）
    if (clearExisting) {
      await clearHSCodes();
      console.log('Existing data cleared.');
    }

    // 读取文件
    const fileStream = fs.createReadStream(filePath, 'utf-8');
    const rl = readline.createInterface({
      input: fileStream,
      crlfDelay: Infinity
    });

    let lineCount = 0;
    let importedCount = 0;
    let errorCount = 0;

    for await (const line of rl) {
      lineCount++;

      // 跳过标题行
      if (lineCount === 1) {
        console.log('Skipping header row:', line);
        continue;
      }

      // 跳过空行
      if (!line.trim()) {
        continue;
      }

      try {
        // 解析TSV行
        const columns = line.split('\t').map(col => col.trim());

        // 检查列数
        if (columns.length < 5) {
          console.error(`Line ${lineCount}: Insufficient columns (expected 5, got ${columns.length})`);
          errorCount++;
          continue;
        }

        // 提取数据
        const [, serial_number_str, hs_code, english_name, chinese_notes] = columns;

        const serial_number = parseInt(serial_number_str, 10);
        if (isNaN(serial_number)) {
          console.error(`Line ${lineCount}: Invalid serial number "${serial_number_str}"`);
          errorCount++;
          continue;
        }

        if (!hs_code || !english_name) {
          console.error(`Line ${lineCount}: Missing required fields (HS code or English name)`);
          errorCount++;
          continue;
        }

        // 插入数据库
        await createHSCode(
          serial_number,
          hs_code,
          english_name,
          chinese_notes || ''
        );

        importedCount++;
        if (importedCount % 10 === 0) {
          console.log(`Imported ${importedCount} records...`);
        }
      } catch (error) {
        console.error(`Line ${lineCount}: Error - ${error instanceof Error ? error.message : 'Unknown error'}`);
        errorCount++;
      }
    }

    console.log('\n=== Import Summary ===');
    console.log(`Total lines processed: ${lineCount - 1}`); // 减去标题行
    console.log(`Successfully imported: ${importedCount}`);
    console.log(`Errors: ${errorCount}`);
    console.log('=====================');

    if (errorCount > 0) {
      console.warn(`There were ${errorCount} errors during import.`);
    }

  } catch (error) {
    console.error('Import failed:', error);
    process.exit(1);
  }
}

// 命令行参数处理
const args = process.argv.slice(2);
const filePath = args[0] || path.join(process.cwd(), 'public', 'HScode.txt');
const clearExisting = args.includes('--clear');

// 检查文件是否存在
if (!fs.existsSync(filePath)) {
  console.error(`File not found: ${filePath}`);
  console.log('Usage: npm run import-data [filepath] [--clear]');
  console.log('Default file: public/HScode.txt');
  process.exit(1);
}

// 运行导入
importTSV(filePath, clearExisting)
  .then(() => {
    console.log('Import completed successfully.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Import failed:', error);
    process.exit(1);
  });