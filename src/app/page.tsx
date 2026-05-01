import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <section className="bg-gradient-to-r from-luxury-dark to-gray-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            专业奢侈品<span className="text-luxury-gold">鉴定证书</span>系统
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            权威、可靠、防伪的奢侈品鉴定服务平台，为每一件奢侈品提供专业鉴定证书
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/verify"
              className="bg-luxury-gold text-luxury-dark px-8 py-3 rounded-lg font-bold hover:bg-yellow-500 transition-colors"
            >
              证书查询
            </Link>
            <Link
              href="/admin/certificates"
              className="border-2 border-luxury-gold text-luxury-gold px-8 py-3 rounded-lg font-bold hover:bg-luxury-gold hover:text-luxury-dark transition-colors"
            >
              证书管理
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            为什么选择我们
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-gray-50 rounded-lg p-8 text-center hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-luxury-gold rounded-full mx-auto mb-4 flex items-center justify-center">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-800">专业鉴定</h3>
              <p className="text-gray-600">
                由资深鉴定师团队提供专业鉴定服务，确保每一份鉴定结果准确可靠
              </p>
            </div>

            <div className="bg-gray-50 rounded-lg p-8 text-center hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-luxury-gold rounded-full mx-auto mb-4 flex items-center justify-center">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-800">防伪验证</h3>
              <p className="text-gray-600">
                每份证书都配备唯一二维码和防伪水印，支持公开查询验证，防止伪造
              </p>
            </div>

            <div className="bg-gray-50 rounded-lg p-8 text-center hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-luxury-gold rounded-full mx-auto mb-4 flex items-center justify-center">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-800">版本追踪</h3>
              <p className="text-gray-600">
                完整记录证书的每次变更，支持历史版本追溯，确保证书信息的完整性
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            使用流程
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: '1', title: '提交鉴定', desc: '用户提交奢侈品鉴定申请' },
              { step: '2', title: '专业鉴定', desc: '鉴定师进行多维度专业鉴定' },
              { step: '3', title: '生成证书', desc: '系统生成防伪鉴定证书' },
              { step: '4', title: '公开查询', desc: '支持公开证书编号查询验证' },
            ].map((item, index) => (
              <div key={index} className="relative">
                <div className="text-center">
                  <div className="w-12 h-12 bg-luxury-gold rounded-full mx-auto mb-4 flex items-center justify-center text-xl font-bold text-white">
                    {item.step}
                  </div>
                  <h3 className="text-lg font-bold mb-2 text-gray-800">{item.title}</h3>
                  <p className="text-gray-600 text-sm">{item.desc}</p>
                </div>
                {index < 3 && (
                  <div className="hidden md:block absolute top-6 left-3/4 w-full h-0.5 bg-luxury-gold opacity-30" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
