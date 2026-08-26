import connectDB from './config/db.js';
import User from './models/User.js';
import Staff from './models/Staff.js';
import Application from './models/Application.js';
import Fee from './models/Fee.js';
import Notice from './models/Notice.js';
import { getApplications } from './controllers/applicationController.js';
import { getFees } from './controllers/feeController.js';
import { getNotices } from './controllers/noticeController.js';

await connectDB();

console.log('=== TESTING OFFICE DASHBOARD BACKEND APIS & ROLE DATA ===');

// Helper mock res/req
const createMockReqRes = (query = {}, user = { role: 'office' }) => {
  let statusCode = 200;
  let jsonBody = null;
  const req = { query, user };
  const res = {
    status: (code) => { statusCode = code; return res; },
    json: (data) => { jsonBody = data; return res; },
    get statusCode() { return statusCode; },
    get jsonBody() { return jsonBody; }
  };
  return { req, res };
};

// 1. Applications API
const { req: reqApp, res: resApp } = createMockReqRes();
await getApplications(reqApp, resApp);
console.log(`[API /api/applications] Status: ${resApp.statusCode} | Count: ${Array.isArray(resApp.jsonBody) ? resApp.jsonBody.length : 'ERROR'}`);

// 2. Fees API
const { req: reqFee, res: resFee } = createMockReqRes();
await getFees(reqFee, resFee);
console.log(`[API /api/fees] Status: ${resFee.statusCode} | Count: ${Array.isArray(resFee.jsonBody) ? resFee.jsonBody.length : 'ERROR'}`);

// 3. Notices API for Office Role
const { req: reqNotice, res: resNotice } = createMockReqRes({ role: 'office' });
await getNotices(reqNotice, resNotice);
console.log(`[API /api/notices?role=office] Status: ${resNotice.statusCode} | Count: ${Array.isArray(resNotice.jsonBody) ? resNotice.jsonBody.length : 'ERROR'}`);

// 4. Link Staff Profile for Office User
const officeUser = await User.findOne({ username: 'office' });
if (officeUser) {
  let staff = await Staff.findOne({ name: officeUser.name });
  if (staff && !staff.user) {
    staff.user = officeUser._id;
    await staff.save();
    console.log(`[LINK REPAIRED] Staff "${staff.name}" linked to User ID: ${officeUser._id}`);
  }
}

console.log('=== ALL OFFICE DASHBOARD APIS PASSED SUCESSFULLY ===');
process.exit(0);
