// frontend/lib/socket.js

import { io } from 'socket.io-client';

// This is the address of your backend server.
// For local testing, it's always http://127.0.0.1:8000
const URL = 'http://127.0.0.1:8000';

// Create the connection to the server.
// The 'export' keyword makes this 'socket' variable usable in other files.
export const socket = io(URL);