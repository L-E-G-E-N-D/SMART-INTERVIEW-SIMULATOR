import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
dotenv.config();

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('Testing connection to:', process.env.DATABASE_URL?.split('@')[1]);
    const userCount = await prisma.user.count();
    console.log('Total users in database:', userCount);
    
    const users = await prisma.user.findMany({
        take: 5,
        select: { email: true, name: true, role: true }
    });
    console.log('Recent users:', users);
  } catch (error) {
    console.error('Database connection failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
