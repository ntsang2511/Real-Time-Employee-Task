const jwt = require('jsonwebtoken');
const { db } = require('./firebaseService');
const { sendSMS } = require('./smsService');
const { sendSetupEmail } = require('./emailService');
const createError = require('../utils/createError')
const createAccessCodeOwner = async (phoneNumber) => {
  const acccessCode = Math.floor(100000 + Math.random() * 900000).toString();
  const getOwnerByPhone = db.collection("owners").doc(phoneNumber)
  const checkOwner = await getOwnerByPhone.get()
  if(checkOwner.exists && checkOwner.data().updatedAt) {
    const timeLeft = Date.now() - checkOwner.data().updatedAt;
    if (timeLeft < 60000) {
      throw createError(429, "Please wait new access code")
    }
  }
  await db.collection("owners")
    .doc(phoneNumber)
    .set({ accessCode: acccessCode, updatedAt: Date.now() }, { merge: true });
  await sendSMS(phoneNumber, `Your access code: ${acccessCode}`);
  return { success: true };
};

const validateAccessCodeOwner = async (phoneNumber, accessCode) => {
  const getOwnerByPhone = await db.collection("owners").doc(phoneNumber).get();
  if (!getOwnerByPhone.exists || getOwnerByPhone.data().accessCode !== accessCode) {
    throw createError(400, "Access code not matching")
  }
  const isExpire = Date.now() - getOwnerByPhone.data().updatedAt > 5 * 60 * 1000
  if(isExpire) {
    throw createError(400, "Access code is expire, please enter new code")
  }
  await db.collection("owners").doc(phoneNumber).update({ accessCode: "" });

  const token = jwt.sign(
    { phoneNumber, role: "owner" },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );
  return { success: true, token };
};

const ownerGetAllEmployee = async () => {
  const getEmployee = await db.collection("employees").get();
  return getEmployee.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

const ownerGetEmployeeById = async (employeeId) => {
  const getEmployeeId = await db.collection("employees").doc(employeeId).get()
  return getEmployeeId.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

const createEmployeeByOwner = async (name, email, department, phone, role) => {
  const isExistEmail = await db.collection("employees").where("email", '==', email).limit(1).get()
  if(!isExistEmail.empty) {
    throw createError(409, "This email have been use by another employee")
  }
  const createdEmployee = await db.collection("employees").add({
    name,
    email: email.toLowerCase(),
    department,
    phone,
    role: role || 'Employee',
    isSetup: false,
    createdAt: Date.now(),
  });
  const setupLink = `${process.env.CLIENT_URL}/employee/setup?token=${createdEmployee.id}`;
  await sendSetupEmail(email, setupLink);
  return { success: true, employeeId: createdEmployee.id };
};
const updateEmployeeByOwner = async (id, name, email, department, phone, role) => {
  const getEmployeeById = await db.collection('employees').doc(id).get()
  if(!getEmployeeById.exists) {
    throw createError(404, "Not found employee")
  }
  if (getEmployeeById.data().isSetup && email !== getEmployeeById.data().email) {
    throw createError(400, "Can not change your email when already setup account")
  }
  await db
    .collection("employees")
    .doc(id)
    .update({ name, email, department, phone, role });
  return { success: true };
};

const OwnerdeleteEmployee = async (id) => {
  await db.collection("employees").doc(id).delete();
  return { success: true };
};
const setEmployeeSchedule = async (id, schedule) => {
  const getEmployeeById = await db.collection("employees").doc(id).get();
  const activeDays = Object.entries(schedule).filter(([, value]) => value.active);
  if (!getEmployeeById.exists) {
    throw createError(404, "Not found employee");
  }
  if (activeDays.length === 0) {
    throw createError(400, "Please select one work day");
  }
  for (const day of activeDays) {
    const dayName = day[0];
    const dayValue = day[1];

    if (!dayValue.startTime || !dayValue.endTime) {
      throw createError(400, `Missing start or end time for ${dayName}`);
    }

    if (dayValue.startTime >= dayValue.endTime) {
      throw createError(400, `Start time must be before end time for ${dayName}`);
    }
  }
  await db.collection("employees").doc(id).update({ schedule });
  return { success: true, schedule };
};

module.exports = {
  createAccessCodeOwner,
  validateAccessCodeOwner,
  ownerGetAllEmployee,
  createEmployeeByOwner,
  updateEmployeeByOwner,
  OwnerdeleteEmployee,
  ownerGetEmployeeById,
  setEmployeeSchedule
};
