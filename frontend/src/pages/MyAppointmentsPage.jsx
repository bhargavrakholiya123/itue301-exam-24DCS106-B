import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

const VISIT_TYPE_OPTIONS = ['All', 'in-person', 'video'];

function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  useEffect(() => {
    let ignore = false;

    async function fetchAppointments() {
      setLoading(true);
      setError('');

      try {
        const { ok, status, data } = await apiRequest('/appointments/my', {
          token,
        });

        if (status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        if (!ok) {
          if (!ignore) {
            setError('Unable to load your appointments. Please try again.');
          }
          return;
        }

        if (!ignore) {
          setAppointments(data?.appointments || []);
        }
      } catch {
        if (!ignore) {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchAppointments();
    return () => {
      ignore = true;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((appt) => appt.appointmentNo === appointmentNo);
    if (!target) {
      return;
    }

    setError('');
    setLoading(true);

    try {
      const { ok, status, data } = await apiRequest(
        `/appointments/${target._id}/cancel`,
        {
          method: 'PATCH',
          token,
        }
      );

      if (status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      if (!ok) {
        setError(data?.message || 'Unable to cancel appointment.');
        return;
      }

      const updated = data?.appointment;
      if (updated) {
        setAppointments((prev) =>
          prev.map((item) =>
            item._id === updated._id
              ? { ...updated, doctorId: item.doctorId }
              : item
          )
        );
      }
    } catch {
      setError('Unable to cancel appointment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const filteredAppointments = appointments.filter((appt) => {
    const matchesStatus =
      statusFilter === 'All' || appt.status === statusFilter;
    const matchesVisitType =
      visitTypeFilter === 'All' || appt.visitType === visitTypeFilter;
    return matchesStatus && matchesVisitType;
  });

  return (
    <section className="page-container">
      <div className="page-header">
        <h1>My Appointments</h1>

        <div className="filters-row">
          <label className="filter-control">
            <span>Status</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <label className="filter-control">
            <span>Visit Type</span>
            <select
              value={visitTypeFilter}
              onChange={(e) => setVisitTypeFilter(e.target.value)}
            >
              {VISIT_TYPE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {loading && <p className="loading-text">Loading appointments...</p>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && filteredAppointments.length === 0 && (
        <p className="empty-state">No appointments found matching the selected filters.</p>
      )}

      <div className="appointments-grid">
        {filteredAppointments.map((appt) => (
          <AppointmentCard
            key={appt._id || appt.appointmentNo}
            appointmentNo={appt.appointmentNo}
            doctorName={appt.doctorId?.name}
            date={appt.date}
            timeSlot={appt.timeSlot}
            visitType={appt.visitType}
            status={appt.status}
            fee={appt.fee}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </section>
  );
}

export default MyAppointmentsPage;
