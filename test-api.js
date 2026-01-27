// Event Pulse API Test Script (Node.js)
// Usage: node test-api.js

const http = require('http');

const BASE_URL = 'http://localhost:5000';

// Helper function to make HTTP requests
function makeRequest(method, path, data = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(url, options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on('error', reject);

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function runTests() {
  console.log('=== Event Pulse API Test Script ===\n');

  try {
    // Test 1: Health Check
    console.log('1. Testing Health Endpoint...');
    const health = await makeRequest('GET', '/api/health');
    console.log('Status:', health.status);
    console.log('Response:', JSON.stringify(health.data, null, 2));
    console.log('');

    // Test 2: Register
    console.log('2. Testing Register Endpoint...');
    const register = await makeRequest('POST', '/api/auth/register', {
      name: 'Test User',
      email: `test${Date.now()}@example.com`,
      password: 'password123',
    });
    console.log('Status:', register.status);
    console.log('Response:', JSON.stringify(register.data, null, 2));
    console.log('');

    // Test 3: Login
    console.log('3. Testing Login Endpoint...');
    const login = await makeRequest('POST', '/api/auth/login', {
      email: 'test@example.com',
      password: 'password123',
    });
    console.log('Status:', login.status);
    console.log('Response:', JSON.stringify(login.data, null, 2));
    console.log('');

    if (login.data && login.data.token) {
      const token = login.data.token;
      console.log('Token received:', token.substring(0, 50) + '...\n');

      // Test 4: Get Events
      console.log('4. Testing Get Events...');
      const events = await makeRequest('GET', '/api/events', null, token);
      console.log('Status:', events.status);
      console.log('Response:', JSON.stringify(events.data, null, 2));
    } else {
      console.log('⚠️  Login failed - make sure user exists');
    }

    console.log('\n=== Test Complete ===');
  } catch (error) {
    console.error('Error:', error.message);
    console.log('\n⚠️  Make sure the server is running on port 5000');
  }
}

runTests();
