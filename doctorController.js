const NodeCache = require('node-cache');
const Doctor = require('../models/Doctor');

const cache = new NodeCache({ stdTTL: 60, checkperiod: 15 });
const DOCTORS_CACHE_KEY = 'doctors:all';

async function listDoctors(req, res, next) {
  try {
    const cachedDoctors = cache.get(DOCTORS_CACHE_KEY);
    if (cachedDoctors) {
      res.set('X-Cache', 'HIT');
      return res.json({ success: true, doctors: cachedDoctors });
    }
    const doctors = await Doctor.find().sort({ name: 1 }).lean();
    cache.set(DOCTORS_CACHE_KEY, doctors);
    res.set('X-Cache', 'MISS');
    return res.json({ success: true, doctors });
  } catch (error) {
    return next(error);
  }
}

async function toggleAvailability(req, res, next) {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }
    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();
    cache.del(DOCTORS_CACHE_KEY);
    return res.json({ success: true, doctor });
  } catch (error) {
    return next(error);
  }
}

module.exports = { listDoctors, toggleAvailability };
