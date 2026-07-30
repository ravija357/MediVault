const Prescription = require('../models/Prescription');
const AuditLog = require('../models/AuditLog');
const { validationResult } = require('express-validator');

exports.createPrescription = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { patientId, medication, dosage, instructions, amount } = req.body;
    
    const prescription = new Prescription({
      patientId,
      doctorId: req.user._id,
      medication,
      dosage,
      instructions,
      amount,
    });
    
    await prescription.save();

    await AuditLog.create({
      userId: req.user._id,
      action: 'SYSTEM_EVENT',
      ipAddress: req.ip || req.connection.remoteAddress,
      details: `Doctor issued prescription for patient: ${patientId}`,
    });

    res.status(201).json({ success: true, data: prescription });
  } catch (error) {
    console.error('[Prescription Controller - Create Error]', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

exports.getPrescriptions = async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'Patient') {
      filter.patientId = req.user._id;
    } else if (req.user.role === 'Doctor') {
      filter.doctorId = req.user._id;
    }

    const prescriptions = await Prescription.find(filter)
      .populate('patientId', 'username')
      .populate('doctorId', 'username');

    res.status(200).json({ success: true, count: prescriptions.length, data: prescriptions });
  } catch (error) {
    console.error('[Prescription Controller - Fetch Error]', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

exports.payPrescription = async (req, res) => {
  try {
    let prescription = await Prescription.findById(req.params.id);
    if (!prescription) {
      return res.status(404).json({ success: false, error: 'Prescription not found' });
    }

    // Verify ownership
    if (req.user.role === 'Patient' && prescription.patientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, error: 'Unauthorized to pay this prescription' });
    }

    if (prescription.paymentStatus === 'Paid') {
      return res.status(400).json({ success: false, error: 'Prescription already paid' });
    }

    // Simulate payment transaction
    prescription.paymentStatus = 'Paid';
    await prescription.save();

    await AuditLog.create({
      userId: req.user._id,
      action: 'SYSTEM_EVENT', // or TRANSACTION_COMPLETED
      ipAddress: req.ip || req.connection.remoteAddress,
      details: `Patient paid for prescription ${prescription._id}`,
    });

    res.status(200).json({ success: true, data: prescription });
  } catch (error) {
    console.error('[Prescription Controller - Payment Error]', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};
