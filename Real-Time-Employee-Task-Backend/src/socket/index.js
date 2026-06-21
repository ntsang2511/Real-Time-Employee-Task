const { Server } = require("socket.io");
const registerChatHandlers = require("./chatSocket");
const registerTaskHandlers = require("./taskSocket");

let io;
const initSocket = (server) => {
  io = new Server(server, {
    cors: { origin: process.env.CLIENT_URL || "http://localhost:5173" },
  });

  io.on("connection", (socket) => {
    console.log("Socket connected: ", socket.id);

    registerChatHandlers(io, socket);
    registerTaskHandlers(io, socket);

    socket.on("disconnect", () => {
      console.log("Socket disconnected: ", socket.id);
    });
  });

  return io;
};
const getIO = () => {
  if (!io) {
    throw new Error("Socket.io is not setup");
  }
  return io;
};

module.exports = { initSocket, getIO };