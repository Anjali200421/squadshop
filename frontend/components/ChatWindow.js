import { useState, useEffect, useRef } from 'react';
import ChatMessage from './ChatMessage';
import CreatePollModal from './CreatePollModal';

export default function ChatWindow({ socket, userId, wishlist, onCreatePoll, onVote, onEndPoll, onTieBreakerRequest }) {
    const [messages, setMessages] = useState([]);
    const [textInput, setTextInput] = useState('');
    const [isRecording, setIsRecording] = useState(false);
    const [isAttachmentMenuOpen, setIsAttachmentMenuOpen] = useState(false);
    const [isPollModalOpen, setIsPollModalOpen] = useState(false);
    const mediaRecorderRef = useRef(null);
    const audioChunksRef = useRef([]);
    const chatDisplayRef = useRef(null);

    useEffect(() => {
        if (!socket) return;
        
        const handleNewMessage = (newMessage) => {
            if (newMessage.type === 'audio') {
                newMessage.content = new Blob([newMessage.content], { type: 'audio/webm' });
            }
            // Filter out old typing indicators before adding new message
            setMessages((prev) => [...prev.filter(msg => msg.type !== 'typing_indicator'), newMessage]);
        };
        
        const handleRemoveTyping = ({ senderId }) => {
            setMessages(prev => prev.filter(msg => !(msg.type === 'typing_indicator' && msg.senderId === senderId)));
        };

        const handlePollUpdate = (updatedPoll) => {
            setMessages(prev =>
                prev.map(msg =>
                    msg.type === 'poll' && msg.content.id === updatedPoll.id
                        ? { ...msg, content: updatedPoll }
                        : msg
                )
            );
        };

        socket.on('new_message', handleNewMessage);
        socket.on('remove_typing_indicator', handleRemoveTyping);
        socket.on('poll_updated', handlePollUpdate);
        
        return () => {
            socket.off('new_message', handleNewMessage);
            socket.off('remove_typing_indicator', handleRemoveTyping);
            socket.off('poll_updated', handlePollUpdate);
        };
    }, [socket]);

    useEffect(() => {
        if (chatDisplayRef.current) {
            chatDisplayRef.current.scrollTop = chatDisplayRef.current.scrollHeight;
        }
    }, [messages]);
    
    const handleCreatePoll = ({ question, items }) => {
        onCreatePoll({ question, items });
        setIsPollModalOpen(false);
    };

    const handleSendText = (e) => {
        e.preventDefault();
        if (textInput.trim() && socket) {
            socket.emit('send_message', { type: 'text', content: textInput, senderId: userId });
            setTextInput('');
        }
    };

    const handleToggleRecording = async () => {
        if (isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        } else {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                const recorder = new MediaRecorder(stream);
                mediaRecorderRef.current = recorder;
                audioChunksRef.current = [];
                recorder.ondataavailable = (event) => audioChunksRef.current.push(event.data);
                recorder.onstop = () => {
                    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                    if (socket) {
                        socket.emit('send_message', { type: 'audio', content: audioBlob, senderId: userId });
                    }
                    stream.getTracks().forEach(track => track.stop());
                };
                recorder.start();
                setIsRecording(true);
            } catch (error) {
                console.error("Error accessing microphone:", error);
                alert("Microphone access is required for voice messages.");
            }
        }
    };

    return (
        <>
            {isPollModalOpen && (
                <CreatePollModal
                    wishlist={wishlist}
                    onCreatePoll={handleCreatePoll}
                    onClose={() => setIsPollModalOpen(false)}
                />
            )}
            <div style={{ marginTop: '20px', border: '1px solid #ccc', borderRadius: '8px', display: 'flex', flexDirection: 'column' }}>
                <div ref={chatDisplayRef} style={{ height: '300px', overflowY: 'auto', padding: '10px', display: 'flex', flexDirection: 'column' }}>
                    {messages.map((msg, index) => (
                        <ChatMessage
                            key={index}
                            message={msg}
                            isMe={msg.senderId === userId}
                            myId={userId}
                            onVote={onVote}
                            onEndPoll={onEndPoll}
                            onTieBreakerRequest={onTieBreakerRequest}
                        />
                    ))}
                </div>
                <div style={{ position: 'relative' }}>
                    {isAttachmentMenuOpen && (
                        <div style={{ position: 'absolute', bottom: '60px', left: '10px', background: 'white', border: '1px solid #ccc', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
                            <button onClick={() => { setIsPollModalOpen(true); setIsAttachmentMenuOpen(false); }} style={{ display: 'block', width: '100%', padding: '10px', border: 'none', background: 'none', textAlign: 'left', cursor: 'pointer' }}>
                                📊 Create Poll
                            </button>
                        </div>
                    )}
                    <form onSubmit={handleSendText} style={{ display: 'flex', padding: '10px', alignItems: 'center', borderTop: '1px solid #ccc' }}>
                        <button type="button" onClick={() => setIsAttachmentMenuOpen(!isAttachmentMenuOpen)} style={{ background: 'none', border: '1px solid #ccc', borderRadius: '50%', width: '40px', height: '40px', cursor: 'pointer', fontSize: '20px', marginRight: '10px' }}>+</button>
                        <input type="text" value={textInput} onChange={(e) => setTextInput(e.target.value)} placeholder="Type a message or @ShopMitra" style={{ flex: 1, padding: '10px', borderRadius: '20px', border: '1px solid #ddd' }} />
                        <button type="submit" style={{ marginLeft: '10px' }}>Send</button>
                        <button type="button" onClick={handleToggleRecording} style={{ marginLeft: '10px', background: isRecording ? '#dc3545' : '#28a745', color: 'white', border: 'none', borderRadius: '50%', width: '40px', height: '40px', cursor: 'pointer' }}>{isRecording ? '■' : '🎤'}</button>
                    </form>
                </div>
            </div>
        </>
    );
}