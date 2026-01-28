import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/utils/password';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 開始種子資料建立...');

    // 清空現有資料
    await prisma.surveyResponse.deleteMany();
    await prisma.interaction.deleteMany();
    await prisma.partner.deleteMany();
    await prisma.user.deleteMany();

    // 建立測試使用者
    const testUser = await prisma.user.create({
        data: {
            username: 'test',
            password: await hashPassword('test'),
        },
    });

    console.log('✅ 測試使用者已建立:', testUser.username);

    // 建立籃球男
    const partner1 = await prisma.partner.create({
        data: {
            userId: testUser.id,
            nickname: '籃球男',
            meetingChannel: '交友軟體',
            occupation: '軟體工程師',
            birthday: new Date('1995-06-10'),
            commonTopics: '運動, 科技, 旅行',
            isActive: true,
        },
    });

    // 建立咖啡男
    const partner2 = await prisma.partner.create({
        data: {
            userId: testUser.id,
            nickname: '咖啡男',
            meetingChannel: '朋友介紹',
            occupation: '平面設計師',
            birthday: new Date('1996-08-22'),
            commonTopics: '咖啡, 攝影, 音樂',
            isActive: true,
        },
    });

    console.log('✅ 範例對象已建立:', partner1.nickname, partner2.nickname);

    console.log('🎉 種子資料建立完成！');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
