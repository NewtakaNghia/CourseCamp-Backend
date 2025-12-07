import { BadRequestError } from "../helper/handleError.js";
import paymentService from "../service/payment.service.js";

class paymentController {
    async createPaymentUrl(req, res, next) {
        try {
            const studentId = Number(req.user.user_id);
            if(!req.body.courseId || !req.body.courseId) {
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
            console.log(vnp_Params);
            const response = await paymentService.handleVnpayReturn(vnp_Params);
            console.log(response);
            if (response.RspCode === "00") {
                return res.status(200).json("Thanh toán khóa học thành công");
            } else {
                return res.status(400).json("Thanh toán khóa học thất bại!");
            }
        } catch (error) {
            next(error);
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