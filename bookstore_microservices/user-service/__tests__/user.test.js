const request = require('supertest');
const app = require('../index');

describe('User Service', ()=> {
  it('signup and login flow', async ()=> {
    const email = 'test+' + Date.now() + '@example.com';
    const signup = await request(app).post('/signup').send({email, password:'abc123', name:'T'});
    expect(signup.status).toBe(201);
    const token = signup.body.token;
    expect(token).toBeDefined();
    const login = await request(app).post('/login').send({email, password:'abc123'});
    expect(login.status).toBe(200);
    expect(login.body.token).toBeDefined();
  }, 15000);
});
