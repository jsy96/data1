'use client';

import { useState, useRef } from 'react';

interface ImportButtonProps {
  onImport: (file: File, clearExisting: boolean) => Promise<boolean>;
}

export default function ImportButton({ onImport }: ImportButtonProps) {
  const [isImporting, setIsImporting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [clearExisting, setClearExisting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.txt') && !file.name.endsWith('.tsv')) {
      alert('请选择.txt或.tsv文件');
      return;
    }

    setIsImporting(true);
    const success = await onImport(file, clearExisting);
    setIsImporting(false);
    setShowModal(false);

    // 重置文件输入
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleButtonClick = () => {
    setShowModal(true);
  };

  return (
    <>
      <button
        onClick={handleButtonClick}
        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
        disabled={isImporting}
      >
        {isImporting ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            导入中...
          </>
        ) : (
          <>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
            </svg>
            导入数据
          </>
        )}
      </button>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4">导入HS编码数据</h3>

            <div className="mb-6">
              <p className="text-gray-600 mb-3">
                选择TSV格式的文件进行导入。文件应包含以下列：
              </p>
              <ul className="text-sm text-gray-600 list-disc pl-5 mb-4">
                <li>序号</li>
                <li>HS编码</li>
                <li>英文品名</li>
                <li>中文备注</li>
              </ul>

              <div className="flex items-center mb-4">
                <input
                  type="checkbox"
                  id="clearExisting"
                  checked={clearExisting}
                  onChange={(e) => setClearExisting(e.target.checked)}
                  className="mr-2"
                />
                <label htmlFor="clearExisting" className="text-sm text-gray-700">
                  清空现有数据后再导入
                </label>
              </div>

              <p className="text-xs text-gray-500">
                提示：可以使用当前目录下的 <code className="bg-gray-100 px-1">public/HScode.txt</code> 文件
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.tsv"
              onChange={handleFileSelect}
              className="hidden"
            />

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50"
                disabled={isImporting}
              >
                取消
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                disabled={isImporting}
              >
                选择文件
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}