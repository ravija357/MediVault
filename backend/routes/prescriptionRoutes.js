const express = require('express');
const router = express.Router();
const prescriptionController = require('../controllers/prescriptionController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { body } = require('express-validator');

router.use(protect);

router
  .route('/')
  .get(prescriptionController.getPrescriptions)
  .post(
    authorize('Doctor', 'Admin'),
    [
      body('patientId').notEmpty().withMessage('Patient ID is required'),
      body('medication').notEmpty().withMessage('Medication name is required'),
      body('dosage').notEmpty().withMessage('Dosage is required'),
      body('amount').isNumeric().withMessage('Valid amount is required'),
    ],
    prescriptionController.createPrescription
  );

router
  .route('/:id/pay')
  .post(
    authorize('Patient', 'Admin'),
    prescriptionController.payPrescription
  );

module.exports = router;
