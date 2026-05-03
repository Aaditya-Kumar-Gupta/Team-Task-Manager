import { Router } from 'express';
import { body } from 'express-validator';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { User } from '../models/User.js';
import { HttpError } from '../utils/httpError.js';
import { signToken } from '../utils/tokens.js';

const router = Router();

router.post(
  '/signup',
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2-80 characters'),
    body('email').trim().isEmail().normalizeEmail().withMessage('Email is invalid'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
  ],
  validateRequest,
  async (req, res, next) => {
    try {
      const existingUser = await User.findOne({ email: req.body.email });

      if (existingUser) {
        throw new HttpError(409, 'Email is already registered');
      }

      const user = new User({
        name: req.body.name,
        email: req.body.email
      });

      await user.setPassword(req.body.password);
      await user.save();

      res.status(201).json({
        token: signToken(user),
        user
      });
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  '/login',
  [
    body('email').trim().isEmail().normalizeEmail().withMessage('Email is invalid'),
    body('password').notEmpty().withMessage('Password is required')
  ],
  validateRequest,
  async (req, res, next) => {
    try {
      const user = await User.findOne({ email: req.body.email }).select('+passwordHash');

      if (!user || !(await user.comparePassword(req.body.password))) {
        throw new HttpError(401, 'Invalid email or password');
      }

      res.json({
        token: signToken(user),
        user
      });
    } catch (error) {
      next(error);
    }
  }
);

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

export default router;
