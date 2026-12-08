const statusColors = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'grey'
};

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Invalid date';
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(date);
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel
}) {
  return (
    <article className="appointment-card">
      <div className="card-heading">
        <div>
          <span className="eyebrow">Appointment</span>
          <h3>{appointmentNo}</h3>
        </div>
        <span className={`status-pill status-${statusColors[status] || 'grey'}`}>{status}</span>
      </div>
      <dl className="appointment-details">
        <div><dt>Doctor</dt><dd>{doctorName}</dd></div>
        <div><dt>Date</dt><dd>{formatDate(date)}</dd></div>
        <div><dt>Time</dt><dd>{timeSlot}</dd></div>
        <div><dt>Visit type</dt><dd>{visitType}{visitType === 'video' && <span className="video-tag">VIDEO</span>}</dd></div>
        <div><dt>Fee</dt><dd>₹{fee}</dd></div>
      </dl>
      {status === 'booked' && (
        <button className="button button-danger button-small" onClick={() => onCancel?.(appointmentNo)}>
          Cancel
        </button>
      )}
    </article>
  );
}
