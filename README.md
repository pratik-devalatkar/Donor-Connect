# DonorConnect - MERN Stack Social Contribution Platform

DonorConnect is a comprehensive web platform that connects NGOs, Donors, and Volunteers in a unified ecosystem. The system supports campaign creation, monetary and item donations, volunteer coordination, and real-time communication.

## Features

### For Donors
- Browse and filter campaigns by category
- Donate money via Razorpay payment gateway
- Donate items to campaigns
- View donation history
- Download donation certificates
- Chat with NGOs

### For Volunteers
- Browse available campaigns
- Send volunteer requests to NGOs
- Track request status (pending/accepted/rejected)
- Chat with NGOs after approval
- View joined campaigns

### For NGOs
- Create and manage campaigns
- Upload campaign images
- Set campaign goals and locations
- Accept/reject volunteer requests
- View donations received
- Communicate with donors and volunteers
- Dashboard with campaign analytics

### For Admins
- Verify new NGO registrations
- View platform statistics
- Manage NGOs
- Monitor campaigns and activities

## Tech Stack

### Frontend
- React 18 with Vite
- React Router DOM for navigation
- Bootstrap 5 & React Bootstrap for UI
- Framer Motion for animations
- Leaflet & React Leaflet for maps
- Socket.io Client for real-time chat
- Axios for API calls
- React Toastify for notifications

### Backend
- Node.js & Express.js
- MongoDB with Mongoose
- JWT for authentication
- Bcrypt for password hashing
- Multer for file uploads
- Socket.io for real-time communication
- Razorpay for payment processing
- PDFKit for certificate generation

## Project Structure

```
donorconnect/
├── backend/
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   ├── middleware/      # Auth & upload middleware
│   ├── uploads/         # Uploaded files
│   ├── server.js        # Main server file
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/  # Reusable components
    │   ├── pages/       # Page components
    │   ├── context/     # React context
    │   ├── App.jsx      # Main app component
    │   └── main.jsx     # Entry point
    ├── index.html
    └── package.json
```

## Installation Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4 or higher)
- npm or yarn

### Step 1: Extract the Project
```bash
unzip donorconnect.zip
cd donorconnect
```

### Step 2: Install Backend Dependencies
```bash
cd backend
npm install
```

### Step 3: Configure Backend Environment
Create/edit the `.env` file in the backend directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/donorconnect
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

**Important Notes:**
- Change the JWT_SECRET to a strong random string in production
- Get Razorpay API keys from https://razorpay.com/
- For testing, you can use Razorpay's test mode keys

### Step 4: Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

### Step 5: Start MongoDB
Make sure MongoDB is running on your system:
```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
# or
mongod
```

### Step 6: Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm start
# or for development with auto-reload:
npm run dev
```

Backend will run on: http://localhost:5000

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Frontend will run on: http://localhost:5173

### Step 7: Access the Application
Open your browser and navigate to: http://localhost:5173

## Default Accounts

You'll need to create accounts for testing:

### Create Admin Account (Manually in MongoDB)
```javascript
// Connect to MongoDB and run:
db.users.insertOne({
  name: "Admin User",
  email: "admin@donorconnect.com",
  password: "$2a$10$YourHashedPasswordHere", // Use bcrypt to hash "admin123"
  role: "admin",
  verified: true,
  createdAt: new Date()
})
```

Or register normally and change the role in MongoDB:
```javascript
db.users.updateOne(
  { email: "youremail@example.com" },
  { $set: { role: "admin" } }
)
```

### Test Accounts
1. **Donor**: Register as a donor through the registration page
2. **Volunteer**: Register as a volunteer through the registration page
3. **NGO**: Register as an NGO (requires admin verification)

## Usage Guide

### For NGOs:
1. Register as an NGO with valid details
2. Wait for admin verification
3. Once verified, create campaigns with details and images
4. Manage volunteer requests
5. View donations received

### For Donors:
1. Register as a donor
2. Browse campaigns
3. Donate money or items
4. Download donation certificates
5. Chat with NGOs

### For Volunteers:
1. Register as a volunteer
2. Browse campaigns
3. Send volunteer requests
4. Chat with NGOs once accepted

### For Admins:
1. Login with admin credentials
2. Verify pending NGOs
3. Monitor platform statistics

## Features in Detail

### Authentication & Authorization
- JWT-based authentication
- Role-based access control
- Protected routes for different user types

### Campaign Management
- Create campaigns with images and locations
- Set monetary goals
- Track donations in real-time
- Campaign categories and filtering

### Payment Processing
- Razorpay integration for secure payments
- Payment verification
- Automatic receipt generation

### Certificate Generation
- Automatic PDF certificate generation
- Downloadable for all donations
- Unique donation IDs

### Real-time Chat
- Socket.io powered messaging
- Persistent message history
- Real-time notifications

### Maps Integration
- Leaflet maps for campaign locations
- Interactive markers
- Location-based filtering

## API Endpoints

### Authentication
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - Login user
- GET `/api/auth/me` - Get current user

### Campaigns
- GET `/api/campaigns` - Get all campaigns
- GET `/api/campaigns/:id` - Get campaign by ID
- POST `/api/campaigns` - Create campaign (NGO only)
- PUT `/api/campaigns/:id` - Update campaign
- DELETE `/api/campaigns/:id` - Delete campaign

### Donations
- POST `/api/donations/create-order` - Create payment order
- POST `/api/donations/verify-payment` - Verify payment
- POST `/api/donations/item-donation` - Submit item donation
- GET `/api/donations/my-donations` - Get user donations
- GET `/api/donations/certificate/:id` - Download certificate

### Volunteers
- POST `/api/volunteers/request` - Send volunteer request
- GET `/api/volunteers/my-requests` - Get volunteer's requests
- PUT `/api/volunteers/respond/:id` - Respond to request (NGO)

### Messages
- GET `/api/messages/conversations` - Get conversations
- GET `/api/messages/:userId` - Get messages with user
- POST `/api/messages` - Send message

### Admin
- GET `/api/admin/pending-ngos` - Get pending NGOs
- PUT `/api/admin/verify-ngo/:id` - Verify NGO
- PUT `/api/admin/reject-ngo/:id` - Reject NGO
- GET `/api/admin/stats` - Get platform statistics

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check the MONGODB_URI in .env file

2. **Port Already in Use**
   - Change the PORT in backend .env file
   - Or kill the process using the port

3. **Payment Not Working**
   - Verify Razorpay API keys are correct
   - Use test mode keys for development

4. **Images Not Loading**
   - Check the uploads folder exists
   - Verify file permissions

5. **Socket.io Connection Issues**
   - Ensure backend is running
   - Check CORS configuration

## Security Considerations

- Always use HTTPS in production
- Change default JWT_SECRET
- Implement rate limiting for API endpoints
- Validate and sanitize all user inputs
- Use environment variables for sensitive data
- Regular security audits
- Keep dependencies updated

## Future Enhancements

- Email notifications
- SMS alerts for donations
- Social media integration
- Advanced analytics dashboard
- Mobile app (React Native)
- Multi-language support
- Payment history export
- Tax receipt generation
- Campaign sharing features
- Volunteer skill matching

## Support

For issues or questions:
- Create an issue in the repository
- Contact: support@donorconnect.com

## License

MIT License - feel free to use this project for learning and development.

## Credits

Developed as a comprehensive MERN stack social contribution platform.
