import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateCertificateNumber, generateQRCode } from '@/lib/utils';
import { CertificateStatus } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status') as CertificateStatus | null;
    const search = searchParams.get('search') || '';

    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (status) {
      where.status = status;
    }
    if (search) {
      where.OR = [
        { certificateNumber: { contains: search, mode: 'insensitive' } },
        { itemBrand: { contains: search, mode: 'insensitive' } },
        { itemModel: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [certificates, total] = await Promise.all([
      prisma.certificate.findMany({
        where,
        include: {
          template: true,
          appraiser: {
            select: { id: true, name: true, email: true, role: true },
          },
          _count: {
            select: { inspectionPoints: true, versions: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.certificate.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        certificates,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error('Failed to fetch certificates:', error);
    return NextResponse.json(
      { success: false, error: '获取证书列表失败' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      itemBrand,
      itemModel,
      itemSerialNumber,
      itemCategory,
      itemDescription,
      templateId,
      watermarkText,
      inspectionPoints = [],
    } = body;

    if (!itemBrand) {
      return NextResponse.json(
        { success: false, error: '品牌名称为必填项' },
        { status: 400 }
      );
    }

    const certificateNumber = generateCertificateNumber();

    const certificate = await prisma.$transaction(async (tx) => {
      const newCert = await tx.certificate.create({
        data: {
          certificateNumber,
          itemBrand,
          itemModel: itemModel || null,
          itemSerialNumber: itemSerialNumber || null,
          itemCategory: itemCategory || null,
          itemDescription: itemDescription || null,
          templateId: templateId || null,
          watermarkText: watermarkText || '鉴定证书',
          status: CertificateStatus.PENDING,
        },
      });

      const publicUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/verify/${certificateNumber}`;
      const qrCodeUrl = await generateQRCode(publicUrl);

      const updatedCert = await tx.certificate.update({
        where: { id: newCert.id },
        data: { qrCodeUrl },
      });

      for (const point of inspectionPoints) {
        const newPoint = await tx.inspectionPoint.create({
          data: {
            certificateId: newCert.id,
            name: point.name,
            description: point.description || null,
            result: point.result || null,
            isPass: point.isPass ?? null,
            orderIndex: point.orderIndex || 0,
          },
        });

        if (point.images && point.images.length > 0) {
          for (const image of point.images) {
            const newImage = await tx.inspectionImage.create({
              data: {
                inspectionPointId: newPoint.id,
                imageUrl: image.imageUrl,
                thumbnailUrl: image.thumbnailUrl || null,
                caption: image.caption || null,
              },
            });

            if (image.annotations && image.annotations.length > 0) {
              await tx.imageAnnotation.createMany({
                data: image.annotations.map((ann: Record<string, unknown>) => ({
                  imageId: newImage.id,
                  x: ann.x as number,
                  y: ann.y as number,
                  width: (ann.width as number) || null,
                  height: (ann.height as number) || null,
                  text: ann.text as string,
                  color: (ann.color as string) || '#EF4444',
                })),
              });
            }
          }
        }
      }

      await tx.certificateVersion.create({
        data: {
          certificateId: newCert.id,
          versionNumber: 1,
          status: CertificateStatus.PENDING,
          snapshot: {
            ...updatedCert,
            inspectionPoints,
          },
        },
      });

      return tx.certificate.findUnique({
        where: { id: newCert.id },
        include: {
          inspectionPoints: {
            orderBy: { orderIndex: 'asc' },
            include: {
              images: {
                include: { annotations: true },
              },
            },
          },
          versions: {
            orderBy: { versionNumber: 'desc' },
          },
          template: true,
        },
      });
    });

    return NextResponse.json(
      { success: true, data: certificate, message: '证书创建成功' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Failed to create certificate:', error);
    return NextResponse.json(
      { success: false, error: '创建证书失败' },
      { status: 500 }
    );
  }
}
