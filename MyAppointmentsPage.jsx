import { useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard.jsx';
import { apiRequest } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const statuses = ['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'];
const visitTypes = ['All', 'in-person', 'video'];

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => {
    let active = true;
    apiRequest('/appointments/my', { token })
      .then((data) => {
        if (active) setAppointments(data.appointments);
      })
      .catch((requestError) => {
        if (requestError.status === 401) {
          logout();
        } else if (active) {
          setError('Unable to load your appointments. Please try again.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [token, logout]);

  const filteredAppointments = useMemo(
    () => appointments.filter((appointment) =>
      (statusFilter === 'All' || appointment.status === statusFilter) &&
      (typeFilter === 'All' || appointment.visitType === typeFilter)
    ),
    [appointments, statusFilter, typeFilter]
  );

  async function cancelAppointment(appointmentNo) {
    const target = appointments.find((appointment) => appointment.appointmentNo === appointmentNo);
    if (!target) return;
    setActionError('');
    try {
      const data = await apiRequest(`/appointments/${target._id}/cancel`, {
        method: 'PATCH',
        token
      });
      setAppointments((current) => current.map((appointment) =>
        appointment._id === data.appointment._id ? data.appointment : appointment
      ));
    } catch (requestError) {
      setActionError(requestError.message);
    }
  }

  if (!token) return <Navigate to="/" replace />;

  return (
    <section>
      <div className="page-heading heading-row">
        <div><p className="eyebrow">Your care at a glance</p><h1>My appointments</h1></div>
        <div className="filters">
          <label>Status
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              {statuses.map((status) => <option key={status}>{status}</option>)}
            </select>
          </label>
          <label>Visit type
            <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
              {visitTypes.map((type) => <option key={type}>{type}</option>)}
            </select>
          </label>
        </div>
      </div>
      {loading && <p className="notice">Loading your appointments…</p>}
      {!loading && error && <p className="error-message" role="alert">{error}</p>}
      {!loading && actionError && <p className="error-message" role="alert">{actionError}</p>}
      {!loading && !error && filteredAppointments.length === 0 && (
        <div className="empty-state"><h2>No appointments found</h2><p>Try changing your filters or book a visit.</p></div>
      )}
      {!loading && !error && (
        <div className="appointment-grid">
          {filteredAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment._id}
              appointmentNo={appointment.appointmentNo}
              doctorName={appointment.doctorId?.name || 'Doctor'}
              date={appointment.date}
              timeSlot={appointment.timeSlot}
              visitType={appointment.visitType}
              status={appointment.status}
              fee={appointment.fee}
              onCancel={cancelAppointment}
            />
          ))}
        </div>
      )}
    </section>
  );
}
