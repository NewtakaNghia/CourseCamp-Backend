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

        // if(!courses) {
        //     throw new BadRequestError(
        //         "Không tìm thấy khóa học nào!"
        //     )
        // }

        return handleSuccessResponse(200, "Lấy danh sách khóa học thành công", courses);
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
                course_categories : {
                    select: {
                        category: true
                    }
                }, 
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
                }
            }
        });

        if(!course) {
            throw new BadRequestError(
                "Không tìm thấy khóa học!"
            );
        }

        return handleSuccessResponse(200, "Lấy khóa học thành công", course);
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