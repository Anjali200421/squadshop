// pages/index.js

import { useState, useEffect } from "react";
import { useRouter } from "next/router";

// =================================================================
// --- Modal Components (Refactored for better organization) ---
// =================================================================

const CreateRoomModal = ({ onClose, username, setUsername, selectedTheme, setSelectedTheme, handleCreateRoom }) => (
    <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl transform transition-all">
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-pink-600">Create Your Squad Shop</h2>
            <button onClick={onClose} aria-label="Close modal" className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
        </div>
        <div className="mb-6">
            <label className="block text-left text-gray-700 mb-2">Your Name</label>
            <input
                className="w-full border-2 border-pink-300 rounded-xl px-4 py-3 focus:outline-none focus:border-pink-500 shadow-sm transition-colors"
                placeholder="Enter your name"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoFocus
            />
        </div>
        <div className="mb-6">
            <label className="block text-left text-gray-700 mb-2">Enter Theme</label>
            <input
                type="text"
                className="w-full border-2 border-pink-300 rounded-xl px-4 py-3 focus:outline-none focus:border-pink-500 shadow-sm transition-colors"
                placeholder="E.g., Casual, Formal, Party, etc."
                value={selectedTheme}
                onChange={(e) => setSelectedTheme(e.target.value)}
            />
        </div>
        <div className="flex gap-3 justify-end">
            <button onClick={onClose} className="px-5 py-2 rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors font-medium">
                Cancel
            </button>
            <button onClick={handleCreateRoom} className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#ff3f6c] to-[#ff6b9c] text-white hover:from-[#e73360] hover:to-[#e5608d] transition-all font-medium shadow-md">
                Create Room
            </button>
        </div>
    </div>
);

const JoinRoomModal = ({ onClose, username, setUsername, roomId, setRoomId, handleJoinRoom }) => (
    <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl transform transition-all">
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-pink-600">Join a Squad Shop</h2>
            <button onClick={onClose} aria-label="Close modal" className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
        </div>
        <div className="mb-4">
            <label className="block text-left text-gray-700 mb-2">Your Name</label>
            <input
                className="w-full border-2 border-pink-300 rounded-xl px-4 py-3 focus:outline-none focus:border-pink-500 shadow-sm transition-colors"
                placeholder="Enter your name"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
            />
        </div>
        <div className="mb-6">
            <label className="block text-left text-gray-700 mb-2">Session ID or Link</label>
            <input
                className="w-full border-2 border-pink-300 rounded-xl px-4 py-3 focus:outline-none focus:border-pink-500 shadow-sm transition-colors"
                placeholder="Paste session ID or link"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
            />
        </div>
        <div className="flex gap-3 justify-end">
            <button onClick={onClose} className="px-5 py-2 rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors font-medium">
                Cancel
            </button>
            <button onClick={handleJoinRoom} className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#ff3f6c] to-[#ff6b9c] text-white hover:from-[#e73360] hover:to-[#e5608d] transition-all font-medium shadow-md">
                Join Room
            </button>
        </div>
    </div>
);

const SuccessModal = ({ createdRoomId, selectedTheme, copyRoomLink, copied, goToRoom }) => (
    <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl transform transition-all">
        <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                </svg>
            </div>
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Room Created Successfully!</h2>
        <p className="text-gray-600 mb-6">Share this link with your friends to start shopping together</p>
        <div className="bg-pink-50 rounded-xl p-4 mb-6 flex items-center justify-between shadow-sm">
            <p className="text-sm truncate text-pink-800 mr-2">{`${window.location.origin}/session/${createdRoomId}?theme=${encodeURIComponent(selectedTheme)}`}</p>
            <button onClick={copyRoomLink} className={`flex-shrink-0 px-3 py-2 rounded-lg ${copied ? 'bg-green-500' : 'bg-pink-500'} text-white hover:opacity-90 transition-colors`}>
                {copied ? 'Copied!' : 'Copy'}
            </button>
        </div>
        <button onClick={goToRoom} className="w-full py-3 rounded-xl bg-gradient-to-r from-[#ff3f6c] to-[#ff6b9c] text-white hover:from-[#e73360] hover:to-[#e5608d] transition-all font-medium shadow-md">
            Enter Room
        </button>
    </div>
);


// =================================================================
// --- Main Page Component ---
// =================================================================

export default function HomePage() {
    const router = useRouter();
    const [username, setUsername] = useState("");
    const [showCreate, setShowCreate] = useState(false);
    const [showJoin, setShowJoin] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [roomId, setRoomId] = useState("");
    const [createdRoomId, setCreatedRoomId] = useState("");
    const [copied, setCopied] = useState(false);
    const [selectedTheme, setSelectedTheme] = useState("Casual");

    useEffect(() => {
        if (typeof window !== "undefined") {
            setUsername(localStorage.getItem("squad_user_name") || "");
            if (!localStorage.getItem("userId")) {
                localStorage.setItem("userId", `user_${Math.random().toString(36).substring(2, 9)}`);
            }
        }
    }, []);

    const handleCreateRoom = () => {
        if (!username.trim()) { alert("Please enter your name"); return; }
        localStorage.setItem("squad_user_name", username);
        const newRoomId = `room_${Math.random().toString(36).substring(2, 8)}`;
        setCreatedRoomId(newRoomId);
        setShowCreate(false);
        setShowSuccess(true);
    };

    const handleJoinRoom = () => {
        if (!username.trim()) { alert("Please enter your name"); return; }
        if (!roomId.trim()) { alert("Please enter session ID or link"); return; }
        localStorage.setItem("squad_user_name", username);
        const id = roomId.includes("/session/") ? roomId.split("/session/")[1] : roomId;
        router.push(`/session/${id}`);
    };

    const copyRoomLink = () => {
        const roomLink = `${window.location.origin}/session/${createdRoomId}?theme=${encodeURIComponent(selectedTheme)}`;
        navigator.clipboard.writeText(roomLink);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const goToRoom = () => {
        router.push(`/session/${createdRoomId}?theme=${encodeURIComponent(selectedTheme)}`);
    };

    return (
        <main className="min-h-screen flex flex-col items-center justify-center px-4 bg-[#ffe6f0] relative">
            {/* Logo and Welcome */}
            {!showCreate && !showJoin && !showSuccess && (
                <>
                    <h1 className="mt-2 text-6xl md:text-9xl font-extrabold text-pink-800 leading-tight text-center">
                        Welcome
                    </h1>
                    <img
                        src="/squad-shop-logo.jpg"
                        alt="SquadShop Logo"
                        className="w-32 md:w-48 mb-8"
                    />
                    <p className="mt-2 text-lg md:text-2xl text-pink-700 max-w-3xl leading-relaxed text-center">
                        Shop together with friends, vote on styles, and make online shopping fun again!
                    </p>
                    <div className="mt-10 flex flex-col md:flex-row gap-6 justify-center">
                        <button
                            className="px-10 sm:px-14 md:px-20 py-4 sm:py-5 md:py-6 rounded-full bg-gradient-to-r from-[#ff3f6c] to-[#ff6b9c] hover:from-[#e73360] hover:to-[#e5608d] text-white text-lg sm:text-2xl md:text-3xl font-bold shadow-xl transition-all hover:scale-110"
                            onClick={() => setShowCreate(true)}
                        >
                            Create Squad Shop
                        </button>
                        <button
                            className="px-10 sm:px-14 md:px-20 py-4 sm:py-5 md:py-6 rounded-full bg-gradient-to-r from-[#ff3f6c] to-[#ff6b9c] hover:from-[#e73360] hover:to-[#e5608d] text-white text-lg sm:text-2xl md:text-3xl font-bold shadow-xl transition-all hover:scale-110"
                            onClick={() => setShowJoin(true)}
                        >
                            Join Squad Shop
                        </button>
                    </div>
                    <p className="mt-16 text-sm md:text-base text-pink-700 opacity-80 mb-8 text-center">
                        Made with ❤️ for the Myntra HackerRamp: WeForShe
                    </p>
                </>
            )}

            {/* MODALS */}
            {(showCreate || showJoin || showSuccess) && (
                <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    {showCreate && (
                        <CreateRoomModal
                            onClose={() => setShowCreate(false)}
                            username={username}
                            setUsername={setUsername}
                            selectedTheme={selectedTheme}
                            setSelectedTheme={setSelectedTheme}
                            handleCreateRoom={handleCreateRoom}
                        />
                    )}
                    {showJoin && (
                        <JoinRoomModal
                            onClose={() => setShowJoin(false)}
                            username={username}
                            setUsername={setUsername}
                            roomId={roomId}
                            setRoomId={setRoomId}
                            handleJoinRoom={handleJoinRoom}
                        />
                    )}
                    {showSuccess && (
                        <SuccessModal
                            createdRoomId={createdRoomId}
                            selectedTheme={selectedTheme}
                            copyRoomLink={copyRoomLink}
                            copied={copied}
                            goToRoom={goToRoom}
                        />
                    )}
                </div>
            )}
        </main>
    );
}