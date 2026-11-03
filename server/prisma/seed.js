import 'dotenv/config';;
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.ts';

const adapter = new PrismaPg({connectionString: process.env.DATABASE_URL});
const prisma = new PrismaClient({adapter});

async function main() {
    await prisma.verificationToken.deleteMany();
    await prisma.account.deleteMany();
    await prisma.session.deleteMany();
    await prisma.expense.deleteMany();
    await prisma.sheetGuest.deleteMany();
    await prisma.category.deleteMany();
    await prisma.sheet.deleteMany();
    await prisma.user.deleteMany();
    const user1 = await prisma.user.create({
            data: {
                name: 'Darius',
                email: 'darvarn@gmail.com'
            },
        } )
    const user2 = await prisma.user.create({
            data: {
                name: 'Friend',
                email: 'friend@gmail.com'
            },
        } )
    const sheet = await prisma.sheet.create({
        data: {
            name: 'Friend expenses',
            ownerId: user1.id
        }
    })
    await prisma.sheetGuest.create({
        data: {
            userId: user2.id,
            sheetId: sheet.id
        }
    })
    const category1 = await prisma.category.create({
        data: {
            name: "Food",
            color: "#1f5f23",
            sheetId: sheet.id
        }
    })
    const category2 = await prisma.category.create({
        data: {
            name: "Hobbies",
            color: "#c25b5b",
            sheetId: sheet.id
        }
    })
    await prisma.expense.create({
        data: {
            sheetId: sheet.id,
            spentAt: new Date("2026-11-03"),
            description: "Snacks",
            categoryId: category1.id,
            amount: 19.99,
            creatorId: user1.id
        }
    })
    await prisma.expense.create({
        data: {
            sheetId: sheet.id,
            spentAt: new Date("2026-11-03"),
            description: "Video game",
            categoryId: category2.id,
            amount: 29.99,
            creatorId: user2.id
        }
    })
}
main()
      .then(async () => {
        console.log("Database seeded successfully!");
        await prisma.$disconnect();
      })
      .catch(async (e) => {
        console.error("Error during seeding:", e);
        await prisma.$disconnect();
        process.exit(1);
      });
