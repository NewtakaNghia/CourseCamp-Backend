import prisma from "../config/prisma/prisma.init.js";
import { BadRequestError } from "../helper/handleError.js";
import { handleErrorResponse, handleSuccessResponse } from "../helper/handleResponse.js";

class studentService {
    async getCourses(studentId) {
        console.log("this function return all course of this student");
        // const studentId = req.user.user_id;
        const student = await prisma.students.findUnique({
            where: {
                user_id: studentId
            },
            select: {
                user_id: true
            }
        });

        if(!student) {
            throw new BadRequestError(
                "Không tìm thấy học viên tương ứng hoặc không phải là học viên!"
            )
        }

        console.log("Ok");
        const myEnrollments = await prisma.enrollments.findMany({
            where: { student_id: studentId },
            include: {
                courses: {
                    include: {
                        instructors: {
                            include: { users: { select: { full_name: true } } }
                        }
                    }
                }
            }
        });

        const formattedCourses = myEnrollments.map((enrollment) => {
            return {
                ...enrollment,
                courses: {
                    ...enrollment.courses,
                    // Dùng Optional Chaining (?.) để tránh crash nếu null
                    instructor_name: enrollment.courses?.instructors?.users?.full_name || "Chưa cập nhật",
                    instructors: undefined
                }
            };
        });
        
        return handleSuccessResponse(200, "Lấy danh sách khóa học thành công", formattedCourses);
    }

    async updateProgress(studentId, data) {
        const {courseId, lessonId, isCompleted} = data;
        const isValidLessons = await prisma.lessons.findFirst({
            where: {
                lesson_id: Number(lessonId),
                modules: {
                    course_id: Number(courseId)
                }
            }
        });
        
        if(!isValidLessons) {
            throw new BadRequestError(
                "Khóa học không tồn tại lessonId này!"
            )
        }

        const enrollment = await prisma.enrollments.findUnique({
            where: {
                student_id_course_id: {
                    student_id: Number(studentId),
                    course_id: Number(courseId)
                }
            }
        });

        if(!enrollment) {
            throw new BadRequestError(
                "Bạn chưa ghi danh vào khóa học này!"
            )
        }

        const currProgress = enrollment.lesson_progress || {};

        currProgress[String(lessonId)] = isCompleted;

        const updateEnrollments = await prisma.enrollments.update({
            where: {
                student_id_course_id: {
                    student_id: Number(studentId),
                    course_id: Number(courseId)
                }
            },
            data: {
                lesson_progress: currProgress
            },
            select: {
                lesson_progress: true,
                enrollment_id: true
            }
        });

        return handleSuccessResponse(200, "Cập nhật tiến độ thành công", updateEnrollments);
    }

    async reviewCourse(studentId, data) {
        const { courseId, rating, comment } = data;
        // Kiểm tra học viên có thuộc khóa học này không.
        const isValidEnrollment = await prisma.enrollments.findUnique({
            where: {
                student_id_course_id: {
                    student_id: Number(studentId),
                    course_id: Number(courseId)
                }
            }
        });

        if(!isValidEnrollment) {
            throw new BadRequestError(
                "Bạn không thể đánh giá do không thuộc khóa học này!"
            )
        }
        const existingReview = await prisma.reviews.findFirst({
            where: {
                student_id: Number(studentId),
                course_id: Number(courseId)
            }
        });
        if(existingReview) {
            throw new BadRequestError(
                "Bạn đã đánh giá khóa học này rồi!"
            )
        }
        const newReview = await prisma.reviews.create({
            data: {
                student_id: Number(studentId),
                course_id: Number(courseId),
                rating: Number(rating),
                comment: comment
            }
        });

        return handleSuccessResponse(201, "Đánh giá khóa học thành công", newReview);
    }

    async createEnrollment(studentId, data) {
        console.log("Tạo enrollment thành công!");
        const { courseId } = data;
        const isValidCourse = await prisma.courses.findUnique({
            where: {
                course_id: Number(courseId),
                status: "published"
            }
        });

        if(!isValidCourse) {
            throw new BadRequestError(
                "Khóa học này không tồn tại hoặc đang được mở!"
            )
        }

        const exsitingEnrollment = await prisma.enrollments.findUnique({
            where: {
                student_id_course_id: {
                    student_id: Number(studentId),
                    course_id: Number(courseId)
                }
            }
        });
        
        if(exsitingEnrollment) {
            throw new BadRequestError(
                "Bạn đã đăng ký khóa học này rồi!"
            )
        }

        const allLessons = await prisma.lessons.findMany({
            where: {
                modules: {
                    course_id: Number(courseId)
                }
            },
            select: {
                lesson_id: true,
                order_index: true
            }
        });

        const initialProgress = {};

        allLessons.forEach((lesson) => {
            initialProgress[String(lesson.lesson_id)] = false;
        })

        const newEnrollment = await prisma.enrollments.create({
            data: {
                student_id: Number(studentId),
                course_id: Number(courseId),
                lesson_progress: initialProgress,
                enrolled_at: new Date()
            }
        });

        return handleSuccessResponse(201, "Đăng ký khóa học thành công", newEnrollment);
    }

    async updateProfile(studentId, data) {
        const student = await prisma.students.findUnique({
            where: {
                user_id: studentId
            },
            include: {
                users: true
            }
        });

        if(!student) {
            throw new BadRequestError(
                "Không có học viên trong hệ thống!"
            )
        }

        const {fullName, dob, avatarUrl, bio, interests, skills} = data;

        const updatedData = {
            full_name: fullName ? fullName : student.users.full_name,
            date_of_birth: dob ? new Date(dob) : student.users.date_of_birth,
            //YY - MM - DD
            avatar_url: avatarUrl ? avatarUrl : student.users.avatar_url,
            students: {
                update: {
                    bio: bio ? bio : student.bio,
                    interests : interests ? interests : student.interests,
                    skills: skills ? skills : student.skills
                }
            }
        }

        const updateUser = await prisma.users.update({
            where: {
                user_id: studentId
            },
            data: updatedData,
            select: {
                user_id: true,
                full_name: true,
                email: true,
                avatar_url: true,
                date_of_birth: true,
                // Lấy lại thông tin student đã update để trả về Client
                students: {
                    select: {
                        bio: true,
                        skills: true,
                        interests: true,
                        ranking: true
                    }
                }
            }
        });

        return handleSuccessResponse(201, "Cập nhật hồ sơ thành công", updateUser);
    }

    async getProfile(studentId) {
        const student = await prisma.students.findUnique({
            where: {
                user_id: studentId
            },
            include: {
                users: true
            }
        });

        if(!student) {
            throw new BadRequestError(
                "Không có học viên trong hệ thống!"
            )
        }
        const studentInfo = {
            ...student,
            full_name: student.users.full_name,
            avatar_url: student.users.avatar_url,
            email: student.users.email,
            dob: student.users.date_of_birth,
            role: student.users.role,
            users: undefined
        }
        return handleSuccessResponse(200, "Lấy hồ sơ học viên thành công", studentInfo);
    }
    
    async getEnrollments(studentId, courseId) {
        const isValidCourse = await prisma.courses.findUnique({
            where: {
                course_id: Number(courseId),
                status: "published"
            }
        });

        if(!isValidCourse) {
            throw new BadRequestError(
                "Khóa học này không tồn tại hoặc đang được mở!"
            )
        }

        const enrollment = await prisma.enrollments.findFirst({
            where: {
                student_id: Number(studentId),
                course_id: Number(courseId)
            },
            select: {
                enrollment_id: true,
                lesson_progress: true,
                enrolled_at: true
            }
        });

        return handleSuccessResponse(200, "Lấy danh sách khóa học thành công", enrollment);
    }

    async deleteCourse(studentId, courseId) {
        const isValidCourse = await prisma.courses.findUnique({
            where: {
                course_id: Number(courseId),
                status: "published"
            }
        });

        if(!isValidCourse) {
            throw new BadRequestError(
                "Khóa học này không tồn tại hoặc đang được mở!"
            )
        }

        const studentEnrollment = await prisma.enrollments.findUnique({
            where: {
                student_id_course_id: {
                    student_id: Number(studentId),
                    course_id: Number(courseId)
                }
            }
        });

        if(!studentEnrollment) {
            throw new BadRequestError(
                "Học viên không đăng ký khóa học này!"
            )
        }

        // Xóa enrollment giữa học viên và khóa học, giữ lại payment.
        const deleteEnrollment = await prisma.enrollments.delete({
            where: {
                student_id_course_id: {
                    student_id: Number(studentId),
                    course_id: Number(courseId)
                }
            }
        });

        return handleSuccessResponse(200, "Xóa khóa học thành công", deleteEnrollment);
    }
}

export default new studentService();