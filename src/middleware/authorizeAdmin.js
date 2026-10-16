
export const authorizeAdmin = (req, res, next) => {
  const authorizedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const userEmail = req.user?.email?.trim().toLowerCase();

  if (
    !authorizedEmail ||
    !req.user ||
    req.user.role !== "admin" ||
    userEmail !== authorizedEmail
  ) {
    return res.status(403).json({ message: "Access denied" });
  }

  next();
};
