import { getSupabase } from './auth.js';

// Форма заявки на главной. Использует существующую функцию create_order (та же, что в Центре заказов).
document.querySelectorAll('[data-request-form]').forEach(form => {
  const status = form.querySelector('.form-status');
  const button = form.querySelector('button[type="submit"]');
  const say = (text, isError = false) => { status.textContent = text; status.classList.toggle('is-error', isError); };

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled || !form.reportValidity()) return;
    const data = new FormData(form);
    const value = key => String(data.get(key) || '').trim();
    button.disabled = true;
    say('Отправляем заявку…');
    try {
      const supabase = await getSupabase();
      const { data: order, error } = await supabase.rpc('create_order', { p_payload: {
        name: value('name'), company: value('company'), phone: value('phone'), email: value('email'),
        city: '', inn: '', type: 'quote', comment: value('message'),
        items: [{ name: value('topic'), description: 'Заявка с главной страницы', details: '', quantity: 1, unit: 'запрос', requestSample: false, kind: 'product' }],
        attachments: []
      } });
      if (error) throw error;
      if (!order?.order_number) throw new Error('Нет номера заявки');
      form.reset();
      say(`Заявка ${order.order_number} отправлена. Менеджер свяжется с вами.`);
    } catch (error) {
      console.warn('Не удалось отправить заявку', error);
      say('Заявка не отправлена. Позвоните нам: +7 (992) 147-61-01.', true);
    } finally {
      button.disabled = false;
    }
  });
});
