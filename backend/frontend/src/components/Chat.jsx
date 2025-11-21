import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import './Chat.css';

const Chat = ({ selectedUser, socket }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!selectedUser || !socket) return;

    // Join room when user is selected
    const roomId = [user._id, selectedUser._id].sort().join('-');
    socket.emit('join-room', roomId);

    // Load previous messages (you can implement this with your backend)
    setMessages([]);

    // Listen for new messages
    const handleMessage = (message) => {
      if (
        (message.sender === user._id && message.receiver === selectedUser._id) ||
        (message.sender === selectedUser._id && message.receiver === user._id)
      ) {
        setMessages((prev) => [...prev, message]);
      }
    };

    socket.on('receive-message', handleMessage);

    return () => {
      socket.off('receive-message', handleMessage);
      socket.emit('leave-room', roomId);
    };
  }, [selectedUser, socket, user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageText.trim() || !selectedUser || !socket) return;

    const roomId = [user._id, selectedUser._id].sort().join('-');
    const message = {
      sender: user._id,
      receiver: selectedUser._id,
      text: messageText.trim(),
      timestamp: new Date(),
      roomId,
    };

    socket.emit('send-message', message);
    setMessages((prev) => [...prev, { ...message, _id: Date.now().toString() }]);
    setMessageText('');
  };

  if (!selectedUser) {
    return (
      <div className="chat-empty">
        <div className="empty-state">
          <div className="empty-icon">💬</div>
          <h3>Select a user to start chatting</h3>
          <p>Choose someone from the user list to begin your conversation</p>
        </div>
      </div>
    );
  }

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="chat-container">
      <div className="chat-header">
        <div className="chat-user-info">
          <div className="chat-user-avatar">
            {selectedUser.avatar ? (
              <img src={selectedUser.avatar} alt={selectedUser.name} />
            ) : (
              <div className="avatar-placeholder">
                {selectedUser.name.charAt(0).toUpperCase()}
              </div>
            )}
            {selectedUser.isOnline && <span className="online-indicator"></span>}
          </div>
          <div>
            <div className="chat-user-name">{selectedUser.name}</div>
            <div className="chat-user-status">
              {selectedUser.isOnline ? (
                <span className="online-text">Online</span>
              ) : (
                <span className="offline-text">Offline</span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="no-messages">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((message) => {
            const isOwn = message.sender === user._id;
            return (
              <div
                key={message._id || message.timestamp}
                className={`message ${isOwn ? 'message-own' : 'message-other'}`}
              >
                <div className="message-content">
                  <div className="message-text">{message.text}</div>
                  <div className="message-time">{formatTime(message.timestamp)}</div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <form className="chat-input-form" onSubmit={handleSendMessage}>
        <input
          type="text"
          className="chat-input"
          placeholder="Type a message..."
          value={messageText}
          onChange={(e) => setMessageText(e.target.value)}
        />
        <button type="submit" className="chat-send-btn" disabled={!messageText.trim()}>
          Send
        </button>
      </form>
    </div>
  );
};

export default Chat;

