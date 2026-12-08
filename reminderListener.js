const appointmentEvents = require('../events/appointmentEvents');

const timestamp = () => new Date().toISOString();

appointmentEvents.on('appointment-booked', (details) => {
  (async () => {
    console.log(`[REMINDER] start ${timestamp()} ${details.appointmentNo}`);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    console.log(`[REMINDER] done ${timestamp()} ${details.appointmentNo}`);
  })().catch((error) => {
    console.error(`[REMINDER] failed ${timestamp()}`, error);
  });
});
