const orders = [
  {
    id: 'admin-demo-1',
    order_number: 'DEMO-ADMIN-001',
    created_at: '2026-12-30T08:30:00Z',
    type: 'quote',
    status: 'new',
    priority: 'high',
    customer_name: 'Алексей Петров',
    company: 'ООО «Демо Пак»',
    phone: '+70000000000',
    email: 'client@example.invalid',
    city: 'Москва',
    inn: '7700000000',
    items: [{ name: 'ПЭТ-преформа 30 г', quantity: 50000, unit: 'шт.' }],
    comment: 'Просьба рассчитать стоимость партии преформ.',
    manager_note: 'Демо-запись для просмотра интерфейса.',
    attachments: [],
    assigned_to: 'demo-manager-1'
  },
  {
    id: 'admin-demo-2',
    order_number: 'DEMO-ADMIN-002',
    created_at: '2026-12-29T11:15:00Z',
    type: 'sample',
    status: 'progress',
    priority: 'normal',
    customer_name: 'Мария Иванова',
    company: 'ООО «Пример»',
    phone: '+70000000001',
    email: 'sample@example.invalid',
    city: 'Казань',
    inn: '1600000000',
    items: [{ name: 'Образцы бутылок 1 л', quantity: 10, unit: 'шт.' }],
    comment: 'Нужны образцы для тестовой линии.',
    manager_note: 'Связаться после получения образцов.',
    attachments: [],
    assigned_to: 'demo-manager-2'
  },
  {
    id: 'admin-demo-3',
    order_number: 'DEMO-ADMIN-003',
    created_at: '2026-12-27T14:00:00Z',
    type: 'custom',
    status: 'waiting',
    priority: 'normal',
    customer_name: 'Игорь Смирнов',
    company: 'ООО «Тест-Бутылка»',
    phone: '+70000000002',
    email: 'test@example.invalid',
    city: 'Санкт-Петербург',
    inn: '7800000000',
    items: [{ name: 'Индивидуальная преформа', quantity: 100000, unit: 'шт.' }],
    comment: 'Ожидаем подтверждение технических параметров.',
    manager_note: 'Демо: ожидается ответ клиента.',
    attachments: [],
    assigned_to: null
  }
];

const clients = [
  {
    id: 'admin-demo-client-1',
    company_name: 'ООО «Демо Пак»',
    contact_name: 'Алексей Петров',
    phone: '+70000000000',
    email: 'client@example.invalid',
    inn: '7700000000',
    address: 'Москва, демонстрационный адрес',
    product_interest: 'ПЭТ-преформы',
    comment: 'Вымышленная карточка клиента.'
  },
  {
    id: 'admin-demo-client-2',
    company_name: 'ООО «Пример»',
    contact_name: 'Мария Иванова',
    phone: '+70000000001',
    email: 'sample@example.invalid',
    inn: '1600000000',
    address: 'Казань, демонстрационный адрес',
    product_interest: 'ПЭТ-бутылки и образцы',
    comment: 'Тестовая запись.'
  }
];

let employees = [
  { id: 'demo-admin-1', full_name: 'Демо Администратор', email: 'admin-demo@example.invalid', role: 'admin', is_active: true },
  { id: 'demo-manager-1', full_name: 'Анна Менеджерова', email: 'manager1@example.invalid', role: 'manager', is_active: true },
  { id: 'demo-manager-2', full_name: 'Иван Менеджеров', email: 'manager2@example.invalid', role: 'manager', is_active: false }
];

export const getSupabase = async () => ({
  auth: {
    signInWithPassword: async () => ({ error: null }),
    signOut: async () => ({ error: null })
  },
  rpc: async (name) => ({
    data: name === 'get_staff_orders' ? orders : [],
    error: null
  }),
  from: (table) => ({
    select: () => ({
      order: async () => ({ data: table === 'clients' ? clients : [], error: null })
    })
  })
});

export const getActiveUserProfile = async () => ({
  profile: { role: 'admin', full_name: 'Демо Администратор' },
  user: { email: 'admin-demo@example.invalid' }
});

export const callAdminApi = async (_supabase, method = 'GET', payload = {}) => {
  if (method === 'GET') return { users: employees.map(person => ({ ...person })) };

  if (method === 'POST') {
    const email = String(payload.email || '').trim();
    if (!email || employees.some(person => person.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('В демо уже есть сотрудник с таким email.');
    }
    const user = {
      id: `demo-manager-${employees.length + 1}`,
      full_name: String(payload.full_name || 'Новый демо-менеджер').trim(),
      email,
      role: 'manager',
      is_active: true
    };
    employees = [...employees, user];
    return { user: { ...user } };
  }

  if (method === 'PATCH') {
    const person = employees.find(item => item.id === payload.id);
    if (!person || person.role !== 'manager') throw new Error('В демо нельзя изменить эту учётную запись.');
    person.is_active = Boolean(payload.is_active);
    return { user: { ...person } };
  }

  throw new Error('Это демонстрационная панель: действие недоступно.');
};

export const formatOrderStatus = status => ({
  new: 'Новая',
  progress: 'В работе',
  waiting: 'Ожидает клиента',
  done: 'Завершена',
  cancelled: 'Отменена'
}[status] || status);
