import React from 'react';
import { Link } from 'react-router-dom';

const DoctorCard = ({ doctor }) => (
  <div className="col-md-6 col-lg-4 mb-4">
    <div className="card h-100 shadow-sm">
      <div className="card-body">
        <div className="d-flex align-items-center mb-3">
          <div
            className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-3"
            style={{ width: 50, height: 50, fontSize: 20 }}
          >
            {doctor.user?.name?.charAt(0) || 'D'}
          </div>
          <div>
            <h5 className="card-title mb-0">Dr. {doctor.user?.name}</h5>
            <span className="badge bg-info text-dark">{doctor.specialization}</span>
          </div>
        </div>
        <p className="card-text text-muted small mb-1">
          {doctor.experienceYears} yrs experience &middot; ⭐ {doctor.rating?.toFixed(1) || 'New'}
        </p>
        <p className="card-text mb-2">₹{doctor.consultationFee} consultation fee</p>
        <p className="card-text text-truncate">{doctor.bio}</p>
        <Link to={`/doctors/${doctor._id}`} className="btn btn-primary btn-sm w-100 mt-2">
          View Profile & Book
        </Link>
      </div>
    </div>
  </div>
);

export default DoctorCard;
