import dotenv from "dotenv";
import passport from "passport";
import bcrypt from "bcrypt";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import prisma from "../../config/prisma/prisma.init.js";
dotenv.config();

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "http://localhost:3000/api/auth/google/callback",
      scope: ["email", "profile"],
    },
    async (accessToken, refreshToken, profile, done) => {
      console.log("Google Profile:", profile);
      try {
        // Thêm user vào dtb
        let user = await prisma.users.findFirst({
          where: {
            email: profile._json.email,
          },
        });

        if (!user) {
          const randomPassword = bcrypt.hashSync(crypto.randomUUID(), 10);
          user = await prisma.users.create({
            data: {
              email: profile._json.email,
              full_name:
                profile._json.family_name + " " + profile._json.given_name,
              avatar_url: profile._json.picture,
              password: randomPassword,
              role: "student",
            },
          });

          // Tạo trong student 
          await prisma.students.create({
            data: {
              user_id: user.user_id,
            }
          })
          console.log("New User Google: " + user);
        }

        return done(null, user);
      } catch (error) {
        return done(error, null);
      }
    }
  )
);

export default passport;
