import { course_status_enum, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    const users = await prisma.users.findMany();
    const student = users.map((user) => {
        if(user.role != 'student') {
            return ;
        }
        return {
            user
        }
    })
    console.log(student);
}  

main().catch((e) => {
  throw e;
}).finally(async () => {
  await prisma.$disconnect();
});