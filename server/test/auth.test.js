import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { app } from '../src/app.js';
import { User } from '../src/models/User.js';

let mongo;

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

describe('auth routes', () => {
  it('signs up a user and returns a token', async () => {
    const response = await request(app).post('/api/auth/signup').send({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'password123'
    });

    expect(response.status).toBe(201);
    expect(response.body.token).toBeTruthy();
    expect(response.body.user.email).toBe('ada@example.com');
  });

  it('rejects duplicate emails', async () => {
    const user = new User({ name: 'Ada Lovelace', email: 'ada@example.com' });
    await user.setPassword('password123');
    await user.save();

    const response = await request(app).post('/api/auth/signup').send({
      name: 'Ada Again',
      email: 'ada@example.com',
      password: 'password123'
    });

    expect(response.status).toBe(409);
  });
});
