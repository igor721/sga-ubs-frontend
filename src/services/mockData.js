export const initialUsers = [
  {
    id: 1,
    role: 'patient',
    name: 'Maria Silva',
    cpf: '12345678900',
    email: 'maria@email.com',
    password: 'paciente123',
    birthDate: '1985-03-12',
    phone: '(83) 99999-1111',
    priorityGroup: 'nenhum',
    address: 'Rua das Flores, 123'
  },
  {
    id: 2,
    role: 'patient',
    name: 'Antônio Pereira',
    cpf: '98765432100',
    email: 'antonio@email.com',
    password: 'paciente123',
    birthDate: '1958-09-04',
    phone: '(83) 99999-2222',
    priorityGroup: 'idoso',
    address: 'Rua Central, 77'
  },
  {
    id: 3,
    role: 'professional',
    name: 'Dra. Ana Costa',
    cpf: '11122233344',
    email: 'professional@sgaubs.com',
    password: 'prof123',
    specialty: 'Clínico Geral',
    council: 'CRM-PB 12345',
    phone: '(83) 98888-3333'
  },
  {
    id: 4,
    role: 'professional',
    name: 'Dr. Lucas Almeida',
    cpf: '55566677788',
    email: 'lucas@sgaubs.com',
    password: 'prof123',
    specialty: 'Pediatria',
    council: 'CRM-PB 22222',
    phone: '(83) 98888-4444'
  },
  {
    id: 5,
    role: 'admin',
    name: 'Administrador UBS',
    cpf: '00011122233',
    email: 'admin@sgaubs.com',
    password: 'admin123',
    phone: '(83) 97777-5555'
  }
];

export const initialSchedules = [
  { id: 1, professionalId: 3, date: '2026-07-28', startTime: '08:00', endTime: '08:30', specialty: 'Clínico Geral', status: 'available' },
  { id: 2, professionalId: 3, date: '2026-07-28', startTime: '08:30', endTime: '09:00', specialty: 'Clínico Geral', status: 'busy' },
  { id: 3, professionalId: 3, date: '2026-07-29', startTime: '09:00', endTime: '09:30', specialty: 'Clínico Geral', status: 'available' },
  { id: 4, professionalId: 4, date: '2026-07-29', startTime: '10:00', endTime: '10:30', specialty: 'Pediatria', status: 'available' },
  { id: 5, professionalId: 4, date: '2026-07-30', startTime: '14:00', endTime: '14:30', specialty: 'Pediatria', status: 'available' }
];

export const initialAppointments = [
  { id: 1, patientId: 1, scheduleId: 2, status: 'scheduled', createdAt: '2026-07-20T10:20:00', notes: '' }
];

export const initialWaitlist = [
  { id: 1, patientId: 2, specialty: 'Clínico Geral', priority: 'alta', createdAt: '2026-07-21T08:00:00', status: 'aguardando' }
];
