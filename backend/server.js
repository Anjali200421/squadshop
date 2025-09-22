// server.js

require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const { GoogleGenerativeAI } = require("@google/generative-ai");

// --- Environment Variable Check ---
if (!process.env.GEMINI_API_KEY) {
    console.error("ERROR: GEMINI_API_KEY is not set in the .env file.");
    process.exit(1);
}
if (!process.env.CLIENT_URL) {
    console.warn("WARNING: CLIENT_URL is not set in the .env file. CORS may not work correctly in production.");
}

// --- Server Setup ---
const app = express();
const server = http.createServer(app);

// --- CORS Configuration (IMPORTANT SECURITY FIX) ---
const io = new Server(server, {
    cors: {
        origin: process.env.CLIENT_URL, // Restricts access to your Vercel front-end ONLY
        methods: ["GET", "POST"]
    }
});

// --- In-Memory Store ---
// NOTE: For a production app, this data should be moved to a database like Redis
// to prevent data loss when the server restarts.
const ROOMS = {};

// --- AI Setup ---
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" });
const SHOPMITRA_ID = 'shopmitra_ai';

// =================================================================
// --- AI Helper Functions (Could be moved to its own ai-handler.js file) ---
// =================================================================

async function handleShopMitraQuery(roomId) {
    const room = ROOMS[roomId];
    if (!room) return;
    const userQuery = room.chatHistory[room.chatHistory.length - 1];
    const querySenderName = room.usernames[userQuery.senderId] || 'A user';

    io.to(roomId).emit('new_message', { type: 'typing_indicator', senderId: SHOPMITRA_ID });

    const prompt = `
        You are ShopMitra, a friendly and helpful AI fashion sales assistant for a collaborative shopping app. Your goal is to help a group of friends. Be concise, fun, and conversational.
        Current Room Context:
        - Shopping Theme: "${room.theme}"
        - Members in Room: ${Object.values(room.usernames).join(', ')}
        - Items in Wishlist: ${room.sharedWishlist.length > 0 ? room.sharedWishlist.map(i => `"${i.name}"`).join(', ') : 'None'}
        - Items in Cart: ${room.sharedCart.length > 0 ? room.sharedCart.map(i => `"${i.name}"`).join(', ') : 'None'}
        Recent Chat History (last 10 messages):
        ${room.chatHistory.slice(-11, -1).map(msg => `${msg.senderName || msg.senderId}: ${typeof msg.content === 'string' ? msg.content : '(poll message)'}`).join('\n')}
        The user '${querySenderName}' just mentioned you. Their message is: "${userQuery.content}"
        Based on ALL this context, provide a helpful response. Address the user's query directly. If you suggest an item, mention it by its name from the wishlist or cart.
    `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        const aiMessage = { type: 'text', content: text, senderId: SHOPMITRA_ID, senderName: 'ShopMitra AI', timestamp: new Date().toISOString() };
        io.to(roomId).emit('new_message', aiMessage);
    } catch (error) {
        console.error("AI Generation Error:", error);
        const errorMessage = { type: 'text', content: "Sorry, I'm having a little trouble thinking right now. Please try again in a moment.", senderId: SHOPMITRA_ID, senderName: 'ShopMitra AI', timestamp: new Date().toISOString() };
        io.to(roomId).emit('new_message', errorMessage);
    } finally {
        io.to(roomId).emit('remove_typing_indicator', { senderId: SHOPMITRA_ID });
    }
}

async function handleTieBreaker(roomId, pollId) {
    const room = ROOMS[roomId];
    if (!room) return;
    const poll = room.chatHistory.find(msg => msg.type === 'poll' && msg.content.id === pollId)?.content;
    if (!poll) return;

    io.to(roomId).emit('new_message', { type: 'typing_indicator', senderId: SHOPMITRA_ID });

    let maxVotes = 0;
    poll.options.forEach(opt => { if (opt.votes.length > maxVotes) maxVotes = opt.votes.length; });
    const tiedOptions = poll.options.filter(opt => opt.votes.length === maxVotes);

    if (tiedOptions.length < 2) {
        io.to(roomId).emit('remove_typing_indicator', { senderId: SHOPMITRA_ID });
        return;
    }

    const prompt = `
        You are ShopMitra, a friendly AI fashion sales assistant. Your task is to act as a decisive tie-breaker for a poll.
        Current Room Context:
        - Shopping Theme: "${room.theme}"
        - Items in Wishlist: ${room.sharedWishlist.length > 0 ? room.sharedWishlist.map(i => `"${i.name}"`).join(', ') : 'None'}
        - Items in Cart: ${room.sharedCart.length > 0 ? room.sharedCart.map(i => `"${i.name}"`).join(', ') : 'None'}
        Poll Details:
        - Question: "${poll.question}"
        - The poll resulted in a tie between these options: ${tiedOptions.map(o => `"${o.text}"`).join(' and ')}
        Recent Chat History:
        ${room.chatHistory.slice(-10).map(msg => `${msg.senderName || msg.senderId}: ${typeof msg.content === 'string' ? msg.content : '(poll message)'}`).join('\n')}
        Based on the shopping theme, the items, and the conversation, please choose one of the tied options as the winner. Start your response with "My choice is..." and then briefly explain your reasoning in a fun and friendly way.
    `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        const aiMessage = { type: 'text', content: `Regarding the poll "${poll.question}", we have a tie! I'm here to help decide...\n\n${text}`, senderId: SHOPMITRA_ID, senderName: 'ShopMitra AI', timestamp: new Date().toISOString() };
        io.to(roomId).emit('new_message', aiMessage);
    } catch (error) {
        console.error("AI Tie-breaker Error:", error);
    } finally {
        io.to(roomId).emit('remove_typing_indicator', { senderId: SHOPMITRA_ID });
    }
}

// =================================================================
// --- Socket Connection Logic (Could be moved to socket-handler.js) ---
// =================================================================

io.on('connection', (socket) => {
    console.log(`✅ User connected: ${socket.id}`);

    // --- Room Management ---
    socket.on('join_room', ({ roomId, userId, username, theme }) => {
        if (!ROOMS[roomId]) {
            ROOMS[roomId] = { users: {}, usernames: {}, controller_userId: userId, scrollPosition: 0, theme: theme || 'Casual', sharedWishlist: [], sharedCart: [], chatHistory: [] };
            console.log(`🚪 Room ${roomId} created by ${userId} with theme: ${theme}`);
        }
        socket.join(roomId);
        ROOMS[roomId].users[userId] = socket.id;
        ROOMS[roomId].usernames[userId] = username || `Guest_${userId.substring(0, 6)}`;
        socket.roomId = roomId; socket.userId = userId;

        const room = ROOMS[roomId];
        const members = Object.values(room.usernames);

        socket.emit('joined_room', {
            controllerId: room.controller_userId,
            controllerName: room.usernames[room.controller_userId],
            scrollPosition: room.scrollPosition,
            theme: room.theme,
            members: members,
            wishlist: room.sharedWishlist,
            cart: room.sharedCart,
            chatHistory: room.chatHistory
        });
        socket.to(roomId).emit('room_info', { members });
        console.log(`👋 User ${userId} (${username}) joined room ${roomId}`);
    });

    // --- Chat and Polls ---
    socket.on('send_message', (messageData) => {
        const { roomId, userId } = socket;
        if (!roomId || !ROOMS[roomId]) return;
        const room = ROOMS[roomId];
        const senderName = room.usernames[userId] || 'Guest';
        const fullMessage = { ...messageData, senderName, timestamp: new Date().toISOString() };
        room.chatHistory.push(fullMessage);
        io.to(roomId).emit('new_message', fullMessage);
        if (messageData.type === 'text' && messageData.content.toLowerCase().includes('@shopmitra')) {
            handleShopMitraQuery(roomId);
        }
    });

    socket.on('create_poll', ({ question, items }) => {
        const { roomId, userId } = socket;
        if (!roomId || !ROOMS[roomId]) return;
        const room = ROOMS[roomId];
        const senderName = room.usernames[userId] || 'Guest';
        const newPoll = { id: `poll_${Date.now()}`, question: question, createdBy: userId, isEnded: false, options: items.map(item => ({ id: item.id, text: item.name, votes: [] })) };
        const pollMessage = { type: 'poll', content: newPoll, senderId: userId, senderName, timestamp: new Date().toISOString() };
        room.chatHistory.push(pollMessage);
        io.to(roomId).emit('new_message', pollMessage);
    });

    socket.on('submit_vote', ({ pollId, optionId }) => {
        const { roomId, userId } = socket;
        if (!roomId || !ROOMS[roomId]) return;
        const pollMsg = ROOMS[roomId].chatHistory.find(msg => msg.type === 'poll' && msg.content.id === pollId);
        if (!pollMsg || pollMsg.content.isEnded) return;
        const poll = pollMsg.content;
        poll.options.forEach(option => { option.votes = option.votes.filter(voterId => voterId !== userId); });
        const votedOption = poll.options.find(opt => opt.id === optionId);
        if (votedOption) { votedOption.votes.push(userId); }
        io.to(roomId).emit('poll_updated', poll);
    });

    socket.on('end_poll', ({ pollId }) => {
        const { roomId, userId } = socket;
        if (!roomId || !ROOMS[roomId]) return;
        const pollMsg = ROOMS[roomId].chatHistory.find(msg => msg.type === 'poll' && msg.content.id === pollId);
        if (!pollMsg || pollMsg.content.createdBy !== userId) return;
        pollMsg.content.isEnded = true;
        io.to(roomId).emit('poll_updated', pollMsg.content);
    });
    
    socket.on('request_tie_breaker', ({ pollId }) => {
        const { roomId } = socket;
        if (!roomId || !ROOMS[roomId]) return;
        handleTieBreaker(roomId, pollId);
    });

    // --- Real-time Syncing ---
    socket.on('sync_scroll', ({ scrollPosition }) => {
        const { roomId, userId } = socket;
        if (!roomId || !ROOMS[roomId] || ROOMS[roomId].controller_userId !== userId) return;
        ROOMS[roomId].scrollPosition = scrollPosition;
        socket.to(roomId).emit('scroll_update', { scrollPosition });
    });

    socket.on('send_reaction', ({ reaction }) => {
        const { roomId, userId } = socket;
        if (!roomId || !ROOMS[roomId]) return;
        const senderName = ROOMS[roomId].usernames[userId] || 'Guest';
        io.to(roomId).emit('new_reaction', { reaction, senderId: userId, senderName });
    });

    // --- Wishlist and Cart ---
    socket.on('add_to_wishlist', ({ product }) => {
        const { roomId } = socket;
        if (!roomId || !ROOMS[roomId] || !product) return;
        ROOMS[roomId].sharedWishlist.push(product);
        io.to(roomId).emit('wishlist_updated', ROOMS[roomId].sharedWishlist);
    });

    socket.on('move_to_cart', ({ product }) => {
        const { roomId } = socket;
        if (!roomId || !ROOMS[roomId] || !product) return;
        const room = ROOMS[roomId];
        const initialLength = room.sharedWishlist.length;
        room.sharedWishlist = room.sharedWishlist.filter(item => item.id !== product.id);
        if (room.sharedWishlist.length < initialLength) {
            room.sharedCart.push(product);
            io.to(roomId).emit('wishlist_updated', room.sharedWishlist);
            io.to(roomId).emit('cart_updated', room.sharedCart);
        }
    });

    // --- Control Management ---
    socket.on('request_control', () => {
        const { roomId, userId } = socket;
        if (!roomId || !ROOMS[roomId]) return;
        const room = ROOMS[roomId];
        if (room.controller_userId !== userId) {
            const controllerSocketId = room.users[room.controller_userId];
            if (controllerSocketId) {
                io.to(controllerSocketId).emit('new_control_request', { requestingUserId: userId, requestingUserName: room.usernames[userId] || 'Guest' });
            }
        }
    });

    socket.on('grant_control', ({ newControllerId }) => {
        const { roomId, userId } = socket;
        if (!roomId || !ROOMS[roomId] || ROOMS[roomId].controller_userId !== userId) return;
        const room = ROOMS[roomId];
        room.controller_userId = newControllerId;
        io.to(roomId).emit('controller_changed', { newControllerId, newControllerName: room.usernames[newControllerId] });
    });

    // --- Disconnect Logic ---
    socket.on('disconnect', () => {
        const { roomId, userId } = socket;
        console.log(`❌ User disconnected: ${socket.id} (${userId})`);
        if (roomId && ROOMS[roomId] && ROOMS[roomId].users && userId) {
            const room = ROOMS[roomId];
            delete room.users[userId];
            delete room.usernames[userId];
            if (room.controller_userId === userId) {
                const remainingUserIds = Object.keys(room.users);
                room.controller_userId = remainingUserIds[0] || null;
                io.to(roomId).emit('controller_changed', { newControllerId: room.controller_userId, newControllerName: room.usernames[room.controller_userId] || null });
            }
            const members = Object.values(room.usernames);
            io.to(roomId).emit('room_info', { members });
        }
    });
});

// --- Start Server ---
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
    console.log(`🚀 Server is listening on port ${PORT}`);
});