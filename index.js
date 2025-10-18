const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Your profile information
const USER_PROFILE = {
  email: process.env.USER_EMAIL || "test@example.com",
  name: process.env.USER_NAME || "Test User",
  stack: process.env.USER_STACK || "Node.js/Express"
};

// Utility function to get current UTC timestamp
function getCurrentTimestamp() {
  return new Date().toISOString();
}

// Function to fetch cat fact with error handling
async function fetchCatFact() {
  try {
    const response = await axios.get('https://catfact.ninja/fact', {
      timeout: 5000
    });
    return response.data.fact;
  } catch (error) {
    console.log('Using fallback cat fact due to API error');
    const fallbackFacts = [
      "Cats have five toes on their front paws, but only four on their back paws.",
      "A group of cats is called a clowder.",
      "Cats sleep for 70% of their lives."
    ];
    return fallbackFacts[Math.floor(Math.random() * fallbackFacts.length)];
  }
}

// Main endpoint
app.get('/me', async (req, res) => {
  console.log('📨 GET /me request received');
  
  try {
    const timestamp = getCurrentTimestamp();
    const fact = await fetchCatFact();
    
    const response = {
      status: "success",
      user: USER_PROFILE,
      timestamp: timestamp,
      fact: fact
    };
    
    console.log('✅ Sending response:', response);
    
    res.setHeader('Content-Type', 'application/json');
    res.status(200).json(response);
    
  } catch (error) {
    console.error('❌ Error in /me endpoint:', error);
    res.status(500).json({
      status: "error",
      message: "Internal server error",
      timestamp: getCurrentTimestamp()
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  console.log('❤️ Health check requested');
  res.json({
    status: "success",
    message: "Server is running",
    timestamp: getCurrentTimestamp()
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.send(`
    <html>
      <body>
        <h1>Profile API Server</h1>
        <p>Endpoints available:</p>
        <ul>
          <li><a href="/me">GET /me</a> - Profile with cat fact</li>
          <li><a href="/health">GET /health</a> - Health check</li>
        </ul>
      </body>
    </html>
  `);
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 Local: http://localhost:${PORT}`);
  console.log(`📍 Network: http://0.0.0.0:${PORT}`);
});

module.exports = app;