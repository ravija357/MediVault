import React, { useState } from 'react';
import Navbar from './components/Navbar';
import LoginView from './components/LoginView';
import DashboardView from './components/DashboardView';

export default function App() {
  const [activeRole, setActiveRole] = useState('Doctor');
  const [user, setUser] = useState(null); // null means showing login view
  const [rateLimitCount, setRateLimitCount] = useState(1); // Start at 1 attempt shown for demonstration

  // Sample records simulating Mongoose post('init') / post('find') auto-decrypted data
  const [records, setRecords] = useState([
    {
      patientId: '65ab39c01f89d4e2a1b73011',
      diagnosisNotes: 'Patient diagnosed with Type 2 Diabetes Mellitus. Metformin 500mg twice daily prescribed. HbA1c is 7.2%.',
      labStatus: 'Completed',
      encryptedPayload: '98a4b2c1d3e5f60718293a4b:a1b2c3d4e5f60718293a4b5c6d7e8f90:6162636465666768696a6b6c6d6e6f707172737475767778797a30313233343536373839',
      timestamp: '10:15 AM',
    },
    {
      patientId: '65ab39c01f89d4e2a1b73012',
      diagnosisNotes: 'Routine post-operative check up after arthroscopic meniscectomy. Incision healing well without erythema or exudate.',
      labStatus: 'Completed',
      encryptedPayload: '1234567890abcdef12345678:f0e1d2c3b4a5968778695a4b3c2d1e0f:4142434445464748494a4b4c4d4e4f505152535455565758595a6162636465666768696a',
      timestamp: '11:45 AM',
    },
    {
      patientId: '65ab39c01f89d4e2a1b73013',
      diagnosisNotes: 'Suspected respiratory syncytial virus (RSV) infection. PCR nasal swab submitted to diagnostic lab.',
      labStatus: 'Pending',
      encryptedPayload: '567890abcdef1234567890ab:11223344556677889900aabbccddeeff:7a7b7c7d7e7f808182838485868788898a8b8c8d8e8f909192939495969798999a9b9c9d',
      timestamp: '01:20 PM',
    },
  ]);

  const [logs, setLogs] = useState([
    {
      title: 'Mongoose Pre-Save Hook Interception',
      time: 'Just now',
      detail: 'Record diagnosisNotes field intercepted and encrypted using AES-256-GCM before writing to MongoDB cluster.',
      type: 'info',
    },
    {
      title: 'StrictModeError: Mass Assignment Attempt Rejected',
      time: '2 mins ago',
      detail: "Mongoose strict: 'throw' blocked an injection attempt containing unmapped parameter `adminOverride: true`.",
      type: 'success',
    },
    {
      title: 'Global Database Connection Pool Active',
      time: '5 mins ago',
      detail: 'global.mongoose cached connection instance reused successfully. Zero pool fragmentation detected.',
      type: 'info',
    },
    {
      title: 'Auth Endpoint Rate Limiter Monitored',
      time: '12 mins ago',
      detail: 'express-rate-limit middleware actively guarding /api/auth endpoints against brute force attempts (max 10/15m with Account Lockout).',
      type: 'info',
    },
    {
      title: 'Telehealth & Transaction Modules Loaded',
      time: '15 mins ago',
      detail: 'Appointment scheduling and secure Prescription payment processing are fully active and secured with RBAC.',
      type: 'success',
    },
  ]);

  const handleLogin = (authData) => {
    setUser(authData);
    setActiveRole(authData.role);
    // Add audit log entry
    setLogs((prev) => [
      {
        title: `Authorized Login Session Established (${authData.role})`,
        time: 'Just now',
        detail: `User ${authData.username} authenticated cleanly under bcrypt salt factor 12 verification.`,
        type: 'success',
      },
      ...prev,
    ]);
  };

  const handleLogout = () => {
    setUser(null);
  };

  const handleAddRecord = (newRec) => {
    setRecords((prev) => [newRec, ...prev]);
    setLogs((prev) => [
      {
        title: 'AES-256-GCM Ciphertext Stored in MongoDB',
        time: 'Just now',
        detail: `Pre-save hook encrypted record for Patient ${newRec.patientId.substring(0, 10)}... with IV ${newRec.encryptedPayload.split(':')[0]}`,
        type: 'info',
      },
      ...prev,
    ]);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar
        activeRole={activeRole}
        setActiveRole={setActiveRole}
        isLoggedIn={!!user}
        onLogout={handleLogout}
        rateLimitCount={rateLimitCount}
      />

      <main style={{ flex: 1 }}>
        {!user ? (
          <LoginView
            onLogin={handleLogin}
            rateLimitCount={rateLimitCount}
            setRateLimitCount={setRateLimitCount}
          />
        ) : (
          <DashboardView
            activeRole={activeRole}
            user={user}
            records={records}
            onAddRecord={handleAddRecord}
            logs={logs}
          />
        )}
      </main>
    </div>
  );
}
