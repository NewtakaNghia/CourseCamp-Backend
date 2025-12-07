import crypto from 'crypto';
import querystring from 'qs';

// Cấu hình config tĩnh
const vnp_TmnCode = process.env.VNP_TMNCODE;
const vnp_HashSecret = process.env.VNP_HASHSECRET;
const vnp_Url = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";
const vnp_ReturnUrl = "http://localhost:3000/api/payments/vnpay_return";

export const sortObject = (obj) => {
    let sorted = {};
    let str = [];
    let key;
    // B1: Lấy danh sách key của object
    let keys = Object.keys(obj);

    // B2: Sắp xếp key theo thứ tự a-z (VNPAY yêu cầu)
    keys.sort();

    // B3: Duyệt qua từng key đã sắp xếp và gán vào mảng
    keys.forEach((key) => {
        // Encode key và value, thay khoảng trắng bằng dấu +
        str.push(encodeURIComponent(key));
        sorted[key] = encodeURIComponent(obj[key]).replace(/%20/g, "+");
    });

    return sorted;
}

export const config = {
    vnp_TmnCode,
    vnp_HashSecret,
    vnp_Url,
    vnp_ReturnUrl
};