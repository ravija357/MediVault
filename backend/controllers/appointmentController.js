const Appointment = require('../models/Appointment');
const AuditLog = require('../models/AuditLog');
const { validationResult } = require('express-validator');

exports.createAppointment = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { doctorId, date, timeSlot, notes } = req.body;
    
    // Create the appointment
    const appointment = new Appointment({
      patientId: req.user._id,
      doctorId,
      date,
      timeSlot,
      notes,
    });
    
    await appointment.save();

    await AuditLog.create({
      userId: req.user._id,
      action: 'SYSTEM_EVENT', // or APPOINTMENT_CREATED
      ipAddress: req.ip || req.connection.remoteAddress,
      details: `Patient booked appointment with doctor: ${doctorId}`,
    });

    res.status(201).json({ success: true, data: appointment });
  } catch (error) {
    console.error('[Appointment Controller - Create Error]', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

exports.getAppointments = async (req, res) => {
  try {
    // If patient, fetch their appointments. If doctor, fetch their schedule. If admin, fetch all.
    let filter = {};
    if (req.user.role === 'Patient') {
      filter.patientId = req.user._id;
    } else if (req.user.role === 'Doctor') {
      filter.doctorId = req.user._id;
    }

    const appointments = await Appointment.find(filter)
      .populate('patientId', 'username')
      .populate('doctorId', 'username');

    res.status(200).json({ success: true, count: appointments.length, data: appointments });
  } catch (error) {
    console.error('[Appointment Controller - Fetch Error]', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

exports.updateAppointmentStatus = async (req, res) => {
  try {
    const { status, meetingLink } = req.body;
    
    let appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }

    // Doctors and Admins can update status/meetingLink
    if (req.user.role === 'Patient' && status !== 'Cancelled') {
      return res.status(403).json({ success: false, error: 'Patients can only cancel appointments' });
    }

    if (status) appointment.status = status;
    if (meetingLink) appointment.meetingLink = meetingLink;

    await appointment.save();

    await AuditLog.create({
      userId: req.user._id,
      action: 'SYSTEM_EVENT',
      ipAddress: req.ip || req.connection.remoteAddress,
      details: `Appointment ${appointment._id} status updated to ${status}`,
    });

    res.status(200).json({ success: true, data: appointment });
  } catch (error) {
    console.error('[Appointment Controller - Update Error]', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};
