const express = require('express');
const fs = require('fs');
const http = require('http');
const cors = require('cors');
const bodyParser = require('body-parser');
const { Server } = require('socket.io');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "http://localhost:4200", methods: ["GET","POST"] }
});

const DATA_FILE = './messages.json';

// ensure messages file exists
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify([
    { "id": 1, "user": "Alice", "text": "Hello Brightlin!" },
    { "id": 2, "user": "Brightlin", "text": "Hi Alice! How are you?" }
  ], null, 2));
}

function readMessages() {
  const data = fs.readFileSync(DATA_FILE);
  return JSON.parse(data);
}

function writeMessages(messages) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(messages, null, 2));
}

// REST endpoints for initial load & fallback
app.get('/messages', (req, res) => {
  try {
    const messages = readMessages();
    res.json(messages);
  } catch (err) {
    res.status(500).send('Error reading messages');
  }
});

app.post('/messages', (req, res) => {
  try {
    const messages = readMessages();
    const newMsg = req.body;
    newMsg.id = messages.length ? messages[messages.length-1].id + 1 : 1;
    messages.push(newMsg);
    writeMessages(messages);
    // emit to all clients
    io.emit('new-message', newMsg);
    res.status(201).json(newMsg);
  } catch (err) {
    res.status(500).send('Error saving message');
  }
});

// Socket.IO connection
io.on('connection', (socket) => {
  console.log('a user connected', socket.id);

  // optional: send latest messages on connect
  socket.emit('all-messages', readMessages());

  socket.on('send-message', (msg) => {
    try {
      const messages = readMessages();
      msg.id = messages.length ? messages[messages.length-1].id + 1 : 1;
      messages.push(msg);
      writeMessages(messages);
      io.emit('new-message', msg);
    } catch (err) {
      console.error('Error saving message', err);
    }
  });

  socket.on('disconnect', () => {
    console.log('user disconnected', socket.id);
  });
});

const PORT = 3000;
server.listen(PORT, () => console.log(`✅ Backend (with Socket.IO) running on port ${PORT}`));
