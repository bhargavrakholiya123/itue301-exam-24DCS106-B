import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

const STATUS_TRANSITIONS = ['checked-in', 'in-consultation', 'completed'];

function DoctorPanel() {
  const { user, token } = useAuth();
  const [appointmentId, setAppointmentId] = useState('');
  const [nextStatus, setNextStatus] = useState('checked-in');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setUpdating(true);

    try {
      const { ok, data } = await apiRequest(
        `/appointments/${appointmentId.trim()}/status`,
        {
          method: 'PATCH',
          token,
          body: { status: nextStatus },
        }
      );

      if (!ok) {
        setError(data?.message || 'Unable to update appointment status.');
        return;
      }

      setMessage(
        `Appointment ${data?.appointment?.appointmentNo || appointmentId} updated to ${data?.appointment?.status}.`
      );
    } catch {
      setError('Network error while updating status.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <section className="page-card">
      <h1>Doctor Panel</h1>
      <p className="subtitle">
        Welcome, {user?.name || 'Doctor'}. Manage assigned appointment status updates here.
      </p>

      <div className="panel-placeholder">
        <h2>Assigned Appointments &amp; Status Updates</h2>
        <p>
          Transition an assigned appointment through the clinic flow:{' '}
          <code>booked → checked-in → in-consultation → completed</code>.
        </p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <form onSubmit={handleStatusUpdate} className="form-stack">
        <label className="form-field">
          <span>Appointment ID</span>
          <input
            type="text"
            value={appointmentId}
            onChange={(e) => setAppointmentId(e.target.value)}
            placeholder="Paste MongoDB Appointment _id"
            required
          />
        </label>

        <label className="form-field">
          <span>Next Status</span>
          <select
            value={nextStatus}
            onChange={(e) => setNextStatus(e.target.value)}
          >
            {STATUS_TRANSITIONS.map((statusOption) => (
              <option key={statusOption} value={statusOption}>
                {statusOption}
              </option>
            ))}
          </select>
        </label>

        <button type="submit" className="btn-primary" disabled={updating}>
          {updating ? 'Updating...' : 'Update Status'}
        </button>
      </form>
    </section>
  );
}

export default DoctorPanel;
