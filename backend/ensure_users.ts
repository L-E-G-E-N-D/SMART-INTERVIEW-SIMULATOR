
import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Demo Student
  const studentEmail = 'student1@test.com';
  const studentPassword = 'password1234';
  const hashedStudentPassword = await bcrypt.hash(studentPassword, 10);

  await prisma.user.upsert({
    where: { email: studentEmail },
    update: { password: hashedStudentPassword },
    create: {
      email: studentEmail,
      password: hashedStudentPassword,
      name: 'Demo Student',
      role: Role.STUDENT,
    },
  });
  console.log('Demo Student created/updated:', studentEmail);

  // Admin for verification
  const adminEmail = 'admin@example.com';
  const adminPassword = 'Admin@123';
  const hashedAdminPassword = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { password: hashedAdminPassword },
    create: {
      email: adminEmail,
      password: hashedAdminPassword,
      name: 'Admin User',
      role: Role.ADMIN,
    },
  });
  console.log('Admin User created/updated:', adminEmail);
  
  // Test Student for verification
  const testStudentEmail = 'teststudent@example.com';
  const testStudentPassword = 'Password@123';
  const hashedTestStudentPassword = await bcrypt.hash(testStudentPassword, 10);

  await prisma.user.upsert({
    where: { email: testStudentEmail },
    update: { password: hashedTestStudentPassword },
    create: {
      email: testStudentEmail,
      password: hashedTestStudentPassword,
      name: 'Test Student',
      role: Role.STUDENT,
    },
  });
  console.log('Test Student created/updated:', testStudentEmail);
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
