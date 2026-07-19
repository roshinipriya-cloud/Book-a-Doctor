import React from 'react';

const statusColors = {
  pending: 'warning',
  confirmed: 'primary',
  accepted: 'success',
  completed: 'success',
  cancelled: 'secondary',
};

const AppointmentList = ({ appointments, viewerRole, onStatusChange }) => {
  if (!appointments || appointments.length === 0) {
    return <p className="text-muted">No appointments found.</p>;
  }

  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle">
        <thead>
          <tr>
            <th>Date</th>
            <th>Time</th>
            <th>{viewerRole === 'doctor' ? 'Patient' : 'Doctor'}</th>
            <th>Reason</th>
            <th>Status</th>
            {onStatusChange && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {appointments.map((appt) => (
            <tr key={appt._id}>
              <td>{new Date(appt.appointmentDate).toLocaleDateString()}</td>
              <td>{appt.timeSlot}</td>
              <td>
                {viewerRole === 'doctor'
                  ? appt.patient?.name
                  : `Dr. ${appt.doctor?.user?.name || ''}`}
              </td>
              <td>
                {appt.reasonForVisit || '-'}
                {appt.status === 'rejected' && appt.rejectionReason && (
                  <div className="text-danger small mt-1">Reason: {appt.rejectionReason}</div>
                )}
              </td>
              <td>
                <span className={`badge bg-${statusColors[appt.status]}`}>{appt.status}</span>
              </td>
              {onStatusChange && (
                <td>
                  {viewerRole === 'doctor' && appt.status === 'pending' && (
                    <>
                      <button
                        className="btn btn-sm btn-outline-success me-1"
                        onClick={() => onStatusChange(appt._id, 'confirmed')}
                      >
                        Approve
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger me-1"
                        onClick={() => {
                          const reason = window.prompt('Enter rejection reason (optional):', '');
                          onStatusChange(appt._id, 'rejected', reason || '');
                        }}
                      >
                        Reject
                      </button>
                    </>
                  )}
                  {viewerRole === 'doctor' && appt.status === 'confirmed' && (
                    <button
                      className="btn btn-sm btn-outline-success me-1"
                      onClick={() => onStatusChange(appt._id, 'completed')}
                    >
                      Complete
                    </button>
                  )}
                  {viewerRole !== 'doctor' && appt.status === 'confirmed' && (
                    <button
                      className="btn btn-sm btn-outline-success me-1"
                      onClick={() => onStatusChange(appt._id, 'accepted')}
                    >
                      Accept
                    </button>
                  )}
                  {appt.status !== 'cancelled' && appt.status !== 'completed' && viewerRole !== 'doctor' && (
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => onStatusChange(appt._id, 'cancelled')}
                    >
                      Cancel
                    </button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AppointmentList;
