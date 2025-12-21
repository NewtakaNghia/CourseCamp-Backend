import { BadRequestError } from "../helper/handleError.js";
import studentService from "../service/student.service.js";

class studentController {
    async getCourses(req, res, next) {
        try {
            const studentId = req.user.user_id;
            const response = await studentService.getCourses(studentId);
            return res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    }

    async updateProgress(req, res, next) {
        try {
            const studentId = req.user.user_id;
            const { courseId, lessonId, isCompleted } = req.body;
            if(!courseId || !lessonId || isCompleted === undefined) {
                throw new BadRequestError(
                    "Thiếu thông tin courseId hoặc lessonId"
                )
            }
            const response = await studentService.updateProgress(studentId, { courseId, lessonId, isCompleted });
            return res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    }

    async reviewCourse(req, res, next) {
        try {
            const studentId = req.user.user_id;
            const { courseId, rating, comment } = req.body;

            if(!courseId || !rating || !comment) {
                throw new BadRequestError(
                    "Thiếu thông tin courseId hoặc rating hoặc comment!"
                )
            }

            const response = await studentService.reviewCourse(studentId, { courseId, rating, comment });
            return res.status(201).json(response);
        } catch (error) {
            next(error);
        }
    }

    async createEnrollment(req, res, next) {
        try {
            const studentId = req.user.user_id;
            const { courseId } = req.body;
            if(!courseId) {
                throw new BadRequestError(
                    "Thiếu thông tin courseId!"
                )
            }
            const response = await studentService.createEnrollment(studentId, { courseId });
            return res.status(201).json(response);
        } catch (error) {
            next(error);
        }
    }

    async getProfile(req, res, next) {
        try {
            const studentId = req.user.user_id;
            const response = await studentService.getProfile(studentId);
            return res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    }

    async updateProfile(req, res, next) {
        try {
            const studentId = req.user.user_id;
            const response = await studentService.updateProfile(studentId, req.body);
            return res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    }

    async getEnrollments(req, res, next) {
        try {
            const studentId = req.user.user_id;
            const courseId = req.params.courseId;
            const response = await studentService.getEnrollments(studentId, courseId);
            return res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    }

    async deleteCourse(req, res, next) {
        try {
            const studentId = Number(req.user.user_id);
            const courseId = Number(req.params.courseId);
            const response = await studentService.deleteCourse(studentId, courseId);
            return res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    }
}

export default new studentController();