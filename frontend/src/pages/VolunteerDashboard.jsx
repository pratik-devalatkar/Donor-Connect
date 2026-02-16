import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Badge } from 'react-bootstrap';
import axios from 'axios';
import { toast } from 'react-toastify';

function VolunteerDashboard() {
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const response = await axios.get('/api/volunteers/my-requests');
      setRequests(response.data);
    } catch (error) {
      toast.error('Error loading requests');
    }
  };

  const getStatusBadge = (status) => {
    const variants = { pending: 'warning', accepted: 'success', rejected: 'danger' };
    return <Badge bg={variants[status]}>{status}</Badge>;
  };

  return (
    <Container className="my-5">
      <h1 className="fw-bold mb-4">Volunteer Dashboard</h1>
      
      <Row className="mb-4">
        <Col md={4}>
          <Card className="stat-card">
            <h3 className="stat-number">{requests.length}</h3>
            <p className="text-muted">Total Requests</p>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="stat-card">
            <h3 className="stat-number">{requests.filter(r => r.status === 'accepted').length}</h3>
            <p className="text-muted">Accepted</p>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="stat-card">
            <h3 className="stat-number">{requests.filter(r => r.status === 'pending').length}</h3>
            <p className="text-muted">Pending</p>
          </Card>
        </Col>
      </Row>

      <Card className="dashboard-card">
        <Card.Body>
          <h4 className="fw-bold mb-4">My Volunteer Requests</h4>
          <Table responsive hover>
            <thead>
              <tr>
                <th>Campaign</th>
                <th>NGO</th>
                <th>Status</th>
                <th>Date</th>
                <th>Response</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => (
                <tr key={request._id}>
                  <td>{request.campaign?.title}</td>
                  <td>{request.campaign?.ngo?.ngoName}</td>
                  <td>{getStatusBadge(request.status)}</td>
                  <td>{new Date(request.createdAt).toLocaleDateString()}</td>
                  <td>{request.responseMessage || '-'}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default VolunteerDashboard;
