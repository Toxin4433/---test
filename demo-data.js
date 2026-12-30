const orders=[
{id:'demo-1',order_number:'DEMO-001',created_at:'2026-12-29T10:00:00Z',type:'quote',status:'new',priority:'high',customer_name:'Алексей Петров',company:'ООО «Демо Пак»',phone:'+70000000000',email:'client@example.invalid',city:'Москва',items:[{name:'ПЭТ-преформа 30 г',quantity:50000,unit:'шт.'}],comment:'Тестовый запрос на расчёт.',manager_note:'',attachments:[]},
{id:'demo-2',order_number:'DEMO-002',created_at:'2026-12-28T10:00:00Z',type:'sample',status:'progress',priority:'normal',customer_name:'Мария Иванова',company:'ООО «Пример»',phone:'',email:'demo@example.invalid',city:'Казань',items:[{name:'Образцы бутылок',quantity:10,unit:'шт.'}],comment:'',manager_note:'',attachments:[]}
];
const demoClient={company_name:'ООО «Демо Пак»',contact_name:'Алексей Петров',phone:'+70000000000',email:'client@example.invalid',inn:'',address:'',product_interest:'ПЭТ-преформы',comment:'Вымышленная карточка'};
export const getSupabase=async()=>({auth:{signInWithPassword:async()=>({error:null}),signOut:async()=>({error:null})},rpc:async(name)=>({data:name==='get_staff_orders'?orders:[],error:null}),from:()=>({select:()=>({order:async()=>({data:[{id:'demo-client',...demoClient}],error:null})})})});
export const getActiveUserProfile=async()=>({profile:{role:'manager',full_name:'Демо менеджер'},user:{email:'demo@example.invalid'}});
export const callAdminApi=async()=>({users:[]});

export const formatOrderStatus=status=>({new:'Новая',progress:'В работе',waiting:'Ожидает клиента',done:'Завершена',cancelled:'Отменена'}[status]||status);
