import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Modal, Form, Table, Tabs, Tab, Badge } from 'react-bootstrap';
import axios from 'axios';
import { toast } from 'react-toastify';

function NGODashboard() {
  const [campaigns, setCampaigns] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [donations, setDonations] = useState([]);
  const [stats, setStats] = useState({
    totalDonations: 0,
    totalMoney: 0,
    totalItems: 0
  });
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '', description: '', category: 'Education', goalAmount: '', location: '', lat: '', lng: ''
  });

  useEffect(() => {
    fetchCampaigns();
    fetchVolunteers();
    fetchDonations();
  }, []);

  const fetchCampaigns = async () => {
    try {
      const response = await axios.get('/api/campaigns/ngo/my-campaigns');
      setCampaigns(response.data);
    } catch (error) {
      toast.error('Error loading campaigns');
    }
  };

  const fetchVolunteers = async () => {
    try {
      const response = await axios.get('/api/volunteers/ngo/all-requests');
      setVolunteers(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchDonations = async () => {
    try {
      const response = await axios.get('/api/donations/ngo/all-donations');
      setDonations(response.data);
      
      // Calculate stats
      const totalMoney = response.data
        .filter(d => d.type === 'money')
        .reduce((sum, d) => sum + d.amount, 0);
      const totalItems = response.data.filter(d => d.type === 'item').length;
      
      setStats({
        totalDonations: response.data.length,
        totalMoney,
        totalItems
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreateCampaign = async (e) => {
    e.preventDefault();
    const data = new FormData();
    Object.keys(formData).forEach(key => data.append(key, formData[key]));
    
    try {
      await axios.post('/api/campaigns', data);
      toast.success('Campaign created!');
      setShowModal(false);
      fetchCampaigns();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error creating campaign');
    }
  };

  const handleVolunteerResponse = async (requestId, status, responseMessage) => {
    try {
      await axios.put(`/api/volunteers/respond/${requestId}`, { status, responseMessage });
      toast.success(`Request ${status}`);
      fetchVolunteers();
    } catch (error) {
      toast.error('Error responding to request');
    }
  };

  return (
    <Container className="my-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="fw-bold">NGO Dashboard</h1>
        <Button className="btn-primary-custom" onClick={() => setShowModal(true)}>
          Create Campaign
        </Button>
      </div>

      <Row className="mb-4">
        <Col md={3}>
          <Card className="stat-card">
            <h3 className="stat-number">{campaigns.length}</h3>
            <p className="text-muted">Total Campaigns</p>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="stat-card">
            <h3 className="stat-number">{campaigns.filter(c => c.status === 'active').length}</h3>
            <p className="text-muted">Active Campaigns</p>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="stat-card">
            <h3 className="stat-number">₹{stats.totalMoney.toLocaleString()}</h3>
            <p className="text-muted">Total Raised</p>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="stat-card">
            <h3 className="stat-number">{stats.totalItems}</h3>
            <p className="text-muted">Items Donated</p>
          </Card>
        </Col>
      </Row>

      <Card className="dashboard-card mb-4">
        <Card.Body>
          <h4 className="fw-bold mb-4">My Campaigns</h4>
          {campaigns.length === 0 ? (
            <div className="text-center text-muted py-4">
              <p>No campaigns yet. Click "Create Campaign" to get started!</p>
            </div>
          ) : (
            campaigns.map(campaign => (
              <Card key={campaign._id} className="mb-3">
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <div>
                      <h5>{campaign.title}</h5>
                      <Badge bg={campaign.status === 'active' ? 'success' : 'secondary'} className="me-2">
                        {campaign.status}
                      </Badge>
                      <Badge bg="info">{campaign.category}</Badge>
                    </div>
                  </div>
                  <p className="text-muted mb-3">{campaign.description}</p>
                  <div className="progress-custom mb-2">
                    <div 
                      className="progress-bar-custom" 
                      style={{ width: `${Math.min((campaign.raisedAmount/campaign.goalAmount)*100, 100)}%` }}
                    ></div>
                  </div>
                  <div className="d-flex justify-content-between">
                    <small>₹{campaign.raisedAmount.toLocaleString()} / ₹{campaign.goalAmount.toLocaleString()}</small>
                    <small className="text-muted">{Math.round((campaign.raisedAmount/campaign.goalAmount)*100)}% funded</small>
                  </div>
                </Card.Body>
              </Card>
            ))
          )}
        </Card.Body>
      </Card>

      <Card className="dashboard-card mb-4">
        <Card.Body>
          <h4 className="fw-bold mb-4">Donations Received</h4>
          <Tabs defaultActiveKey="all" className="mb-3">
            <Tab eventKey="all" title={`All (${donations.length})`}>
              <Table responsive hover>
                <thead>
                  <tr>
                    <th>Donor</th>
                    <th>Campaign</th>
                    <th>Type</th>
                    <th>Details</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {donations.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center text-muted py-4">
                        No donations yet
                      </td>
                    </tr>
                  ) : (
                    donations.map(donation => (
                      <tr key={donation._id}>
                        <td>
                          <div>
                            <strong>{donation.donor?.name}</strong>
                            <br />
                            <small className="text-muted">{donation.donor?.email}</small>
                          </div>
                        </td>
                        <td>{donation.campaign?.title}</td>
                        <td>
                          <Badge bg={donation.type === 'money' ? 'success' : 'primary'}>
                            {donation.type}
                          </Badge>
                        </td>
                        <td>
                          {donation.type === 'money' ? (
                            <strong>₹{donation.amount?.toLocaleString()}</strong>
                          ) : (
                            <div>
                              <strong>{donation.itemQuantity} × {donation.itemName}</strong>
                              <br />
                              <small className="text-muted">
                                Condition: {donation.itemCondition}
                              </small>
                              {donation.itemDescription && (
                                <>
                                  <br />
                                  <small className="text-muted">{donation.itemDescription}</small>
                                </>
                              )}
                            </div>
                          )}
                        </td>
                        <td>{new Date(donation.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </Tab>
            
            <Tab eventKey="money" title={`Money (${donations.filter(d => d.type === 'money').length})`}>
              <Table responsive hover>
                <thead>
                  <tr>
                    <th>Donor</th>
                    <th>Campaign</th>
                    <th>Amount</th>
                    <th>Payment ID</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {donations.filter(d => d.type === 'money').map(donation => (
                    <tr key={donation._id}>
                      <td>
                        <div>
                          <strong>{donation.donor?.name}</strong>
                          <br />
                          <small className="text-muted">{donation.donor?.email}</small>
                        </div>
                      </td>
                      <td>{donation.campaign?.title}</td>
                      <td><strong>₹{donation.amount?.toLocaleString()}</strong></td>
                      <td><small className="text-muted">{donation.paymentId}</small></td>
                      <td>{new Date(donation.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Tab>
            
            <Tab eventKey="items" title={`Items (${donations.filter(d => d.type === 'item').length})`}>
              <Table responsive hover>
                <thead>
                  <tr>
                    <th>Donor</th>
                    <th>Campaign</th>
                    <th>Item</th>
                    <th>Quantity</th>
                    <th>Condition</th>
                    <th>Description</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {donations.filter(d => d.type === 'item').map(donation => (
                    <tr key={donation._id}>
                      <td>
                        <div>
                          <strong>{donation.donor?.name}</strong>
                          <br />
                          <small className="text-muted">{donation.donor?.email}</small>
                          {donation.donor?.phone && (
                            <>
                              <br />
                              <small className="text-muted">📞 {donation.donor.phone}</small>
                            </>
                          )}
                        </div>
                      </td>
                      <td>{donation.campaign?.title}</td>
                      <td><strong>{donation.itemName}</strong></td>
                      <td>{donation.itemQuantity}</td>
                      <td>
                        <Badge bg={
                          donation.itemCondition === 'New' ? 'success' :
                          donation.itemCondition === 'Like New' ? 'info' :
                          donation.itemCondition === 'Good' ? 'primary' : 'secondary'
                        }>
                          {donation.itemCondition}
                        </Badge>
                      </td>
                      <td>
                        <small className="text-muted">
                          {donation.itemDescription || '-'}
                        </small>
                      </td>
                      <td>{new Date(donation.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Tab>
          </Tabs>
        </Card.Body>
      </Card>

      <Card className="dashboard-card">
        <Card.Body>
          <h4 className="fw-bold mb-4">Volunteer Requests</h4>
          <Table responsive hover>
            <thead>
              <tr>
                <th>Volunteer</th>
                <th>Campaign</th>
                <th>Message</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {volunteers.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center text-muted py-4">
                    No volunteer requests yet
                  </td>
                </tr>
              ) : (
                volunteers.map(vol => (
                  <tr key={vol._id}>
                    <td>
                      <div>
                        <strong>{vol.volunteer?.name}</strong>
                        <br />
                        <small className="text-muted">{vol.volunteer?.email}</small>
                      </div>
                    </td>
                    <td>{vol.campaign?.title}</td>
                    <td>{vol.message}</td>
                    <td>
                      <Badge bg={
                        vol.status === 'pending' ? 'warning' : 
                        vol.status === 'accepted' ? 'success' : 'danger'
                      }>
                        {vol.status}
                      </Badge>
                    </td>
                    <td>
                      {vol.status === 'pending' && (
                        <>
                          <Button 
                            size="sm" 
                            variant="success" 
                            className="me-2" 
                            onClick={() => handleVolunteerResponse(vol._id, 'accepted', 'Welcome to our team!')}
                          >
                            Accept
                          </Button>
                          <Button 
                            size="sm" 
                            variant="danger" 
                            onClick={() => handleVolunteerResponse(vol._id, 'rejected', 'Thank you for your interest')}
                          >
                            Reject
                          </Button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Create New Campaign</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleCreateCampaign}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Title</Form.Label>
              <Form.Control 
                value={formData.title} 
                onChange={(e) => setFormData({...formData, title: e.target.value})} 
                placeholder="Enter campaign title"
                required 
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control 
                as="textarea" 
                rows={3} 
                value={formData.description} 
                onChange={(e) => setFormData({...formData, description: e.target.value})} 
                placeholder="Describe your campaign and its goals"
                required 
              />
            </Form.Group>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Category</Form.Label>
                  <Form.Select 
                    value={formData.category} 
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                  >
                    <option>Education</option>
                    <option>Health</option>
                    <option>Environment</option>
                    <option>Disaster Relief</option>
                    <option>Animal Welfare</option>
                    <option>Community Development</option>
                    <option>Other</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Goal Amount (₹)</Form.Label>
                  <Form.Control 
                    type="number" 
                    value={formData.goalAmount} 
                    onChange={(e) => setFormData({...formData, goalAmount: e.target.value})} 
                    placeholder="100000"
                    required 
                  />
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>Location</Form.Label>
              <Form.Control 
                value={formData.location} 
                onChange={(e) => setFormData({...formData, location: e.target.value})} 
                placeholder="City, State"
                required 
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" className="btn-primary-custom">Create Campaign</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
}

export default NGODashboard;
