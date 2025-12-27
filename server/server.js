const express = require("express");
const http = require("http");
const WebSocket = require("ws");
const url = require("url");
const authRoutes = require("./auth");
const { verifyToken } = require("./jwt");

const app = express();

app.use(express.json());
app.use(express.static("public"));
app.use("/api", authRoutes);

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const clients = new Map();

wss.on("connection", (ws, req) => {
  try {
    const { query } = url.parse(req.url, true);
    const token = query.token;

    if (!token) {
      ws.close(1008, "Token missing");
      return;
    }

    const user = verifyToken(token);
    ws.user = user;

    clients.set(user.userId, ws);
    console.log("✅ WS connected:", user.email);
    ws.send(JSON.stringify({
      type: "system",
      message: "Connected to chat"
    }));

    ws.on("message", (msg) => {
      const text = msg.toString();

      console.log(`📨 ${user.email}: ${text}`);

      for (const [id, client] of clients.entries()) {
        if (client.readyState === WebSocket.OPEN && id !== user.userId) {
          client.send(JSON.stringify({
            type: "chat",
            from: user.email,
            message: text
          }));
        }
      }
    });

    ws.on("close", () => {
      clients.delete(user.userId);
      console.log("❌ WS disconnected:", user.email);
    });

  } catch (err) {
    console.error("❌ WS auth failed:", err.message);
    ws.close(1008, "Invalid token");
  }
});


//currently server runs on port 80 which is connected to ngrok tunnel so i send requests to ngrok url
server.listen(80, "0.0.0.0", () => {
  console.log("🚀 Server running on port 80");
});
