const ownerService = require('../services/ownerService');
const { getIO } = require('../socket')
const validator = require("validator");
const { setRefreshTokenCookie, clearRefreshTokenCookie } = require('../utils/cookieHelper');
const createAccessCodeForOwner = async (req, res) => {
  const { phoneNumber } = req.body;
  if (!phoneNumber) {
    return res.status(400).json({ message: "Phone number required" });
  }
  try {
    const ownerAccessCode = await ownerService.createAccessCodeOwner(phoneNumber);
    res.status(201).json(ownerAccessCode);
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ message: err.message });
    }
    console.error("Create access code Error: ", err);
    res.status(500).json({ message: "Failed to send code" });
  }
};

const validateAccessCodeForOwner = async (req, res) => {
  const { phoneNumber, accessCode } = req.body;
  if (!phoneNumber || !accessCode) {
    return res.status(400).json({ message: "Missing some input" });
  }
  try {
    const isAccess = await ownerService.validateAccessCodeOwner(phoneNumber, accessCode);
    console.log(isAccess)
    setRefreshTokenCookie(res, isAccess.refreshToken, 'owner')
    res.json({ success: true, accessToken: isAccess.accessToken });
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ message: err.message });
    }
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

const getNewAccessTokenByRefreshToken = async (req, res) => {
  const refreshToken = req.cookies['owner_refresh_token']
  if (!refreshToken) {
    return res.status(401).json({ message: "No refresh token" })
  }
  try {
    const result = await ownerService.getNewAccessTokenByRefreshToken(refreshToken)
    setRefreshTokenCookie(res, result.refreshToken, 'owner')
    res.json({ success: true, accessToken: result.accessToken })
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ message: err.message });
    }
    return res.status(401).json({ message: "Invalid refresh token" })
  }
}

const OwnerlistEmployees = async (req, res) => {
  try {
    const getAllEmployee = await ownerService.ownerGetAllEmployee();
    res.json(getAllEmployee);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch employees" });
  }
};

const OwnerGetEmployeeById = async (req, res) => {
  try{
    const employee = await ownerService.ownerGetEmployeeById(req.params.id)
    res.json(employee)
  }catch(err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch employees" });
  }
}

const createEmployeeByOwner = async (req, res) => {
  const { name, email, department, phone, role } = req.body;
  if (!name || !department || !email || !phone || !role) {
    return res.status(400).json({ message: "Missing some fields" });
  }
  if (!validator.isEmail(email)) {
    return res.status(400).json({ message: "Email is not valid" });
  }
  try {
    const createdEmployee = await ownerService.createEmployeeByOwner(name, email, department, phone, role);
    res.status(201).json(createdEmployee);
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ message: err.message });
    }
    console.error("Error in create employe owner: ", err);
    res.status(500).json({ message: "Failed to create employee" });
  }
};

const updateEmployeeByOwner = async (req, res) => {
  const { name, email, department, phone, role } = req.body;
  try {
    const updatedEmployee = await ownerService.updateEmployeeByOwner(req.params.id, name, email, department, phone, role);
    res.json(updatedEmployee);
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ message: err.message });
    }
    console.log(err);
    res.status(500).json({ message: "Failed to update" });
  }
};

const deleteEmployeeByOwner = async (req, res) => {
  try {
    const deleteEmployee = await ownerService.OwnerdeleteEmployee(req.params.id);

    const io = getIO()
    io.to(`employee_${req.params.id}`).emit('account_deleted')
    res.json(deleteEmployee);
  } catch (error) {
    console.log("delete erorr: ", error);
    res.status(500).json({ message: "Failed to delete" });
  }
};

const setEmployeeSchedule = async (req, res) => {
  const { schedule } = req.body;
  try {
    const employeeSchedule = await ownerService.setEmployeeSchedule(req.params.id, schedule);
    const io = getIO();
    io.to(`employee_${req.params.id}`).emit('schedule_updated', employeeSchedule.schedule);
    res.json(employeeSchedule);
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ message: err.message });
    }
    console.error(err);
    res.status(500).json({ message: "Failed to set schedule" });
  }
};
const logoutOwner = (req,res) => {
  clearRefreshTokenCookie(res, 'owner')
  res.json({ success: true })
}

module.exports = {
  createAccessCodeForOwner,
  validateAccessCodeForOwner,
  OwnerlistEmployees,
  createEmployeeByOwner,
  logoutOwner,
  updateEmployeeByOwner,
  deleteEmployeeByOwner,
  setEmployeeSchedule,
  getNewAccessTokenByRefreshToken,
  OwnerGetEmployeeById
};