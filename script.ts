import { course_status_enum, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    // await prisma.reviews.create({
    //     data: {
    //         student_id: 3,
    //         course_id: 1,
    //         rating: 4.5,
    //         comment: "Khoa hoc ok"
    //     },
    // });
    // const review = await prisma.instructors.findMany();
    // const expertise = review[1].expertise_areas
    // expertise.map((exp) => {
    //     console.log(exp);
    // });
    const users = await prisma.users.findMany({
    })
    console.log(users);
}  

main().catch((e) => {
  throw e;
}).finally(async () => {
  await prisma.$disconnect();
});