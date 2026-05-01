import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: { certificateNumber: string } }
) {
  try {
    const { certificateNumber } = params;

    const certificate = await prisma.certificate.findUnique({
      where: { certificateNumber },
      include: {
        inspectionPoints: {
          orderBy: { orderIndex: 'asc' },
          include: {
            images: {
              include: { annotations: { orderBy: { createdAt: 'asc' } } },
            },
          },
        },
        versions: {
          orderBy: { versionNumber: 'desc' },
        },
        template: true,
        appraiser: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });

    if (!certificate) {
      return NextResponse.json(
        {
          success: false,
          error: '证书不存在',
          code: 'CERTIFICATE_NOT_FOUND',
        },
        { status: 404 }
      );
    }

    const verificationResult = {
      ...certificate,
      isVerified: true,
      verificationTime: new Date().toISOString(),
      verificationMessage: getVerificationMessage(certificate.status),
    };

    return NextResponse.json({ success: true, data: verificationResult });
  } catch (error) {
    console.error('Failed to verify certificate:', error);
    return NextResponse.json(
      { success: false, error: '验证证书失败' },
      { status: 500 }
    );
  }
}

function getVerificationMessage(status: string): string {
  const messages: Record<string, string> = {
    PENDING: '该证书正在审核中，请稍后查询。',
    AUTHENTIC: '该证书已通过鉴定，商品为正品。',
    FAKE: '该证书鉴定结果为仿品，请谨慎购买。',
    REVOKED: '该证书已被撤销，请注意风险。',
  };
  return messages[status] || '证书状态未知。';
}
