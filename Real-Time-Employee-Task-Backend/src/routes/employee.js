const router = require("express").Router();
const { verifyToken } = require("../middleware/auth");
const {
  setupAccount,
  loginEmail,
  validateAccessCode,
  getProfile,
  updateProfile,
  loginWithPassword
} = require("../controllers/employeeController");
const { getMyTasks, markDone } = require("../controllers/taskController")
router.post("/setup-account", setupAccount);
router.post("/login-email", loginEmail);
router.post("/login-password", loginWithPassword)
router.post("/validate-access-code", validateAccessCode);
router.get("/profile", verifyToken, getProfile);
router.put("/profile", verifyToken, updateProfile);
router.get("/tasks", verifyToken, getMyTasks);
router.put("/tasks/:id/done", verifyToken, markDone);

module.exports = router;
