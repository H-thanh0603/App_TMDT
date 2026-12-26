/**
 * Retention script: Dọn dẹp logs AI và RefreshTokens đã hết hạn định kỳ.
 *
 * Mặc định:
 * - Xóa ai_logs cũ hơn RETENTION_DAYS (mặc định 60 ngày).
 * - Xóa refresh_tokens đã expired hoặc đã revoked cũ hơn 7 ngày.
 *
 * Chạy thủ công hoặc qua Cronjob:
 * npm run db:clean-logs
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const retentionDays = Number(process.env.AI_LOG_RETENTION_DAYS || 60);
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

  console.log(`🧹 Dọn dẹp AI logs cũ hơn ${retentionDays} ngày (trước ${cutoffDate.toISOString()})...`);
  const deletedLogs = await prisma.aILog.deleteMany({
    where: {
      createdAt: { lt: cutoffDate },
    },
  });
  console.log(`✅ Đã xóa ${deletedLogs.count} bản ghi ai_logs.`);

  const tokenCutoff = new Date(Date.now() - 7 * 86_400_000);
  console.log(`🧹 Dọn dẹp refresh tokens đã hết hạn hoặc thu hồi...`);
  const deletedTokens = await prisma.refreshToken.deleteMany({
    where: {
      OR: [
        { expiresAt: { lt: new Date() } },
        { revoked: true, createdAt: { lt: tokenCutoff } },
      ],
    },
  });
  console.log(`✅ Đã xóa ${deletedTokens.count} bản ghi refresh_tokens hết hạn.`);
}

main()
  .catch((e) => {
    console.error('❌ Lỗi khi dọn dẹp logs/tokens:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
