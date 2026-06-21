const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { db } = require('./firebaseService');
const { sendOTPEmail } = require('./emailService');
const createError = require('../utils/createError')
const setupAccount = async (employeeId, password) => {
  const getEmployeeById = await db.collection("employees").doc(employeeId).get();
  if (!getEmployeeById.exists) {
    throw createError(400, "Employee not found");
  }
  if (getEmployeeById.data().isSetup) {
    throw createError(400, "Employee has been exist");
  }
  const hashedPassword = await bcrypt.hash(password, 10);

  await db.collection("employees").doc(employeeId).update({
    password: hashedPassword,
    isSetup: true,
  });
  return { success: true };
};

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
  console.log(email, password)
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

  const token = jwt.sign(
    { id: employee.id, email, role: "employee" },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );
  console.log(token)
  return { success: true, token };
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

  if (employee.data().accessCode !== accessCode) {
    throw createError(400, "Not matching access code");
  }
  await db.collection("employees").doc(employee.id).update({ accessCode: "" });

  const token = jwt.sign(
    { id: employee.id, email, role: "employee" },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );

  return { success: true, token };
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
  updateProfile,
  loginWithPassword
};
