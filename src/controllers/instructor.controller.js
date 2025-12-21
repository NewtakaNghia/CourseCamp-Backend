import instructorService from "../service/instructor.service.js";
class instructorController {
    async getCourses(req,res, next) {
        try {
            const instructorId = req.user.user_id;
            const response = await instructorService.getCourses(instructorId);
            return res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    } 


    async createCourse(req, res, next) {
        try {
            const response = await instructorService.createCourse(req, res);
            return res.status(201).json(response);
        } catch (error) {
            next(error);
        }
    }
    
    async getCourseById(req, res, next) {
        try {
            const response = await instructorService.getCourseById(req, res);
            return res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    }

    async getCourseById(req, res, next) {
        try {
            const response = await instructorService.getCourseById(req, res);
            return res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    }

    async updateCourseById(req, res, next) {
        try {
            const response = await instructorService.updateCourseById(req, res);
            return res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    }

    async deleteCourseById(req, res, next) {
        try {
            const response = await instructorService.deleteCourseById(req, res);
            return res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    }

    async createModule(req, res, next) {
        try {
            const response = await instructorService.createModule(req, res);
            return res.status(201).json(response);
        } catch (error) {
            next(error);
        }
    }

    async updateModule(req, res, next) {
        try {
            const response = await instructorService.updateModule(req, res);
            return res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    }

    async deleteModule(req, res, next) {
        try {
            const response = await instructorService.deleteModule(req, res);
            return res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    }

    async createLesson(req, res, next) {    
        try {
            const response = await instructorService.createLesson(req, res);
            return res.status(201).json(response);
        } catch (error) {
            next(error);
        }
    }

    async updateLesson(req, res, next) {
        try {
            const response = await instructorService.updateLesson(req, res);
            return res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    }  

    async deleteLesson(req, res, next) {
        try {
            const response = await instructorService.deleteLesson(req, res);
            return res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    }

    async getStats(req, res, next) {
        try {
            const response = await instructorService.getStats(req, res);
            return res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    }

    async deleteStudent(req, res, next) {
        try {
            const response = await instructorService.deleteStudent(req, res);
            return res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    }

    async getStudents(req, res, next) {
        try {
            console.log("Get student info");
            const response = await instructorService.getStudents(req, res);
            return res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    }

    async getStudentByCourse(req, res, next) {
        try {
            const response = await instructorService.getStudentByCourse(req, res);
            return res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    }

    async getProfile(req, res, next) {
        try {
            const response = await instructorService.getProfile(req, res);
            return res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    }

    async updateProfile(req, res, next) {
        try {
            const response = await instructorService.updateProfile(req, res);
            return res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    }

    async deleteCourseById(req, res, next) {
        try {
            const response = await instructorService.deleteCourseById(req, res);
            return res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    }
}

export default new instructorController();