const mongoose = require('mongoose');

const ROLES = ['Intern', 'SDE', 'Manager'];
const PURPOSES = ['decision', 'planning', 'status-update', 'information', 'other'];
const STATUSES = ['live', 'completed'];
const RATINGS = ['high', 'medium', 'low'];

// Shared with the request validation, so both use the same numbers.
const LIMITS = {
  title: { min: 3, max: 100 },
  count: { min: 1, max: 500 },
  // Not in the spec: stops a huge rate from making the total infinite.
  hourlyRate: { max: 1000000 },
  durationMinutes: { min: 1, max: 480 },
};

// A live meeting has no end time or results yet.
function isCompleted() {
  return this.status === 'completed';
}

const attendeeSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ROLES, required: true },
    count: {
      type: Number,
      required: true,
      min: LIMITS.count.min,
      max: LIMITS.count.max,
      validate: { validator: Number.isInteger, message: 'count must be a whole number' },
    },
    hourlyRate: {
      type: Number,
      required: true,
      max: LIMITS.hourlyRate.max,
      validate: { validator: (rate) => rate > 0, message: 'hourlyRate must be above 0' },
    },
  },
  { _id: false }
);

const actionItemSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    owner: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const meetingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: LIMITS.title.min,
      maxlength: LIMITS.title.max,
    },
    department: { type: String, required: true, trim: true },
    purpose: { type: String, enum: PURPOSES, required: true },
    attendees: {
      type: [attendeeSchema],
      validate: { validator: (list) => list.length > 0, message: 'Add at least one attendee' },
    },
    status: { type: String, enum: STATUSES, required: true },
    startedAt: { type: Date, required: true },
    endedAt: { type: Date, required: isCompleted },
    durationMinutes: {
      type: Number,
      required: isCompleted,
      min: LIMITS.durationMinutes.min,
      max: LIMITS.durationMinutes.max,
    },
    decisions: { type: [String], default: [] },
    actionItems: { type: [actionItemSchema], default: [] },

    // Calculated by the server, never taken from the client.
    totalCost: { type: Number, min: 0, required: isCompleted },
    potentialSaving: { type: Number, min: 0, required: isCompleted },
    rating: { type: String, enum: RATINGS, required: isCompleted },
    asyncFriendly: { type: Boolean, required: isCompleted },
  },
  { versionKey: false }
);

meetingSchema.index({ startedAt: -1 });
meetingSchema.index({ department: 1, startedAt: -1 });

module.exports = mongoose.model('Meeting', meetingSchema);
module.exports.ROLES = ROLES;
module.exports.PURPOSES = PURPOSES;
module.exports.LIMITS = LIMITS;
