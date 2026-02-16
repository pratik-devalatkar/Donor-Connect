import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Modal, Form, Badge } from 'react-bootstrap';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';

function CampaignDetail() {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showMoneyModal, setShowMoneyModal] = useState(false);
  const [showItemModal, setShowItemModal] = useState(false);
  const [showVolunteerModal, setShowVolunteerModal] = useState(false);
  const [donationAmount, setDonationAmount] = useState('');
  const [itemDonation, setItemDonation] = useState({
    itemName: '', itemDescription: '', itemQuantity: 1, itemCondition: 'New'
  });
  const [volunteerMessage, setVolunteerMessage] = useState('');

  useEffect(() => {
    fetchCampaign();
  }, [id]);

  const fetchCampaign = async () => {
    try {
      const response = await axios.get(`/api/campaigns/${id}`);
      setCampaign(response.data);
    } catch (error) {
      toast.error('Error loading campaign');
    } finally {
      setLoading(false);
    }
  };

  const handleMoneyDonation = async () => {
    if (!user) {
      toast.error('Please login to donate');
      navigate('/login');
      return;
    }

    try {
      const orderResponse = await axios.post('/api/donations/create-order', {
        amount: parseInt(donationAmount),
        campaignId: id
      });

      const options = {
        key: 'rzp_test_dummy', // Use actual Razorpay key
        amount: orderResponse.data.amount,
        currency: orderResponse.data.currency,
        order_id: orderResponse.data.orderId,
        name: 'DonorConnect',
        description: campaign.title,
        handler: async (response) => {
          await axios.post('/api/donations/verify-payment', {
            orderId: orderResponse.data.orderId,
            paymentId: response.razorpay_payment_id,
            signature: response.razorpay_signature,
            campaignId: id,
            amount: parseInt(donationAmount)
          });
          toast.success('Donation successful!');
          setShowMoneyModal(false);
          fetchCampaign();
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      toast.error('Payment failed');
    }
  };

  const handleItemDonation = async () => {
    if (!user) {
      toast.error('Please login to donate');
      navigate('/login');
      return;
    }

    try {
      await axios.post('/api/donations/item-donation', { ...itemDonation, campaignId: id });
      toast.success('Item donation submitted!');
      setShowItemModal(false);
    } catch (error) {
      toast.error('Submission failed');
    }
  };

  const handleVolunteerRequest = async () => {
    if (!user) {
      toast.error('Please login to volunteer');
      navigate('/login');
      return;
    }

    try {
      await axios.post('/api/volunteers/request', { campaignId: id, message: volunteerMessage });
      toast.success('Volunteer request submitted!');
      setShowVolunteerModal(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Request failed');
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-custom mx-auto"></div>
      </div>
    );
  }

  if (!campaign) return null;

  const progressPercentage = Math.min((campaign.raisedAmount / campaign.goalAmount) * 100, 100);

  return (
    <Container className="my-5">
      <Row>
        <Col lg={8}>
          {campaign.image && (
            <img 
              src={`http://localhost:5000${campaign.image}`}
              alt={campaign.title}
              className="w-100 rounded mb-4"
              style={{ maxHeight: '400px', objectFit: 'cover' }}
            />
          )}
          
          <h1 className="fw-bold mb-3">{campaign.title}</h1>
          <div className="mb-3">
            <Badge bg="primary" className="me-2">{campaign.category}</Badge>
            <Badge bg="success">{campaign.status}</Badge>
          </div>
          
          <Card className="card-custom mb-4">
            <Card.Body>
              <h5 className="fw-bold mb-3">About This Campaign</h5>
              <p>{campaign.description}</p>
              <p>📍 {campaign.location}</p>
            </Card.Body>
          </Card>

          {campaign.coordinates && (
            <Card className="card-custom mb-4">
              <Card.Body>
                <h5 className="fw-bold mb-3">Location</h5>
                <MapContainer 
                  center={[campaign.coordinates.lat, campaign.coordinates.lng]} 
                  zoom={13}
                  style={{ height: '300px', borderRadius: '8px' }}
                >
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <Marker position={[campaign.coordinates.lat, campaign.coordinates.lng]}>
                    <Popup>{campaign.location}</Popup>
                  </Marker>
                </MapContainer>
              </Card.Body>
            </Card>
          )}
        </Col>

        <Col lg={4}>
          <Card className="card-custom sticky-top" style={{ top: '100px' }}>
            <Card.Body>
              <h3 className="fw-bold mb-3">₹{campaign.raisedAmount.toLocaleString()}</h3>
              <p className="text-muted mb-3">raised of ₹{campaign.goalAmount.toLocaleString()}</p>
              
              <div className="progress-custom mb-4">
                <div className="progress-bar-custom" style={{ width: `${progressPercentage}%` }}></div>
              </div>
              {user?.role === 'donor' && (
              <Button className="w-100 btn-primary-custom mb-2" onClick={() => setShowMoneyModal(true)}>
                Donate Money
              </Button> )}
              {user?.role === 'donor' && (
              <Button className="w-100 mb-2" variant="outline-primary" onClick={() => setShowItemModal(true)}>
                Donate Items
              </Button> )}
              {user?.role === 'volunteer' && (
                <Button className="w-100" variant="outline-success" onClick={() => setShowVolunteerModal(true)}>
                  Volunteer
                </Button>
              )}

              <hr className="my-4" />

              <h6 className="fw-bold mb-3">Campaign by</h6>
              <p className="mb-0"><strong>{campaign.ngo.ngoName || campaign.ngo.name}</strong></p>
              <p className="text-muted small">{campaign.ngo.email}</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Money Donation Modal */}
      <Modal show={showMoneyModal} onHide={() => setShowMoneyModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Make a Donation</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label>Amount (₹)</Form.Label>
            <Form.Control
              type="number"
              value={donationAmount}
              onChange={(e) => setDonationAmount(e.target.value)}
              className="form-control-custom"
              min="1"
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowMoneyModal(false)}>Cancel</Button>
          <Button className="btn-primary-custom" onClick={handleMoneyDonation}>Proceed to Pay</Button>
        </Modal.Footer>
      </Modal>

      {/* Item Donation Modal */}
      <Modal show={showItemModal} onHide={() => setShowItemModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Donate Items</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Item Name</Form.Label>
            <Form.Control
              type="text"
              value={itemDonation.itemName}
              onChange={(e) => setItemDonation({...itemDonation, itemName: e.target.value})}
              className="form-control-custom"
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Description</Form.Label>
            <Form.Control
              as="textarea"
              rows={2}
              value={itemDonation.itemDescription}
              onChange={(e) => setItemDonation({...itemDonation, itemDescription: e.target.value})}
              className="form-control-custom"
            />
          </Form.Group>
          <Row>
            <Col>
              <Form.Group className="mb-3">
                <Form.Label>Quantity</Form.Label>
                <Form.Control
                  type="number"
                  value={itemDonation.itemQuantity}
                  onChange={(e) => setItemDonation({...itemDonation, itemQuantity: e.target.value})}
                  className="form-control-custom"
                  min="1"
                />
              </Form.Group>
            </Col>
            <Col>
              <Form.Group>
                <Form.Label>Condition</Form.Label>
                <Form.Select
                  value={itemDonation.itemCondition}
                  onChange={(e) => setItemDonation({...itemDonation, itemCondition: e.target.value})}
                  className="form-control-custom"
                >
                  <option>New</option>
                  <option>Like New</option>
                  <option>Good</option>
                  <option>Fair</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowItemModal(false)}>Cancel</Button>
          <Button className="btn-primary-custom" onClick={handleItemDonation}>Submit</Button>
        </Modal.Footer>
      </Modal>

      {/* Volunteer Modal */}
      <Modal show={showVolunteerModal} onHide={() => setShowVolunteerModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Volunteer Request</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label>Why do you want to volunteer?</Form.Label>
            <Form.Control
              as="textarea"
              rows={4}
              value={volunteerMessage}
              onChange={(e) => setVolunteerMessage(e.target.value)}
              className="form-control-custom"
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowVolunteerModal(false)}>Cancel</Button>
          <Button className="btn-primary-custom" onClick={handleVolunteerRequest}>Submit Request</Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}

export default CampaignDetail;
