import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import Loader from '../components/Loader';
import AppointmentList from '../components/AppointmentList';

const DoctorDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saveStatus, setSaveStatus] = useState('');
  const [form, setForm] = useState({
    specialization: '',
    consultationFee: '',
    experienceYears: '',
    bio: '',
    clinicAddress: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [profileRes, apptRes] = await Promise.all([
        api.get('/doctors/me'),
        api.get('/appointments/my'),
      ]);
      setProfile(profileRes.data.data);
      setForm({
        specialization: profileRes.data.data.specialization || '',
        consultationFee: profileRes.data.data.consultationFee || '',
        experienceYears: profileRes.data.data.experienceYears || '',
        bio: profileRes.data.data.bio || '',
        clinicAddress: profileRes.data.data.clinicAddress || '',
      });
      setAppointments(apptRes.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaveStatus('');
    try {
      await api.put('/doctors/me', form);
      setSaveStatus('Profile updated successfully.');
      loadData();
    } catch (err) {
      setSaveStatus(err.response?.data?.message || 'Update failed');
    }
  };

  const handleStatusChange = async (id, status, rejectionReason) => {
    try {
      const body = { status };
      if (rejectionReason !== undefined) body.rejectionReason = rejectionReason;
      await api.put(`/appointments/${id}`, body);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update appointment');
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="container">
      <h2 className="mb-4">Doctor Dashboard</h2>
      {error && <div className="alert alert-danger">{error}</div>}

      {profile && !profile.isApproved && (
        <div className="alert alert-warning">
          Your profile is pending admin approval. It will not appear in patient search results until approved.
        </div>
      )}

      <div className="row">
        <div className="col-md-5 mb-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="card-title">Edit Profile</h5>
              {saveStatus && <div className="alert alert-info">{saveStatus}</div>}
              <form onSubmit={handleProfileSave}>
                <div className="mb-3">
                  <label className="form-label">Specialization</label>
                  <input
                    className="form-control"
                    name="specialization"
                    value={form.specialization}
                    onChange={handleChange}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Consultation Fee (₹)</label>
                  <input
                    type="number"
                    className="form-control"
                    name="consultationFee"
                    value={form.consultationFee}
                    onChange={handleChange}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Years of Experience</label>
                  <input
                    type="number"
                    className="form-control"
                    name="experienceYears"
                    value={form.experienceYears}
                    onChange={handleChange}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Clinic Address</label>
                  <input
                    className="form-control"
                    name="clinicAddress"
                    value={form.clinicAddress}
                    onChange={handleChange}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Bio</label>
                  <textarea
                    className="form-control"
                    name="bio"
                    rows={3}
                    value={form.bio}
                    onChange={handleChange}
                  />
                </div>
                <button type="submit" className="btn btn-primary w-100">
                  Save Profile
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-md-7">
          <h5>Upcoming & Past Appointments</h5>
          <AppointmentList appointments={appointments} viewerRole="doctor" onStatusChange={handleStatusChange} />
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
