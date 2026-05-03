import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { app } from '../src/app.js';

let mongo;

async function signup(email, name = 'Test User') {
  const response = await request(app).post('/api/auth/signup').send({
    name,
    email,
    password: 'password123'
  });

  return response.body;
}

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-secret';
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

beforeEach(async () => {
  await mongoose.connection.db.dropDatabase();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe('project and task access', () => {
  it('requires task assignees to belong to the project', async () => {
    const admin = await signup('admin@example.com', 'Admin User');
    const outsider = await signup('outsider@example.com', 'Outside User');

    const projectResponse = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ name: 'Launch Plan' });

    const response = await request(app)
      .post(`/api/projects/${projectResponse.body.project._id}/tasks`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({
        title: 'Draft brief',
        assignee: outsider.user._id,
        dueDate: new Date(Date.now() + 86400000).toISOString()
      });

    expect(response.status).toBe(400);
  });

  it('prevents members from managing project membership', async () => {
    const admin = await signup('admin@example.com', 'Admin User');
    const member = await signup('member@example.com', 'Member User');
    const extra = await signup('extra@example.com', 'Extra User');

    const projectResponse = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ name: 'Migration' });

    await request(app)
      .post(`/api/projects/${projectResponse.body.project._id}/members`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ email: member.user.email, role: 'member' });

    const response = await request(app)
      .post(`/api/projects/${projectResponse.body.project._id}/members`)
      .set('Authorization', `Bearer ${member.token}`)
      .send({ email: extra.user.email, role: 'member' });

    expect(response.status).toBe(403);
  });
});
