import { PrismaClient, Platform, RiskLevel, CommentStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("开始生成示例数据...");

  await prisma.blacklist.deleteMany();
  await prisma.alertRecord.deleteMany();
  await prisma.hitRecord.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.riskWord.deleteMany();
  await prisma.riskGroup.deleteMany();
  await prisma.account.deleteMany();

  const accounts = [
    { platform: Platform.DOUYIN, username: "美食探店小阿杰", followerCount: 1250000 },
    { platform: Platform.DOUYIN, username: "科技数码测评", followerCount: 890000 },
    { platform: Platform.XIAOHONGSHU, username: "时尚穿搭达人", followerCount: 650000 },
    { platform: Platform.XIAOHONGSHU, username: "美妆博主Lily", followerCount: 1200000 },
    { platform: Platform.WEIBO, username: "娱乐圈观察家", followerCount: 3500000 },
    { platform: Platform.BILIBILI, username: "游戏解说狂人", followerCount: 2100000 },
  ];

  const createdAccounts = await Promise.all(
    accounts.map((acc) =>
      prisma.account.create({
        data: {
          platform: acc.platform,
          username: acc.username,
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(acc.username)}`,
          followerCount: acc.followerCount,
        },
      })
    )
  );

  console.log("已创建账号:", createdAccounts.length);

  const riskGroups = [
    { name: "政治敏感", color: "#dc2626", order: 1 },
    { name: "违法违规", color: "#ea580c", order: 2 },
    { name: "低俗色情", color: "#d97706", order: 3 },
    { name: "人身攻击", color: "#16a34a", order: 4 },
    { name: "虚假信息", color: "#2563eb", order: 5 },
  ];

  const createdGroups = await Promise.all(
    riskGroups.map((group) =>
      prisma.riskGroup.create({ data: group })
    )
  );

  console.log("已创建风险分组:", createdGroups.length);

  const riskWords = [
    { word: "垃圾", riskLevel: RiskLevel.MEDIUM, groupName: "人身攻击", matchType: "contains" },
    { word: "骗子", riskLevel: RiskLevel.HIGH, groupName: "虚假信息", matchType: "contains" },
    { word: "假货", riskLevel: RiskLevel.HIGH, groupName: "违法违规", matchType: "contains" },
    { word: "脑残", riskLevel: RiskLevel.MEDIUM, groupName: "人身攻击", matchType: "contains" },
    { word: "傻逼", riskLevel: RiskLevel.CRITICAL, groupName: "人身攻击", matchType: "exact" },
    { word: "去死", riskLevel: RiskLevel.CRITICAL, groupName: "人身攻击", matchType: "contains" },
    { word: "色情", riskLevel: RiskLevel.HIGH, groupName: "低俗色情", matchType: "contains" },
    { word: "赌博", riskLevel: RiskLevel.HIGH, groupName: "违法违规", matchType: "contains" },
    { word: "毒品", riskLevel: RiskLevel.CRITICAL, groupName: "违法违规", matchType: "contains" },
    { word: "台独", riskLevel: RiskLevel.CRITICAL, groupName: "政治敏感", matchType: "contains" },
    { word: "港独", riskLevel: RiskLevel.CRITICAL, groupName: "政治敏感", matchType: "contains" },
    { word: "诈骗", riskLevel: RiskLevel.HIGH, groupName: "违法违规", matchType: "contains" },
    { word: "虚假宣传", riskLevel: RiskLevel.MEDIUM, groupName: "虚假信息", matchType: "contains" },
    { word: "骗人", riskLevel: RiskLevel.MEDIUM, groupName: "虚假信息", matchType: "contains" },
    { word: "恶心", riskLevel: RiskLevel.LOW, groupName: "人身攻击", matchType: "contains" },
    { word: "讨厌", riskLevel: RiskLevel.LOW, groupName: "人身攻击", matchType: "contains" },
    { word: "差", riskLevel: RiskLevel.LOW, groupName: "人身攻击", matchType: "contains" },
    { word: "烂", riskLevel: RiskLevel.LOW, groupName: "人身攻击", matchType: "contains" },
  ];

  const createdWords = await Promise.all(
    riskWords.map((word) => {
      const group = createdGroups.find((g) => g.name === word.groupName);
      return prisma.riskWord.create({
        data: {
          word: word.word,
          riskLevel: word.riskLevel,
          matchType: word.matchType,
          groupId: group?.id,
        },
      });
    })
  );

  console.log("已创建风险词:", createdWords.length);

  const comments = [
    {
      platform: Platform.DOUYIN,
      content: "这个产品根本就是垃圾，大家不要买！完全是骗人的！",
      authorName: "愤怒的用户123",
      likeCount: 156,
      replyCount: 23,
      hitWords: ["垃圾", "骗人"],
      riskLevel: RiskLevel.HIGH,
      status: CommentStatus.PENDING,
    },
    {
      platform: Platform.XIAOHONGSHU,
      content: "这个博主推荐的东西全是假货，大家别上当了，纯粹是诈骗！",
      authorName: "美妆小白鼠",
      likeCount: 89,
      replyCount: 45,
      hitWords: ["假货", "诈骗"],
      riskLevel: RiskLevel.HIGH,
      status: CommentStatus.PENDING,
    },
    {
      platform: Platform.WEIBO,
      content: "这个视频拍得真不错，学到了很多东西，支持支持！",
      authorName: "积极向上的小王",
      likeCount: 2345,
      replyCount: 156,
      hitWords: [],
      riskLevel: RiskLevel.INFO,
      status: CommentStatus.REVIEWED,
    },
    {
      platform: Platform.DOUYIN,
      content: "你个脑残，懂不懂啊就出来乱说？去死吧！",
      authorName: "暴躁老哥在线",
      likeCount: 12,
      replyCount: 3,
      hitWords: ["脑残", "去死"],
      riskLevel: RiskLevel.CRITICAL,
      status: CommentStatus.PENDING,
    },
    {
      platform: Platform.BILIBILI,
      content: "这期视频质量真差，内容空洞，浪费时间！",
      authorName: "B站老用户",
      likeCount: 567,
      replyCount: 89,
      hitWords: ["差"],
      riskLevel: RiskLevel.LOW,
      status: CommentStatus.REVIEWED,
    },
    {
      platform: Platform.XIAOHONGSHU,
      content: "这款产品效果真的很好，用了一周皮肤明显改善了！",
      authorName: "护肤达人小美",
      likeCount: 3456,
      replyCount: 234,
      hitWords: [],
      riskLevel: RiskLevel.INFO,
      status: CommentStatus.RESOLVED,
    },
    {
      platform: Platform.WEIBO,
      content: "这个所谓的专家就是个骗子，大家不要相信他的话！",
      authorName: "打假小能手",
      likeCount: 890,
      replyCount: 123,
      hitWords: ["骗子"],
      riskLevel: RiskLevel.HIGH,
      status: CommentStatus.PENDING,
    },
    {
      platform: Platform.DOUYIN,
      content: "主播唱歌真好听，每天都来看你直播，加油！",
      authorName: "忠实粉丝一枚",
      likeCount: 5678,
      replyCount: 456,
      hitWords: [],
      riskLevel: RiskLevel.INFO,
      status: CommentStatus.REVIEWED,
    },
    {
      platform: Platform.BILIBILI,
      content: "up主的分析太到位了，完全说到我心坎里了！",
      authorName: "二次元爱好者",
      likeCount: 2345,
      replyCount: 189,
      hitWords: [],
      riskLevel: RiskLevel.INFO,
      status: CommentStatus.RESOLVED,
    },
    {
      platform: Platform.XIAOHONGSHU,
      content: "这个推荐太恶心了，完全是收了钱的广告！",
      authorName: "理性消费者",
      likeCount: 456,
      replyCount: 67,
      hitWords: ["恶心"],
      riskLevel: RiskLevel.LOW,
      status: CommentStatus.PENDING,
    },
    {
      platform: Platform.DOUYIN,
      content: "你这种人怎么不去死？活着浪费空气！",
      authorName: "网络喷子A",
      likeCount: 5,
      replyCount: 1,
      hitWords: ["去死"],
      riskLevel: RiskLevel.CRITICAL,
      status: CommentStatus.PENDING,
    },
    {
      platform: Platform.WEIBO,
      content: "这个台独言论真是太恶心了，必须举报！",
      authorName: "爱国青年",
      likeCount: 1234,
      replyCount: 567,
      hitWords: ["台独", "恶心"],
      riskLevel: RiskLevel.CRITICAL,
      status: CommentStatus.PENDING,
    },
    {
      platform: Platform.BILIBILI,
      content: "这视频内容太烂了，一点营养都没有！",
      authorName: "资深观众",
      likeCount: 789,
      replyCount: 45,
      hitWords: ["烂"],
      riskLevel: RiskLevel.LOW,
      status: CommentStatus.REVIEWED,
    },
    {
      platform: Platform.XIAOHONGSHU,
      content: "这家店卖的都是假货，大家千万不要买！",
      authorName: "踩雷无数",
      likeCount: 234,
      replyCount: 89,
      hitWords: ["假货"],
      riskLevel: RiskLevel.HIGH,
      status: CommentStatus.PENDING,
    },
    {
      platform: Platform.DOUYIN,
      content: "这个教程讲得很详细，我这个新手都学会了！",
      authorName: "学习使我快乐",
      likeCount: 4567,
      replyCount: 234,
      hitWords: [],
      riskLevel: RiskLevel.INFO,
      status: CommentStatus.RESOLVED,
    },
  ];

  const createdComments = await Promise.all(
    comments.map((comment, index) => {
      const account = createdAccounts[index % createdAccounts.length];
      return prisma.comment.create({
        data: {
          platform: comment.platform,
          commentId: `comment_${Date.now()}_${index}`,
          content: comment.content,
          authorName: comment.authorName,
          authorAvatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(comment.authorName)}`,
          likeCount: comment.likeCount,
          replyCount: comment.replyCount,
          riskLevel: comment.riskLevel,
          status: comment.status,
          accountId: account.id,
          hitWords: comment.hitWords,
          createdAt: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000),
        },
      });
    })
  );

  console.log("已创建评论:", createdComments.length);

  await Promise.all(
    createdComments.map((comment) => {
      if (comment.hitWords.length > 0) {
        return prisma.alertRecord.create({
          data: {
            commentId: comment.id,
            riskLevel: comment.riskLevel,
            platform: comment.platform,
            alertType: "keyword_match",
            message: `评论命中高危词: ${comment.hitWords.join(", ")}`,
          },
        });
      }
      return null;
    })
  );

  const blacklistItems = [
    { type: "keyword", value: "法轮功", reason: "邪教组织相关" },
    { type: "keyword", value: "六合彩", reason: "非法赌博相关" },
    { type: "user", value: "网络喷子A", reason: "多次发布攻击性言论" },
  ];

  await Promise.all(
    blacklistItems.map((item) =>
      prisma.blacklist.create({ data: item })
    )
  );

  console.log("示例数据生成完成！");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
