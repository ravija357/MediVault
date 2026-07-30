const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { body } = require('express-validator');

// All appointment routes require authentication
router.use(protect);

router
  .route('/')
  .get(appointmentController.getAppointments)
  .post(
    authorize('Patient', 'Admin'),
    [
      body('doctorId').notEmpty().withMessage('Doctor ID is required'),
      body('date').isISO8601().withMessage('Valid date is required'),
      body('timeSlot').notEmpty().withMessage('Time slot is required'),
    ],
    appointmentController.createAppointment
  );

router
  .route('/:id')
  .put(appointmentController.updateAppointmentStatus);

module.exports = router;
