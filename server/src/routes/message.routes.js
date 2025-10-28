// server/routes/message.routes.js
import express from 'express';
// Import the named exports from the controller
import { 
    sendMessage, 
    getConversations, 
    getMessages, 
    toggleStar, 
    toggleArchive 
} from '../controllers/message.controller.js';

// ✅ --- THIS IS THE FIX ---
// Import 'authMiddleware' as a named import by adding curly braces {}
import { authMiddleware } from '../middlewares/authMiddleware.js'; 

const router = express.Router();

// All message routes are protected
router.use(authMiddleware);

// Send a new message (this will also create a conversation if one doesn't exist)
router.post('/', sendMessage);

// Get all conversations for the logged-in user
router.get('/', getConversations);

// Get all messages for a specific conversation
router.get('/:conversationId', getMessages);

// Star/Unstar a conversation
router.patch('/:conversationId/star', toggleStar);

// Archive/Unarchive a conversation
router.patch('/:conversationId/archive', toggleArchive);

export default router;