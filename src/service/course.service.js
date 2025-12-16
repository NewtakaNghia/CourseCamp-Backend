import prisma from "../config/prisma/prisma.init.js";
import { BadRequestError } from "../helper/handleError.js";
import { handleSuccessResponse } from "../helper/handleResponse.js";


class courseService {
    async getCourses(req, res) {
        const courses = await prisma.courses.findMany({
            where: {
                status: "published"
            },
            select: {
                course_id: true,
                title: true,
                description: true,
                price: true,
                level: true,
                rating: true,
                thumbnail_url: true,
                estimated_duration_hours: true,
                course_categories : {
                    select: {
                        categories: {
                            select: {
                                category_name: true
                            }
                        }
                    }
                },
                instructors: {
                    select: {
                        users: {
                            select: {
                                email: true,
                                full_name: true,
                                avatar_url: true
                            }
                        }
                    }
                }
            }
        });

        const finalCourses = courses.map(course => {
            return {
                ...course,
                category_name: course?.course_categories[0]?.categories?.category_name || "Chưa phân loại",
                instructors: {
                    instructor_name: course.instructors.users.full_name,
                    instructor_email: course.instructors.users.email,
                    instructor_avatar: course.instructors.users.avatar_url,
                    users: undefined
                },
                course_categories: undefined
            }
        })
        return handleSuccessResponse(200, "Lấy khóa học thành công", finalCourses);
    }

    async getCourseById(req, res) {
        const courseId = req.params.courseId;
        
        if(!courseId) {
            throw new BadRequestError(
                "Thiếu id của khóa học"
            );
        }

        const course = await prisma.courses.findUnique({
            where: {
                course_id: parseInt(courseId),
                // status: "published"
            },
            select: {
                course_id: true,
                title: true,
                description: true,
                price: true,
                level: true,
                rating: true,
                thumbnail_url: true,
                estimated_duration_hours: true,
                instructors: {
                    select: {
                        avg_rating: true,
                        ranking: true,
                        exp_years: true,
                        users: {
                            select: {
                                email: true,
                                full_name: true,
                                avatar_url: true
                            }
                        }
                    }
                },
                course_categories: {
                    select: {
                        categories: {
                            select: {
                                category_name: true
                            }
                        }
                    }
                },
                reviews: {
                    select: {
                        rating: true,
                        comment: true,
                        created_at: true
                    }
                },
                modules: {
                    select: {
                        module_id: true,
                        title: true,
                        duration_minutes: true,
                        order_index: true,
                        lessons: {
                            select: {
                                lesson_id: true,
                                title: true,
                                description: true,
                                order_index: true,
                                estimated_duration_hours: true,
                            }
                        }
                    }
                }
            }
        });

        if(!course) {
            throw new BadRequestError(
                "Không tìm thấy khóa học!"
            );
        }

        const finalCourse = {
            ...course,
            category_name: course?.course_categories[0]?.categories?.category_name || "Chưa phân loại",
            instructors: {
                ...course.instructors,
                instructor_name: course.instructors.users.full_name,
                instructor_email: course.instructors.users.email,
                instructor_avatar: course.instructors.users.avatar_url,
                users: undefined
            },
            course_categories: undefined,
        }
        return handleSuccessResponse(200, "Lấy khóa học thành công", finalCourse);
    }

    async getCourseReviewById(req, res) {
        const courseId = req.params.courseId;

        if(!courseId) {
            throw new BadRequestError(
                "Không có trường id khóa học"
            );
        }

        const reviews = await prisma.reviews.findMany({
            where: {
                course_id: parseInt(courseId)
            }, 
            select: {
                rating: true,
                comment: true,
                created_at: true,
                students: {
                    select: {
                        users: {
                            select: {
                                full_name: true,
                                avatar_url: true
                            }
                        }
                    }
                }
            }
        })

        return handleSuccessResponse(200, "Lấy danh sách thành công", reviews);
    }   

    async getCategories(req, res) {
        const categories = await prisma.categories.findMany();

        return handleSuccessResponse(200, "Lấy danh sách thành công", categories);
    }
}

export default new courseService();