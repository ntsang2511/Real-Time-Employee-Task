const registerTaskHandlers = (io, socket) => {
  socket.on("join_employee_room", (employeeId) => {
    socket.join(`employee_${employeeId}`);
  });
};

module.exports = registerTaskHandlers;