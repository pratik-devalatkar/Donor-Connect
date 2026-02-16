import { Container, Row, Col, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

function Home() {
  return (
    <>
      <div className="hero-section">
        <Container>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 className="display-3 fw-bold mb-4">
              Connect. Contribute. Make a Difference.
            </h1>
            <p className="lead mb-5 fs-4">
              Join thousands of donors, volunteers, and NGOs working together to create positive change
            </p>
            <div>
              <Button as={Link} to="/campaigns" size="lg" className="btn-primary-custom me-3">
                Explore Campaigns
              </Button>
              <Button as={Link} to="/register" size="lg" variant="outline-light">
                Join Us Today
              </Button>
            </div>
          </motion.div>
        </Container>
      </div>

      <Container className="my-5 py-5">
        <Row className="text-center mb-5">
          <Col>
            <h2 className="fw-bold mb-3">How DonorConnect Works</h2>
            <p className="text-muted">Simple, transparent, and impactful</p>
          </Col>
        </Row>

        <Row className="g-4">
          <Col md={4}>
            <motion.div 
              whileHover={{ scale: 1.05 }}
              className="card-custom p-4 text-center"
            >
              <div className="fs-1 mb-3">🎯</div>
              <h4 className="mb-3">Discover Campaigns</h4>
              <p className="text-muted">
                Browse verified NGO campaigns and find causes that matter to you
              </p>
            </motion.div>
          </Col>
          <Col md={4}>
            <motion.div 
              whileHover={{ scale: 1.05 }}
              className="card-custom p-4 text-center"
            >
              <div className="fs-1 mb-3">💝</div>
              <h4 className="mb-3">Contribute</h4>
              <p className="text-muted">
                Donate money or items, or volunteer your time and skills
              </p>
            </motion.div>
          </Col>
          <Col md={4}>
            <motion.div 
              whileHover={{ scale: 1.05 }}
              className="card-custom p-4 text-center"
            >
              <div className="fs-1 mb-3">🌟</div>
              <h4 className="mb-3">Track Impact</h4>
              <p className="text-muted">
                See real-time updates and measure your contribution's impact
              </p>
            </motion.div>
          </Col>
        </Row>

        <Row className="mt-5 pt-5">
          <Col md={6} className="mb-4">
            <div className="stat-card">
              <div className="stat-number">10,000+</div>
              <p className="text-muted mb-0">Active Donors</p>
            </div>
          </Col>
          <Col md={6} className="mb-4">
            <div className="stat-card">
              <div className="stat-number">500+</div>
              <p className="text-muted mb-0">Verified NGOs</p>
            </div>
          </Col>
        </Row>

        <Row className="mt-5 pt-5 text-center">
          <Col>
            <h2 className="fw-bold mb-4">Ready to Make a Difference?</h2>
            <Button as={Link} to="/register" size="lg" className="btn-primary-custom">
              Get Started Now
            </Button>
          </Col>
        </Row>
      </Container>
    </>
  );
}

export default Home;
