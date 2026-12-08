const mongoose = require('mongoose');
const { ALLOWED_TIME_SLOTS } = require('../models/Appointment');

function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body || {};
  const errors = [];

  if (!doctorId || !mongoose.Types.ObjectId.isValid(doctorId)) {
    errors.push('doctorId must be a valid MongoDB ObjectId');
  }

  let normalizedDate = null;
  if (!date) {
    errors.push('date is required');
  } else {
    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) {
      errors.push('date must be a valid date');
    } else {
      normalizedDate = new Date(
        Date.UTC(parsedDate.getUTCFullYear(), parsedDate.getUTCMonth(), parsedDate.getUTCDate())
      );

      const now = new Date();
      const todayUtc = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
      );

      if (normalizedDate < todayUtc) {
        errors.push('date cannot be in the past');
      }
    }
  }

  if (!timeSlot || !ALLOWED_TIME_SLOTS.includes(timeSlot)) {
    errors.push(`timeSlot must be one of: ${ALLOWED_TIME_SLOTS.join(', ')}`);
  }

  const resolvedVisitType = visitType === undefined ? 'in-person' : visitType;
  if (!['in-person', 'video'].includes(resolvedVisitType)) {
    errors.push("visitType must be either 'in-person' or 'video'");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors,
    });
  }

  req.body.date = normalizedDate;
  req.body.visitType = resolvedVisitType;
  return next();
}

module.exports = validateAppointment;
