'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { NextSeo } from 'next-seo';
import Loading from '@/components/ui/Loading';
import ErrorState from '@/components/ui/ErrorState';
import { getStatusLabel, getStatusColor, formatDateTime, formatDate } from '@/lib/utils';
import { CertificateStatus } from '@prisma/client';

interface Certificate {
  id: string;
  certificateNumber: string;
  status: CertificateStatus;
  itemBrand: string;
  itemModel: string | null;
  itemSerialNumber: string | null;
  itemCategory: string | null;
  itemDescription: string | null;
  overallConclusion: string | null;
  appraisalDate: string | null;
  expiresAt: string | null;
  qrCodeUrl: string | null;
  watermarkText: string | null;
  createdAt: string;
  updatedAt: string;
  isVerified: boolean;
  verificationTime: string;
  verificationMessage: string;
  inspectionPoints: InspectionPoint[];
  versions: CertificateVersion[];
}

interface InspectionPoint {
  id: string;
  name: string;
  description: string | null;
  result: string | null;
  isPass: boolean | null;
  orderIndex: number;
  images: InspectionImage[];
}

interface InspectionImage {
  id: string;
  imageUrl: string;
  thumbnailUrl: string | null;
  caption: string | null;
  annotations: ImageAnnotation[];
}

interface ImageAnnotation {
  id: string;
  x: number;
  y: number;
  width: number | null;
  height: number | null;
  text: string;
  color: string;
}

interface CertificateVersion {
  id: string;
  versionNumber: number;
  status: CertificateStatus;
  snapshot: Record<string, unknown>;
  createdBy: string | null;
  createdAt: string;
}

export default function CertificateDetailPage() {
  const params = useParams();
  const certificateNumber = params.certificateNumber as string;

  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showVersions, setShowVersions] = useState(false);
  const [selectedImage, setSelectedImage] = useState<InspectionImage | null>(null);

  useEffect(() => {
    fetchCertificate();
  }, [certificateNumber]);

  const fetchCertificate = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`/api/verify/${encodeURIComponent(certificateNumber)}`);
      const data = await res.json();

      if (data.success) {
        setCertificate(data.data);
      } else {
        setError(data.error || '证书不存在');
      }
    } catch (err) {
      setError('网络错误，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: CertificateStatus) => {
    switch (status) {
      case CertificateStatus.AUTHENTIC:
        return (
          <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case CertificateStatus.FAKE:
        return (
          <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case CertificateStatus.REVOKED:
        return (
          <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        );
      default:
        return (
          <svg className="w-8 h-8 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <Loading message="正在验证证书..." />
      </div>
    );
  }

  if (error || !certificate) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <ErrorState
          title="证书不存在"
          message={error || '无法找到该证书，请检查证书编号是否正确'}
          onRetry={() => {
            window.location.href = '/verify';
          }}
        />
      </div>
    );
  }

  return (
    <>
      <NextSeo
        title={`鉴定证书 - ${certificate.certificateNumber} | 奢侈品鉴定证书系统`}
        description={`${certificate.itemBrand} ${certificate.itemModel || ''} 鉴定证书查询结果。${certificate.verificationMessage}`}
        keywords={[certificate.certificateNumber, certificate.itemBrand, '奢侈品鉴定', '证书查询']}
        openGraph={{
          title: `鉴定证书 - ${certificate.certificateNumber}`,
          description: certificate.verificationMessage,
          type: 'website',
        }}
      />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div
            className={`p-6 ${
              certificate.status === CertificateStatus.AUTHENTIC
                ? 'bg-green-50 border-b border-green-100'
                : certificate.status === CertificateStatus.FAKE
                ? 'bg-red-50 border-b border-red-100'
                : certificate.status === CertificateStatus.REVOKED
                ? 'bg-gray-50 border-b border-gray-200'
                : 'bg-yellow-50 border-b border-yellow-100'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                {getStatusIcon(certificate.status)}
                <div className="ml-4">
                  <h1 className="text-2xl font-bold text-gray-800">证书验证结果</h1>
                  <p className="text-gray-600 mt-1">{certificate.verificationMessage}</p>
                </div>
              </div>
              <span
                className={`inline-flex px-4 py-2 text-sm font-semibold rounded-full ${getStatusColor(
                  certificate.status
                )}`}
              >
                {getStatusLabel(certificate.status)}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-4">
              验证时间：{formatDateTime(certificate.verificationTime)}
            </p>
          </div>

          <div className="p-8 certificate-watermark relative">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-luxury-gold rounded-full mb-4">
                <span className="text-white text-2xl font-bold">鉴</span>
              </div>
              <h2 className="text-3xl font-bold text-gray-800 font-serif">奢侈品鉴定证书</h2>
              <p className="text-sm text-gray-500 mt-1">Luxury Authentication Certificate</p>
            </div>

            <div className="border-t border-b border-dashed border-gray-300 py-4 my-6">
              <div className="text-center">
                <span className="text-sm text-gray-500">证书编号</span>
                <div className="text-xl font-mono font-bold text-luxury-gold mt-1">
                  {certificate.certificateNumber}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div>
                <label className="text-sm text-gray-500">品牌</label>
                <p className="text-lg font-semibold text-gray-800">{certificate.itemBrand}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">型号</label>
                <p className="text-lg font-semibold text-gray-800">
                  {certificate.itemModel || '-'}
                </p>
              </div>
              <div>
                <label className="text-sm text-gray-500">序列号</label>
                <p className="text-lg font-semibold text-gray-800">
                  {certificate.itemSerialNumber || '-'}
                </p>
              </div>
              <div>
                <label className="text-sm text-gray-500">类别</label>
                <p className="text-lg font-semibold text-gray-800">
                  {certificate.itemCategory || '-'}
                </p>
              </div>
            </div>

            {certificate.itemDescription && (
              <div className="mb-8">
                <label className="text-sm text-gray-500">商品描述</label>
                <p className="text-gray-700 mt-1">{certificate.itemDescription}</p>
              </div>
            )}

            {certificate.overallConclusion && (
              <div className="mb-8">
                <label className="text-sm text-gray-500">鉴定意见</label>
                <p className="text-gray-700 mt-1 leading-relaxed">
                  {certificate.overallConclusion}
                </p>
              </div>
            )}

            <div className="flex items-center justify-between pt-6 border-t border-gray-200">
              <div>
                <p className="text-sm text-gray-500">
                  鉴定日期：{formatDate(certificate.appraisalDate)}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  创建时间：{formatDateTime(certificate.createdAt)}
                </p>
              </div>
              {certificate.qrCodeUrl && (
                <div className="text-center">
                  <img
                    src={certificate.qrCodeUrl}
                    alt="证书二维码"
                    className="w-24 h-24"
                  />
                  <p className="text-xs text-gray-400 mt-1">扫码验证</p>
                </div>
              )}
            </div>

            <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-5">
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-9xl font-bold text-gray-900 transform -rotate-45">
                  {certificate.watermarkText || '鉴定证书'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {certificate.inspectionPoints.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg p-6 mt-8">
            <h3 className="text-xl font-bold text-gray-800 mb-6">
              鉴定点详情 ({certificate.inspectionPoints.length} 个)
            </h3>
            <div className="space-y-6">
              {certificate.inspectionPoints.map((point, index) => (
                <div
                  key={point.id}
                  className={`p-6 rounded-lg border-2 ${
                    point.isPass === true
                      ? 'border-green-200 bg-green-50'
                      : point.isPass === false
                      ? 'border-red-200 bg-red-50'
                      : 'border-gray-200 bg-gray-50'
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center">
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mr-3 ${
                          point.isPass === true
                            ? 'bg-green-500 text-white'
                            : point.isPass === false
                            ? 'bg-red-500 text-white'
                            : 'bg-gray-400 text-white'
                        }`}
                      >
                        {index + 1}
                      </span>
                      <div>
                        <h4 className="text-lg font-semibold text-gray-800">{point.name}</h4>
                        {point.description && (
                          <p className="text-sm text-gray-500 mt-1">{point.description}</p>
                        )}
                      </div>
                    </div>
                    <span
                      className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${
                        point.isPass === true
                          ? 'bg-green-100 text-green-700'
                          : point.isPass === false
                          ? 'bg-red-100 text-red-700'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {point.isPass === true ? '通过' : point.isPass === false ? '不通过' : '待定'}
                    </span>
                  </div>

                  {point.result && (
                    <p className="text-gray-700 mb-4">{point.result}</p>
                  )}

                  {point.images.length > 0 && (
                    <div>
                      <p className="text-sm text-gray-500 mb-3">
                        鉴定照片 ({point.images.length} 张)
                      </p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {point.images.map((image) => (
                          <div
                            key={image.id}
                            className="relative group cursor-pointer"
                            onClick={() => setSelectedImage(image)}
                          >
                            <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
                              <img
                                src={image.thumbnailUrl || image.imageUrl}
                                alt={image.caption || '鉴定照片'}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                              />
                              {image.annotations.length > 0 && (
                                <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                                  {image.annotations.length} 批注
                                </div>
                              )}
                            </div>
                            {image.caption && (
                              <p className="text-xs text-gray-500 mt-1 truncate">
                                {image.caption}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {certificate.versions.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg p-6 mt-8">
            <button
              onClick={() => setShowVersions(!showVersions)}
              className="flex items-center justify-between w-full text-left"
            >
              <h3 className="text-xl font-bold text-gray-800">
                版本历史 ({certificate.versions.length} 个)
              </h3>
              <svg
                className={`w-5 h-5 text-gray-500 transition-transform ${
                  showVersions ? 'rotate-180' : ''
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {showVersions && (
              <div className="mt-6 space-y-4">
                {certificate.versions.map((version) => (
                  <div
                    key={version.id}
                    className="p-4 bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <span className="w-8 h-8 bg-luxury-gold text-white rounded-full flex items-center justify-center text-sm font-bold mr-3">
                          V{version.versionNumber}
                        </span>
                        <div>
                          <p className="font-medium text-gray-800">版本 {version.versionNumber}</p>
                          <p className="text-sm text-gray-500">
                            {formatDateTime(version.createdAt)}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                          version.status
                        )}`}
                      >
                        {getStatusLabel(version.status)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="mt-8 text-center">
          <a
            href="/verify"
            className="inline-flex items-center text-luxury-gold hover:text-yellow-600 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            返回查询页面
          </a>
        </div>
      </div>

      {selectedImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="font-semibold text-gray-800">
                {selectedImage.caption || '鉴定照片'}
              </h3>
              <button
                onClick={() => setSelectedImage(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-4">
              <div className="relative">
                <img
                  src={selectedImage.imageUrl}
                  alt={selectedImage.caption || '鉴定照片'}
                  className="w-full rounded-lg"
                />
                {selectedImage.annotations.length > 0 && (
                  <div className="absolute inset-0 pointer-events-none">
                    {selectedImage.annotations.map((annotation) => (
                      <div
                        key={annotation.id}
                        className="absolute"
                        style={{
                          left: `${annotation.x}%`,
                          top: `${annotation.y}%`,
                        }}
                      >
                        <div className="flex items-center">
                          <div
                            className="w-6 h-6 rounded-full border-2 border-white flex items-center justify-center"
                            style={{ backgroundColor: annotation.color }}
                          >
                            <span className="text-white text-xs font-bold">!</span>
                          </div>
                          <span
                            className="ml-2 text-xs px-2 py-1 rounded text-white"
                            style={{ backgroundColor: annotation.color }}
                          >
                            {annotation.text}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {selectedImage.annotations.length > 0 && (
                <div className="mt-4">
                  <h4 className="font-medium text-gray-700 mb-2">图片批注 ({selectedImage.annotations.length})</h4>
                  <div className="space-y-2">
                    {selectedImage.annotations.map((annotation, index) => (
                      <div
                        key={annotation.id}
                        className="flex items-center p-2 bg-gray-50 rounded-lg"
                      >
                        <div
                          className="w-4 h-4 rounded-full mr-3"
                          style={{ backgroundColor: annotation.color }}
                        />
                        <span className="text-sm text-gray-700">
                          {index + 1}. {annotation.text}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
