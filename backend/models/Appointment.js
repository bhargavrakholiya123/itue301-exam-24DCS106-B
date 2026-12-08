const mongoose = require('mongoose');

const ALLOWED_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

const ACTIVE_APPOINTMENT_STATUSES = [
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
];

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: {
      type: String,
      required: [true, 'Appointment number is required'],
      unique: true,
      trim: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Patient ID is required'],
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: [true, 'Doctor ID is required'],
    },
    date: {
      type: Date,
      required: [true, 'Appointment date is required'],
    },
    timeSlot: {
      type: String,
      required: [true, 'Time slot is required'],
      enum: {
        values: ALLOWED_TIME_SLOTS,
        message: 'Invalid time slot',
      },
    },
    visitType: {
      type: String,
      enum: ['in-person', 'video'],
      default: 'in-person',
    },
    fee: {
      type: Number,
      required: [true, 'Fee is required'],
      min: [0, 'Fee cannot be negative'],
    },
    status: {
      type: String,
      enum: ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'],
      default: 'booked',
    },
  },
  {
    timestamps: true,
  }
);

// Query indexes required for doctor schedule and patient appointment history
appointmentSchema.index({ doctorId: 1, date: 1, timeSlot: 1 });
appointmentSchema.index({ patientId: 1, date: -1 });

// Database-level concurrency guard: only one active booking per doctor, date, and timeSlot.
// Cancelled appointments are excluded so the slot can be booked again.
appointmentSchema.index(
  { doctorId: 1, date: 1, timeSlot: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ACTIVE_APPOINTMENT_STATUSES },
    },
    name: 'unique_active_doctor_slot',
  }
);

module.exports = mongoose.model('Appointment', appointmentSchema);
module.exports.ALLOWED_TIME_SLOTS = ALLOWED_TIME_SLOTS;
module.exports.ACTIVE_APPOINTMENT_STATUSES = ACTIVE_APPOINTMENT_STATUSES;
