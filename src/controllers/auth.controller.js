// import passport from "../config/passport/passport.js";
import authService from "../service/auth.service.js";

class authController {
    async register(req, res, next) {
        try {
            const response = await authService.register(req, res);
            return res.status(201).json(response);
        } catch (error) {
            next(error);
        }
    }

    async login(req, res, next) {
        try {
            const response = await authService.login(req, res);
            return res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    }

    async logout(req, res, next) {
        try {
            const response = await authService.logout(req, res);
            return res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    }
    //Không cần thực hiện
    // async googleLogin(req, res, next) {
        
    // }
    async googleCallback(req, res, next) {
        //Tạo JWT trả về cho user thôi
        try {
            const user = req.user;

            const token = await authService.generateJWT({
                user_id: user.user_id,
                email: user.email,
                role: user.role,
                name: user.full_name ?? ""
            })

            // Logic điều hướng (Presentation Logic) 
            // Nếu sau này thêm frontend vào thì thêm vào sau
            // const frontendUrl = "http://localhost:3000";
            // return res.redirect(`${frontendUrl}/auth/callback?token=${token}`);
            return res.redirect(`${process.env.FRONTEND_URL}/auth/callback?token=${token}`)
        } catch( error ) {
            next(error);
        }
    }

}

export default new authController();