import jwt from 'jsonwebtoken';
import prisma from '../config/prisma/prisma.init.js';

export const checkAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]; // Bearer TOKEN
    if (!token) {
      return res.status(401).json({ message: 'Không có quyền truy cập' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.users.findUnique({
      where: {user_id: decoded.user_id}
    })

    if (!user) {
      return res.status(401).json({ message: 'User không tồn tại' });
    }

    req.user = user; // Gắn user vào request
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token không hợp lệ' });
  }
};