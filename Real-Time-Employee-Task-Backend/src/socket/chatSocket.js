const { db, FieldValue } = require("../services/firebaseService");

const registerChatHandlers = (io, socket) => {
  socket.on("join_room", (roomId) => {
    socket.join(roomId);
  });
  socket.on("send_message", async (data) => {
    io.to(data.roomId).emit("receive_message", data);
    try {
      await db
        .collection("messages")
        .doc(data.roomId)
        .set(
          {
            messages: FieldValue.arrayUnion({
              sender: data.sender,
              text: data.text,
              timestamp: data.timestamp,
            }),
          },
          { merge: true },
        );
    } catch (err) {
      console.error("Failed to save message:", err);
    }
  });
  socket.on("load_messages", async (roomId) => {
    try {
      const doc = await db.collection("messages").doc(roomId).get();
      const messages = doc.exists ? doc.data().messages || [] : [];
      socket.emit("messages_loaded", messages);
    } catch (err) {
      console.error("Failed to load messages:", err);
      socket.emit("messages_loaded", []);
    }
  });
};

module.exports = registerChatHandlers;