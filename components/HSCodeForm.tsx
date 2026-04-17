'use client';

import { useState, useEffect } from 'react';

interface HSCodeFormProps {
  editingId: number | null;
  onSubmit: (data: any) => Promise<boolean>;
  onCancel: () => void;
}

export default function HSCodeForm({ editingId, onSubmit, onCancel }: HSCodeFormProps) {
  const [formData, setFormData] = useState({
    serial_number: '',
    hs_code: '',
    english_name: '',
    chinese_notes: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 如果是编辑模式，加载现有数据
  useEffect(() => {
    if (editingId) {
      setLoading(true);
      fetch(`/api/hscodes/${editingId}`)
        .then(res => {
          if (!res.ok) throw new Error('Failed to fetch');
          return res.json();
        })
        .then(data => {
          setFormData({
            serial_number: data.serial_number.toString(),
            hs_code: data.hs_code,
            english_name: data.english_name,
            chinese_notes: data.chinese_notes || ''
          });
          setError(null);
        })
        .catch(err => {
          setError('加载数据失败');
          console.error(err);
        })
        .finally(() => setLoading(false));
    } else {
      setFormData({
        serial_number: '',
        hs_code: '',
        english_name: '',
        chinese_notes: ''
      });
    }
  }, [editingId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    // 验证
    if (!formData.serial_number || !formData.hs_code || !formData.english_name) {
      setError('请填写必填字段（序号、HS编码、英文品名）');
      setLoading(false);
      return;
    }

    const serialNumber = parseInt(formData.serial_number, 10);
    if (isNaN(serialNumber) || serialNumber <= 0) {
      setError('序号必须是正整数');
      setLoading(false);
      return;
    }

    const payload = {
      serial_number: serialNumber,
      hs_code: formData.hs_code.trim(),
      english_name: formData.english_name.trim(),
      chinese_notes: formData.chinese_notes.trim()
    };

    const success = await onSubmit(payload);
    if (success) {
      // 清空表单（如果是创建模式）
      if (!editingId) {
        setFormData({
          serial_number: '',
          hs_code: '',
          english_name: '',
          chinese_notes: ''
        });
      }
    } else {
      setError('操作失败，请重试');
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            序号 *
          </label>
          <input
            type="number"
            name="serial_number"
            value={formData.serial_number}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="例如: 1"
            required
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            HS编码 *
          </label>
          <input
            type="text"
            name="hs_code"
            value={formData.hs_code}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="例如: 39206200"
            required
            disabled={loading}
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            英文品名 *
          </label>
          <input
            type="text"
            name="english_name"
            value={formData.english_name}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="例如: STRAPPING MATERIAL"
            required
            disabled={loading}
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            中文备注
          </label>
          <textarea
            name="chinese_notes"
            value={formData.chinese_notes}
            onChange={handleChange}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="例如: 打包带 / 捆扎材料"
            disabled={loading}
          />
        </div>
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        {editingId && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50"
            disabled={loading}
          >
            取消
          </button>
        )}
        <button
          type="submit"
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={loading}
        >
          {loading ? '处理中...' : editingId ? '更新记录' : '创建记录'}
        </button>
      </div>
    </form>
  );
}