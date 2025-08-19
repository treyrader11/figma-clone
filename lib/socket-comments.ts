// For real-time collaboration without Liveblocks
import io from "socket.io-client";
import { text } from "stream/consumers";

const socket = io("your-server-url");

socket.on("comment:added", (comment) => {
  // Update comments in real-time
});

socket.emit("comment:add", { x, y, text, canvasId });
