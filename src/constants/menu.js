export const roleLabels = {
  patient: 'Paciente',
  professional: 'Profissional',
  admin: 'Administrador'
};

export const menus = {
  patient: [
    { label: 'Início', path: '/patient', icon: '🏠' },
    { label: 'Agendar consulta', path: '/patient/schedules', icon: '📅' },
    { label: 'Histórico', path: '/patient/history', icon: '🧾' },
    { label: 'Fila de espera', path: '/patient/waitlist', icon: '⏳' }
  ],
  professional: [
    { label: 'Minha agenda', path: '/professional', icon: '🩺' }
  ],
  admin: [
    { label: 'Dashboard', path: '/admin', icon: '📊' },
    { label: 'Pacientes', path: '/admin/patients', icon: '👤' },
    { label: 'Profissionais', path: '/admin/professionals', icon: '🩺' },
    { label: 'Administradores', path: '/admin/admins', icon: '🛡️' },
    { label: 'Horários', path: '/admin/schedules', icon: '📅' },
    { label: 'Agendamentos', path: '/admin/appointments', icon: '🧾' },
    { label: 'Fila de espera', path: '/admin/waitlist', icon: '⏳' }
  ]
};
