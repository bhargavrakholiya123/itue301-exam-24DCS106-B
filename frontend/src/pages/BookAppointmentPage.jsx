import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(true);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successInfo, setSuccessInfo] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function fetchDoctors() {
      setDoctorsLoading(true);
      try {
        const { ok, status, data } = await apiRequest('/doctors', { token });
        if (status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        if (!ok) {
          if (!ignore) {
            setError(data?.message || 'Failed to load doctors.');
          }
          return;
        }

        if (!ignore) {
          const list = data?.doctors || [];
          setDoctors(list);
          const firstAvailable = list.find((doc) => doc.isAvailable) || list[0];
          if (firstAvailable) {
            setDoctorId(firstAvailable.id);
          }
        }
      } catch {
        if (!ignore) {
          setError('Unable to load doctors. Please try again.');
        }
      } finally {
        if (!ignore) {
          setDoctorsLoading(false);
        }
      }
    }

    fetchDoctors();
    return () => {
      ignore = true;
    };
  }, [token, logout, navigate]);

  const selectedDoctor = doctors.find((doc) => doc.id === doctorId);
  const payableFee =
    selectedDoctor && visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor?.consultationFee ?? 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessInfo(null);
    setSubmitting(true);

    try {
      const { ok, status, data } = await apiRequest('/appointments', {
        method: 'POST',
        token,
        body: {
          doctorId,
          date,
          timeSlot,
          visitType,
        },
      });

      if (status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      if (status === 409) {
        setError(data?.message || 'This time slot is already occupied. Please pick another slot.');
        return;
      }

      if (!ok) {
        setError(data?.message || 'Could not book appointment.');
        return;
      }

      setSuccessInfo({
        appointmentNo: data?.appointment?.appointmentNo,
        message: data?.message || 'Appointment booked successfully!',
      });
    } catch {
      setError('Network error while booking appointment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-card">
      <h1>Book Appointment</h1>
      <p className="subtitle">Choose an available doctor, date, time slot, and visit type.</p>

      {error && <div className="alert alert-error">{error}</div>}

      {successInfo && (
        <div className="alert alert-success">
          <strong>{successInfo.message}</strong>
          {successInfo.appointmentNo && (
            <div>Appointment Number: <strong>{successInfo.appointmentNo}</strong></div>
          )}
        </div>
      )}

      {doctorsLoading ? (
        <p className="loading-text">Loading available doctors...</p>
      ) : (
        <form onSubmit={handleSubmit} className="form-stack">
          <label className="form-field">
            <span>Doctor</span>
            <select
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              required
            >
              <option value="" disabled>
                Select a doctor
              </option>
              {doctors.map((doc) => (
                <option key={doc.id} value={doc.id} disabled={!doc.isAvailable}>
                  {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                  {!doc.isAvailable ? ' [Unavailable]' : ''}
                </option>
              ))}
            </select>
          </label>

          <label className="form-field">
            <span>Date</span>
            <input
              type="date"
              value={date}
              min={new Date().toISOString().slice(0, 10)}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </label>

          <label className="form-field">
            <span>Time Slot</span>
            <select
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              required
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </label>

          <label className="form-field">
            <span>Visit Type</span>
            <select
              value={visitType}
              onChange={(e) => setVisitType(e.target.value)}
              required
            >
              <option value="in-person">In-Person</option>
              <option value="video">Video (20% discount)</option>
            </select>
          </label>

          <div className="fee-banner">
            Payable fee: ₹{payableFee}
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={submitting || !doctorId || !selectedDoctor?.isAvailable}
          >
            {submitting ? 'Booking...' : 'Confirm Booking'}
          </button>
        </form>
      )}
    </section>
  );
}

export default BookAppointmentPage;
