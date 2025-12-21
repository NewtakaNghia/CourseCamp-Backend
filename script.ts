import { course_status_enum, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    // const courses = await prisma.courses.findMany({
    //             where: {
    //                 status: "published"
    //             },
    //             select: {
    //                 course_id: true,
    //                 title: true,
    //                 description: true,
    //                 price: true,
    //                 level: true,
    //                 rating: true,
    //                 thumbnail_url: true,
    //                 estimated_duration_hours: true,
    //                 course_categories : {
    //                     select: {
    //                         categories: {
    //                             select: {
    //                                 category_name: true
    //                             }
    //                         }
    //                     }
    //                 },
    //                 instructors: {
    //                     select: {
    //                         users: {
    //                             select: {
    //                                 email: true,
    //                                 full_name: true,
    //                                 avatar_url: true
    //                             }
    //                         }
    //                     }
    //                 },
    //               modules: {
    //                 include: {
    //                   lessons: true
    //                 }
    //               }
    //             }
    //         });
    // const finalCourses = courses.map(course => {
    //         return {
    //             ...course,
    //             category_name: course?.course_categories[0]?.categories?.category_name || "Unset",
    //             instructors: {
    //                 instructor_name: course.instructors.users.full_name,
    //                 instructor_email: course.instructors.users.email,
    //                 instructor_avatar: course.instructors.users.avatar_url,
    //                 users: undefined
    //             },
    //             course_categories: undefined
    //         }
    //     })
    // const users = await prisma.users.delete({
    //   where: {
    //     user_id: 12
    //   }
    // });
    const course = await prisma.courses.update({
      where: {
        course_id: 10
      },
      data: {
        status: "pending"
      }
    })
    console.log(course);
}  

main().catch((e) => {
  throw e;
}).finally(async () => {
  await prisma.$disconnect();
});