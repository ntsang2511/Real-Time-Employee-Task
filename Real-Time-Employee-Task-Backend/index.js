require("dotenv").config({ override: true });
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const { db, FieldValue } = require("./src/services/firebaseService");
const { initSocket } = require("./src/socket");
const cookieParser = require("cookie-parser");
const app = express();
const server = http.createServer(app);

initSocket(server)

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(cookieParser())

app.use("/api/owner", require("./src/routes/owner"));
app.use("/api/employee", require("./src/routes/employee"));
app.get("/", (req, res) => res.json({ status: "ok" }));

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server run on port ${PORT}`));
