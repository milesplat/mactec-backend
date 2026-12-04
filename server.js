import dotenv from "dotenv";

dotenv.config();

import http from "http";

import connectDB from "./src/config/db.js";

import { Server } from "socket.io";

const startServer = async () => {

  // Dynamic import AFTER dotenv
  const appModule = await import("./src/app.js");

  const app =
    appModule.default;

  // Connect database
  await connectDB();

  // Create HTTP server
  const server = http.createServer(app);

  // Socket.io setup
  const io = new Server(server, {

  cors: {
  origin: [
    process.env.CLIENT_URL,
    "http://localhost:5173",
  ].filter(Boolean),
  methods: ["GET", "POST"],
},

  });

  // Store online users
  const onlineUsers = new Map();

  io.on("connection", (socket) => {
    socket.on("typing", (data) => {
      console.log("[TYPING TEST] Received typing:", data);

    const receiverSocketId = onlineUsers.get(data.receiverId);

console.log(
  '[TYPING TEST] Receiver socket ID:',
  receiverSocketId
);

if (receiverSocketId) {
  console.log('[TYPING TEST] Sending userTyping to receiver');

  io.to(receiverSocketId).emit('userTyping', {
    senderId: data.senderId,
  });
}

   });

   socket.on("stopTyping", (data) => {
console.log("[TYPING TEST] Received stopTyping:", data);
    const receiverSocketId = onlineUsers.get(data.receiverId);

console.log(
  '[TYPING TEST] Receiver socket ID:',
  receiverSocketId
);

if (receiverSocketId) {
  console.log('[TYPING TEST] Sending userStoppedTyping to receiver');

  io.to(receiverSocketId).emit('userStoppedTyping', {
    senderId: data.senderId,
  });
}

   });

    console.log(
      "User connected:",
      socket.id
    );

    // User joins socket
    socket.on("join", (userId) => {

      onlineUsers.set( userId, socket.id );

      // Notify everyone user is online
      io.emit("userOnline", userId);

      console.log( `User ${userId} connected` );
    });

    // Real-time message
    socket.on( "sendMessage", (data) => {

        const receiverSocketId = onlineUsers.get( data.receiverId );

        // Send instantly if online
        if (receiverSocketId) {

          io.to(receiverSocketId)
            .emit(
              "receiveMessage",
              data
            );

         // Notify sender message delivered
          io.to(socket.id).emit(
            "messageDelivered",
            {
              messageId: data.messageId,
            }
          );  
        }

      }
    );

    // Disconnect
    socket.on("disconnect", () => {

      for (
        let [userId, socketId]
        of onlineUsers
      ) {

        if (socketId === socket.id) {

          onlineUsers.delete(userId);

          // Notify everyone user went offline
          io.emit("userOffline", userId);

          console.log(
            `User ${userId} disconnected`
          );

          break;
        }

      }

    });

  });

  const PORT =
    process.env.PORT || 5000;

  server.listen(PORT, () => {

    console.log(
      `Mactec server running on port ${PORT}`
    );

  });

};

startServer();