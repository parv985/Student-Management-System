const http = require('http');

const payload = JSON.stringify({
  email: 'admin123@edu.in',
  password: 'admin@123',
  role: 'Admin'
});

const req = http.request({
  hostname: 'localhost',
  port: 5000,
  path: '/api/auth/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': payload.length
  }
}, (res) => {
  let body = '';
  res.on('data', d => body += d);
  res.on('end', () => {
    const data = JSON.parse(body);
    const token = data.token;
    
    // Now fetch students
    const req2 = http.request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/students',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    }, (res2) => {
      let body2 = '';
      res2.on('data', d => body2 += d);
      res2.on('end', () => console.log('Students Response:', res2.statusCode, body2));
    });
    req2.on('error', console.error);
    req2.end();
  });
});

req.on('error', console.error);
req.write(payload);
req.end();
