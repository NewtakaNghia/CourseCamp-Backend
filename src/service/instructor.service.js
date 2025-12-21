import prisma from "../config/prisma/prisma.init.js";
import { BadRequestError, InternalServerError } from "../helper/handleError.js";
import { handleSuccessResponse } from "../helper/handleResponse.js";

class instructorService {
    async getCourses(userId) {
        const instructor = await prisma.instructors.findUnique({
            where: {
                user_id: userId
            },
            select: {
                user_id: true
            }  
        })

        if(!instructor) {
            throw new BadRequestError(
                "Không tìm thấy giảng viên tương ứng!"
            )
        }

        const courses = await prisma.courses.findMany({
            where: {
                instructor_id: instructor.user_id
            },
            select: {
                course_id: true,
                title: true,
                price: true,
                description: true,
                level: true,
                rating: true,
                thumbnail_url: true,
                estimated_duration_hours: true,
                status: true,
                course_categories: {
                    select: {
                        categories: {
                            select: {
                                category_name: true
                            }
                        }
                    }
                },
                modules: true,
                reviews: true,
            }
        })

        const finalcourses = courses.map((course) => {
            return {
                ...course,
                category_name: course?.course_categories?.map((cc) => cc.categories?.category_name) || [],
                course_categories: undefined
            }
        })
        return handleSuccessResponse(200, "Lấy danh sách khóa học thành công", finalcourses);
    }

    async createCourse(req, res) {
        // Tạo mới một khóa học bao gồm các thông tin cần thiết.
        const userId = req.user.user_id;
        const data = req.body;

        const instructor = await prisma.instructors.findUnique({
            where: {
                user_id: userId
            },
            select: {
                user_id: true
            }  
        })

        if(!instructor) {
            throw new BadRequestError(
                "Không tìm thấy giảng viên tương ứng!"
            )
        }

        const instructor_id = instructor.user_id;
        const title = data.title;
        const exsitingCourse = await prisma.courses.findFirst({
            where: {
                title: title
            }
        });
        if(exsitingCourse) {
            throw new BadRequestError(
                "Khóa học này đã tồn tại!"
            )
        }
        const description = data.description ?? "";
        const price = data.price;
        const level = data.level ?? "beginner";
        const estimated_duration_hours = data.estimated_duration_hours ?? 0.00;
        const language = data.language ?? "en-us";
        const thumbnail_url = data.thumbnail_url ?? null;
        const status = "pending";
        const categories = data.categoryIds ?? []; // Ở dưới dạng [1,3]
        const modules = data.modules ?? [];
        // const lessons = data.lessons ?? [];
        try {
            const newCourse = await prisma.courses.create({
                data: {
                    instructor_id: instructor_id,
                    title: title,
                    description: description,
                    price: price,
                    level: level,
                    estimated_duration_hours: estimated_duration_hours,
                    language: language,
                    thumbnail_url: thumbnail_url,
                    status: status,
                    course_categories: {
                        create: categories.map((catId) => ({
                            categories: {
                                connect: { category_id: catId }
                            }
                        }))
                    },
                    modules: {
                        create: modules.map((mod) => ({
                            title: mod.title,
                            order_index: mod.orderIndex,
                            
                            lessons: {
                                create: mod.lessons.map((lesson) => ({
                                    title: lesson.title,
                                    estimated_duration_hours: lesson.estimatedDurationHours,
                                    order_index: lesson.orderIndex
                                }))
                            }
                        }))
                    }
                },
                include: {
                    course_categories: {
                        include: {
                            categories: true
                        }
                    },
                    modules: {
                        include: {
                            lessons: true
                        }
                    }
                }
            })

            return handleSuccessResponse(201, "Tạo khóa học thành công", newCourse);
        } catch (error) {
            throw new InternalServerError(
                "Xảy ra lỗi server: " + error.message
            )
        }
    }

    async getCourseById(req, res) {
        // Lấy id từ param
        const courseId = req.params.courseId;
        const userId = req.user.user_id;
        const instructor = await prisma.instructors.findUnique({
            where: {
                user_id: userId
            },
            select: {
                user_id: true
            }
        });

        if(!instructor) {
            throw new BadRequestError(
                "Không tìm thấy giảng viên tương ứng!"
            )
        };

        const course = await prisma.courses.findFirst({
            where: {
                course_id: parseInt(courseId),
                instructor_id: instructor.user_id
            },
            select: {
                course_id: true,
                instructor_id: true,
                title: true,
                description: true,
                price: true,
                level: true,
                is_free: true,
                thumbnail_url: true,
                estimated_duration_hours: true,
                status: true,
                course_categories: {
                    select: {
                        categories: {
                            select: {
                                category_name: true
                            }
                        }
                    }
                },
                modules: {
                    select: {
                        module_id: true,
                        title: true,
                        order_index: true,
                        content_type: true,
                        content_url: true,
                        lessons: {
                            select: {
                                lesson_id: true,
                                title: true,
                                description: true,
                                order_index: true,
                                estimated_duration_hours: true
                            }
                        }
                    }
                }
            }
        });

        if(!course) {
            throw new BadRequestError(
                "Không tìm thấy khóa học tương ứng hoặc khóa học không thuộc giảng viên!"
            )
        }
        const finalCourse = {
            ...course,
            category_name: course.course_categories?.[0]?.categories?.category_name || "Chưa phân loại",
            course_categories: undefined
        }

        return handleSuccessResponse(200, "Lấy khóa học thành công", finalCourse);
    }

    async updateCourseById(req,res) {
        // Get CourseId from params
        console.log("This update a course by its id");
    }

    async deleteCourseById(req, res) {
        // Get CourseId from params
        console.log("This delete a course by its id");
        try {
            const instructorId = req.user.user_id;
            const courseId = req.params.courseId;

            const isValidCourse = await prisma.courses.findUnique({
                where: {
                    course_id: Number(courseId),
                    instructor_id: Number(instructorId)
                }
            });

            if(!isValidCourse) {
                throw new BadRequestError(
                    "Không tìm thấy khóa học tương ứng hoặc bạn không sở hữu khóa học này!"
                )
            };

            const result = await prisma.$transaction(async (tx) => {
                await tx.enrollments.deleteMany({
                    where: {
                        course_id: Number(courseId)
                    }
                });

                const deletedCourse = await tx.courses.delete({
                    where: {
                        course_id: Number(courseId)
                    }
                });

                return deletedCourse;
            });

            return handleSuccessResponse(200, "Xóa khóa học thành công", result);
        } catch (error) {
            console.error(error);
            throw new InternalServerError(
                "Xảy ra lỗi server: " + error.message
            )
        }
    }

    async createModule(req, res) {
        try {
            const courseId = req.params.courseId;
            const data = req.body;
            // const instructorId = req.user.user_id;
            const instructorId = req.user.user_id;
            const title = data.title;
            if(!title) {
                throw new BadRequestError(
                    "Thiếu thông tin khóa học!"
                )
            }

            const course = await prisma.courses.findFirst({
                where: {
                    course_id: parseInt(courseId),
                    instructor_id: instructorId
                },
                select: {
                    course_id: true,
                }
            });

            if(!course) {
                throw new BadRequestError(
                    "Không tìm thấy khóa học tương ứng hoặc không thuộc quyền hạn!"
                )
            };

            const newModule = await prisma.modules.create({
                data: {
                    course_id: courseId,
                    title: title,
                    order_index: data.order_index,
                    content_type: data.content_type,
                    content_url: data.content_url,
                    duration_minutes: 0
                }
            });

            return handleSuccessResponse(201, "Tạo module thành công", newModule);
        } catch(error) {
            console.error(error);
            throw new InternalServerError(
                "Xảy ra lỗi server: " + error.message
            )
        }
    }

    async updateModule(req, res) {
        try {
            const moduleId = req.params.moduleId;
            const data = req.body;
            // const instructorId = req.user.user_id;
            const instructorId = req.user.user_id;
            const title = data.title;

            if(!title) {
                throw new BadRequestError(
                    "Thiếu thông tin khóa học!"
                )
            }

            const existingModule = await prisma.modules.findFirst({
                where: {
                    module_id: parseInt(moduleId),
                    courses: {
                        instructor_id: instructorId
                    }
                }
            });
            
            if(!existingModule) {
                throw new BadRequestError(
                    "Không tìm thấy module tương ứng hoặc module không thuộc quyền hạn"
                )
            }

            //Update:
            const updatedModule = await prisma.modules.update({
                where: {
                    module_id: parseInt(moduleId)
                },
                data: {
                    title: data.title,
                    order_index: data.order_index,
                    content_type: data.content_type,
                    content_url: data.content_url
                }
            });

            return handleSuccessResponse(200, "Cập nhật module thành công", updatedModule);
        } catch (error) {
            console.error(error);
            throw new InternalServerError(
                "Xảy ra lỗi server: " + error.message
            )
        }
    }

    async deleteModule(req, res) {
        try {
            const moduleId = req.params.moduleId;
            // const instructorId = req.user.user_id;
            const instructorId = req.user.user_id;

            // Kiểm tra có đúng là quyền của instructor này không
            const existingModule = await prisma.modules.findFirst({
                where: {
                    module_id: parseInt(moduleId),
                    courses: {
                        instructor_id: instructorId
                    }
                }
            });

            if(!existingModule) {
                throw new BadRequestError(
                    "Không tìm thấy module tương ứng hoặc không thuộc quyền hạn"
                )
            }

            // Xóa khóa học.
            const deletedModule = await prisma.modules.delete({
                where: {
                    module_id: parseInt(moduleId)
                }
            });

            return handleSuccessResponse(200, "Xóa module thành công", deletedModule);
        } catch (error) {
            console.error(error);
            throw new InternalServerError(
                "Xảy ra lỗi server: " + error.message
            )
        }
    }

    async createLesson(req, res) {
        try {
            const moduleId = parseInt(req.params.moduleId);
            // const instructorId = req.user.user_id;
            const instructorId = req.user.user_id;
            const data = req.body;

            const containedModule = await prisma.modules.findFirst({
                where: {
                    module_id: moduleId,
                    courses: {
                        instructor_id: instructorId
                    }
                }
            });

            if(!containedModule) {
                throw new BadRequestError(
                    "Không tìm thấy module hoặc module không thuộc về bạn"
                )
            }

            const newLessons = await prisma.lessons.create({
                data: {
                    module_id: moduleId,
                    title: data.title,
                    description: data.description,
                    order_index: data.order_index,
                    estimated_duration_hours: data.estimated_duration_hours ?? 0.00,
                }
            });

        } catch (error) {
            console.error(error);
            throw new InternalServerError(
                "Xảy ra lỗi server: " + error.message
            )
        }
    }

    async updateLesson(req, res) {
        try {
            const lessonId = parseInt(req.params.lessonId);
            // const instructorId = req.user.user_id;
            const instructorId = req.user.user_id;
            const data = req.body;

            const exsitingLesson = await prisma.lessons.findFirst({
                where: {
                    lesson_id: lessonId,
                    modules: {
                        courses: {
                            instructor_id: instructorId
                        }
                    }
                }
            });

            if(!exsitingLesson) {
                throw new BadRequestError(
                    "Không tìm thấy bài học tương ứng hoặc không thuộc quyền hạn"
                )
            }

            const updatedLesson = await prisma.lessons.update({
                where: {
                    lesson_id: lessonId
                }, 
                data: {
                    title: data.title,
                    description: data.description,
                    order_index: data.order_index,
                    estimated_duration_hours: data.estimated_duration_hours ?? 0.00
                }
            });

            return handleSuccessResponse(200, "Cập nhật bài học thành công", updatedLesson);
        } catch (error) {
            console.error(error);
            throw new InternalServerError(
                "Xảy ra lỗi server: " + error.message
            )
        }
    }

    async deleteLesson(req, res) {
        try {
            const lessonId = parseInt(req.params.lessonId);
            // const instructorId = req.user.user_id;
            const instructorId = req.user.user_id;
            
            const existingLesson = await prisma.lessons.findFirst({
                where: {
                    lesson_id: lessonId,
                    modules: {
                        courses: {
                            instructor_id: instructorId
                        }
                    }
                }
            });

            if(!existingLesson) {
                throw new BadRequestError(
                    "Không tìm thấy bài học tương ứng hoặc không thuộc quyền hạn"
                )
            }

            const deletedLesson = await prisma.lessons.delete({
                where: {
                    lesson_id: lessonId
                }
            });

            return handleSuccessResponse(200, "Xóa bài học thành công", deletedLesson);
        } catch (error) {
            console.error(error);
            throw new InternalServerError(
                "Xảy ra lỗi server: " + error.message
            )
        }
    }

    async getStats(req, res) {
        try {
            console.log("This get courses stats");
            //Return number of course revenue, number of students, reviews
            // const instructorId = req.user.user_id;
            const instructorId = req.user.user_id;
            const courses = await prisma.courses.findMany({
                where: {
                    instructor_id: instructorId
                },
                select: {
                    course_id: true
                }
            });

            const coursesId = courses.map((course) => course.course_id);
            // Find the enrollments where course_id is in coursesId
            const enrollments = await prisma.enrollments.findMany({
                where: {
                    course_id: {
                        in: coursesId
                    }
                }
            });

            const payments = await prisma.payments.findMany({
                where: {
                    course_id: {
                        in: coursesId
                    }
                }
            });

            const reviews = await prisma.reviews.findMany({
                where: {
                    course_id: {
                        in: coursesId
                    }
                }
            })

            const stats = {
                numCourses: coursesId.length,
                numStudents: enrollments.length,
                revenue: payments.filter(p => p.status == "completed").map(p => Number(p.amount)).reduce((sum, current) => sum + current, 0.00),
                numReviews: reviews.length
            }

            return handleSuccessResponse(200, "Lấy thông tin thành công!", stats);
        } catch (error) {
            console.error(error);
            throw new InternalServerError(
                "Xảy ra lỗi server: " + error.message
            )
        }
    }

    async deleteStudent(req, res) {
        //Get Student id from body.
        console.log("This reject student");
        try {
            // const instructorId = parseInt(req.user.user_id);
            const instructorId = req.user.user_id;
            const studentId = parseInt(req.params.studentId);
            const courseId = parseInt(req.params.courseId);

            // Course có thuộc giảng viên không
            const course = await prisma.courses.findFirst({
                where: {
                    course_id: courseId,
                    instructor_id: instructorId
                }
            });
            
            if(!course) {
                throw new BadRequestError(
                    "Không tìm thấy khóa học hoặc khóa học không thuộc về giảng viên!"
                )
            }
            // Tìm xem student có thuộc khóa học nào của instructor id không.
            const isEnrolledStudent = await prisma.enrollments.findFirst({
                where: {
                    student_id: studentId,
                    course_id: courseId
                }
            });

            if(!isEnrolledStudent) {
                throw new BadRequestError(
                    "Học viên không thuộc về bất kỳ khóa học nào của giảng viên."
                )
            }

            const deletedStudent = await prisma.enrollments.delete({
                where: {
                    student_id: studentId,
                    course_id: courseId
                }
            });

            return handleSuccessResponse(200, "Xóa học viên khỏi khóa học thành công", deletedStudent);
        } catch (error) {
            console.error(error);
            throw new InternalServerError(
                "Xảy ra lỗi server: " + error.message
            )
        }

        // Reject the students from the course, delete the enrollments contain student_id

    }

    async getStudents(req, res) {
        // Get all student information in all courses.
        try {
            console.log("This function returns information of students assign in atleast one course");
            const instructorId = parseInt(req.user.user_id);
            // const instructorId = 1;
            const course = await prisma.courses.findMany({
                where: {
                    instructor_id: instructorId
                },
                select: {
                    course_id: true,
                }
            });

            const coursesId = course.map((c) => c.course_id);
            console.log(course);
            console.log(coursesId);
            const students = await prisma.students.findMany({
                where: {
                    enrollments: {
                        some: {
                            course_id: {
                                in: coursesId
                            }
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
                numStudents: students_info.length
            }
            return handleSuccessResponse(200, "Lấy danh sách thông tin các học viên thành công", data);
        } catch(error) {
            console.error(error);
            throw new InternalServerError(
                "Xảy ra lỗi server: " + error.message
            )
        }
    }

    async getStudentByCourse(req, res) {
        // Get all student's information in this course.
        try {
            const instructorId = req.user.user_id;
            //const instructorId = parseInt(req.user.user_id);
            const courseId = parseInt(req.params.courseId);

            const exsitingCourse = await prisma.courses.findFirst({
                where: {
                    course_id: courseId,
                    instructor_id: instructorId
                },
                select: {
                    course_id: true
                }
            });

            if(!exsitingCourse) {
                throw new BadRequestError(
                    "Không tìm thấy khóa học tương ứng hoặc không thuộc quyền hạn"
                )
            }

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
                numStudents: students_info.length
            };
            return handleSuccessResponse(200, "Lấy danh sách học viên thành công", data);
        } catch (error) {
            console.error(error);
            throw new InternalServerError(
                "Xảy ra lỗi server: " + error.message
            )
        }
    }

    async getProfile(req, res) {
        const instructorId = Number(req.user.user_id);

        const instructor = await prisma.instructors.findUnique({
            where: {
                user_id: instructorId
            },
            include: {
                users: true
            }
        });

        if(!instructor) {
            throw new BadRequestError(
                "Không có giảng viên trong hệ thống!"
            )
        }
        const instructorInfo = {
            ...instructor,
            full_name: instructor.users.full_name,
            avatar_url: instructor.users.avatar_url,
            email: instructor.users.email,
            dob: instructor.users.date_of_birth,
            role: instructor.users.role,
            users: undefined
        }
        return handleSuccessResponse(200, "Lấy hồ sơ giảng viên thành công", instructorInfo);
    }

    async updateProfile(req, res) {
        const data = req.body;
        const instructorId = Number(req.user.user_id);

        const instructor = await prisma.instructors.findUnique({
            where: {
                user_id: instructorId
            },
            include: {
                users: true
            }
        });

        if(!instructor) {
            throw new BadRequestError(
                "Không có giảng viên trong hệ thống!"
            )
        }

        const {fullName, dob, avatarUrl, bio, exp_years, expertise} = data;

        const updatedData = {
            full_name: fullName ? fullName : instructor.users.full_name,
            date_of_birth: dob ? new Date(dob) : instructor.users.date_of_birth,
            //YY - MM - DD
            avatar_url: avatarUrl ? avatarUrl : instructor.users.avatar_url,
            instructors: {
                update: {
                    bio: bio ? bio : instructor.bio,
                    exp_years: exp_years ? exp_years : instructor.exp_years,
                    expertise_areas: expertise ? expertise : instructor.expertise_areas
                }
            }
        }

        const updateUser = await prisma.users.update({
            where: {
                user_id: instructorId
            },
            data: updatedData,
            select: {
                user_id: true,
                full_name: true,
                email: true,
                avatar_url: true,
                date_of_birth: true,
                // Lấy lại thông tin student đã update để trả về Client
                instructors: {
                    select: {
                        bio: true,
                        exp_years: true,
                        expertise_areas: true,
                        ranking: true
                    }
                }
            }
        });

        return handleSuccessResponse(200, "Cập nhật hồ sơ thành công", updateUser);
    }
}

export default new instructorService();