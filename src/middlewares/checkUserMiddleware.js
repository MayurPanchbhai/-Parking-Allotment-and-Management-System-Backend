/** @format */

function checkUserrole(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized: user data missing",
    });
  }

  if (req.user.role !== "admin") {
    console.log(req.user);
    return res.status(403).json({
      success: false,
      message: "Forbidden: admin access required",
      data: req.user.role,
    });
  }

  return next();
}

module.exports = { checkUserrole };
