export default function TestPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">
          🐾 萌宠托管系统
        </h1>
        <p className="text-gray-600 mb-8">
          宠物寄养房态与喂养健康记录系统
        </p>
        <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
          <a
            href="/bookings"
            className="p-6 bg-white rounded-xl shadow-sm border border-gray-200 hover:bg-pink-50 hover:border-pink-200 transition-all"
          >
            <h2 className="font-semibold text-gray-800">📅 预订排期</h2>
            <p className="text-sm text-gray-500 mt-2">入住登记与房间排期</p>
          </a>
          <a
            href="/checklists"
            className="p-6 bg-white rounded-xl shadow-sm border border-gray-200 hover:bg-green-50 hover:border-green-200 transition-all"
          >
            <h2 className="font-semibold text-gray-800">📋 每日巡检</h2>
            <p className="text-sm text-gray-500 mt-2">喂养记录与主人回传</p>
          </a>
        </div>
      </div>
    </div>
  );
}
