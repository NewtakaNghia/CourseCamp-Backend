import { BadRequestError } from "../helper/handleError.js";
import paymentService from "../service/payment.service.js";

class paymentController {
    async createPaymentUrl(req, res, next) {
        try {
            const studentId = Number(req.user.user_id);
            if(!req.body.courseId || !req.body.price) {
                throw new BadRequestError(
                    "Thiếu thông tin khóa học và giá!"
                )
            }
            const courseId = Number(req.body.courseId);
            const price = Number(req.body.price);
            const ipAddr = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
            const url = await paymentService.createPaymentUrl(studentId, {courseId, price, ipAddr});
            return res.status(201).json(url);
        } catch (error) {
            next(error);
        }
    }

    async vnpayReturn(req, res, next) {
        try {
            const vnp_Params = req.query;
            const result = await paymentService.handleVnpayReturn(vnp_Params);

            const frontend_url = process.env.FRONTEND_URL;

            if (result.RspCode === "00") {
                // return res.status(200).json("Thanh toán khóa học thành công");
                return res.redirect(`${frontend_url}/course/${result.courseId}?status=success&code=${result.RspCode}`);
            } else {
                return res.redirect(`${frontend_url}/course/${result.courseId}?status=failed&code=${result.RspCode}`);
            }
        } catch (error) {
            console.error(error);
            return res.redirect(`${frontend_url}/my-courses?status=error`);
        }
    }

    // async vnpayReturn(req, res, next) {
    //     if(vnp_Params['vnp_ResponseCode'] == '00') {
    //         // Redirect về trang thành công.
    //         res.redirect('')
    //     } else {
    //         res.redirect('')
    //     }
    // }
}

export default new paymentController();