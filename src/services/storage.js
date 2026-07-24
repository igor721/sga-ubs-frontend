import { initialAppointments, initialSchedules, initialUsers, initialWaitlist } from './mockData.js';

const DB_KEY = 'sga_ubs_mock_db';

function createDatabase() {
  return {
    users: initialUsers,
    schedules: initialSchedules,
    appointments: initialAppointments,
    waitlist: initialWaitlist
  };
}

export function getDatabase() {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) {
    const db = createDatabase();
    saveDatabase(db);
    return db;
  }
  return JSON.parse(raw);
}

export function saveDatabase(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

export function resetDatabase() {
  const db = createDatabase();
  saveDatabase(db);
  return db;
}

export function nextId(collection) {
  if (!collection.length) return 1;
  return Math.max(...collection.map((item) => Number(item.id))) + 1;
}
