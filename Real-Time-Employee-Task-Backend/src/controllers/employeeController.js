const employeeService = require('../services/employeeService');

const setupAccount = async (req, res) => {
  try {
    const { employeeId, password } = req.body;
    const setupAccount = await employeeService.setupAccount(employeeId, password);
    res.json(setupAccount);
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ message: err.message });
    }
    console.log(err);
    res.status(500).json({ message: "Setup is error in backend" });
  }
};

const loginEmail = async (req, res) => {
  try {
    const { email } = req.body;
    const loginEmail = await employeeService.loginEmail(email);
    res.json(loginEmail);
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ message: err.message });
    }
    console.error(err);
    res.status(500).json({ message: "Login email in backend failed" });
  }
};

const loginWithPassword = async (req, res) => {
  const { email, password } = req.body;
  console.log(email, password)
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password required" });
  }
  try {
    const result = await employeeService.loginWithPassword(email, password);
    res.json(result);
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ message: err.message });
    }
    console.error(err);
    res.status(500).json({ message: "Login failed" });
  }
};

const validateAccessCode = async (req, res) => {
  try {
    const { email, accessCode } = req.body;
    const checkValidateAccessCode = await employeeService.validateAccessCode(email, accessCode);
    res.json(checkValidateAccessCode);
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ message: err.message });
    }
    console.log(err);
    res.status(500).json({ message: "Can't validate access code" });
  }
};

const getProfile = async (req, res) => {
  try {
    const employeeProfile = await employeeService.getProfile(req.user.id);
    res.json(employeeProfile);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Can not get employee profile" });
  }
};

const updateProfile = async (req, res) => {
  const { name, phone, email } = req.body;

  try {
    const updatedProfile = await employeeService.updateProfile(req.user.id, name, phone, email);
    res.json(updatedProfile);
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ message: err.message });
    }
    console.error(err);
    res.status(500).json({ message: "Can't updated the profile for employee" });
  }
};

module.exports = {
  setupAccount,
  loginEmail,
  validateAccessCode,
  loginWithPassword,
  getProfile,
  updateProfile,
};
