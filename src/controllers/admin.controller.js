import adminService from "../service/admin.service.js";

class adminController {
    async getPendingCourses(req, res, next) {
        try {
            const response = await adminService.getPendingCourses();
            return res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    }

    async approveCourse(req, res, next) {
        try {
            const courseId = req.params.courseId;
            const response = await adminService.approveCourse(courseId);
            return res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    }

    async rejectCourse(req, res, next) {
        try {
            const courseId = req.params.courseId;
            const response = await adminService.rejectCourse(courseId);
            return res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    }
}

export default new adminController();