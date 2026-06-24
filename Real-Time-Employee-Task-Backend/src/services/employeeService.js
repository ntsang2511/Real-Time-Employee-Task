const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { db } = require('./firebaseService');
const { sendOTPEmail } = require('./emailService');
const createError = require('../utils/createError');
const generateTokens = require('../utils/generatedToken');
const setupAccount = async (employeeId, password) => {
  const getEmployeeById = await db.collection("employees").doc(employeeId).get();
  if (!getEmployeeById.exists) {
    throw createError(400, "Employee not found");
  }
  if (getEmployeeById.data().isSetup) {
    throw createError(400, "Employee has been exist");
  }
  if(Date.now() > getEmployeeById.data().setupExpiresAt) {
    throw createError(410, "setup link has expired")
  }
  const hashedPassword = await bcrypt.hash(password, 10);

  await db.collection("employees").doc(employeeId).update({
    password: hashedPassword,
    isSetup: true,
  });
  return { success: true };
};

const checkExpireLink = async (employeeId) => {
  const doc = await db.collection("employees").doc(employeeId).get()
  if (!doc.exists) throw createError(404, "Employee not found");
  if (doc.data().isSetup) throw createError(404, "Employe already set up");
  if (Date.now() > doc.data().setupExpiresAt) {
    throw createError(410, "setup link has expired")
  }
  return { success: true };
}

const getNewAccessTokenByRefreshToken = async (refreshToken) => {
  const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET)
  const doc = await db.collection("employees").doc(decoded.id).get()
  if (!doc.exists) throw createError(401, "Employee Not found")
  const { accessToken, refreshToken: newRefreshToken } = generateTokens({
    id: decoded.id, email: decoded.email, role: "employee"
  })

  return { success: true, accessToken, refreshToken: newRefreshToken }
}

const loginEmail = async (email) => {
  const checkEmployeeByEmail = await db
    .collection("employees")
    .where("email", "==", email)
    .limit(1)
    .get();
  if (checkEmployeeByEmail.empty) {
    throw createError(404, "Email not found");
  }
  const employee = checkEmployeeByEmail.docs[0];

  if (!employee.data().isSetup) {
    throw createError(400, "Account not setup yet");
  }
  const accessCode = Math.floor(100000 + Math.random() * 900000).toString();
  await db.collection("employees").doc(employee.id).update({ accessCode: accessCode });
  await sendOTPEmail(email, accessCode);

  return { success: true };
};

const loginWithPassword = async (email, password) => {
  const checkEmployeeByEmail = await db.collection("employees").where("email", "==", email).limit(1).get()
  if (checkEmployeeByEmail.empty) {
    throw createError(404, "Email not found");
  }
  const employee = checkEmployeeByEmail.docs[0];
  if (!employee.data().isSetup) {
    throw createError(400, "Account not set up yet");
  }
  const checkPassword = await bcrypt.compare(password, employee.data().password);
  if (!checkPassword) {
    throw createError(401, "Incorrect password");
  }
  const { accessToken, refreshToken } = generateTokens({
    id: employee.id, email, role: "employee"
  })
  return { success: true, accessToken, refreshToken };
}

const validateAccessCode = async (email, accessCode) => {
  const checkEmployeeByEmail = await db
    .collection("employees")
    .where("email", "==", email)
    .limit(1)
    .get();

  if (checkEmployeeByEmail.empty) {
    throw createError(404, "Email not found");
  }

  const employee = checkEmployeeByEmail.docs[0];
  if (data.accessCode !== accessCode) {
    throw createError(400, "Not matching access code");
  }
  await db.collection("employees").doc(employee.id).update({ accessCode: "" });
  const { accessToken, refreshToken } = generateTokens({
    id: employee.id, email, role: "employee"
  })
  return { success: true, accessToken, refreshToken };
};

const getProfile = async (userId) => {
  const getProfileByUserId = await db.collection("employees").doc(userId).get();
  return { id: getProfileByUserId.id, ...getProfileByUserId.data() };
};

const updateProfile = async (userId, name, phone, email) => {
  if (email) {
    const checkDuplicate = await db.collection("employees")
      .where("email", "==", email)
      .limit(1)
      .get();

    if (!checkDuplicate.empty && checkDuplicate.docs[0].id !== userId) {
      throw createError(409, "This email is already used by another employee");
    }
  }
  const updateData = { name, phone, email };
  await db.collection("employees").doc(userId).update(updateData);
  return { success: true };
};

module.exports = {
  setupAccount,
  loginEmail,
  validateAccessCode,
  getProfile,
  getNewAccessTokenByRefreshToken,
  updateProfile,
  loginWithPassword,
  checkExpireLink
};
