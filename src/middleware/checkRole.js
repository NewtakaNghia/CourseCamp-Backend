// src/middlewares/checkRole.js
export const checkRole = (roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Không đủ quyền hạn' });
    }
    next();
  };
};