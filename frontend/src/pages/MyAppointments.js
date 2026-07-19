import React, { useEffect, useState, useContext } from 'react';
import api from '../api/axios';
import Loader from '../components/Loader';
import AppointmentList from '../components/AppointmentList';
import { AuthContext } from '../context/AuthContext';

const MyAppointments = () => {
  const { user } = useContext(AuthContext);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [uploadTarget, setUploadTarget] = useState('');
  const [file, setFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState('');

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/appointments/my');
      setAppointments(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/appointments/${id}`, { status });
      fetchAppointments();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update appointment');
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || !uploadTarget) return;
    const formData = new FormData();
    formData.append('document', file);
    setUploadStatus('');
    try {
      await api.post(`/appointments/${uploadTarget}/documents`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setUploadStatus('Document uploaded successfully.');
      setFile(null);
      fetchAppointments();
    } catch (err) {
      setUploadStatus(err.response?.data?.message || 'Upload failed');
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="container">
      <h2 className="mb-4">My Appointments</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      <AppointmentList appointments={appointments} viewerRole="patient" onStatusChange={handleStatusChange} />

      <div className="card mt-4 shadow-sm">
        <div className="card-body">
          <h5 className="card-title">Upload a Report or Prescription</h5>
          {uploadStatus && <div className="alert alert-info">{uploadStatus}</div>}
          <form onSubmit={handleUpload} className="row g-2 align-items-end">
            <div className="col-md-5">
              <label className="form-label">Appointment</label>
              <select
                className="form-select"
                value={uploadTarget}
                onChange={(e) => setUploadTarget(e.target.value)}
                required
              >
                <option value="">Select appointment</option>
                {appointments.map((a) => (
                  <option key={a._id} value={a._id}>
                    {new Date(a.appointmentDate).toLocaleDateString()} - Dr. {a.doctor?.user?.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-5">
              <label className="form-label">File (PDF, JPG, PNG, DOC)</label>
              <input
                type="file"
                className="form-control"
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                onChange={(e) => setFile(e.target.files[0])}
                required
              />
            </div>
            <div className="col-md-2">
              <button type="submit" className="btn btn-primary w-100">
                Upload
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default MyAppointments;
