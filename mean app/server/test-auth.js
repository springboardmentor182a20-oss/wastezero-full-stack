const http = require('http');

// Test user registration
const testRegistration = () => {
  console.log('Testing registration...');
  
  const postData = JSON.stringify({
    email: 'newuser@example.com',
    password: 'password123',
    role: 'volunteer',
    username: 'newuser'
  });

  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/register',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  const req = http.request(options, (res) => {
    let responseBody = '';
    
    res.on('data', (chunk) => {
      responseBody += chunk;
    });
    
    res.on('end', () => {
      console.log('Registration Response Status:', res.statusCode);
      console.log('Registration Response:', responseBody);
      
      setTimeout(() => {
        testLogin();
      }, 1000);
    });
  });

  req.on('error', (e) => {
    console.error('Registration Error:', e.message);
  });

  req.write(postData);
  req.end();
};

// Test user login
const testLogin = () => {
  console.log('Testing login...');
  
  const postData = JSON.stringify({
    email: 'newuser@example.com',
    password: 'password123'
  });

  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  const req = http.request(options, (res) => {
    let responseBody = '';
    
    res.on('data', (chunk) => {
      responseBody += chunk;
    });
    
    res.on('end', () => {
      console.log('Login Response Status:', res.statusCode);
      console.log('Login Response:', responseBody);
      console.log('Authentication tests completed!');
    });
  });

  req.on('error', (e) => {
    console.error('Login Error:', e.message);
  });

  req.write(postData);
  req.end();
};

// Test health endpoint first
const testHealth = () => {
  console.log('Testing health endpoint...');
  
  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/health',
    method: 'GET'
  };

  const req = http.request(options, (res) => {
    let responseBody = '';
    
    res.on('data', (chunk) => {
      responseBody += chunk;
    });
    
    res.on('end', () => {
      console.log('Health Check Status:', res.statusCode);
      console.log('Health Check Response:', responseBody);
      
      if (res.statusCode === 200) {
        console.log('Server is healthy, testing authentication...');
        setTimeout(() => {
          testRegistration();
        }, 1000);
      }
    });
  });

  req.on('error', (e) => {
    console.error('Health Check Error:', e.message);
  });

  req.end();
};

// Start tests
console.log('Starting API tests...');
testHealth();