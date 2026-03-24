const express = require("express");
const http = require("http");
const { WebSocketServer, WebSocket } = require("ws");
const path = require("path");

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

app.use(express.static(path.join(__dirname, "public")));

// State per room
const rooms = {};

function getRoom(roomId) {
  if (!rooms[roomId]) {
    rooms[roomId] = {
      clients: new Map(), // ws -> { userId, username, avatar }
      videoState: {
        url: "",
        playing: false,
        currentTime: 0,
        lastUpdated: Date.now(),
      },
    };
  }
  return rooms[roomId];
}

function broadcast(room, senderId, message) {
  room.clients.forEach((info, ws) => {
    if (ws !== senderId && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  });
}

function broadcastAll(room, message) {
  room.clients.forEach((info, ws) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  });
}

function getUserList(room) {
  return Array.from(room.clients.values()).map((u) => ({
    userId: u.userId,
    username: u.username,
    avatar: u.avatar,
  }));
}

wss.on("connection", (ws) => {
  let currentRoom = null;
  let userInfo = null;

  ws.on("message", (data) => {
    let msg;
    try {
      msg = JSON.parse(data);
    } catch {
      return;
    }

    switch (msg.type) {
      case "JOIN": {
        const roomId = msg.roomId || "default";
        currentRoom = getRoom(roomId);
        userInfo = {
          userId: msg.userId,
          username: msg.username,
          avatar: msg.avatar || "",
        };
        currentRoom.clients.set(ws, userInfo);

        // Send current state to new joiner
        ws.send(
          JSON.stringify({
            type: "INIT",
            videoState: currentRoom.videoState,
            users: getUserList(currentRoom),
          })
        );

        // Notify others
        broadcast(currentRoom, ws, {
          type: "USER_JOINED",
          user: userInfo,
          users: getUserList(currentRoom),
        });
        break;
      }

      case "SET_VIDEO": {
        if (!currentRoom) return;
        currentRoom.videoState.url = msg.url;
        currentRoom.videoState.playing = false;
        currentRoom.videoState.currentTime = 0;
        currentRoom.videoState.lastUpdated = Date.now();
        broadcastAll(currentRoom, {
          type: "VIDEO_CHANGED",
          url: msg.url,
          setBy: userInfo?.username,
        });
        break;
      }

      case "PLAY": {
        if (!currentRoom) return;
        currentRoom.videoState.playing = true;
        currentRoom.videoState.currentTime = msg.currentTime || 0;
        currentRoom.videoState.lastUpdated = Date.now();
        broadcast(currentRoom, ws, {
          type: "PLAY",
          currentTime: msg.currentTime,
        });
        break;
      }

      case "PAUSE": {
        if (!currentRoom) return;
        currentRoom.videoState.playing = false;
        currentRoom.videoState.currentTime = msg.currentTime || 0;
        currentRoom.videoState.lastUpdated = Date.now();
        broadcast(currentRoom, ws, {
          type: "PAUSE",
          currentTime: msg.currentTime,
        });
        break;
      }

      case "SEEK": {
        if (!currentRoom) return;
        currentRoom.videoState.currentTime = msg.currentTime;
        currentRoom.videoState.lastUpdated = Date.now();
        broadcast(currentRoom, ws, {
          type: "SEEK",
          currentTime: msg.currentTime,
        });
        break;
      }

      case "REACTION": {
        if (!currentRoom) return;
        broadcastAll(currentRoom, {
          type: "REACTION",
          emoji: msg.emoji,
          username: userInfo?.username,
        });
        break;
      }

      case "CHAT": {
        if (!currentRoom) return;
        broadcastAll(currentRoom, {
          type: "CHAT",
          text: msg.text,
          username: userInfo?.username,
          avatar: userInfo?.avatar,
          timestamp: Date.now(),
        });
        break;
      }
    }
  });

  ws.on("close", () => {
    if (currentRoom && userInfo) {
      currentRoom.clients.delete(ws);
      broadcast(currentRoom, null, {
        type: "USER_LEFT",
        userId: userInfo.userId,
        username: userInfo.username,
        users: getUserList(currentRoom),
      });
      if (currentRoom.clients.size === 0) {
        // cleanup empty room
        delete rooms[Object.keys(rooms).find((k) => rooms[k] === currentRoom)];
      }
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`✅ Watch Party server running on http://localhost:${PORT}`);
});
