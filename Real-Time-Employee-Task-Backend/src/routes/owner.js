const router = require("express").Router();
const { verifyToken, ownerOnly } = require("../middleware/auth");
const {
  createAccessCodeForOwner,
  validateAccessCodeForOwner,
  OwnerlistEmployees,
  createEmployeeByOwner,
  updateEmployeeByOwner,
  deleteEmployeeByOwner,
  setEmployeeSchedule,
  OwnerGetEmployeeById,
  logoutOwner,
  getNewAccessTokenByRefreshToken
} = require("../controllers/ownerController");
const { getEmployeeTasks } = require("../controllers/taskController")
const { createTaskForEmployee } = require("../controllers/taskController");
router.post("/create-access-code", createAccessCodeForOwner);
router.post("/validate-access-code", validateAccessCodeForOwner);
router.post("/logout", logoutOwner)
router.post('/refresh-token', getNewAccessTokenByRefreshToken)
router.get("/employees", verifyToken, ownerOnly, OwnerlistEmployees);
router.get("/employees/:id", verifyToken, ownerOnly, OwnerGetEmployeeById);
router.post("/employees", verifyToken, ownerOnly, createEmployeeByOwner);
router.put('/employees/:id/schedule', verifyToken, ownerOnly, setEmployeeSchedule);
router.get('/employees/:id/tasks', verifyToken, ownerOnly, getEmployeeTasks)
router.put("/employees/:id", verifyToken, ownerOnly, updateEmployeeByOwner);
router.delete("/employees/:id", verifyToken, ownerOnly, deleteEmployeeByOwner);
router.post("/tasks", verifyToken, ownerOnly, createTaskForEmployee);

module.exports = router;
