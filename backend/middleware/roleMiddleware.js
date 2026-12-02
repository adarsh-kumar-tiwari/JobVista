const roleMiddleware = (...allowedRoles) => {
  return (req, res, next) => {
    // Check authentication
    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required"
      });
    }

    // Check role configuration
    if (
      allowedRoles.length === 0 ||
      !allowedRoles.every(role =>
        ["jobseeker", "recruiter", "admin"].includes(role)
      )
    ) {
      return res.status(500).json({
        message: "Invalid role configuration"
      });
    }

    // Check user permission
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "You are not authorized to perform this action"
      });
    }

    next();
  };
};

module.exports = roleMiddleware;
