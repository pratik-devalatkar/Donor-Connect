import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table } from 'react-bootstrap';
import axios from 'axios';
import { toast } from 'react-toastify';

function DonorDashboard() {
  const [donations, setDonations] = useState([]);
  const [stats, setStats] = useState({ total: 0, money: 0, items: 0 });

  useEffect(() => {
    fetchDonations();
  }, []);

  const fetchDonations = async () => {
    try {
      const response = await axios.get('/api/donations/my-donations');
      setDonations(response.data);
      
      const total = response.data.length;
      const money = response.data.filter(d => d.type === 'money').reduce((sum, d) => sum + d.amount, 0);
      const items = response.data.filter(d => d.type === 'item').length;
      
      setStats({ total, money, items });
    } catch (error) {
      toast.error('Error loading donations');
    }
  };

  const downloadCertificate = async (donationId) => {
    try {
      const response = await axios.get(`/api/donations/certificate/${donationId}`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `certificate_${donationId}.pdf`);
      document.body.appendChild(link);
      link.click();
    } catch (error) {
      toast.error('Error downloading certificate');
    }
  };

  return (
    <Container className="my-5">
      <h1 className="fw-bold mb-4">Donor Dashboard</h1>
      
      <Row className="mb-4">
        <Col md={4}>
          <Card className="stat-card">
            <h3 className="stat-number">{stats.total}</h3>
            <p className="text-muted">Total Donations</p>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="stat-card">
            <h3 className="stat-number">₹{stats.money.toLocaleString()}</h3>
            <p className="text-muted">Money Donated</p>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="stat-card">
            <h3 className="stat-number">{stats.items}</h3>
            <p className="text-muted">Items Donated</p>
          </Card>
        </Col>
      </Row>

      <Card className="dashboard-card">
        <Card.Body>
          <h4 className="fw-bold mb-4">Donation History</h4>
          <Table responsive hover>
            <thead>
              <tr>
                <th>Campaign</th>
                <th>Type</th>
                <th>Details</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {donations.map((donation) => (
                <tr key={donation._id}>
                  <td>{donation.campaign?.title}</td>
                  <td><span className="badge bg-primary">{donation.type}</span></td>
                  <td>
                    {donation.type === 'money' 
                      ? `₹${donation.amount}` 
                      : `${donation.itemQuantity} ${donation.itemName}`}
                  </td>
                  <td>{new Date(donation.createdAt).toLocaleDateString()}</td>
                  <td>
                    <Button 
                      size="sm" 
                      variant="outline-primary"
                      onClick={() => downloadCertificate(donation._id)}
                    >
                      Download Certificate
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default DonorDashboard;
