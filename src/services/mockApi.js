import { getDatabase, nextId, saveDatabase } from './storage.js';

const wait = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms));
const clone = (value) => JSON.parse(JSON.stringify(value));

function publicUser(user) {
  const { password, ...rest } = user;
  return rest;
}

function getProfessional(db, id) {
  return db.users.find((user) => user.id === Number(id) && user.role === 'professional');
}

function getPatient(db, id) {
  return db.users.find((user) => user.id === Number(id) && user.role === 'patient');
}

function enrichAppointment(db, appointment) {
  const schedule = db.schedules.find((item) => item.id === Number(appointment.scheduleId));
  const patient = getPatient(db, appointment.patientId);
  const professional = schedule ? getProfessional(db, schedule.professionalId) : null;
  return {
    ...appointment,
    schedule,
    patient: patient ? publicUser(patient) : null,
    professional: professional ? publicUser(professional) : null
  };
}

function priorityForPatient(patient) {
  if (!patient) return 'baixa';
  if (patient.priorityGroup === 'idoso') return 'alta';
  if (['gestante', 'pcd', 'cadeirante'].includes(patient.priorityGroup)) return 'media';
  return 'baixa';
}

export const mockApi = {
  async login({ identifier, password }) {
    await wait();
    const db = getDatabase();
    const user = db.users.find((item) => {
      const idMatches = item.role === 'patient' ? item.cpf === identifier : item.email === identifier;
      return idMatches && item.password === password;
    });
    if (!user) throw new Error('Credenciais inválidas. Verifique CPF/e-mail e senha.');
    return {
      accessToken: `mock-access-token-${user.id}`,
      refreshToken: `mock-refresh-token-${user.id}`,
      user: publicUser(user)
    };
  },

  async registerPatient(payload) {
    await wait();
    const db = getDatabase();
    const exists = db.users.some((item) => item.cpf === payload.cpf || item.email === payload.email);
    if (exists) throw new Error('Já existe um usuário com CPF ou e-mail informado.');
    const patient = { id: nextId(db.users), role: 'patient', priorityGroup: 'nenhum', ...payload };
    db.users.push(patient);
    saveDatabase(db);
    return publicUser(patient);
  },

  async listUsers(role) {
    await wait();
    const db = getDatabase();
    return clone(db.users.filter((user) => user.role === role).map(publicUser));
  },

  async createUser(role, payload) {
    await wait();
    const db = getDatabase();
    const exists = db.users.some((item) => item.cpf === payload.cpf || item.email === payload.email);
    if (exists) throw new Error('CPF ou e-mail já cadastrado.');
    const user = { id: nextId(db.users), role, password: payload.password || '123456', ...payload };
    db.users.push(user);
    saveDatabase(db);
    return publicUser(user);
  },

  async updateUser(id, payload) {
    await wait();
    const db = getDatabase();
    const index = db.users.findIndex((user) => user.id === Number(id));
    if (index === -1) throw new Error('Usuário não encontrado.');
    db.users[index] = { ...db.users[index], ...payload };
    saveDatabase(db);
    return publicUser(db.users[index]);
  },

  async deleteUser(id) {
    await wait();
    const db = getDatabase();
    const user = db.users.find((item) => item.id === Number(id));
    if (!user) throw new Error('Usuário não encontrado.');
    if (db.appointments.some((item) => item.patientId === Number(id))) {
      throw new Error('Não é possível excluir usuário vinculado a agendamentos.');
    }
    db.users = db.users.filter((item) => item.id !== Number(id));
    saveDatabase(db);
    return { success: true };
  },

  async listSchedules(filters = {}) {
    await wait();
    const db = getDatabase();
    let schedules = db.schedules.map((schedule) => ({
      ...schedule,
      professional: publicUser(getProfessional(db, schedule.professionalId) || {})
    }));
    if (filters.status) schedules = schedules.filter((item) => item.status === filters.status);
    if (filters.specialty) schedules = schedules.filter((item) => item.specialty === filters.specialty);
    if (filters.date) schedules = schedules.filter((item) => item.date === filters.date);
    if (filters.professionalId) schedules = schedules.filter((item) => item.professionalId === Number(filters.professionalId));
    return clone(schedules);
  },

  async createSchedule(payload) {
    await wait();
    const db = getDatabase();
    const conflict = db.schedules.some((item) =>
      item.professionalId === Number(payload.professionalId) &&
      item.date === payload.date &&
      payload.startTime < item.endTime &&
      payload.endTime > item.startTime
    );
    if (conflict) throw new Error('Já existe horário sobreposto para este profissional.');
    const professional = getProfessional(db, payload.professionalId);
    const schedule = {
      id: nextId(db.schedules),
      status: 'available',
      specialty: professional?.specialty || payload.specialty,
      ...payload,
      professionalId: Number(payload.professionalId)
    };
    db.schedules.push(schedule);
    saveDatabase(db);
    return schedule;
  },

  async updateSchedule(id, payload) {
    await wait();
    const db = getDatabase();
    const index = db.schedules.findIndex((item) => item.id === Number(id));
    if (index === -1) throw new Error('Horário não encontrado.');
    const candidate = { ...db.schedules[index], ...payload };
    const conflict = db.schedules.some((item) =>
      item.id !== Number(id) &&
      item.professionalId === Number(candidate.professionalId) &&
      item.date === candidate.date &&
      candidate.startTime < item.endTime &&
      candidate.endTime > item.startTime
    );
    if (conflict) throw new Error('Já existe horário sobreposto para este profissional.');
    db.schedules[index] = candidate;
    saveDatabase(db);
    return candidate;
  },

  async deleteSchedule(id) {
    await wait();
    const db = getDatabase();
    if (db.appointments.some((item) => item.scheduleId === Number(id) && item.status === 'scheduled')) {
      throw new Error('Não é possível excluir horário com agendamento ativo.');
    }
    db.schedules = db.schedules.filter((item) => item.id !== Number(id));
    saveDatabase(db);
    return { success: true };
  },

  async listAppointments(filters = {}) {
    await wait();
    const db = getDatabase();
    let appointments = db.appointments.map((item) => enrichAppointment(db, item));
    if (filters.patientId) appointments = appointments.filter((item) => item.patientId === Number(filters.patientId));
    if (filters.professionalId) appointments = appointments.filter((item) => item.schedule?.professionalId === Number(filters.professionalId));
    if (filters.status) appointments = appointments.filter((item) => item.status === filters.status);
    return clone(appointments);
  },

  async createAppointment({ patientId, scheduleId }) {
    await wait();
    const db = getDatabase();
    const schedule = db.schedules.find((item) => item.id === Number(scheduleId));
    if (!schedule || schedule.status !== 'available') throw new Error('Horário indisponível para agendamento.');
    const conflict = db.appointments.some((item) => {
      const currentSchedule = db.schedules.find((scheduleItem) => scheduleItem.id === Number(item.scheduleId));
      return item.patientId === Number(patientId) &&
        item.status === 'scheduled' &&
        currentSchedule?.date === schedule.date &&
        schedule.startTime < currentSchedule.endTime &&
        schedule.endTime > currentSchedule.startTime;
    });
    if (conflict) throw new Error('Paciente já possui agendamento conflitante neste período.');
    const appointment = {
      id: nextId(db.appointments),
      patientId: Number(patientId),
      scheduleId: Number(scheduleId),
      status: 'scheduled',
      createdAt: new Date().toISOString(),
      notes: ''
    };
    db.appointments.push(appointment);
    schedule.status = 'busy';
    saveDatabase(db);
    return enrichAppointment(db, appointment);
  },

  async cancelAppointment(id) {
    await wait();
    const db = getDatabase();
    const appointment = db.appointments.find((item) => item.id === Number(id));
    if (!appointment) throw new Error('Agendamento não encontrado.');
    const schedule = db.schedules.find((item) => item.id === Number(appointment.scheduleId));
    const appointmentDate = new Date(`${schedule.date}T${schedule.startTime}`);
    const diffHours = (appointmentDate.getTime() - Date.now()) / 36e5;
    if (diffHours < 24) throw new Error('Cancelamento permitido apenas com no mínimo 24 horas de antecedência.');
    appointment.status = 'cancelled';
    if (schedule) schedule.status = 'available';
    saveDatabase(db);
    return enrichAppointment(db, appointment);
  },

  async listWaitlist() {
    await wait();
    const db = getDatabase();
    const rank = { alta: 1, media: 2, baixa: 3 };
    return clone(db.waitlist
      .map((item) => ({ ...item, patient: publicUser(getPatient(db, item.patientId) || {}) }))
      .sort((a, b) => rank[a.priority] - rank[b.priority] || new Date(a.createdAt) - new Date(b.createdAt)));
  },

  async joinWaitlist({ patientId, specialty }) {
    await wait();
    const db = getDatabase();
    const patient = getPatient(db, patientId);
    const already = db.waitlist.some((item) => item.patientId === Number(patientId) && item.specialty === specialty && item.status === 'aguardando');
    if (already) throw new Error('Paciente já está na fila para esta especialidade.');
    const row = {
      id: nextId(db.waitlist),
      patientId: Number(patientId),
      specialty,
      priority: priorityForPatient(patient),
      createdAt: new Date().toISOString(),
      status: 'aguardando'
    };
    db.waitlist.push(row);
    saveDatabase(db);
    return row;
  },

  async getMetrics() {
    await wait();
    const db = getDatabase();
    const scheduled = db.appointments.filter((item) => item.status === 'scheduled').length;
    const cancelled = db.appointments.filter((item) => item.status === 'cancelled').length;
    const busySchedules = db.schedules.filter((item) => item.status === 'busy').length;
    const occupancy = db.schedules.length ? Math.round((busySchedules / db.schedules.length) * 100) : 0;
    return {
      patients: db.users.filter((item) => item.role === 'patient').length,
      professionals: db.users.filter((item) => item.role === 'professional').length,
      appointments: db.appointments.length,
      scheduled,
      cancelled,
      occupancy,
      waitlist: db.waitlist.filter((item) => item.status === 'aguardando').length
    };
  }
};
