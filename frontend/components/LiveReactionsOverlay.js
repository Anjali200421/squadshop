import { useState, useEffect } from 'react';

export default function LiveReactionsOverlay({ socket }) {
  const [reactions, setReactions] = useState([]);

  useEffect(() => {
    if (!socket) return;

    const handleNewReaction = (data) => {
      // **MODIFICATION HERE**
      const newReaction = {
        id: Math.random(),
        emoji: data.reaction,
        senderId: data.senderId,
        senderName: data.senderName || 'Guest', // Store the sender's name
        left: `${Math.random() * 85}%`,
      };
      
      setReactions((prev) => [...prev, newReaction]);

      setTimeout(() => {
        setReactions((prev) => prev.filter((r) => r.id !== newReaction.id));
      }, 3000);
    };

    socket.on('new_reaction', handleNewReaction);
    return () => socket.off('new_reaction', handleNewReaction);
  }, [socket]);

  return (
    <>
      <style jsx>{`
        .reaction-container {
          position: fixed;
          bottom: 80px;
          display: flex;
          flex-direction: column;
          align-items: center;
          animation: float-up 3s ease-out forwards;
          pointer-events: none;
          z-index: 101;
        }

        .reaction-emoji {
          font-size: 48px;
          text-shadow: 0 0 5px rgba(0,0,0,0.3);
        }

        .reaction-user-id {
          font-size: 12px;
          color: white;
          background-color: rgba(0, 0, 0, 0.5);
          padding: 2px 6px;
          border-radius: 8px;
          margin-top: 4px;
        }

        @keyframes float-up {
          from {
            transform: translateY(0);
            opacity: 1;
          }
          to {
            transform: translateY(-500px);
            opacity: 0;
          }
        }
      `}</style>
      
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
        {reactions.map((r) => (
          <div key={r.id} className="reaction-container" style={{ left: r.left }}>
            <span className="reaction-emoji">{r.emoji}</span>
            {/* **MODIFICATION HERE** */}
            <span className="reaction-user-id">{r.senderName}</span>
          </div>
        ))}
      </div>
    </>
  );
}