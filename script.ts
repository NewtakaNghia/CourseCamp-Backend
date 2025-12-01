import { course_status_enum, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
const instructorId = 1;
            //const instructorId = parseInt(req.user.user_id);
            const courseId = 1;

            const exsitingCourse = await prisma.courses.findFirst({
                where: {
                    course_id: courseId,
                    instructor_id: instructorId
                },
                select: {
                    course_id: true
                }
            });

            console.log(exsitingCourse);
            // if(!exsitingCourse) {
            //     throw new BadRequestError(
            //         "Không tìm thấy khóa học tương ứng hoặc không thuộc quyền hạn"
            //     )
            // }

            const students = await prisma.students.findMany({
                where: {
                    enrollments: {
                        some: {
                            course_id: courseId
                        }
                    }
                },
                select: {
                    user_id: true,
                    ranking: true,
                    skills: true,
                    users: {
                        select: {
                            full_name: true,
                            avatar_url: true,
                            email: true
                        }
                    }
                }
            });

            const students_info = students.map((student) => {
                return {
                    ...student,
                    full_name: student.users.full_name,
                    avatar_url: student.users.avatar_url,
                    email: student.users.email,
                    users: undefined
                }
            });
            const data = {
              data: students_info,
              numStudents: students.length
            }
            console.log(data);
}  

main().catch((e) => {
  throw e;
}).finally(async () => {
  await prisma.$disconnect();
});