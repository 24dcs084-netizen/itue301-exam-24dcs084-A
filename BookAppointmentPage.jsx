import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const timeSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(timeSlots[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/doctors')
      .then((data) => {
        if (active) setDoctors(data.doctors);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const selectedDoctor = doctors.find((doctor) => doctor._id === doctorId);
  const payableFee = useMemo(() => {
    if (!selectedDoctor) return 0;
    return visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee;
  }, [selectedDoctor, visitType]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setConfirmation('');
    setSubmitting(true);
    try {
      const data = await apiRequest('/appointments', {
        method: 'POST',
        token,
        body: JSON.stringify({ doctorId, date, timeSlot, visitType })
      });
      setConfirmation(`Appointment booked: ${data.appointment.appointmentNo}`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="content-narrow">
      <div className="page-heading">
        <p className="eyebrow">Plan your visit</p>
        <h1>Book an appointment</h1>
        <p>Choose a specialist and a time that works for you.</p>
      </div>
      <form className="panel booking-form" onSubmit={handleSubmit}>
        {loading ? <p className="notice">Loading doctors…</p> : (
          <>
            <label>Doctor
              <select required value={doctorId} onChange={(event) => setDoctorId(event.target.value)}>
                <option value="">Select a doctor</option>
                {doctors.map((doctor) => (
                  <option key={doctor._id} value={doctor._id} disabled={!doctor.isAvailable}>
                    {doctor.name} · {doctor.specialization} · ₹{doctor.consultationFee}{doctor.isAvailable ? '' : ' · unavailable'}
                  </option>
                ))}
              </select>
            </label>
            <div className="form-grid">
              <label>Date<input type="date" required min={new Date().toISOString().slice(0, 10)} value={date} onChange={(event) => setDate(event.target.value)} /></label>
              <label>Time slot
                <select value={timeSlot} onChange={(event) => setTimeSlot(event.target.value)}>
                  {timeSlots.map((slot) => <option key={slot}>{slot}</option>)}
                </select>
              </label>
            </div>
            <label>Visit type
              <select value={visitType} onChange={(event) => setVisitType(event.target.value)}>
                <option value="in-person">In-person</option>
                <option value="video">Video</option>
              </select>
            </label>
            <div className="fee-summary"><span>Payable fee</span><strong>₹{payableFee}</strong></div>
            {error && <p className="error-message" role="alert">{error}</p>}
            {confirmation && <p className="success-message" role="status">{confirmation}</p>}
            <button className="button button-primary" disabled={submitting || !selectedDoctor}>
              {submitting ? 'Booking…' : 'Confirm appointment'}
            </button>
          </>
        )}
      </form>
    </section>
  );
}
