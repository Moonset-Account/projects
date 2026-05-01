import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { CertificateStatus } from '@prisma/client';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    const certificate = await prisma.certificate.findUnique({
      where: { id },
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
        { success: false, error: '证书不存在' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: certificate });
  } catch (error) {
    console.error('Failed to fetch certificate:', error);
    return NextResponse.json(
      { success: false, error: '获取证书详情失败' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const {
      itemBrand,
      itemModel,
      itemSerialNumber,
      itemCategory,
      itemDescription,
      status,
      overallConclusion,
      appraisalDate,
      expiresAt,
      templateId,
      watermarkText,
      inspectionPoints,
    } = body;

    const existingCertificate = await prisma.certificate.findUnique({
      where: { id },
      include: { versions: { orderBy: { versionNumber: 'desc' } } },
    });

    if (!existingCertificate) {
      return NextResponse.json(
        { success: false, error: '证书不存在' },
        { status: 404 }
      );
    }

    const updatedCertificate = await prisma.$transaction(async (tx) => {
      const updateData: Record<string, unknown> = {};
      if (itemBrand !== undefined) updateData.itemBrand = itemBrand;
      if (itemModel !== undefined) updateData.itemModel = itemModel || null;
      if (itemSerialNumber !== undefined) updateData.itemSerialNumber = itemSerialNumber || null;
      if (itemCategory !== undefined) updateData.itemCategory = itemCategory || null;
      if (itemDescription !== undefined) updateData.itemDescription = itemDescription || null;
      if (status !== undefined) updateData.status = status as CertificateStatus;
      if (overallConclusion !== undefined) updateData.overallConclusion = overallConclusion || null;
      if (appraisalDate !== undefined) updateData.appraisalDate = appraisalDate ? new Date(appraisalDate) : null;
      if (expiresAt !== undefined) updateData.expiresAt = expiresAt ? new Date(expiresAt) : null;
      if (templateId !== undefined) updateData.templateId = templateId || null;
      if (watermarkText !== undefined) updateData.watermarkText = watermarkText || '鉴定证书';

      const cert = await tx.certificate.update({
        where: { id },
        data: updateData,
      });

      if (inspectionPoints && Array.isArray(inspectionPoints)) {
        await tx.inspectionPoint.deleteMany({ where: { certificateId: id } });

        for (const point of inspectionPoints) {
          const newPoint = await tx.inspectionPoint.create({
            data: {
              certificateId: id,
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
      }

      const newVersionNumber = (existingCertificate.versions[0]?.versionNumber || 0) + 1;
      await tx.certificateVersion.create({
        data: {
          certificateId: id,
          versionNumber: newVersionNumber,
          status: (status as CertificateStatus) || existingCertificate.status,
          snapshot: {
            ...cert,
            inspectionPoints,
          },
        },
      });

      return tx.certificate.findUnique({
        where: { id },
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

    return NextResponse.json({
      success: true,
      data: updatedCertificate,
      message: '证书更新成功',
    });
  } catch (error) {
    console.error('Failed to update certificate:', error);
    return NextResponse.json(
      { success: false, error: '更新证书失败' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    const existingCertificate = await prisma.certificate.findUnique({
      where: { id },
    });

    if (!existingCertificate) {
      return NextResponse.json(
        { success: false, error: '证书不存在' },
        { status: 404 }
      );
    }

    await prisma.certificate.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: '证书删除成功',
    });
  } catch (error) {
    console.error('Failed to delete certificate:', error);
    return NextResponse.json(
      { success: false, error: '删除证书失败' },
      { status: 500 }
    );
  }
}
