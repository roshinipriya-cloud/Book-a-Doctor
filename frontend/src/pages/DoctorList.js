import React, { useEffect, useState, useCallback } from 'react';
import api from '../api/axios';
import DoctorCard from '../components/DoctorCard';
import Loader from '../components/Loader';

const DoctorList = () => {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/doctors', { params: { search, specialization } });
      setDoctors(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load doctors');
    } finally {
      setLoading(false);
    }
  }, [search, specialization]);

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchDoctors();
  };

  return (
    <div className="container">
      <h2 className="mb-4">Find a Doctor</h2>
      <form className="row g-2 mb-4" onSubmit={handleSearchSubmit}>
        <div className="col-md-6">
          <input
            className="form-control"
            placeholder="Search by name, specialization, or keyword"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="col-md-4">
          <input
            className="form-control"
            placeholder="Filter by specialization"
            value={specialization}
            onChange={(e) => setSpecialization(e.target.value)}
          />
        </div>
        <div className="col-md-2">
          <button type="submit" className="btn btn-primary w-100">
            Search
          </button>
        </div>
      </form>

      {error && <div className="alert alert-danger">{error}</div>}
      {loading ? (
        <Loader />
      ) : doctors.length === 0 ? (
        <p className="text-muted">No doctors found matching your criteria.</p>
      ) : (
        <div className="row">
          {doctors.map((doc) => (
            <DoctorCard key={doc._id} doctor={doc} />
          ))}
        </div>
      )}
    </div>
  );
};

export default DoctorList;
