import React, { useState } from 'react';

const TestCounter: React.FC = () => {
  const [count, setCount] = useState(0);

  return (
    <div className="p-4 bg-blue-50 rounded-lg">
      <h3 className="text-lg font-semibold text-blue-900 mb-2">React 测试组件</h3>
      <p className="text-blue-700 mb-3">当前计数: {count}</p>
      <div className="flex gap-2">
        <button
          onClick={() => setCount(count - 1)}
          className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
        >
          减少
        </button>
        <button
          onClick={() => setCount(count + 1)}
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
        >
          增加
        </button>
      </div>
    </div>
  );
};

export default TestCounter;
