import { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Card, ListGroup, Form, Button, Modal, Badge } from 'react-bootstrap';
import { useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import io from 'socket.io-client';
import { toast } from 'react-toastify';

let socket;

function Chat() {
  const { user } = useContext(AuthContext);
  const location = useLocation();
  const [conversations, setConversations] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!user) return;
    
    socket = io('http://localhost:5000');
    socket.emit('join', user._id || user.id);
    
    socket.on('receiveMessage', (message) => {
      setMessages(prev => [...prev, message]);
      fetchConversations();
    });

    fetchConversations();

    // Check if navigated from campaign detail page
    if (location.state?.contactUser) {
      setSelectedUser(location.state.contactUser);
      fetchMessages(location.state.contactUser._id);
    }

    return () => socket.disconnect();
  }, [user, location]);

  const fetchConversations = async () => {
    try {
      const response = await axios.get('/api/messages/conversations');
      setConversations(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchAvailableUsers = async () => {
    try {
      const response = await axios.get('/api/messages/available-users');
      setAvailableUsers(response.data);
    } catch (error) {
      console.error(error);
      toast.error('Error loading users');
    }
  };

  const fetchMessages = async (userId) => {
    try {
      const response = await axios.get(`/api/messages/${userId}`);
      setMessages(response.data);
    } catch (error) {
      console.error(error);
      toast.error('Error loading messages');
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const messageData = {
      sender: user._id || user.id,
      recipient: selectedUser._id,
      message: newMessage
    };

    try {
      socket.emit('sendMessage', messageData);
      setMessages(prev => [...prev, { 
        ...messageData, 
        sender: { _id: user._id || user.id, name: user.name },
        createdAt: new Date()
      }]);
      setNewMessage('');
    } catch (error) {
      toast.error('Error sending message');
    }
  };

  const handleStartNewChat = (selectedUserData) => {
    setSelectedUser(selectedUserData);
    setMessages([]);
    setShowNewChatModal(false);
    
    if (!conversations.find(c => c.user._id === selectedUserData._id)) {
      setConversations(prev => [{
        user: selectedUserData,
        lastMessage: 'Start a conversation',
        lastMessageTime: new Date(),
        unread: false
      }, ...prev]);
    }
  };

  const filteredUsers = availableUsers.filter(u => 
    (u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
     u.ngoName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
     u.email?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (!user) {
    return (
      <Container className="my-5">
        <div className="text-center">
          <p>Please login to access messages</p>
        </div>
      </Container>
    );
  }

  return (
    <Container className="my-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="fw-bold mb-0">Messages</h1>
        <Button 
          className="btn-primary-custom" 
          onClick={() => {
            setShowNewChatModal(true);
            fetchAvailableUsers();
          }}
        >
          + New Message
        </Button>
      </div>
      
      <Row>
        <Col md={4}>
          <Card className="dashboard-card">
            <Card.Body className="p-0">
              {conversations.length === 0 ? (
                <div className="text-center p-4 text-muted">
                  <p className="mb-2">No conversations yet</p>
                  <small>Click "New Message" to start chatting</small>
                </div>
              ) : (
                <ListGroup variant="flush">
                  {conversations.map(conv => (
                    <ListGroup.Item
                      key={conv.user._id}
                      active={selectedUser?._id === conv.user._id}
                      onClick={() => {
                        setSelectedUser(conv.user);
                        fetchMessages(conv.user._id);
                      }}
                      style={{ cursor: 'pointer' }}
                      className="d-flex justify-content-between align-items-start"
                    >
                      <div className="flex-grow-1">
                        <div className="d-flex justify-content-between">
                          <h6 className="mb-1">{conv.user.ngoName || conv.user.name}</h6>
                          {conv.unread && <Badge bg="primary">New</Badge>}
                        </div>
                        <small className="text-muted d-block text-truncate">
                          {conv.lastMessage}
                        </small>
                        <small className="text-muted">
                          {new Date(conv.lastMessageTime).toLocaleDateString()}
                        </small>
                      </div>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col md={8}>
          {selectedUser ? (
            <Card className="dashboard-card">
              <Card.Header className="bg-white">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h5 className="mb-0">{selectedUser.ngoName || selectedUser.name}</h5>
                    <small className="text-muted">{selectedUser.role}</small>
                  </div>
                  <Badge bg="success">Active</Badge>
                </div>
              </Card.Header>
              <Card.Body className="p-0" style={{ height: '500px', display: 'flex', flexDirection: 'column' }}>
                <div className="chat-messages flex-grow-1 overflow-auto p-3" style={{ backgroundColor: '#f9fafb' }}>
                  {messages.length === 0 ? (
                    <div className="text-center text-muted mt-5">
                      <p>No messages yet. Start the conversation!</p>
                    </div>
                  ) : (
                    messages.map((msg, idx) => (
                      <div
                        key={idx}
                        className="mb-3"
                        style={{ 
                          display: 'flex', 
                          justifyContent: msg.sender._id === (user._id || user.id) ? 'flex-end' : 'flex-start' 
                        }}
                      >
                        <div
                          className={`message-bubble ${msg.sender._id === (user._id || user.id) ? 'message-sent' : 'message-received'}`}
                          style={{ maxWidth: '70%' }}
                        >
                          <p className="mb-1">{msg.message}</p>
                          <small style={{ fontSize: '0.7rem', opacity: 0.7 }}>
                            {new Date(msg.createdAt).toLocaleTimeString([], { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </small>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div className="p-3 bg-white border-top">
                  <Form onSubmit={sendMessage}>
                    <Form.Group className="d-flex gap-2">
                      <Form.Control
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        className="form-control-custom"
                      />
                      <Button 
                        type="submit" 
                        className="btn-primary-custom"
                        disabled={!newMessage.trim()}
                      >
                        Send
                      </Button>
                    </Form.Group>
                  </Form>
                </div>
              </Card.Body>
            </Card>
          ) : (
            <Card className="dashboard-card" style={{ height: '500px' }}>
              <Card.Body className="d-flex align-items-center justify-content-center text-center text-muted">
                <div>
                  <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>💬</div>
                  <h5>Select a conversation to start messaging</h5>
                  <p>or click "New Message" to start a new chat</p>
                </div>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>

      <Modal show={showNewChatModal} onHide={() => setShowNewChatModal(false)} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>Start New Conversation</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Control
              type="text"
              placeholder="Search by name, NGO name, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-control-custom"
            />
          </Form.Group>

          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {filteredUsers.length === 0 ? (
              <div className="text-center text-muted py-4">
                <p>No users found</p>
              </div>
            ) : (
              <ListGroup>
                {filteredUsers.map(availableUser => (
                  <ListGroup.Item
                    key={availableUser._id}
                    action
                    onClick={() => handleStartNewChat(availableUser)}
                    className="d-flex justify-content-between align-items-center"
                  >
                    <div>
                      <h6 className="mb-1">{availableUser.ngoName || availableUser.name}</h6>
                      <small className="text-muted">
                        {availableUser.email} • {availableUser.role}
                      </small>
                    </div>
                    <Badge bg="primary">{availableUser.role}</Badge>
                  </ListGroup.Item>
                ))}
              </ListGroup>
            )}
          </div>
        </Modal.Body>
      </Modal>
    </Container>
  );
}

export default Chat;
