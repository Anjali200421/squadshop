// components/ChatMessage.js

import { useMemo } from 'react';
import PollMessage from './PollMessage';

const TypingIndicator = () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        <span style={{ animation: 'bounce 1.4s infinite ease-in-out both', animationDelay: '0s', backgroundColor: '#888', width: '8px', height: '8px', borderRadius: '50%' }}></span>
        <span style={{ animation: 'bounce 1.4s infinite ease-in-out both', animationDelay: '0.2s', backgroundColor: '#888', width: '8px', height: '8px', borderRadius: '50%' }}></span>
        <span style={{ animation: 'bounce 1.4s infinite ease-in-out both', animationDelay: '0.4s', backgroundColor: '#888', width: '8px', height: '8px', borderRadius: '50%' }}></span>
        <style jsx>{`
            @keyframes bounce {
                0%, 80%, 100% { transform: scale(0); }
                40% { transform: scale(1.0); }
            }
        `}</style>
    </div>
);

export default function ChatMessage({ message, isMe, myId, onVote, onEndPoll, onTieBreakerRequest }) {
    const audioUrl = useMemo(() => {
        if (message.type === 'audio' && message.content instanceof Blob) {
            return URL.createObjectURL(message.content);
        }
        return null;
    }, [message]);

    const isShopMitra = message.senderId === 'shopmitra_ai';

    // ✨ MINIMAL CHANGE HERE
    const messageStyle = {
        alignSelf: isMe ? 'flex-end' : 'flex-start',
        // If the message is yours ("isMe"), use the pink accent color. Otherwise, keep original colors.
        backgroundColor: isMe ? 'var(--color-accent)' : (isShopMitra ? '#e6e5e5' : '#fff'),
        // If the message is yours, make the text color white for contrast.
        color: isMe ? '#fff' : 'inherit',
        padding: '8px 12px',
        borderRadius: '12px',
        maxWidth: '80%',
        marginBottom: '10px',
        border: isShopMitra ? '1px solid #ccc' : '1px solid #eee',
        wordWrap: 'break-word',
    };

    return (
        <div style={messageStyle}>
            <div style={{ fontWeight: 'bold', marginBottom: '4px', fontSize: '0.8em', color: isShopMitra ? '#3f51b5' : (isMe ? 'rgba(255,255,255,0.8)' : '#333') }}>
                {isShopMitra ? '🤖 ShopMitra AI' : (message.senderName || 'Guest')}
            </div>

            {message.type === 'text' && <span style={{ whiteSpace: 'pre-wrap' }}>{message.content}</span>}
            {message.type === 'audio' && <audio src={audioUrl} controls style={{ width: '250px' }} />}
            {message.type === 'typing_indicator' && <TypingIndicator />}
            {message.type === 'poll' && (
                <PollMessage
                    poll={message.content}
                    myId={myId}
                    onVote={onVote}
                    onEndPoll={onEndPoll}
                    onTieBreakerRequest={onTieBreakerRequest}
                />
            )}
            
            {message.timestamp && (
                 <div style={{ fontSize: '0.7em', color: isMe ? 'rgba(255,255,255,0.7)' : '#888', textAlign: 'right', marginTop: '4px' }}>
                    {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
            )}
        </div>
    );
}