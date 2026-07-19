import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => (
  <div>
    <div className="bg-primary text-white text-center py-5 mb-5">
      <div className="container">
        <h1 className="display-5 fw-bold">Find and Book the Right Doctor, Fast</h1>
        <p className="lead">
          Browse verified doctors, schedule appointments, and manage your healthcare — all in one place.
        </p>
        <Link to="/doctors" className="btn btn-light btn-lg mt-3">
          Browse Doctors
        </Link>
      </div>
    </div>

    <div className="container mb-5">
      <div className="row text-center g-4">
        <div className="col-md-4">
          <div className="p-4 border rounded h-100 shadow-sm">
            <h3>🔍 Browse Doctors</h3>
            <p className="text-muted">Search by specialization and view detailed doctor profiles.</p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="p-4 border rounded h-100 shadow-sm">
            <h3>📅 Schedule Appointments</h3>
            <p className="text-muted">Pick a convenient time slot and book instantly.</p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="p-4 border rounded h-100 shadow-sm">
            <h3>📁 Secure Document Upload</h3>
            <p className="text-muted">Share reports and prescriptions safely with your doctor.</p>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default Home;
