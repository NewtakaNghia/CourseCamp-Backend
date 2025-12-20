import prisma from "../config/prisma/prisma.init.js";
import { config, sortObject } from "../config/vnpay/vnpay.config.js"; 
import querystring from 'qs';
import crypto from 'crypto';
import moment from 'moment';
import { BadRequestError } from "../helper/handleError.js";
import studentService from "../service/student.service.js"
import { handleSuccessResponse } from "../helper/handleResponse.js";

class paymentService {
    async createPaymentUrl(studentId, data) {
        const {courseId, price, ipAddr} = data;
        // Check student da dang ky khoa nay chua:
        const exsitingEnrollment = await prisma.enrollments.findUnique({
            where: {
                student_id_course_id: {
                    student_id: studentId,
                    course_id: courseId
                }
            }
        });

        if(exsitingEnrollment) {
            throw new BadRequestError(
                "Học viên đã đăng ký khóa học này, vui lòng chọn khóa học khác!"
            )
        }

        const existingPayment = await prisma.payments.findFirst({
            where: {
                course_id: courseId,
                student_id: studentId,
                status: 'completed'
            }
        });

        if(existingPayment) {
            throw new BadRequestError(
                "Mỗi học viên chỉ được thanh toán thành công một khóa học"
            )
        }
        // Nếu chưa có thì sẽ tạo payment tương ứng với status là pending đi.
        const newPayment = await prisma.payments.create({
            data: {
                student_id: studentId,
                course_id: courseId,
                amount: price,
                currency: 'VND',
                status: 'pending',
                payment_gateway: 'VNPAY',
                created_at: new Date()
            }
        });

        const date = new Date();
        const createDate = moment(date).format('YYYYMMDDHHmmss');
        const orderId = newPayment.payment_id; // Dùng ID của payment làm mã đơn hàng

        let vnp_Params = {};
        vnp_Params['vnp_Version'] = '2.1.0';
        vnp_Params['vnp_Command'] = 'pay';
        vnp_Params['vnp_TmnCode'] = config.vnp_TmnCode;
        vnp_Params['vnp_Locale'] = 'vn';
        vnp_Params['vnp_CurrCode'] = 'VND';
        vnp_Params['vnp_TxnRef'] = orderId;
        vnp_Params['vnp_OrderInfo'] = `Thanh toan khoa hoc #${courseId}`;
        vnp_Params['vnp_OrderType'] = 'other';
        vnp_Params['vnp_Amount'] = price * 100; // Phải nhân với 100.
        vnp_Params['vnp_ReturnUrl'] = config.vnp_ReturnUrl;
        if (ipAddr === '::1') {
            vnp_Params['vnp_IpAddr'] = '127.0.0.1';
        } else {
            vnp_Params['vnp_IpAddr'] = ipAddr;
        }
        vnp_Params['vnp_CreateDate'] = createDate;

        vnp_Params = sortObject(vnp_Params);
        const signData = querystring.stringify(vnp_Params, { encode: false });
        const hmac = crypto.createHmac("sha512", config.vnp_HashSecret);
        const signed = hmac.update(new Buffer.from(signData, 'utf-8')).digest("hex"); 
        vnp_Params['vnp_SecureHash'] = signed;

        //Tạo ra chuỗi url chứa các thông tin query
        let vnpUrl = config.vnp_Url;
        vnpUrl += '?' + querystring.stringify(vnp_Params, { encode: false });

        return vnpUrl;
    }

    async handleVnpayReturn(vnp_Params_Origin) {
        let vnp_Params = { ...vnp_Params_Origin }; //Shallow copy trước khi sửa xóa.
        const secureHash = vnp_Params['vnp_SecureHash'];
        console.log(secureHash);

        delete vnp_Params['vnp_SecureHash'];
        delete vnp_Params['vnp_SecureHashType'];
        console.log(vnp_Params);
        vnp_Params = sortObject(vnp_Params);
        const signData = querystring.stringify(vnp_Params, { encode: false });
        const hmac = crypto.createHmac("sha512", config.vnp_HashSecret);
        const signed = hmac.update(new Buffer.from(signData, 'utf-8')).digest("hex");
        console.log(secureHash + "\n");
        console.log(signed);
        console.log(secureHash === signed);
        const orderId = vnp_Params['vnp_TxnRef'];
        const rspCode = vnp_Params['vnp_ResponseCode'];

        const payment = await prisma.payments.findUnique({
            where: { payment_id: Number(orderId) }
        });

        if (!payment) return { RspCode: '01', Message: 'Order not found' };

        if(secureHash === signed) {

            const vnpAmount = vnp_Params['vnp_Amount'] / 100;
            if (Number(payment.amount) !== vnpAmount) {
                return { RspCode: '04', Message: 'Amount invalid' };
            }

            if (payment.status === 'completed') {
                return { RspCode: '02', Message: 'Order already confirmed' };
            }

            if (rspCode === "00") {
                // --- THÀNH CÔNG ---
                await prisma.payments.update({
                    where: { payment_id: Number(orderId) },
                    data: { 
                        status: 'completed', 
                        transaction_code: vnp_Params['vnp_TransactionNo'],
                        completed_at: new Date()
                    }
                });

                //  KÍCH HOẠT KHÓA HỌC
                const courseId = payment.course_id;
                await studentService.createEnrollment(payment.student_id, { courseId } );
                
                return { RspCode: '00', Message: 'Confirm Success', courseId: courseId};
            } else {
                // --- THẤT BẠI ---
                await prisma.payments.update({
                    where: { payment_id: Number(orderId) },
                    data: { status: 'failed' }
                });
                return { RspCode: '00', Message: 'Confirm Success', courseId: payment.course_id};
            }
        } else {
            return { RspCode: '97', Message: 'Invalid Checksum', courseId: payment.course_id };
        }
    }
}

export default new paymentService();