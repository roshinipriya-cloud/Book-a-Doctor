import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Loader from '../components/Loader';
import { AuthContext } from '../context/AuthContext';

const DoctorProfile = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState({ appointmentDate: '', timeSlot: '', reasonForVisit: '' });
  const [bookingStatus, setBookingStatus] = useState('');

  useEffect(() => {
    api
      .get(`/doctors/${id}`)
      .then((res) => setDoctor(res.data.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load doctor'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleBookingChange = (e) => setBooking({ ...booking, [e.target.name]: e.target.value });

  const handleBook = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setBookingStatus('');
    try {
      await api.post('/appointments', { doctorId: id, ...booking });
      setBookingStatus('success');
      setBooking({ appointmentDate: '', timeSlot: '', reasonForVisit: '' });
    } catch (err) {
      setBookingStatus(err.response?.data?.message || 'Booking failed');
    }
  };

  if (loading) return <Loader />;
  if (error) return <div className="container alert alert-danger">{error}</div>;
  if (!doctor) return null;

  return (
    <div className="container">
      <div className="row">
        <div className="col-md-7">
          <h2>Dr. {doctor.user?.name}</h2>
          <span className="badge bg-info text-dark mb-2">{doctor.specialization}</span>
          <p className="text-muted">
            {doctor.experienceYears} years of experience &middot; ⭐ {doctor.rating?.toFixed(1) || 'New'} (
            {doctor.reviewCount} reviews)
          </p>
          <p>{doctor.bio || 'No bio provided.'}</p>
          <p>
            <strong>Consultation Fee:</strong> ₹{doctor.consultationFee}
          </p>
          {doctor.clinicAddress && (
            <p>
              <strong>Clinic:</strong> {doctor.clinicAddress}
            </p>
          )}
          {doctor.qualifications?.length > 0 && (
            <p>
              <strong>Qualifications:</strong> {doctor.qualifications.join(', ')}
            </p>
          )}
          {doctor.availability?.length > 0 && (
            <div>
              <strong>Availability:</strong>
              <ul>
                {doctor.availability.map((slot, idx) => (
                  <li key={idx}>
                    {slot.day}: {slot.startTime} - {slot.endTime}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="col-md-5">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="card-title">Book an Appointment</h5>
              {bookingStatus === 'success' && (
                <div className="alert alert-success">
                  Appointment requested! Check "My Appointments" for status.
                </div>
              )}
              {bookingStatus && bookingStatus !== 'success' && (
                <div className="alert alert-danger">{bookingStatus}</div>
              )}
              <form onSubmit={handleBook}>
                <div className="mb-3">
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    className="form-control"
                    name="appointmentDate"
                    value={booking.appointmentDate}
                    onChange={handleBookingChange}
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Time Slot</label>
                  <input
                    type="time"
                    className="form-control"
                    name="timeSlot"
                    value={booking.timeSlot}
                    onChange={handleBookingChange}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Reason for Visit</label>
                  <textarea
                    className="form-control"
                    name="reasonForVisit"
                    rows={3}
                    value={booking.reasonForVisit}
                    onChange={handleBookingChange}
                  />
                </div>
                <button type="submit" className="btn btn-primary w-100">
                  {user ? 'Book Appointment' : 'Log In to Book'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorProfile;
