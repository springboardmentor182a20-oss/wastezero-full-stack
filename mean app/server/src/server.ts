import dotenv from "dotenv";
import http from "http";
import connectDB from "./config/db";
import app from "./app";
import { SocketService } from "./config/socket";


dotenv.config();


connectDB();

const PORT = process.env.PORT || 5000;


const server = http.createServer(app);

const socketService = new SocketService(server);


(global as any).socketService = socketService;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
  console.log(`WebSocket server initialized`);
});


process.on('unhandledRejection', (err: Error) => {
  console.log('UNHANDLED REJECTION!  Shutting down...');
  console.log(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});


process.on('uncaughtException', (err: Error) => {
  console.log('UNCAUGHT EXCEPTION!  Shutting down...');
  console.log(err.name, err.message);
  process.exit(1);
});


process.on('SIGTERM', () => {
  console.log(' SIGTERM RECEIVED. Shutting down gracefully');
  server.close(() => {
    console.log(' Process terminated!');
  });
});
