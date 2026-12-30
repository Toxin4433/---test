import {formatOrderStatus} from './auth.js';

const form=document.querySelector('#trackingForm');
const result=document.querySelector('#trackingResult');
const message=document.querySelector('#trackingMessage');
const button=form.querySelector('button[type="submit"]');
const codeInput=form.elements.code;
const dateLabel=value=>{
  const date=new Date(value);
  return Number.isNaN(date.getTime())?'Дата не указана':new Intl.DateTimeFormat('ru-RU',{day:'2-digit',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(date);
};
const statusTone=status=>status==='done'?'is-done':status==='cancelled'?'is-cancelled':'is-active';
const setMessage=(text,kind='')=>{
  message.textContent=text;
  message.hidden=!text;
  message.className='tracking-result-message'+(kind?' '+kind:'');
};
const node=(tag,className,text)=>{
  const el=document.createElement(tag);
  if(className) el.className=className;
  if(text!==undefined) el.textContent=text;
  return el;
};

function renderResult(data,submittedCode){
  result.replaceChildren();
  const card=node('article','tracking-result-card');
  const top=node('div','tracking-result-top');
  top.append(node('span','tracking-card-index','РЕЗУЛЬТАТ ПРОВЕРКИ'));
  top.append(node('span','tracking-current-state '+statusTone(data.status),formatOrderStatus(data.status)));
  card.append(top);
  card.append(node('h2','','Заказ найден'));
  card.append(node('p','tracking-result-code',data.tracking_code||submittedCode));
  const history=Array.isArray(data.history)?data.history:[];
  const latest=history.length?history[history.length-1]:null;
  const summary=node('div','tracking-status-summary');
  summary.append(node('span','tracking-summary-label','Текущий этап'));
  summary.append(node('strong','',formatOrderStatus(data.status)));
  summary.append(node('small','',latest&&latest.created_at?'Обновлено: '+dateLabel(latest.created_at):'Статус подтверждён'));
  card.append(summary);
  card.append(node('h3','tracking-history-title','История заказа'));
  if(history.length){
    const list=node('ol','tracking-timeline');
    history.forEach((entry,index)=>{
      const item=node('li','tracking-timeline-item'+(index===history.length-1?' is-current':''));
      const marker=node('span','tracking-timeline-marker');
      const body=node('div','tracking-timeline-copy');
      body.append(node('strong','',formatOrderStatus(entry.status)));
      body.append(node('time','',dateLabel(entry.created_at)));
      item.append(marker,body);
      list.append(item);
    });
    card.append(list);
  }else{
    card.append(node('p','tracking-no-history','История изменений пока не сформирована.'));
  }
  card.append(node('p','tracking-safe-note','Здесь отображается только статус и история его изменений. Для уточнения деталей свяжитесь с менеджером.'));
  result.append(card);
}

form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(!form.reportValidity()) return;
  const code=String(codeInput.value||'').trim();
  if(!code) return;
  button.disabled=true;
  button.querySelector('span').textContent='Проверяем…';
  result.replaceChildren();
  setMessage('Ищем заказ в системе…');
  try{
    const response=await fetch('/.netlify/functions/order-tracking',{
      method:'POST',
      headers:{'content-type':'application/json'},
      body:JSON.stringify({code})
    });
    const data=await response.json().catch(()=>({}));
    if(!response.ok) throw new Error(data.error||'Не удалось проверить номер заказа.');
    setMessage('');
    renderResult(data,code);
  }catch(error){
    result.replaceChildren();
    setMessage(error.message||'Не удалось связаться с сервисом. Попробуйте ещё раз.','is-error');
  }finally{
    button.disabled=false;
    button.querySelector('span').textContent='Проверить статус';
  }
});

const initialCode=new URLSearchParams(window.location.search).get('code');
if(initialCode){
  codeInput.value=initialCode;
  form.requestSubmit();
}
