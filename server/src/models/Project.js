import mongoose from 'mongoose';

const memberSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    role: {
      type: String,
      enum: ['admin', 'member'],
      default: 'member',
      required: true
    }
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      minlength: 2,
      maxlength: 120
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: ''
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    members: {
      type: [memberSchema],
      validate: {
        validator(members) {
          const ids = members.map((member) => member.user.toString());
          return ids.length === new Set(ids).size;
        },
        message: 'Project members must be unique'
      }
    }
  },
  { timestamps: true }
);

projectSchema.pre('validate', function ensureOwnerAdmin(next) {
  if (!this.owner) return next();

  const ownerId = this.owner.toString();
  const ownerMember = this.members.find((member) => member.user.toString() === ownerId);

  if (ownerMember) {
    ownerMember.role = 'admin';
  } else {
    this.members.push({ user: this.owner, role: 'admin' });
  }

  next();
});

export const Project = mongoose.model('Project', projectSchema);
