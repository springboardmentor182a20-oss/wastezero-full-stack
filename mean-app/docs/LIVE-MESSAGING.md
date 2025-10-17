# 🔴 Live Messaging Feature - Documentation

## Overview
Real-time messaging system using WebSocket (Socket.io) for instant notifications when NGOs accept/reject volunteer applications.

## Features Implemented

### 1. **Real-Time Message Delivery**
- Messages appear instantly without page refresh
- WebSocket connection established on login
- Green "Live" indicator shows active connection status
- Animated pulse dot shows real-time status

### 2. **Auto-Message Creation**
When an NGO accepts/rejects an application:
- Backend automatically creates a message
- Message is immediately sent via WebSocket to the volunteer
- Volunteer sees the notification in real-time (if online)
- Message is saved in MongoDB for later viewing

### 3. **WebSocket Features**
- JWT authentication for secure connections
- Personal user rooms (each user gets their own channel)
- Automatic reconnection on disconnect
- Connection status monitoring
- Browser notification support (when granted)

## Technical Architecture

### Backend (Server)

#### Files Created/Modified:

1. **`server/src/config/socket.ts`** (NEW)
   - Initializes Socket.io server
   - Handles JWT authentication
   - Manages user connections
   - Routes messages to correct recipients

2. **`server/src/server.ts`** (MODIFIED)
   - Creates HTTP server
   - Initializes WebSocket on server start
   - Binds Socket.io to Express app

3. **`server/src/api/modules/message/message.controller.ts`** (MODIFIED)
   - Added `setSocketIO()` function
   - Modified `createMessage()` to emit WebSocket events
   - Emits 'new-message' event to recipient
   - Emits 'unread-count' update

#### WebSocket Events (Server → Client):

| Event | Description | Data |
|-------|-------------|------|
| `connected` | Connection confirmation | `{ userId }` |
| `new-message` | New message notification | `{ success, data: Message }` |
| `unread-count` | Unread count update | `{ count: number }` |
| `user-typing` | Typing indicator (future) | `{ senderId }` |
| `user-stop-typing` | Stop typing (future) | `{ senderId }` |

### Frontend (Client)

#### Files Created/Modified:

1. **`client/src/app/features/messages/socket.service.ts`** (NEW)
   - Angular service for WebSocket communication
   - Manages connection lifecycle
   - Provides Observable streams for events
   - Handles authentication with JWT token

2. **`client/src/app/features/messages/messages.component.ts`** (MODIFIED)
   - Implements OnDestroy for cleanup
   - Connects to WebSocket on init
   - Listens for real-time messages
   - Shows browser notifications
   - Auto-updates message list

3. **`client/src/app/features/dashboard/dashboard.component.ts`** (MODIFIED)
   - Initializes WebSocket on login
   - Disconnects on logout/destroy

4. **`client/src/app/features/messages/messages.component.html`** (MODIFIED)
   - Added "Live" indicator with pulse animation
   - Shows connection status

5. **`client/src/app/features/messages/messages.component.scss`** (MODIFIED)
   - Styled live indicator with green gradient
   - Pulse animation for status dot
   - Fade-in animation

#### WebSocket Client Events:

| Event | Description | Emits |
|-------|-------------|-------|
| `connect` | Connection established | - |
| `disconnect` | Connection lost | - |
| `typing` | Send typing indicator | `{ recipientId }` |
| `stop-typing` | Stop typing | `{ recipientId }` |

## How It Works

### 1. **User Login Flow**
```
1. User logs in → receives JWT token
2. Dashboard component initializes
3. SocketService.connect(token) is called
4. WebSocket connects to server with JWT
5. Server validates token and joins user to personal room
6. "Live" indicator appears
```

### 2. **Message Creation Flow**
```
NGO Side:
1. NGO clicks Accept/Reject on application
2. Backend updates application status
3. Backend creates message in MongoDB
4. Backend populates sender details
5. Backend emits 'new-message' to volunteer's room
6. Backend emits 'unread-count' update

Volunteer Side (Real-time):
1. SocketService receives 'new-message' event
2. Component adds message to messages array
3. UI updates instantly with new message
4. Browser notification appears (if granted)
5. Success toast shows "New message received!"
6. Unread badge updates

Volunteer Side (Offline):
1. Message saved in MongoDB
2. User sees message when they next login
3. Messages fetched via REST API
```

### 3. **Browser Notification Flow**
```
1. User grants notification permission
2. New message arrives via WebSocket
3. showBrowserNotification() creates notification
4. Clicking notification focuses browser window
```

## API Endpoints

### REST API (Fallback/Initial Load)
- `GET /api/messages` - Get all messages
- `GET /api/messages/unread/count` - Get unread count
- `PUT /api/messages/:id/read` - Mark as read
- `PUT /api/messages/read-all` - Mark all as read
- `DELETE /api/messages/:id` - Delete message

### WebSocket Connection
- **URL**: `ws://localhost:5000`
- **Auth**: JWT token in `socket.handshake.auth.token`
- **Rooms**: `user:{userId}` for each user

## Testing Instructions

### Test Real-Time Messaging:

1. **Open Two Browser Windows**
   - Window 1: Login as NGO
   - Window 2: Login as Volunteer (use incognito/different browser)

2. **Volunteer Window**
   - Navigate to Dashboard
   - Click "View Opportunities"
   - Apply to an opportunity
   - Navigate to "Messages" page
   - Look for green "Live" indicator with pulse

3. **NGO Window**
   - Navigate to "Applications"
   - Go to "All Applications" tab
   - Click "Accept" or "Reject" on the volunteer's application

4. **Volunteer Window (Watch)**
   - Message appears INSTANTLY without refresh
   - Success toast: "New message received!"
   - Browser notification may appear
   - Unread badge updates

5. **Connection Status**
   - Green "Live" indicator = Connected
   - No indicator = Not connected (fallback to polling)

### Test Browser Notifications:

1. Grant notification permission when prompted
2. Keep browser in background
3. Have NGO accept/reject application
4. See desktop notification appear

### Test Offline Behavior:

1. Close volunteer's browser/tab
2. NGO accepts/rejects application
3. Message saved to MongoDB
4. Volunteer reopens app
5. Message appears in inbox (loaded via REST API)

## Performance Considerations

### WebSocket Connection:
- **Auto-Reconnect**: Yes (built into Socket.io)
- **Heartbeat**: Every 25 seconds (default)
- **Transport**: WebSocket (fallback to polling)
- **Memory**: ~1KB per connection

### Message Storage:
- Messages stored in MongoDB
- Indexed on `recipient_id` + `createdAt`
- Indexed on `is_read` for fast counts

### Scalability:
- Current: Single server, in-memory user map
- Production: Use Redis adapter for multiple servers
- Horizontal scaling: Socket.io + Redis pub/sub

## Future Enhancements

1. **Direct Chat Between Users**
   - NGO → Volunteer messaging
   - Typing indicators (already implemented in backend)
   - Read receipts

2. **Message Categories**
   - Application updates
   - System announcements
   - Direct messages

3. **Push Notifications**
   - Mobile push via FCM
   - Email notifications
   - SMS alerts

4. **Rich Media**
   - Attach files to messages
   - Images and documents
   - Voice messages

5. **Message Search**
   - Full-text search
   - Filter by date range
   - Search by sender

## Troubleshooting

### Issue: "Live" indicator not showing
**Solution**: 
- Check browser console for WebSocket errors
- Verify token is valid: `localStorage.getItem('token')`
- Check server logs for connection attempts

### Issue: Messages not appearing in real-time
**Solution**:
- Refresh the page to reconnect WebSocket
- Check if messages appear after refresh (REST API working)
- Verify CORS settings allow WebSocket

### Issue: Browser notifications not working
**Solution**:
- Grant notification permission in browser settings
- Check `Notification.permission` in console
- Notifications only work on HTTPS in production

### Issue: Connection keeps disconnecting
**Solution**:
- Check firewall/proxy settings
- Verify server is running: `http://localhost:5000`
- Check for network issues

## Configuration

### Server Configuration (`server/.env`):
```env
PORT=5000
JWT_SECRET=your-secret-key
MONGODB_URI=mongodb://localhost:27017/skillbridge
```

### Client Configuration:
Socket URL in `socket.service.ts`:
```typescript
private readonly SOCKET_URL = 'http://localhost:5000';
```

For production, update to your production URL:
```typescript
private readonly SOCKET_URL = 'https://your-domain.com';
```

## Security Features

1. **JWT Authentication**
   - Every WebSocket connection requires valid JWT
   - Token verified before joining rooms

2. **Personal Rooms**
   - Each user has isolated room: `user:{userId}`
   - Only recipient receives messages

3. **CORS Protection**
   - Only allowed origins can connect
   - Credentials required

4. **Input Validation**
   - Message content sanitized
   - User IDs validated

## Dependencies

### Server:
```json
{
  "socket.io": "^4.x",
  "@types/socket.io": "^3.x"
}
```

### Client:
```json
{
  "socket.io-client": "^4.x"
}
```

## Monitoring

### Server Logs:
```
✅ User connected via WebSocket: {userId}
❌ User disconnected: {userId}
🔌 WebSocket server initialized
🚀 Server running on port 5000
📡 WebSocket server is ready
```

### Client Logs:
```javascript
console.log('✅ Connected to WebSocket server');
console.log('📨 New message received via WebSocket:', message);
console.log('📬 Unread count updated:', count);
```

## Summary

✅ Real-time messaging implemented
✅ WebSocket server running on port 5000
✅ Auto-message creation on accept/reject
✅ Live indicator with connection status
✅ Browser notifications support
✅ Offline message storage
✅ JWT authentication
✅ Personal user rooms
✅ Clean disconnect handling

The system is production-ready for single-server deployment. For multi-server deployment, add Redis adapter.
