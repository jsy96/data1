'use client';

import { useState, useEffect } from 'react';
import HSCodeTable from '@/components/HSCodeTable';
import HSCodeForm from '@/components/HSCodeForm';
import ImportButton from '@/components/ImportButton';
import { HSCode } from '@/lib/types';

export default function HomePage() {
  const [hscodes, setHscodes] = useState<HSCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchHSCodes = async (pageNum: number = page) => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`/api/hscodes?page=${pageNum}&limit=20`);

      if (!response.ok) {
        throw new Error(`Failed to fetch: ${response.status}`);
      }

      const data = await response.json();
      setHscodes(data.data);
      setTotalPages(data.totalPages);
      setPage(data.page);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      console.error('Failed to fetch HS codes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHSCodes();
  }, []);

  const handleCreate = async (data: any) => {
    try {
      const response = await fetch('/api/hscodes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      if (response.ok) {
        fetchHSCodes();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to create HS code:', error);
      return false;
    }
  };

  const handleUpdate = async (id: number, data: any) => {
    try {
      const response = await fetch(`/api/hscodes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      if (response.ok) {
        setEditingId(null);
        fetchHSCodes();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to update HS code:', error);
      return false;
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除这条记录吗？此操作不可撤销。')) {
      return false;
    }

    try {
      const response = await fetch(`/api/hscodes/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        fetchHSCodes();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to delete HS code:', error);
      return false;
    }
  };

  const handleImport = async (file: File, clearExisting: boolean) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('clearExisting', clearExisting.toString());

    try {
      const response = await fetch('/api/hscodes/import', {
        method: 'POST',
        body: formData
      });

      if (response.ok) {
        const result = await response.json();
        alert(`导入完成。成功导入: ${result.imported}, 跳过: ${result.skipped}`);
        fetchHSCodes();
        return true;
      } else {
        const error = await response.json();
        alert(`导入失败: ${error.error || '未知错误'}`);
        return false;
      }
    } catch (error) {
      console.error('Import failed:', error);
      alert('导入失败');
      return false;
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">HS编码管理系统</h1>
        <p className="text-gray-600 mt-2">管理HS编码数据的增删查改操作</p>
      </header>

      <div className="mb-8 p-4 bg-white rounded-lg shadow">
        <div className="flex flex-wrap gap-4 items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold">数据导入</h2>
            <p className="text-gray-600 text-sm">从TSV文件导入HS编码数据</p>
          </div>
          <ImportButton onImport={handleImport} />
        </div>

        <div className="border-t pt-6">
          <h2 className="text-xl font-semibold mb-4">
            {editingId ? '编辑HS编码' : '新增HS编码'}
          </h2>
          <HSCodeForm
            editingId={editingId}
            onSubmit={editingId ?
              (data: any) => handleUpdate(editingId, data) :
              handleCreate}
            onCancel={() => setEditingId(null)}
          />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b">
          <h2 className="text-xl font-semibold">HS编码列表</h2>
          <p className="text-gray-600 text-sm">共 {hscodes.length} 条记录</p>
        </div>

        {loading ? (
          <div className="p-8 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">加载中...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center text-red-600">
            <p>加载失败: {error}</p>
            <button
              onClick={() => fetchHSCodes()}
              className="mt-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              重试
            </button>
          </div>
        ) : hscodes.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <p>暂无数据。请先导入数据或添加记录。</p>
          </div>
        ) : (
          <>
            <HSCodeTable
              hscodes={hscodes}
              onEdit={setEditingId}
              onDelete={handleDelete}
            />

            {/* 分页控件 */}
            {totalPages > 1 && (
              <div className="px-6 py-4 border-t flex justify-between items-center">
                <button
                  onClick={() => page > 1 && fetchHSCodes(page - 1)}
                  disabled={page <= 1}
                  className="px-4 py-2 bg-gray-100 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  上一页
                </button>
                <span className="text-gray-600">
                  第 {page} 页，共 {totalPages} 页
                </span>
                <button
                  onClick={() => page < totalPages && fetchHSCodes(page + 1)}
                  disabled={page >= totalPages}
                  className="px-4 py-2 bg-gray-100 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  下一页
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <footer className="mt-8 pt-4 border-t text-center text-gray-500 text-sm">
        <p>HS编码管理系统 • 部署在Vercel • API供其他程序使用</p>
        <div className="mt-2 space-x-4">
          <a href="/api/health" className="text-blue-600 hover:underline">健康检查</a>
          <a href="/api/docs" className="text-blue-600 hover:underline">API文档</a>
          <a href="/api/hscodes/import" className="text-blue-600 hover:underline">导入说明</a>
        </div>
      </footer>
    </div>
  );
}
