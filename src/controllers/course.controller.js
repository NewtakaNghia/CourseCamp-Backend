import courseService from "../service/course.service.js";

class courseController {
    async getCourses(req, res, next) {
        try {
            const courses = await courseService.getCourses(req, res);
            return res.status(200).json(courses);
        } catch (error) {
            next(error);
        }
    }

    async getCourseById(req, res, next) {
        try {
            const course = await courseService.getCourseById(req, res);
            return res.status(200).json(course);
        } catch (error) {
            next(error);
        }
    }

    async getReviewByCourseId(req, res, next) {
        try {
            const reviews = await courseService.getCourseReviewById(req, res);
            return res.status(200).json(reviews);
        } catch (error) {
            next(error);
        }
    }

    async getCategories(req, res, next) {
        try {
            const categories = await courseService.getCategories(req, res);
            return res.status(200).json(categories);
        } catch (error) {
            next(error);
        }
    }
}

export default new courseController();