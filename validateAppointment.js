const mongoose = require('mongoose');

const timeSlots = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30'
];

module.exports = function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body || {};
  const parsedDate = typeof date === 'string' ? new Date(`${date}T00:00:00.000Z`) : new Date(NaN);
  const todayUtc = new Date();
  todayUtc.setUTCHours(0, 0, 0, 0);

  if (!mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({ success: false, message: 'doctorId must be a valid ObjectId' });
  }
  if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) {
    return res.status(400).json({ success: false, message: 'date must be a valid YYYY-MM-DD date' });
  }
  if (parsedDate < todayUtc) {
    return res.status(400).json({ success: false, message: 'date cannot be in the past' });
  }
  if (!timeSlots.includes(timeSlot)) {
    return res.status(400).json({ success: false, message: 'timeSlot is not available' });
  }
  if (!['in-person', 'video'].includes(visitType)) {
    return res.status(400).json({ success: false, message: 'visitType must be in-person or video' });
  }
  req.appointmentDate = parsedDate;
  return next();
};
