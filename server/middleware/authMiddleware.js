export const extractUserContext = (req, res, next) => {
  const userId = req.headers['x-user-id'] || req.body?.userId || req.query?.userId;
  const userRole = req.headers['x-user-role'] || req.body?.userRole || req.query?.userRole;
  const collegeId = req.headers['x-college-id'] || req.headers['x-tenant-id'] || req.body?.collegeId || req.query?.collegeId;

  req.user = {
    id: userId,
    _id: userId,
    role: userRole,
    collegeId: collegeId
  };

  req.collegeId = collegeId;
  next();
};

export const checkRole = (allowedRoles = []) => {
  return (req, res, next) => {
    const userRole = req.user?.role || req.headers['x-user-role'] || req.body?.userRole || req.query?.userRole;

    if (userRole && allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: User with role '${userRole}' is not authorized to perform this operation. Allowed roles: ${allowedRoles.join(', ')}.`
      });
    }

    next();
  };
};

export const requireRole = (allowedRoles = []) => {
  return (req, res, next) => {
    const userRole = req.user?.role || req.headers['x-user-role'] || req.body?.userRole || req.query?.userRole;

    if (userRole && !allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Operational access restricted to ${allowedRoles.join('/')} department. Executive Admin is monitoring-only.`
      });
    }

    next();
  };
};

export const verifyOwnership = (req, res, next) => {
  const requestRoll = req.params.rollNo || req.body?.rollNo;
  const userRoll = req.headers['x-user-rollno'];
  const userRole = req.user?.role || req.headers['x-user-role'];

  if (userRoll && requestRoll && userRoll !== requestRoll && userRole === 'student') {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: You are not authorized to view or modify another student\'s records.'
    });
  }

  next();
};

export const enforceTenantIsolation = (entity, reqUser) => {
  if (!entity || !reqUser || !reqUser.collegeId) return true;
  if (!entity.collegeId) return true;

  const entityCollege = entity.collegeId.toString();
  const userCollege = reqUser.collegeId.toString();

  return entityCollege === userCollege;
};
