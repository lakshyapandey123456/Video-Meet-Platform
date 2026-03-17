import express from "express";
import http from "http";
import cors from "cors";
import { Server } from "socket.io";

const app = express();
app.use(cors());

const server = http.createServer(app);

/*
Room structure example

rooms = {
  room123: {
    host: socketId,
    participants: []
  }
}
*/

const rooms = {};

const io = new Server(server, {
  cors: {
    origin: "*"
  }
});

io.on("connection", (socket) => {

  console.log("User connected:", socket.id);

  // HOST CREATES ROOM
  socket.on("create-room", (roomId) => {

    rooms[roomId] = {
      host: socket.id,
      participants: []
    };

    socket.join(roomId);

    console.log("Room created:", roomId);

  });

  // USER REQUESTS TO JOIN ROOM
  socket.on("join-room", ({ roomId, username }) => {

    const room = rooms[roomId];

    if (!room) {
      socket.emit("room-not-found");
      return;
    }

    // If host joins
    if (socket.id === room.host) {
      socket.join(roomId);
      return;
    }

    // Send request to host
    io.to(room.host).emit("join-request", {
      userId: socket.id,
      username,
      roomId
    });

  });

  // HOST APPROVES USER
  socket.on("approve-user", ({ roomId, userId }) => {

    const room = rooms[roomId];

    if (!room) return;

    room.participants.push(userId);

    io.to(userId).emit("join-approved", roomId);

    io.to(roomId).emit("user-joined", userId);

  });

  // HOST REJECTS USER
  socket.on("reject-user", (userId) => {
    io.to(userId).emit("join-rejected");
  });

  // CHAT MESSAGE
  socket.on("send-message", (data) => {

    const { roomId, message, username } = data;

    socket.to(roomId).emit("receive-message", {
      message,
      username
    });

  });
// user raises hand
socket.on("raise-hand", ({ roomId, username }) => {

  socket.to(roomId).emit("hand-raised", {
    userId: socket.id,
    username
  });

});

// user lowers hand
socket.on("lower-hand", ({ roomId }) => {

  socket.to(roomId).emit("hand-lowered", {
    userId: socket.id
  });

});

// LIVE CAPTIONS — broadcast speaker's transcribed text to others in the room
socket.on("caption", ({ roomId, username, text }) => {
  if (!roomId || !text) return;
  socket.to(roomId).emit("caption", { username, text });
});
  // USER LEAVES ROOM
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });

});

server.listen(5000, () => {
  console.log("Server running on port 5000");
});