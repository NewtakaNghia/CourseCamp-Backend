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
    const courseDetail = await prisma.courses.findUnique({
  where: {
    course_id: 1,
  },
  // Dùng select để chọn cụ thể các trường cần lấy
  select: {
    course_id: true,
    title: true,
    description: true,
    price: true,
    thumbnail_url: true,
    rating: true,
    
    // Lấy thông tin giảng viên
    instructors: {
      select: {
        avg_rating: true,
        ranking: true,
        exp_years: true,
        // Lấy tên và avatar từ bảng User cha
        users: {
          select: {
            full_name: true,
            avatar_url: true,
          },
        },
      },
    },

    course_categories: {
      select: {
        categories: {
          select: {
            category_name: true
          }
        }
      }
    }
  },
});
    console.log(courseDetail?.course_categories[0].categories.category_name);

    const categories = await prisma.categories.findMany();

    console.log(categories);
}  

main().catch((e) => {
  throw e;
}).finally(async () => {
  await prisma.$disconnect();
});