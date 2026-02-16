import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

function Campaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  const categories = ['All', 'Education', 'Health', 'Environment', 'Disaster Relief', 'Animal Welfare', 'Community Development', 'Other'];

  useEffect(() => {
    fetchCampaigns();
  }, [category, search]);

  const fetchCampaigns = async () => {
    try {
      const response = await axios.get('/api/campaigns', {
        params: { category: category !== 'All' ? category : '', search }
      });
      setCampaigns(response.data);
    } catch (error) {
      console.error('Error fetching campaigns:', error);
    } finally {
      setLoading(false);
    }
  };

  const getProgressPercentage = (raised, goal) => {
    return Math.min((raised / goal) * 100, 100);
  };

  return (
    <Container className="my-5">
      <h1 className="text-center mb-2 fw-bold">Explore Campaigns</h1>
      <p className="text-center text-muted mb-5">Support causes that matter to you</p>

      <Row className="mb-4">
        <Col md={6} className="mb-3">
          <Form.Control
            type="text"
            placeholder="Search campaigns..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-control-custom"
          />
        </Col>
        <Col md={6}>
          <div className="d-flex flex-wrap">
            {categories.map((cat) => (
              <span
                key={cat}
                className={`filter-chip ${category === cat ? 'active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </span>
            ))}
          </div>
        </Col>
      </Row>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-custom mx-auto"></div>
        </div>
      ) : campaigns.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <h3>No campaigns found</h3>
          <p>Try adjusting your filters</p>
        </div>
      ) : (
        <Row className="g-4">
          {campaigns.map((campaign) => (
            <Col md={6} lg={4} key={campaign._id}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="campaign-card card-custom h-100">
                  {campaign.image && (
                    <Card.Img
                      variant="top"
                      src={`http://localhost:5000${campaign.image}`}
                      className="campaign-image"
                    />
                  )}
                  <Card.Body>
                    <div className="mb-2">
                      <Badge className="badge-custom" bg="primary">{campaign.category}</Badge>
                    </div>
                    <Card.Title className="fw-bold">{campaign.title}</Card.Title>
                    <Card.Text className="text-muted">
                      {campaign.description.substring(0, 100)}...
                    </Card.Text>
                    <div className="mb-3">
                      <div className="d-flex justify-content-between mb-2">
                        <small className="text-muted">Raised</small>
                        <small className="fw-bold">
                          ₹{campaign.raisedAmount.toLocaleString()} / ₹{campaign.goalAmount.toLocaleString()}
                        </small>
                      </div>
                      <div className="progress-custom">
                        <div
                          className="progress-bar-custom"
                          style={{ width: `${getProgressPercentage(campaign.raisedAmount, campaign.goalAmount)}%` }}
                        ></div>
                      </div>
                    </div>
                    <div>
                      {campaign.latitude && campaign.longitude && (
                        <div
                          className="map-container mt-3"
                          onClick={() => window.open(`https://www.google.com/maps?q=${campaign.latitude},${campaign.longitude}`, "_blank")}
                        >
                          <MapContainer
                            center={[campaign.latitude, campaign.longitude]}
                            zoom={13}
                            scrollWheelZoom={false}
                            className="map-leaflet"
                            style={{ height: "150px", width: "100%" }}
                          >
                            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                            <Marker position={[campaign.latitude, campaign.longitude]}>
                              <Popup>{campaign.location || "Campaign Location"}</Popup>
                            </Marker>
                          </MapContainer>
                        </div>
                      )}
                    </div>
                    <div className="d-flex justify-content-between align-items-center">
                      {/* <small className="text-muted">
                        📍 {campaign.location}
                      </small> */}
                      {/* MAP */}
                      <Link to={`/campaigns/${campaign._id}`} className="btn btn-sm btn-primary-custom">
                        View Details
                      </Link>
                    </div>
                  </Card.Body>
                </Card>
              </motion.div>
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
}

export default Campaigns;
