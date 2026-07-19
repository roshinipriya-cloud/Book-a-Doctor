import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import Loader from '../components/Loader';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [pendingDoctors, setPendingDoctors] = useState([]);
  const [pendingAppointments, setPendingAppointments] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsRes, pendingDoctorsRes, pendingAppointmentsRes, usersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/doctors/pending'),
        api.get('/admin/appointments/pending'),
        api.get('/admin/users'),
      ]);
      setStats(statsRes.data.data);
      setPendingDoctors(pendingDoctorsRes.data.data);
      setPendingAppointments(pendingAppointmentsRes.data.data);
      setUsers(usersRes.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApprove = async (id, approved) => {
    try {
      await api.put(`/admin/doctors/${id}/approve`, { approved });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed');
    }
  };

  const handleToggleUserStatus = async (id, isActive) => {
    try {
      await api.put(`/admin/users/${id}/status`, { isActive });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed');
    }
  };

  const handleAppointmentAction = async (id, status, rejectionReason) => {
    try {
      await api.put(`/appointments/${id}`, { status, rejectionReason });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed');
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="container">
      <h2 className="mb-4">Admin Dashboard</h2>
      {error && <div className="alert alert-danger">{error}</div>}

      {stats && (
        <div className="row g-3 mb-4">
          {[
            ['Patients', stats.totalPatients],
            ['Doctors', stats.totalDoctors],
            ['Approved Doctors', stats.approvedDoctors],
            ['Pending Doctors', stats.pendingDoctors],
            ['Total Appointments', stats.totalAppointments],
            ['Upcoming Appointments', stats.upcomingAppointments],
          ].map(([label, value]) => (
            <div className="col-6 col-md-4 col-lg-2" key={label}>
              <div className="card text-center shadow-sm h-100">
                <div className="card-body">
                  <h4>{value}</h4>
                  <p className="text-muted small mb-0">{label}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <h5 className="mt-4">Doctors Pending Approval</h5>
      {pendingDoctors.length === 0 ? (
        <p className="text-muted">No pending doctor approvals.</p>
      ) : (
        <div className="table-responsive mb-4">
          <table className="table table-hover">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Specialization</th>
                <th>Fee</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pendingDoctors.map((d) => (
                <tr key={d._id}>
                  <td>Dr. {d.user?.name}</td>
                  <td>{d.user?.email}</td>
                  <td>{d.specialization}</td>
                  <td>₹{d.consultationFee}</td>
                  <td>
                    <button
                      className="btn btn-sm btn-success me-1"
                      onClick={() => handleApprove(d._id, true)}
                    >
                      Approve
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleApprove(d._id, false)}>
                      Reject
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h5 className="mt-4">Appointments Pending Acceptance</h5>
      {pendingAppointments.length === 0 ? (
        <p className="text-muted">No pending appointment requests.</p>
      ) : (
        <div className="table-responsive mb-4">
          <table className="table table-hover">
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Reason</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pendingAppointments.map((appt) => (
                <tr key={appt._id}>
                  <td>{new Date(appt.appointmentDate).toLocaleDateString()}</td>
                  <td>{appt.timeSlot}</td>
                  <td>{appt.patient?.name}</td>
                  <td>Dr. {appt.doctor?.user?.name}</td>
                  <td>{appt.reasonForVisit || '-'}</td>
                  <td>
                    <button
                      className="btn btn-sm btn-success me-1"
                      onClick={() => handleAppointmentAction(appt._id, 'accepted')}
                    >
                      Accept
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleAppointmentAction(appt._id, 'rejected', '')}
                    >
                      Reject
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h5 className="mt-4">All Users</h5>
      <div className="table-responsive">
        <table className="table table-hover">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td className="text-capitalize">{u.role}</td>
                <td>
                  <span className={`badge bg-${u.isActive ? 'success' : 'secondary'}`}>
                    {u.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  {u.role !== 'admin' && (
                    <button
                      className={`btn btn-sm btn-outline-${u.isActive ? 'danger' : 'success'}`}
                      onClick={() => handleToggleUserStatus(u._id, !u.isActive)}
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;
