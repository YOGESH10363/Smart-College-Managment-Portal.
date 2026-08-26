/**
 * Tenant Helper Utilities for Multi-College Data Isolation
 */

export const getTenantFilter = (req, baseFilter = {}) => {
  const collegeId = req.headers?.['x-college-id'] || req.headers?.['x-tenant-id'] || req.query?.collegeId || req.body?.collegeId || req.user?.collegeId;
  
  if (collegeId) {
    return { ...baseFilter, collegeId: collegeId };
  }
  return baseFilter;
};

export const extractCollegeId = (req) => {
  return req.headers?.['x-college-id'] || req.headers?.['x-tenant-id'] || req.query?.collegeId || req.body?.collegeId || req.user?.collegeId || null;
};

export const verifyTenantAccess = (entity, req, res) => {
  const userCollegeId = extractCollegeId(req);
  if (!entity || !userCollegeId || !entity.collegeId) return true;

  if (entity.collegeId.toString() !== userCollegeId.toString()) {
    res.status(403).json({
      success: false,
      message: 'Forbidden: Cross-college tenant data access denied.'
    });
    return false;
  }
  return true;
};
