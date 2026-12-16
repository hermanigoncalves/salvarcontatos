const express=require('express');
const venom=require('venom-bot');
const XLSX=require('xlsx');
const app=express();
const port=Number(process.env.PORT||3000);
let client=null,connecting=false,status='Desconectado',qr=null,contacts=[],duplicates=0;
app.disable('x-powered-by');
app.use(express.static('public'));
app.get('/api/status',(req,res)=>res.json({status,qr}));
app.post('/api/connect',async(req,res)=>{
 if(connecting||client)return res.json({status});
 connecting=true;status='Conectando';qr=null;
 venom.create('contatoflow',(base64Qr,asciiQR,attempts,urlCode)=>{qr=base64Qr;status='Escaneie o QR Code';},(sessionStatus)=>{if(sessionStatus==='isLogged'||sessionStatus==='qrReadSuccess')status='Autenticando';},{headless:'new',logQR:false,autoClose:0,disableWelcome:true})
 .then(c=>{client=c;connecting=false;status='Conectado';qr=null;})
 .catch(e=>{console.error('Venom:',e.message);connecting=false;status='Erro na conexão';qr=null;});
 res.json({status});
});
function normalize(raw){const s=String(raw||'');const id=s.split('@')[0];return /^\d{8,15}$/.test(id)?id:null}
app.get('/api/contacts',async(req,res)=>{
 if(!client)return res.status(409).json({error:'WhatsApp não conectado'});
 try{const all=await client.getAllContacts();const map=new Map();let count=0;
 for(const c of all){const phone=normalize(c.id?._serialized);if(!phone)continue;
 const name=String(c.name||c.pushname||c.verifiedName||'Sem nome').trim().slice(0,200);
 if(map.has(phone)){count++;if(map.get(phone).name==='Sem nome'&&name!=='Sem nome')map.set(phone,{name,phone})}
 else map.set(phone,{name,phone});
 }
 contacts=[...map.values()].sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));duplicates=count;
 res.json({contacts,duplicates});
 }catch(e){console.error('Contacts:',e.message);res.status(500).json({error:'Falha ao obter contatos'})}
});
app.get('/api/export',(req,res)=>{
 if(!client)return res.status(409).send('Não conectado');
 if(!contacts.length)return res.status(409).send('Carregue os contatos primeiro');
 const format=String(req.query.format||'csv').toLowerCase();
 if(!['csv','xlsx','json'].includes(format))return res.status(400).send('Formato inválido');
 const data=contacts.map(c=>({Nome:c.name,Telefone:c.phone}));
 res.set('Cache-Control','no-store');
 res.set('Content-Disposition','attachment; filename="contatos.'+format+'"');
 if(format==='json'){res.type('application/json');return res.send(JSON.stringify(data,null,2))}
 const ws=XLSX.utils.json_to_sheet(data);const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Contatos');
 if(format==='csv'){res.type('text/csv; charset=utf-8');return res.send('\uFEFF'+XLSX.utils.sheet_to_csv(ws))}
 res.type('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
 return res.send(XLSX.write(wb,{bookType:'xlsx',type:'buffer'}));
});
app.listen(port,'0.0.0.0',()=>console.log('ContatoFlow ouvindo na porta '+port));
