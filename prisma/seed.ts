import { PrismaClient, CertificateStatus, UserRole } from '@prisma/client';
import { generateCertificateNumber, generateQRCode } from '../src/lib/utils';

const prisma = new PrismaClient();

async function main() {
  console.log('开始生成示例数据...');

  const templates = [
    {
      name: '标准证书模板',
      description: '适用于所有奢侈品的标准模板',
      layout: { showLogo: true, showWatermark: true, showQRCode: true },
      isActive: true,
    },
    {
      name: '高级证书模板',
      description: '包含更多详细信息的高级模板',
      layout: { showLogo: true, showWatermark: true, showQRCode: true, showDetails: true },
      isActive: true,
    },
  ];

  for (const template of templates) {
    await prisma.certificateTemplate.upsert({
      where: { name: template.name },
      update: template,
      create: template,
    });
  }

  const defaultTemplate = await prisma.certificateTemplate.findFirst({
    where: { name: '标准证书模板' },
  });

  const appraiser = await prisma.user.upsert({
    where: { email: 'appraiser@luxury-auth.com' },
    update: {},
    create: {
      name: '张鉴定师',
      email: 'appraiser@luxury-auth.com',
      passwordHash: '$2a$10$examplehash12345678901234567890',
      role: UserRole.APPRAISER,
    },
  });

  const sampleCertificates = [
    {
      brand: 'Louis Vuitton',
      model: 'Speedy 25',
      serialNumber: 'SP1928',
      category: '包包',
      description: '经典款 Speedy 25 老花帆布手袋，配件齐全，成色良好。',
      status: CertificateStatus.AUTHENTIC,
      overallConclusion:
        '经专业鉴定师团队多维度鉴定，该 Louis Vuitton Speedy 25 手袋为正品。鉴定要点包括：LOGO刻印清晰规范、缝线均匀一致、五金配件光泽度符合正品特征、内部序列号格式正确。',
    },
    {
      brand: 'Chanel',
      model: 'Classic Flap',
      serialNumber: '25xxxxxx',
      category: '包包',
      description: '黑色小羊皮经典口盖包，金扣，中号。',
      status: CertificateStatus.PENDING,
      overallConclusion: null,
    },
    {
      brand: 'Rolex',
      model: 'Submariner',
      serialNumber: '116610LN',
      category: '手表',
      description: '劳力士潜航者型，黑水鬼，2020年款。',
      status: CertificateStatus.AUTHENTIC,
      overallConclusion:
        '经专业钟表鉴定师鉴定，该 Rolex Submariner 为正品。鉴定要点包括：表盘印刷清晰、表壳编号与保卡一致、机芯运转正常、表带工艺符合正品标准。',
    },
  ];

  for (const certData of sampleCertificates) {
    const certificateNumber = generateCertificateNumber();
    const publicUrl = `http://localhost:3000/verify/${certificateNumber}`;
    const qrCodeUrl = await generateQRCode(publicUrl);

    const existing = await prisma.certificate.findFirst({
      where: { itemBrand: certData.brand, itemModel: certData.model },
    });

    if (existing) {
      console.log(`证书已存在: ${certData.brand} ${certData.model}`);
      continue;
    }

    const certificate = await prisma.certificate.create({
      data: {
        certificateNumber,
        itemBrand: certData.brand,
        itemModel: certData.model,
        itemSerialNumber: certData.serialNumber,
        itemCategory: certData.category,
        itemDescription: certData.description,
        status: certData.status,
        overallConclusion: certData.overallConclusion,
        appraisalDate: certData.status !== CertificateStatus.PENDING ? new Date() : null,
        templateId: defaultTemplate?.id,
        appraiserId: appraiser.id,
        qrCodeUrl,
        watermarkText: '鉴定证书',
      },
    });

    const inspectionPoints = [
      {
        name: 'LOGO刻印',
        description: '检查品牌LOGO的刻印质量和位置',
        result: '刻印清晰，字母间距均匀，深度一致',
        isPass: true,
        orderIndex: 0,
      },
      {
        name: '缝线工艺',
        description: '检查缝线的均匀度和针距',
        result: '缝线均匀，针距一致，无跳线',
        isPass: true,
        orderIndex: 1,
      },
      {
        name: '五金配件',
        description: '检查五金配件的材质和工艺',
        result: '五金光泽度良好，刻字清晰',
        isPass: true,
        orderIndex: 2,
      },
    ];

    for (let i = 0; i < inspectionPoints.length; i++) {
      const point = inspectionPoints[i];
      const newPoint = await prisma.inspectionPoint.create({
        data: {
          certificateId: certificate.id,
          name: point.name,
          description: point.description,
          result: point.result,
          isPass: point.isPass,
          orderIndex: point.orderIndex,
        },
      });

      const image = await prisma.inspectionImage.create({
        data: {
          inspectionPointId: newPoint.id,
          imageUrl: `https://picsum.photos/seed/${certificate.id}-${i}/400/300`,
          thumbnailUrl: `https://picsum.photos/seed/${certificate.id}-${i}/200/150`,
          caption: `${point.name} - 鉴定照片`,
        },
      });

      if (i === 0) {
        await prisma.imageAnnotation.create({
          data: {
            imageId: image.id,
            x: 30,
            y: 40,
            text: 'LOGO刻印清晰',
            color: '#10B981',
          },
        });
      }
    }

    await prisma.certificateVersion.create({
      data: {
        certificateId: certificate.id,
        versionNumber: 1,
        status: certificate.status,
        snapshot: {
          ...certificate,
          inspectionPoints,
        },
        createdBy: appraiser.id,
      },
    });

    console.log(`创建证书: ${certificateNumber} - ${certData.brand} ${certData.model}`);
  }

  console.log('示例数据生成完成！');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
