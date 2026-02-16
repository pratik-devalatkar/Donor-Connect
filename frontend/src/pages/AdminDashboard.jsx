import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Modal, Form } from 'react-bootstrap';
import axios from 'axios';
import { toast } from 'react-toastify';

function AdminDashboard() {
  const [stats, setStats] = useState({});
  const [pendingNGOs, setPendingNGOs] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedNGO, setSelectedNGO] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    fetchStats();
    fetchPendingNGOs();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/admin/stats');
      setStats(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchPendingNGOs = async () => {
    try {
      const response = await axios.get('/api/admin/pending-ngos');
      setPendingNGOs(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleVerify = async (ngoId) => {
    try {
      await axios.put(`/api/admin/verify-ngo/${ngoId}`);
      toast.success('NGO verified!');
      fetchPendingNGOs();
      fetchStats();
    } catch (error) {
      toast.error('Error verifying NGO');
    }
  };

  const handleReject = async () => {
    try {
      await axios.put(`/api/admin/reject-ngo/${selectedNGO._id}`, { reason: rejectionReason });
      toast.success('NGO rejected');
      setShowModal(false);
      fetchPendingNGOs();
    } catch (error) {
      toast.error('Error rejecting NGO');
    }
  };

  return (
    <Container className="my-5">
      <h1 className="fw-bold mb-4">Admin Dashboard</h1>
      
      <Row className="mb-4">
        <Col md={3}>
          <Card className="stat-card">
            <h3 className="stat-number">{stats.totalNGOs}</h3>
            <p className="text-muted">Verified NGOs</p>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="stat-card">
            <h3 className="stat-number">{stats.pendingNGOs}</h3>
            <p className="text-muted">Pending NGOs</p>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="stat-card">
            <h3 className="stat-number">{stats.totalDonors}</h3>
            <p className="text-muted">Total Donors</p>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="stat-card">
            <h3 className="stat-number">{stats.totalCampaigns}</h3>
            <p className="text-muted">Total Campaigns</p>
          </Card>
        </Col>
      </Row>

      <Card className="dashboard-card">
        <Card.Body>
          <h4 className="fw-bold mb-4">Pending NGO Verifications</h4>
          <Table responsive hover>
            <thead>
              <tr>
                <th>NGO Name</th>
                <th>Contact Person</th>
                <th>Email</th>
                <th>Registration Number</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pendingNGOs.map(ngo => (
                <tr key={ngo._id}>
                  <td>{ngo.ngoName}</td>
                  <td>{ngo.name}</td>
                  <td>{ngo.email}</td>
                  <td>{ngo.registrationNumber}</td>
                  <td>
                    <Button size="sm" variant="success" className="me-2" onClick={() => handleVerify(ngo._id)}>
                      Verify
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => { setSelectedNGO(ngo); setShowModal(true); }}>
                      Reject
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Reject NGO</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label>Reason for Rejection</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
          <Button variant="danger" onClick={handleReject}>Reject</Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}

export default AdminDashboard;
