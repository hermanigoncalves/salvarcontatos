'use strict';
const express = require('express');
const wppconnect = require('@wppconnect-team/wppconnect');
const XLSX = require('xlsx');
const app = express();
const port = Number(process.env.PORT || 3000);
let client = null, connecting = false, status = 'Desconectado', qr = null, contacts = [], duplicates = 0;
app.disable('x-powered-by');
app.use(express.static('public'));
app.use('/api', (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
app.get('/api/status', (req, res) => res.json({status, qr, count: contacts.length, duplicates}));
app.post('/api/connect', (req, res) => {
  if (connecting || client) return res.json({status});
  connecting = true; status = 'Conectando'; qr = null;
  wppconnect.create({
    session: 'contatoflow',
    headless: true,
    logQR: false,
    autoClose: 0,
    disableWelcome: true,
    catchQR: (base64Qr) => { qr = base64Qr; status = 'Escaneie o QR Code'; },
    statusFind: (sessionStatus) => {
      if (sessionStatus === 'isLogged' || sessionStatus === 'qrReadSuccess') status = 'Autenticando';
      if (sessionStatus === 'notLogged' && !client) status = 'Aguardando autenticação';
    }
  }).then(c => { client = c; connecting = false; status = 'Conectado'; qr = null; })
    .catch(e => { console.error('WPPConnect:', e); connecting = false; status = 'Erro na conexão'; qr = null; });
  res.json({status});
});
function normalize(raw) {
  const id = String(raw || '').split('@')[0].replace(/\D/g, '');
  return /^\d{8,15}$/.test(id) ? id : null;
}
function jid(c) {
  const id = c.id;
  return typeof id === 'string' ? id : id?._serialized || id?.user || c._serialized || '';
}
app.get('/api/contacts', async (req, res) => {
  if (!client) return res.status(409).json({error: 'WhatsApp não conectado'});
  try {
    const all = await client.getAllContacts();
    const map = new Map(); let count = 0;
    for (const c of all) {
      const rawId = jid(c);
      if (String(rawId).includes('@g.us') || String(rawId).includes('@broadcast')) continue;
      const phone = normalize(rawId);
      if (!phone) continue;
      const name = String(c.name || c.pushname || c.pushName || c.verifiedName || 'Sem nome').trim().slice(0, 200);
      if (map.has(phone)) {
        count++;
        if (map.get(phone).name === 'Sem nome' && name !== 'Sem nome') map.set(phone, {name, phone});
      } else map.set(phone, {name, phone});
    }
    contacts = [...map.values()].sort((a,b) => a.name.localeCompare(b.name, 'pt-BR'));
    duplicates = count;
    res.json({contacts, duplicates});
  } catch (e) { console.error('Contacts:', e); res.status(500).json({error:'Falha ao obter contatos'}); }
});
app.get('/api/validate', async (req, res) => {
  if (!client) return res.status(409).json({error:'WhatsApp não conectado'});
  const phone = normalize(req.query.phone);
  if (!phone) return res.status(400).json({error:'Telefone inválido'});
  try {
    const result = await client.checkNumberStatus(phone + '@c.us');
    const registered = result?.numberExists ?? result?.canReceiveMessage ?? null;
    res.json({phone, status: registered === true ? 'registrado' : registered === false ? 'nao_registrado' : 'nao_verificado'});
  } catch (e) { console.error('Validation:', e); res.json({phone, status:'nao_verificado'}); }
});
app.get('/api/export', (req, res) => {
  if (!client) return res.status(409).send('Não conectado');
  if (!contacts.length) return res.status(409).send('Carregue os contatos primeiro');
  const format = String(req.query.format || 'csv').toLowerCase();
  if (!['csv','xlsx','json'].includes(format)) return res.status(400).send('Formato inválido');
  const data = contacts.map(c => ({Nome:c.name, Telefone:c.phone}));
  res.set('Content-Disposition', 'attachment; filename="contatos.' + format + '"');
  if (format === 'json') return res.type('application/json').send(JSON.stringify(data,null,2));
  const ws = XLSX.utils.json_to_sheet(data); const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Contatos');
  if (format === 'csv') return res.type('text/csv; charset=utf-8').send('\uFEFF' + XLSX.utils.sheet_to_csv(ws));
  res.type('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  return res.send(XLSX.write(wb, {bookType:'xlsx',type:'buffer'}));
});
app.listen(port, '127.0.0.1', () => console.log('ContatoFlow local: http://localhost:' + port));
