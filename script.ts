import { course_status_enum, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    await prisma.payments.deleteMany({
      where: {
        student_id: 6,
        course_id: 2,
      }
    });

    const payments = await prisma.payments.findMany();
    console.log(payments);
    const enrollments = await prisma.enrollments.findMany();
    console.log(enrollments)
}  

main().catch((e) => {
  throw e;
}).finally(async () => {
  await prisma.$disconnect();
});