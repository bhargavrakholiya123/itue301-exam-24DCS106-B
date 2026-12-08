const appointmentEvents = require('../events/appointmentEvents');

let isRegistered = false;

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function handleAppointmentBooked(payload) {
  const { appointmentNo, doctorName, date, timeSlot } = payload || {};

  try {
    console.log(`[REMINDER] start - ${new Date().toISOString()} - ${appointmentNo}`);
    await wait(2000);
    console.log(`[REMINDER] done - ${new Date().toISOString()} - ${appointmentNo}`);
  } catch (error) {
    console.error(`[REMINDER] error - ${appointmentNo}:`, error.message);
  }
}

function registerReminderListener() {
  if (isRegistered) {
    return;
  }

  appointmentEvents.on('appointment-booked', (payload) => {
    void handleAppointmentBooked(payload);
  });

  isRegistered = true;
}

module.exports = registerReminderListener;
