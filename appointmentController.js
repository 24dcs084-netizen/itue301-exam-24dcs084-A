const crypto = require('node:crypto');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const appointmentEvents = require('../events/appointmentEvents');

const nextStatuses = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed'
};

async function createAppointment(req, res, next) {
  try {
    const doctor = await Doctor.findById(req.body.doctorId);
    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({ success: false, message: 'Doctor does not exist or is unavailable' });
    }
    const existing = await Appointment.findOne({
      doctorId: doctor._id,
      date: req.appointmentDate,
      timeSlot: req.body.timeSlot,
      status: { $ne: 'cancelled' }
    });
    if (existing) {
      return res.status(409).json({ success: false, message: 'This doctor and time slot are already booked' });
    }

    const fee = req.body.visitType === 'video'
      ? Math.round(doctor.consultationFee * 0.8)
      : doctor.consultationFee;
    const appointmentNo = `MS${Date.now()}${crypto.randomInt(1000, 10000)}`;
    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId: doctor._id,
      date: req.appointmentDate,
      timeSlot: req.body.timeSlot,
      visitType: req.body.visitType,
      fee
    });

    appointmentEvents.emit('appointment-booked', {
      appointmentNo,
      doctorName: doctor.name,
      date: req.appointmentDate.toISOString().slice(0, 10),
      timeSlot: req.body.timeSlot
    });
    return res.status(201).json({ success: true, appointment });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.doctorId) {
      return res.status(409).json({ success: false, message: 'This doctor and time slot are already booked' });
    }
    return next(error);
  }
}

async function getMyAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1 })
      .populate('doctorId', 'name specialization');
    return res.json({ success: true, appointments });
  } catch (error) {
    return next(error);
  }
}

async function cancelAppointment(req, res, next) {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }
    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You cannot cancel this appointment' });
    }
    if (appointment.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled' });
    }
    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');
    return res.json({ success: true, appointment });
  } catch (error) {
    return next(error);
  }
}

async function updateAppointmentStatus(req, res, next) {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }
    const expected = nextStatuses[appointment.status];
    if (!expected || req.body?.status !== expected) {
      return res.status(400).json({ success: false, message: 'Appointment status must move forward one step' });
    }
    appointment.status = expected;
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');
    return res.json({ success: true, appointment });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createAppointment,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus
};
