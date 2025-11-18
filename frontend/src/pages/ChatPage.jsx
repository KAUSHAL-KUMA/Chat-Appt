import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import UserList from '../components/UserList';
import Chat from '../components/Chat';
import io from 'socket.io-client';
import './ChatPage.css';

const ChatPage = () => {
  const { user, logout } = useAuth();
  const [selectedUser, setSelectedUser] = useState(null);
  const [socket, setSocket] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    // Initialize socket connection
    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:2020';
    const newSocket = io(socketUrl, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });

    newSocket.on('connect', () => {
      console.log('Socket connected:', newSocket.id);
      // Emit user online status
      newSocket.emit('user-online', user._id);
    });

    newSocket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    newSocket.on('error', (error) => {
      console.error('Socket error:', error);
    });

    setSocket(newSocket);

    // Cleanup on unmount
    return () => {
      newSocket.emit('user-offline', user._id);
      newSocket.disconnect();
    };
  }, [user, navigate]);

  const handleSelectUser = (user) => {
    setSelectedUser(user);
  };

  const handleLogout = async () => {
    if (socket) {
      socket.emit('user-offline', user._id);
      socket.disconnect();
    }
    await logout();
    navigate('/login');
  };

  return (
    <div className="chat-page">
      <div className="chat-sidebar">
        <div className="sidebar-header">
          <div className="current-user-info">
            <div className="current-user-avatar">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} />
              ) : (
                <div className="avatar-placeholder">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="current-user-details">
              <div className="current-user-name">{user?.name}</div>
              <div className="current-user-email">{user?.email}</div>
            </div>
          </div>
          <button onClick={handleLogout} className="logout-btn" title="Logout">
            Logout
          </button>
        </div>
        <UserList onSelectUser={handleSelectUser} selectedUserId={selectedUser?._id} />
      </div>
      <Chat selectedUser={selectedUser} socket={socket} />
    </div>
  );
};

export default ChatPage;

