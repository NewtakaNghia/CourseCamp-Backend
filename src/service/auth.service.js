import { BadRequestError } from "../helper/handleError.js";
import prisma from "../config/prisma/prisma.init.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { handleErrorResponse, handleSuccessResponse } from "../helper/handleResponse.js";
class authService {
    
    async generateJWT(data) {
        const payload = {
            user_id: data.user_id,
            email: data.email,
            role: data.role,
            name: data.name
        }

        //Tạo token:
        const token = jwt.sign(payload, process.env.JWT_SECRET, {expiresIn: "12h"});
        return token;
    }

    // POST /auth/register
    async register(req, res) {
        const data = req.body;
        if(!data || !data.email || !data.password || !data.confirmPassword) {
            throw new BadRequestError(
                "Thiếu thông tin đăng ký!"
            )
        }
        const email = data.email.trim();
        const password = data.password.trim();
        const confirmPassword = data.confirmPassword.trim();
        const role = data.role ? data.role.trim() : "student";

        if (password !== confirmPassword) {
            throw new BadRequestError(
                "Mật khẩu không khớp"
            )
        }

        if(!email || !password) {
            throw new BadRequestError(
                "Email và mật khẩu không được để trống"
            )
        }

        const exsitingUser = await prisma.users.findUnique({
            where: {email}
        })

        if(exsitingUser) {
            throw new BadRequestError(
                "Email đã tồn tại!"
            )
        }

        const hashPassword = await bcrypt.hash(password, 10);

        try {
            const result = await prisma.$transaction(async (ts) => {
                const newUser = await ts.users.create({
                    data: {
                        email: email,
                        password: hashPassword,
                        role: role,
                        full_name: ""
                    },

                    select: {
                        user_id: true,
                        email: true,
                        role: true,
                    }
                })

                if(role == "student") {
                    await ts.students.create({
                        data: {
                            user_id: newUser.user_id
                        }
                    })
                } else {
                    await ts.instructors.create({
                        data: {
                            user_id: newUser.user_id
                        }
                    })
                }
                return { newUser };
            })

            return {
                message: "Đăng ký thành công",
                user_id: result.newUser.user_id,
                email: result.newUser.email,
                role: result.newUser.role
            }
        } catch(error) {
            console.error("Lỗi transaction", error);

            if(error.code === "P2002") {
                throw new BadRequestError(
                    "Lỗi ràng buộc dữ liệu"
                )
            } else {
                throw new BadRequestError(
                    "Xảy ra lỗi server: " + error.message
                )
            }
        }
    }

    //POST /auth/login
    async login(req, res) {
        // Login và tạo token cho người dùng:
        const data = req.body;
        const email = data.email.trim();
        const password = data.password.trim();

        if(!email || !password) {
            throw new BadRequestError(
                "Email và mât khẩu không được để trống!"
            )
        }

        const user = await prisma.users.findFirst({
            where: {
                email: email
            }
        })

        if(!user) {
            throw new BadRequestError(
                "Người dùng không tồn tại!"
            )
        }

        const isMatchPassword = await bcrypt.compare(password, user.password);
        if(!isMatchPassword) {
            throw new BadRequestError(
                "Sai mật khẩu!"
            )
        }

        const token = await this.generateJWT({
            user_id: user.user_id,
            email: user.email,
            role: user.role,
            name: user.full_name ?? ""
        })

        console.log(token);
        const resSuccess = handleSuccessResponse(200,"Đăng nhập thành công", {
            token: token,
            user_id: user.user_id,
            email: user.email,
            role: user.role
        })
        return resSuccess;
    }

    //POST /auth/logout: (Nếu có refresh token thì sẽ xóa token trên máy chủ)
    async logout(req, res) {
        return {message: "Đăng xuất thành công"};
    }

    //GET /auth/google: Đăng nhập bằng google (Passport tự redirect rồi)
    // async googleLogin(req, res) {
    //     // passport.authenticate("google");
    // }

    //GET /auth/google/callback: Callback từ google
    // async googleCallback(req, res) {

    // }
}

export default new authService();