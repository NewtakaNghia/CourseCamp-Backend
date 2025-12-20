import { handleSuccessResponse } from "../helper/handleResponse.js";
import { BadRequestError } from "../helper/handleError.js";
import prisma from "../config/prisma/prisma.init.js";
class adminService {
    async getPendingCourses() {
        console.log("This function returns all pending courses");
        const pendingCourses = await prisma.courses.findMany({
            where: {
                status: "pending"
            },
            include: {
                instructors: {
                    include: {
                        users: {
                            select: {
                                full_name: true
                            }
                        }
                    }
                },
                course_categories: {
                    include: {
                        categories: {
                            select: {
                                category_name: true
                            }
                        }
                    }
                },
                modules: {
                    include: {
                        lessons: true
                    }
                }
            }
        });

        const modifiedResultCourses = pendingCourses.map((course) => {
            return {
                ...course,
                instructor_name: course?.instructors?.users?.full_name || "Chưa cập nhật",
                category_name: course?.course_categories?.[0]?.categories?.category_name || "Chưa phân loại",
                instructors: undefined,
                course_categories: undefined
            }
        })

        if(!modifiedResultCourses) {
            modifiedResultCourses = {};
        }

        return handleSuccessResponse(200, "Lấy danh sách khóa học thành công", modifiedResultCourses);
    }

    async approveCourse(courseId) {
        console.log("This function approves a course");
        const course = await prisma.courses.findUnique({
            where: {
                course_id: Number(courseId)
            }
        });

        if(!course) {
            throw new BadRequestError(
                "Không tìm thấy khóa học tương ứng!"
            )
        }

        const updatedCourse = await prisma.courses.update({
            where: {
                course_id: Number(courseId)
            },
            data: {
                status: "published"
            }
        });

        return handleSuccessResponse(200, "Duyệt khóa học thành công", updatedCourse);
    }

    async rejectCourse(courseId) {
        console.log("This function rejects a course");
        const course = await prisma.courses.findUnique({
            where: {
                course_id: Number(courseId)
            }
        });

        if(!course) {
            throw new BadRequestError(
                "Không tìm thấy khóa học tương ứng!"
            )
        }

        const updatedCourse = await prisma.courses.update({
            where: {
                course_id: Number(courseId)
            },
            data: {
                status: "draft"
            }
        });

        return handleSuccessResponse(200, "Từ chối khóa học thành công", updatedCourse);
    }

}

export default new adminService();