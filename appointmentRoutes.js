const express = require('express');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const {
  createAppointment,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus
} = require('../controllers/appointmentController');

const router = express.Router();
router.use(authGuard);
router.post('/', authorize('patient'), validateAppointment, createAppointment);
router.get('/my', authorize('patient'), getMyAppointments);
router.patch('/:id/cancel', authorize('patient'), cancelAppointment);
router.patch('/:id/status', authorize('doctor'), updateAppointmentStatus);

module.exports = router;
