const employeeService = require('../services/employeeService');
const { setRefreshTokenCookie, clearRefreshTokenCookie } = require('../utils/cookieHelper');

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

const checkSetupExpire = async (req, res) => {
  try {
    const checkExpire = await employeeService.checkExpireLink(req.params.id)
    res.json(checkExpire)
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ message: err.message });
    }
    res.status(500).json({ message: "Server error" })
  }
}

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

const getNewAccessTokenByRefreshToken = async (req, res) => {
  const refreshToken = req.cookies['employee_refresh_token']
  if (!refreshToken) {
    return res.status(401).json({ message: "No refresh token" })
  }
  try {
    const result = await employeeService.getNewAccessTokenByRefreshToken(refreshToken)
    setRefreshTokenCookie(res, result.refreshToken, 'employee')
    res.json({ success: true, accessToken: result.accessToken })
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ message: err.message });
    }
    return res.status(401).json({ message: "Invalid refresh token" })
  }
}

const loginWithPassword = async (req, res) => {
  const { email, password } = req.body;
  console.log(email, password)
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password required" });
  }
  try {
    const result = await employeeService.loginWithPassword(email, password);
    setRefreshTokenCookie(res, result.refreshToken, 'employee')
    res.json({ success: true, accessToken: result.accessToken });
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ message: err.message });
    }
    console.error(err);
    res.status(500).json({ message: "Login failed" });
  }
};

const logoutEmployee = (req, res) => {
  clearRefreshTokenCookie(res, 'employee')
  res.json({ success: true })
}

const validateAccessCode = async (req, res) => {
  try {
    const { email, accessCode } = req.body;
    const checkValidateAccessCode = await employeeService.validateAccessCode(email, accessCode);
    setRefreshTokenCookie(res, checkValidateAccessCode.refreshToken, 'employee')
    res.json({ success: true, accessToken: checkValidateAccessCode.accessToken });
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
  if (!name || !phone || !email) {
    return res.status(400).json({ message: "Missing fields" });
  }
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
  checkSetupExpire,
  loginEmail,
  validateAccessCode,
  getNewAccessTokenByRefreshToken,
  loginWithPassword,
  logoutEmployee,
  getProfile,
  updateProfile,
};
