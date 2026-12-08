const Doctor = require('../models/Doctor');
const User = require('../models/User');
const { cache, DOCTORS_CACHE_KEY } = require('../utils/cache');

function formatDoctor(doctor) {
  return {
    id: doctor._id,
    name: doctor.name,
    specialization: doctor.specialization,
    consultationFee: doctor.consultationFee,
    isAvailable: doctor.isAvailable,
  };
}

async function getDoctors(req, res, next) {
  try {
    const cachedDoctors = cache.get(DOCTORS_CACHE_KEY);
    if (cachedDoctors) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        cached: true,
        doctors: cachedDoctors,
      });
    }

    const docs = await Doctor.find()
      .select('name specialization consultationFee isAvailable')
      .lean();

    const doctors = docs.map(formatDoctor);
    cache.set(DOCTORS_CACHE_KEY, doctors);
    res.set('X-Cache', 'MISS');

    return res.status(200).json({
      success: true,
      cached: false,
      doctors,
    });
  } catch (error) {
    return next(error);
  }
}

async function toggleDoctorAvailability(req, res, next) {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found',
      });
    }

    const user = await User.findById(req.user.id).select('doctorProfile');
    const ownsByDoctorUserId =
      doctor.userId && doctor.userId.toString() === req.user.id;
    const ownsByUserProfile =
      user && user.doctorProfile && user.doctorProfile.toString() === doctor._id.toString();

    if (!ownsByDoctorUserId && !ownsByUserProfile) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only update your own doctor profile',
      });
    }

    doctor.isAvailable =
      typeof req.body?.isAvailable === 'boolean'
        ? req.body.isAvailable
        : !doctor.isAvailable;

    await doctor.save();
    cache.del(DOCTORS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      message: 'Doctor availability updated',
      doctor: formatDoctor(doctor),
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getDoctors,
  toggleDoctorAvailability,
};
