const router = require("express").Router();
const { verifyToken } = require("../middleware/auth");
const {
  setupAccount,
  loginEmail,
  validateAccessCode,
  getProfile,
  updateProfile,
  checkSetupExpire,
  loginWithPassword,
  logoutEmployee,
  getNewAccessTokenByRefreshToken
} = require("../controllers/employeeController");
const { getMyTasks, markDone } = require("../controllers/taskController")
router.post("/setup-account", setupAccount);
router.get('/check-setup/:id', checkSetupExpire)
router.post("/login-email", loginEmail);
router.post("/login-password", loginWithPassword)
router.post("/validate-access-code", validateAccessCode);
router.get("/profile", verifyToken, getProfile);
router.put("/profile", verifyToken, updateProfile);
router.get("/tasks", verifyToken, getMyTasks);
router.post("/logout", logoutEmployee);
router.post("/refresh-token", getNewAccessTokenByRefreshToken)
router.put("/tasks/:id/done", verifyToken, markDone);

module.exports = router;
