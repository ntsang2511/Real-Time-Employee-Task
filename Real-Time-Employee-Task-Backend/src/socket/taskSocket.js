const registerTaskHandlers = (io, socket) => {
  socket.on("join_employee_room", (employeeId) => {
    socket.join(`employee_${employeeId}`);
  });
  socket.on("join_owner_tasks_room", (employeeId) => {
    socket.join(`owner_tasks_${employeeId}`);
  });

  socket.on("leave_owner_tasks_room", (employeeId) => {
    socket.leave(`owner_tasks_${employeeId}`);
  });
};

module.exports = registerTaskHandlers;
