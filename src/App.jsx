import { useState, useEffect, useCallback, useRef } from "react";

// ═══════════════════════════════════════════════════════════
// UTILITÁRIOS DE DATA
// ═══════════════════════════════════════════════════════════
const hoje = new Date();
const diaHoje = hoje.getDate();
const mesHoje = hoje.getMonth() + 1;
const anoHoje = hoje.getFullYear();

function calcStatusFinanceiro(pagamento, vencimento, valorRec) {
  if (["Gympass","Totalpass"].includes(pagamento)) return "PLATAFORMA";
  if (!vencimento || valorRec === 0) return "PLATAFORMA";
  const v = parseInt(vencimento);
  if (isNaN(v)) return "PLATAFORMA";
  const diff = diaHoje - v;
  if (diff === 0) return "VENCE HOJE";
  if (diff > 0) return "EM ATRASO";
  if (diff >= -3) return "VENCE EM BREVE";
  return "EM DIA";
}

function diasAtraso(vencimento) {
  const v = parseInt(vencimento);
  if (isNaN(v)) return 0;
  return Math.max(0, diaHoje - v);
}

// ═══════════════════════════════════════════════════════════
// BANCO DE DADOS INICIAL
// ═══════════════════════════════════════════════════════════
const DB0 = {
  alunos: [
    { id:"s001", nome:"Rafael Souza",    tel:"11999990001", email:"rafael@email.com",   inicio:"2024-01-15", freq:"3x/semana", dias:"Seg+Qua+Sex", hora:"06:00", plano:"Mensal",    valor:350, pgto:"PIX",      venc:1,  dtPago:"01/04", professor:"Ana Lima",    modal:"Academia",       ativo:true,  obs:"" },
    { id:"s002", nome:"Juliana Martins", tel:"11999990002", email:"ju@email.com",       inicio:"2024-03-01", freq:"2x/semana", dias:"Ter+Qui",     hora:"07:00", plano:"Gympass",   valor:0,   pgto:"Gympass",  venc:0,  dtPago:"—",     professor:"Carlos Mota", modal:"Fisioterapia",   ativo:true,  obs:"Lombalgia crônica", gymId:"WH-882341" },
    { id:"s003", nome:"Pedro Alves",     tel:"11999990003", email:"pedro@email.com",    inicio:"2023-10-10", freq:"3x/semana", dias:"Seg+Qua+Sex", hora:"06:00", plano:"Mensal",    valor:350, pgto:"Cartão",   venc:1,  dtPago:"01/03", professor:"Ana Lima",    modal:"Academia",       ativo:true,  obs:"Joelho dir. atenção" },
    { id:"s004", nome:"Camila Torres",   tel:"11999990004", email:"cami@email.com",     inicio:"2024-02-20", freq:"1x/semana", dias:"Sex",          hora:"08:00", plano:"Totalpass", valor:0,   pgto:"Totalpass",venc:0,  dtPago:"—",     professor:"Bianca Reis", modal:"Academia",       ativo:true,  obs:"", gymId:"TP-44821" },
    { id:"s005", nome:"Fernanda Costa",  tel:"11999990005", email:"ferna@email.com",    inicio:"2024-04-01", freq:"2x/semana", dias:"Ter+Qui",     hora:"07:00", plano:"Semestral", valor:300, pgto:"PIX",      venc:10, dtPago:"10/03", professor:"Carlos Mota", modal:"Fisioterapia",   ativo:true,  obs:"Pós-op joelho" },
    { id:"s006", nome:"Lucas Nunes",     tel:"11999990006", email:"lucas@email.com",    inicio:"2024-01-05", freq:"4x/semana", dias:"Seg+Ter+Qui+Sex", hora:"06:00", plano:"Trimestral",valor:370, pgto:"Cartão",venc:5,  dtPago:"05/04", professor:"Ana Lima",    modal:"Academia",       ativo:true,  obs:"" },
    { id:"s007", nome:"Mariana Gomes",   tel:"11999990007", email:"mari@email.com",     inicio:"2023-06-01", freq:"5x/semana", dias:"Seg-Sex",     hora:"08:00", plano:"Semestral", valor:400, pgto:"PIX",      venc:2,  dtPago:"02/04", professor:"Bianca Reis", modal:"Academia+Fisio", ativo:true,  obs:"Tendinite ombro" },
    { id:"s008", nome:"Thiago Vieira",   tel:"11999990008", email:"thiago@email.com",   inicio:"2023-05-15", freq:"2x/semana", dias:"Seg+Qua",     hora:"08:00", plano:"Mensal",    valor:320, pgto:"Dinheiro", venc:1,  dtPago:"01/04", professor:"Carlos Mota", modal:"Academia",       ativo:true,  obs:"" },
    { id:"s009", nome:"Sofia Andrade",   tel:"11999990009", email:"sofia@email.com",    inicio:"2024-02-01", freq:"3x/semana", dias:"Seg+Qua+Sex", hora:"07:00", plano:"Gympass",   valor:0,   pgto:"Gympass",  venc:0,  dtPago:"—",     professor:"Bianca Reis", modal:"Academia",       ativo:true,  obs:"", gymId:"WH-771290" },
    { id:"s010", nome:"Amanda Silva",    tel:"11999990010", email:"amanda@email.com",   inicio:"2024-01-20", freq:"1x/semana", dias:"Ter",          hora:"06:00", plano:"Mensal",    valor:250, pgto:"PIX",      venc:28, dtPago:"28/02", professor:"Ana Lima",    modal:"Academia",       ativo:true,  obs:"" },
  ],
  professores: [
    { id:"p01", nome:"Vitor",       esp:"Funcional",               seg:"06:00–13:00", ter:"06:00–13:00", qua:"06:00–13:00", qui:"06:00–13:00", sex:"06:00–13:00" },
    { id:"p02", nome:"Otávio",      esp:"Musculação",              seg:"09:00–10:00/16:00–21:00", ter:"09:00–10:00/16:00–21:00", qua:"09:00–10:00/16:00–21:00", qui:"09:00–10:00/16:00–21:00", sex:"09:00–10:00/16:00–21:00" },
    { id:"p03", nome:"Ana Lima",    esp:"Funcional + Mobilidade",  seg:"A preencher", ter:"A preencher", qua:"A preencher", qui:"A preencher", sex:"A preencher" },
    { id:"p04", nome:"Carlos Mota", esp:"Fisioterapia + Reabilitação", seg:"A preencher", ter:"A preencher", qua:"A preencher", qui:"A preencher", sex:"A preencher" },
    { id:"p05", nome:"Bianca Reis", esp:"Musculação + Emagrecimento",  seg:"A preencher", ter:"A preencher", qua:"A preencher", qui:"A preencher", sex:"A preencher" },
    { id:"p06", nome:"Professor 6", esp:"A preencher", seg:"A preencher", ter:"A preencher", qua:"A preencher", qui:"A preencher", sex:"A preencher" },
    { id:"p07", nome:"Professor 7", esp:"A preencher", seg:"A preencher", ter:"A preencher", qua:"A preencher", qui:"A preencher", sex:"A preencher" },
  ],
  aulas: [
    { id:"a001", dia:"Segunda", diaN:1, hora:"06:00", prof:"Ana Lima",    vagas:4, gymOk:false },
    { id:"a002", dia:"Segunda", diaN:1, hora:"07:00", prof:"Carlos Mota", vagas:4, gymOk:false },
    { id:"a003", dia:"Segunda", diaN:1, hora:"08:00", prof:"Bianca Reis", vagas:4, gymOk:false },
    { id:"a004", dia:"Terça",   diaN:2, hora:"06:00", prof:"Carlos Mota", vagas:4, gymOk:false },
    { id:"a005", dia:"Terça",   diaN:2, hora:"07:00", prof:"Bianca Reis", vagas:4, gymOk:false },
    { id:"a006", dia:"Quarta",  diaN:3, hora:"06:00", prof:"Ana Lima",    vagas:4, gymOk:false },
    { id:"a007", dia:"Quinta",  diaN:4, hora:"06:00", prof:"Bianca Reis", vagas:4, gymOk:false },
    { id:"a008", dia:"Sexta",   diaN:5, hora:"06:00", prof:"Carlos Mota", vagas:4, gymOk:false },
    { id:"a009", dia:"Segunda", diaN:1, hora:"09:00", prof:"Ana Lima",    vagas:4, gymOk:true },
    { id:"a010", dia:"Terça",   diaN:2, hora:"09:00", prof:"Carlos Mota", vagas:4, gymOk:true },
    { id:"a011", dia:"Quarta",  diaN:3, hora:"09:00", prof:"Bianca Reis", vagas:4, gymOk:true },
  ],
  presenca: [
    { id:"pr001", data:"2026-04-09", alunoId:"s001", nome:"Rafael Souza",    hora:"06:00", prof:"Ana Lima",    status:"Presente", checkin:"Confirmado" },
    { id:"pr002", data:"2026-04-09", alunoId:"s002", nome:"Juliana Martins", hora:"07:00", prof:"Carlos Mota", status:"Presente", checkin:"Gympass ✅" },
    { id:"pr003", data:"2026-04-09", alunoId:"s003", nome:"Pedro Alves",     hora:"06:00", prof:"Ana Lima",    status:"Presente", checkin:"Confirmado" },
    { id:"pr004", data:"2026-04-08", alunoId:"s007", nome:"Mariana Gomes",   hora:"08:00", prof:"Bianca Reis", status:"Falta",    checkin:"—" },
    { id:"pr005", data:"2026-04-08", alunoId:"s010", nome:"Amanda Silva",    hora:"06:00", prof:"Ana Lima",    status:"Falta",    checkin:"—" },
    { id:"pr006", data:"2026-04-07", alunoId:"s003", nome:"Pedro Alves",     hora:"06:00", prof:"Ana Lima",    status:"Falta",    checkin:"—" },
  ],
  treinos: [
    { id:"t001", data:"2026-04-09", alunoId:"s001", nome:"Rafael Souza",    prof:"Ana Lima",    modal:"Funcional",   tipo:"Força + Condicionamento",  exercicios:"Agachamento, Terra, KB swing, Burpee", carga:"Agach: 50kg 4x8 | Terra: 60kg 3x6", intens:"Alta",     evo:"↑ Aumentou", obs:"Excelente disposição." },
    { id:"t002", data:"2026-04-09", alunoId:"s002", nome:"Juliana Martins", prof:"Carlos Mota", modal:"Fisioterapia", tipo:"Reabilitação Lombar",       exercicios:"Estabilização, Ponte glútea, Bird-dog", carga:"Sem carga 3x12", intens:"Moderada", evo:"→ Manteve",  obs:"EVA 3→2." },
    { id:"t003", data:"2026-04-09", alunoId:"s006", nome:"Lucas Nunes",     prof:"Ana Lima",    modal:"Academia",    tipo:"Hipertrofia Peito/Tríceps", exercicios:"Supino, Inclinado, Cross-over, Tríceps", carga:"Supino: 60kg 4x10", intens:"Alta",     evo:"↑ Aumentou", obs:"Primeiro treino com 60kg." },
  ],
  observacoes: [
    { id:"o001", data:"2026-04-01", alunoId:"s001", nome:"Rafael Souza",    prof:"Ana Lima",    tipo:"Evolução",   obs:"Agachamento perfeito. Aumentar carga para 50kg." },
    { id:"o002", data:"2026-03-28", alunoId:"s003", nome:"Pedro Alves",     prof:"Ana Lima",    tipo:"Restrição",  obs:"Dor no joelho direito. Evitar impacto por 2 semanas." },
    { id:"o003", data:"2026-04-05", alunoId:"s006", nome:"Lucas Nunes",     prof:"Carlos Mota", tipo:"Evolução",   obs:"Iniciou protocolo emagrecimento. Meta -8kg." },
    { id:"o004", data:"2026-04-08", alunoId:"s010", nome:"Amanda Silva",    prof:"Carlos Mota", tipo:"Financeiro", obs:"WhatsApp às 19h — sem resposta. Pagamento em atraso." },
  ],
  reposicoes: [
    { id:"r001", alunoId:"s004", nome:"Camila Torres",  plano:"Totalpass", diaOrig:"Sexta",   horaOrig:"06:00", profOrig:"Carlos Mota", solicit:"07/04 21:34", via:"WhatsApp (IA)", repos:"Qua 09:00", status:"Agendado" },
    { id:"r002", alunoId:"s003", nome:"Pedro Alves",    plano:"Mensal",    diaOrig:"Segunda", horaOrig:"06:00", profOrig:"Ana Lima",    solicit:"08/04 19:15", via:"WhatsApp (IA)", repos:"—",         status:"Pendente" },
  ],
  fisioterapia: [
    { id:"f01", alunoId:"s002", nome:"Juliana Martins", cond:"Lombalgia crônica",  sess:12, evo:68, inicio:"10/01/26", revisao:"15/04/26", status:"Evoluindo",  restricao:"Sem agachamento profundo",     integra:true },
    { id:"f02", alunoId:"s005", nome:"Fernanda Costa",  cond:"Pós-op joelho dir.", sess:8,  evo:54, inicio:"01/02/26", revisao:"12/04/26", status:"Atenção",    restricao:"Sem impacto · flexão <90°",    integra:false },
    { id:"f03", alunoId:"s007", nome:"Mariana Gomes",   cond:"Tendinite ombro",    sess:20, evo:91, inicio:"01/11/25", revisao:"30/04/26", status:"Excelente",  restricao:"Nenhuma",                      integra:true },
    { id:"f04", alunoId:"s009", nome:"Eduardo Ramos",   cond:"Cervicalgia",        sess:5,  evo:40, inicio:"20/03/26", revisao:"11/04/26", status:"Atenção",    restricao:"Evitar carga no trapézio",     integra:false },
  ],
  experimentais: [
    { id:"e001", data:"08/04/26", nome:"Marcos Fonseca", prof:"Ana Lima",    tipo:"Funcional",    result:"Fechou",  plano:"Mensal 3x R$350",    obj:"",               obs:"Veio indicado pelo Rafael." },
    { id:"e002", data:"05/04/26", nome:"Bianca Luz",     prof:"Ana Lima",    tipo:"Mobilidade",   result:"Pendente",plano:"",                   obj:"Preço alto",     obs:"Prometeu retornar. Ligar sexta." },
    { id:"e003", data:"07/04/26", nome:"Roberto Dias",   prof:"Carlos Mota", tipo:"Fisioterapia", result:"Pendente",plano:"",                   obj:"Vai pesquisar",  obs:"Tem plano de saúde." },
    { id:"e004", data:"09/04/26", nome:"Daniela Roque",  prof:"Bianca Reis", tipo:"Musculação",   result:"Fechou",  plano:"Semestral 5x R$400", obj:"",               obs:"Meta -15kg! Fechou semestral." },
    { id:"e005", data:"02/04/26", nome:"Henrique Sá",    prof:"Carlos Mota", tipo:"Fisioterapia", result:"Perdido", plano:"",                   obj:"Prefere convênio",obs:"Não volta." },
  ],
  metas: [
    { id:"m01", ind:"Alunos ativos",     meta:55,    atual:47,   un:"" },
    { id:"m02", ind:"Novos alunos/mês",  meta:10,    atual:9,    un:"" },
    { id:"m03", ind:"Experimentais",     meta:24,    atual:21,   un:"" },
    { id:"m04", ind:"Taxa de conversão", meta:70,    atual:68,   un:"%" },
    { id:"m05", ind:"Receita mensal",    meta:15000, atual:12480,un:"R$" },
    { id:"m06", ind:"Retenção",          meta:90,    atual:87,   un:"%" },
    { id:"m07", ind:"Cancelamentos ≤",   meta:2,     atual:3,    un:"" },
  ],
  planos: [
    { id:"pl1", freq:"1x/semana", mensal:250, tri:240, sem:230, aulas:4 },
    { id:"pl2", freq:"2x/semana", mensal:320, tri:310, sem:300, aulas:8 },
    { id:"pl3", freq:"3x/semana", mensal:350, tri:340, sem:330, aulas:13 },
    { id:"pl4", freq:"4x/semana", mensal:390, tri:370, sem:360, aulas:17 },
    { id:"pl5", freq:"5x/semana", mensal:420, tri:410, sem:400, aulas:22 },
  ],
  aiHistory: [],
};

// ═══════════════════════════════════════════════════════════
// STORAGE + DB HOOK
// ═══════════════════════════════════════════════════════════
function useDB() {
  const [db, setDb] = useState(() => {
    try { const s = sessionStorage.getItem("tf_db_v3"); return s ? JSON.parse(s) : DB0; }
    catch { return DB0; }
  });
  const save = useCallback(n => { setDb(n); try { sessionStorage.setItem("tf_db_v3", JSON.stringify(n)); } catch {} }, []);
  const add    = (t,r)    => save({ ...db, [t]: [...db[t], r] });
  const upd    = (t,id,d) => save({ ...db, [t]: db[t].map(r => r.id===id?{...r,...d}:r) });
  const del    = (t,id)   => save({ ...db, [t]: db[t].filter(r => r.id!==id) });
  const genId  = p => `${p}${Date.now()}`;
  // Status financeiro automático (calculado on-the-fly, não armazenado)
  const alunosComStatus = db.alunos.map(a => ({
    ...a,
    statusAuto: calcStatusFinanceiro(a.pgto, a.venc, a.valor),
    diasAtraso: diasAtraso(a.venc),
  }));
  return { db, rawAlunos: alunosComStatus, add, upd, del, genId, save };
}

// ═══════════════════════════════════════════════════════════
// DESIGN SYSTEM
// ═══════════════════════════════════════════════════════════
const C = {
  bg:"#06060e", card:"#0e0e1a", border:"#181830", border2:"#22223a",
  lime:"#c8f020", white:"#e8e8f0", muted:"#5a5a7a", dim:"#2a2a44",
  green:"#3ddc84", gbg:"#041a0c",
  red:"#ff5f5f",   rbg:"#1a0606",
  yellow:"#f5a623",ybg:"#1a0e00",
  purple:"#9b7cf8",pbg:"#0c0820",
  blue:"#5a9cf8",  bbg:"#040e1a",
  orange:"#ff7b3a",obg:"#1a0800",
  cyan:"#3adcdc",  cbg:"#031212",
};

const SCFG = {
  "EM DIA":       {c:C.green,  bg:C.gbg},
  "PAGO":         {c:C.green,  bg:C.gbg},
  "VENCE HOJE":   {c:C.yellow, bg:C.ybg},
  "VENCE EM BREVE":{c:C.yellow,bg:C.ybg},
  "EM ATRASO":    {c:C.red,    bg:C.rbg},
  "PLATAFORMA":   {c:C.purple, bg:C.pbg},
  "Fechou":       {c:C.green,  bg:C.gbg},
  "Pendente":     {c:C.yellow, bg:C.ybg},
  "Perdido":      {c:C.red,    bg:C.rbg},
  "Evoluindo":    {c:C.blue,   bg:C.bbg},
  "Excelente":    {c:C.green,  bg:C.gbg},
  "Atenção":      {c:C.yellow, bg:C.ybg},
  "Agendado":     {c:C.purple, bg:C.pbg},
  "Pendente":     {c:C.yellow, bg:C.ybg},
  "Presente":     {c:C.green,  bg:C.gbg},
  "Falta":        {c:C.red,    bg:C.rbg},
};

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Bebas+Neue&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
::-webkit-scrollbar{width:4px;height:4px}::-webkit-scrollbar-thumb{background:${C.border2};border-radius:2px}
.card{background:${C.card};border:1px solid ${C.border};border-radius:14px;overflow:hidden}
.row{display:flex;align-items:center;gap:10px;padding:10px 15px;border-bottom:1px solid ${C.border};cursor:pointer;transition:background .12s}
.row:last-child{border-bottom:none}.row:hover{background:#111126}
.btn{border:none;border-radius:9px;font-weight:600;font-size:13px;padding:9px 16px;cursor:pointer;font-family:inherit;transition:all .15s;white-space:nowrap}
.btn-p{background:${C.lime};color:#06060e}.btn-p:hover{filter:brightness(1.1)}
.btn-g{background:${C.border};color:${C.muted}}.btn-g:hover{color:${C.white};background:${C.border2}}
.btn-r{background:${C.rbg};color:${C.red};border:1px solid ${C.red}22}
.btn-ai{background:linear-gradient(135deg,${C.purple}33,${C.blue}33);color:${C.purple};border:1px solid ${C.purple}44}.btn-ai:hover{background:linear-gradient(135deg,${C.purple}44,${C.blue}44)}
.btn-sm{padding:5px 10px;font-size:11px;border-radius:7px}
.btn-pdf{background:${C.orange}22;color:${C.orange};border:1px solid ${C.orange}44}.btn-pdf:hover{background:${C.orange}33}
input,select,textarea{background:#080814;border:1px solid ${C.border};border-radius:9px;color:${C.white};font-family:inherit;font-size:13px;padding:9px 13px;width:100%;outline:none;transition:border-color .2s;resize:none}
input:focus,select:focus,textarea:focus{border-color:${C.lime}}
select option{background:${C.card}}
.modal-bg{position:fixed;inset:0;background:rgba(0,0,0,.95);z-index:300;display:flex;align-items:center;justify-content:center;padding:16px}
.modal{background:${C.card};border-radius:16px;width:100%;max-width:580px;max-height:92vh;overflow-y:auto;border:1px solid ${C.border2}}
.mh{padding:18px 20px;border-bottom:1px solid ${C.border};display:flex;justify-content:space-between;align-items:center;position:sticky;top:0;background:${C.card};z-index:1}
.mb{padding:20px}
.field{margin-bottom:12px}
.field label{font-size:10px;color:${C.muted};font-weight:600;letter-spacing:1.2px;display:block;margin-bottom:5px}
.badge{font-size:10px;font-weight:700;padding:2px 9px;border-radius:20px;white-space:nowrap;display:inline-block}
.toast{position:fixed;top:16px;right:16px;background:${C.card};border:1px solid ${C.lime};border-radius:10px;padding:10px 16px;font-size:13px;font-weight:600;color:${C.lime};z-index:600;animation:si .2s;max-width:320px}
@keyframes si{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}
.nav-i{display:flex;align-items:center;gap:10px;padding:9px 13px;border-radius:9px;cursor:pointer;transition:all .15s;color:${C.muted};font-size:12px;font-weight:500}
.nav-i:hover{background:${C.border};color:${C.white}}
.nav-i.on{background:${C.lime}18;color:${C.lime};font-weight:700}
.kpi{background:${C.card};border:1px solid ${C.border};border-radius:12px;padding:13px 15px}
.kv{font-family:'Bebas Neue',sans-serif;font-size:26px;letter-spacing:1px}
.kl{font-size:10px;color:${C.muted};margin-top:3px;letter-spacing:.5px}
.bar{height:5px;border-radius:3px;background:${C.border};overflow:hidden}
.bf{height:100%;border-radius:3px;transition:width .6s}
.sep{height:1px;background:${C.border};margin:14px 0}
table{width:100%;border-collapse:collapse}
th{background:${C.border};color:${C.lime};font-size:9px;font-weight:700;letter-spacing:1px;padding:9px 12px;text-align:left;white-space:nowrap}
td{padding:9px 12px;font-size:12px;border-bottom:1px solid ${C.border};vertical-align:middle}
tr:hover td{background:#111126}
tr:last-child td{border-bottom:none}
.ai-msg{border-radius:10px;padding:12px 15px;margin-bottom:8px;font-size:13px;line-height:1.6}
.ai-user{background:${C.border2};color:${C.white};align-self:flex-end;max-width:80%}
.ai-bot{background:${C.pbg};border:1px solid ${C.purple}33;color:${C.white};align-self:flex-start;max-width:90%}
.ai-thinking{color:${C.purple};font-size:12px;animation:pulse 1.2s ease-in-out infinite}
@keyframes pulse{0%,100%{opacity:.4}50%{opacity:1}}
.grp-label{font-size:9px;color:${C.dim};font-weight:700;letter-spacing:1.5px;padding:10px 13px 5px}
.chip{padding:4px 11px;border-radius:8px;font-size:11px;font-weight:600;cursor:pointer;border:1px solid ${C.border};background:transparent;color:${C.muted};transition:all .15s;white-space:nowrap}
.chip.on{background:${C.lime}22;color:${C.lime};border-color:${C.lime}55}
.chip:hover:not(.on){border-color:${C.lime}44;color:${C.lime}}
.alert-card{border-radius:11px;padding:12px 14px;display:flex;align-items:flex-start;gap:10px;margin-bottom:8px}
.section-title{font-size:11px;color:${C.muted};font-weight:700;letter-spacing:1.5px;margin-bottom:10px;margin-top:4px}
`;

// ── Helpers UI ──────────────────────────────────────────────
function Bdg({ val, small }) {
  const sc = SCFG[val] || {c:C.muted,bg:C.border};
  return <span className="badge" style={{background:sc.bg,color:sc.c,fontSize:small?"9px":"10px"}}>{val}</span>;
}
function XBtn({ onClick }) {
  return <button onClick={onClick} style={{background:C.border,border:"none",color:C.muted,borderRadius:8,padding:"5px 11px",cursor:"pointer",fontSize:15,fontFamily:"inherit"}}>✕</button>;
}
function Fld({ label, children }) {
  return <div className="field"><label>{label}</label>{children}</div>;
}
function Bar({ pct, col, h=5 }) {
  return <div className="bar" style={{height:h}}><div className="bf" style={{width:`${Math.min(pct,100)}%`,background:col}}/></div>;
}
function Kpi({ val, label, color=C.lime, sub }) {
  return <div className="kpi"><div className="kv" style={{color}}>{val}</div><div className="kl">{label}</div>{sub&&<div style={{fontSize:10,color:C.dim,marginTop:2}}>{sub}</div>}</div>;
}
function Modal({ title, onClose, onSave, saveLabel="Salvar", children, wide }) {
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" style={{maxWidth:wide?720:580}} onClick={e=>e.stopPropagation()}>
        <div className="mh">
          <span style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:18,letterSpacing:1,color:C.lime}}>{title}</span>
          <XBtn onClick={onClose}/>
        </div>
        <div className="mb">
          {children}
          {onSave && <div style={{display:"flex",gap:8,marginTop:18}}>
            <button className="btn btn-g" style={{flex:1}} onClick={onClose}>Cancelar</button>
            <button className="btn btn-p" style={{flex:2}} onClick={onSave}>{saveLabel}</button>
          </div>}
        </div>
      </div>
    </div>
  );
}
function ConfirmDel({ nome, onOk, onNo }) {
  return (
    <div className="modal-bg" onClick={onNo}>
      <div className="modal" style={{maxWidth:360}} onClick={e=>e.stopPropagation()}>
        <div className="mb" style={{textAlign:"center",padding:28}}>
          <div style={{fontSize:32,marginBottom:10}}>🗑️</div>
          <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:18,letterSpacing:1,marginBottom:8}}>Excluir registro?</div>
          <div style={{fontSize:13,color:C.muted,marginBottom:20}}>Esta ação não pode ser desfeita.<br/><strong style={{color:C.white}}>{nome}</strong></div>
          <div style={{display:"flex",gap:8}}>
            <button className="btn btn-g" style={{flex:1}} onClick={onNo}>Cancelar</button>
            <button className="btn btn-r" style={{flex:1}} onClick={onOk}>Excluir</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// IA ASSISTANT
// ═══════════════════════════════════════════════════════════
function AIAssistant({ db, rawAlunos, onClose }) {
  const [msgs, setMsgs] = useState([
    { role:"ai", text:"Olá! Sou sua IA de gestão da Trinus Fit. Posso analisar os dados do sistema e responder perguntas como:\n\n• Quais alunos estão em risco de cancelar?\n• Como está a saúde financeira do mês?\n• Qual professor tem melhor retenção?\n• Quais leads merecem follow-up urgente?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({behavior:"smooth"}); }, [msgs]);

  async function send() {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput("");
    setMsgs(p => [...p, {role:"user", text:userMsg}]);
    setLoading(true);

    // Construir contexto dos dados
    const atrasados = rawAlunos.filter(a => a.statusAuto === "EM ATRASO");
    const plataforma = rawAlunos.filter(a => a.statusAuto === "PLATAFORMA");
    const emDia = rawAlunos.filter(a => a.statusAuto === "EM DIA");
    const conv = db.experimentais.filter(e => e.result === "Fechou").length;
    const cr = Math.round(conv / db.experimentais.length * 100);
    const faltas = db.presenca.filter(p => p.status === "Falta");
    const alunosFalta = rawAlunos.map(a => ({
      nome: a.nome,
      faltas: faltas.filter(f => f.alunoId === a.id).length,
      status: a.statusAuto,
    })).sort((a,b) => b.faltas - a.faltas);

    const contexto = `
Você é o assistente de gestão da Trinus Fit, studio de personal training e fisioterapia.

DADOS ATUAIS DO SISTEMA:

ALUNOS (${rawAlunos.length} total):
${rawAlunos.map(a => `- ${a.nome} | ${a.freq} | Prof: ${a.professor} | Plano: ${a.plano} | Status pgto: ${a.statusAuto}${a.diasAtraso > 0 ? ` (${a.diasAtraso}d atraso)` : ""}`).join("\n")}

FINANCEIRO:
- Em dia: ${emDia.length} alunos
- Em atraso: ${atrasados.length} alunos — ${atrasados.map(a => `${a.nome} (${a.diasAtraso}d, R$${a.valor})`).join(", ")}
- Via plataforma: ${plataforma.length} alunos (Gympass/Totalpass)
- Receita confirmada: R$ ${emDia.reduce((s,a)=>s+a.valor,0).toLocaleString("pt-BR")}
- Valor em atraso: R$ ${atrasados.reduce((s,a)=>s+a.valor,0).toLocaleString("pt-BR")}

PRESENÇAS E FALTAS (registros recentes):
${alunosFalta.filter(a=>a.faltas>0).map(a=>`- ${a.nome}: ${a.faltas} falta(s) registrada(s)`).join("\n")}

EXPERIMENTAIS:
- Total: ${db.experimentais.length} | Fecharam: ${conv} | Taxa de conversão: ${cr}%
- Pendentes: ${db.experimentais.filter(e=>e.result==="Pendente").map(e=>`${e.nome} (${e.obj||"sem objeção"})`).join(", ")}

FISIOTERAPIA:
${db.fisioterapia.map(f=>`- ${f.nome}: ${f.cond} | Evolução: ${f.evo}% | Status: ${f.status} | Revisão: ${f.revisao}`).join("\n")}

METAS DO MÊS:
${db.metas.map(m=>`- ${m.ind}: ${m.atual}/${m.meta}${m.un} (${Math.round(m.atual/m.meta*100)}%)`).join("\n")}

PROFESSORES: ${db.professores.map(p=>p.nome).join(", ")}

Responda em português, de forma direta e acionável. Use dados reais acima. Máximo 300 palavras.
    `.trim();

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: contexto,
          messages: [{ role:"user", content: userMsg }]
        })
      });
      const data = await res.json();
      const text = data.content?.[0]?.text || "Não consegui processar sua pergunta.";
      setMsgs(p => [...p, {role:"ai", text}]);
    } catch(e) {
      setMsgs(p => [...p, {role:"ai", text:"Erro ao conectar com a IA. Verifique sua conexão."}]);
    } finally {
      setLoading(false);
    }
  }

  const suggestions = [
    "Quais alunos têm risco de cancelar?",
    "Como está a saúde financeira?",
    "Quais leads merecem follow-up?",
    "Análise de performance dos professores",
  ];

  return (
    <Modal title="🤖 IA de Gestão — Trinus Fit" onClose={onClose} wide>
      <div style={{display:"flex",flexDirection:"column",gap:8,minHeight:320,maxHeight:420,overflowY:"auto",marginBottom:12}}>
        {msgs.map((m,i)=>(
          <div key={i} className={`ai-msg ${m.role==="user"?"ai-user":"ai-bot"}`}
            style={{alignSelf:m.role==="user"?"flex-end":"flex-start",whiteSpace:"pre-wrap"}}>
            {m.role==="ai"&&<span style={{color:C.purple,fontWeight:700,fontSize:11,display:"block",marginBottom:4}}>🤖 IA Trinus</span>}
            {m.text}
          </div>
        ))}
        {loading&&<div className="ai-msg ai-bot"><span className="ai-thinking">Analisando os dados do studio...</span></div>}
        <div ref={endRef}/>
      </div>
      <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:12}}>
        {suggestions.map((s,i)=>(
          <button key={i} className="chip" onClick={()=>setInput(s)}>{s}</button>
        ))}
      </div>
      <div style={{display:"flex",gap:8}}>
        <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()}
          placeholder="Pergunte sobre alunos, financeiro, metas..." style={{flex:1}}/>
        <button className="btn btn-ai" onClick={send} disabled={loading}>Enviar</button>
      </div>
    </Modal>
  );
}

// ═══════════════════════════════════════════════════════════
// PDF GENERATOR (print-based)
// ═══════════════════════════════════════════════════════════
function gerarPDF(titulo, conteudo) {
  const win = window.open("","_blank");
  win.document.write(`
    <html><head><title>${titulo}</title>
    <style>
      body{font-family:Arial,sans-serif;color:#111;background:#fff;padding:30px;max-width:800px;margin:0 auto}
      h1{color:#000;border-bottom:3px solid #000;padding-bottom:8px;font-size:22px}
      h2{color:#333;font-size:16px;margin:20px 0 8px}
      table{width:100%;border-collapse:collapse;margin-bottom:20px}
      th{background:#111;color:#fff;padding:8px 12px;text-align:left;font-size:11px}
      td{padding:8px 12px;border-bottom:1px solid #ddd;font-size:12px}
      tr:nth-child(even)td{background:#f9f9f9}
      .badge{display:inline-block;padding:2px 8px;border-radius:12px;font-size:10px;font-weight:bold}
      .ok{background:#d4edda;color:#155724}
      .err{background:#f8d7da;color:#721c24}
      .warn{background:#fff3cd;color:#856404}
      .plat{background:#e2d9f3;color:#4a2c8a}
      .meta-bar{display:flex;align-items:center;gap:10px;margin-bottom:6px}
      .bar-bg{flex:1;height:8px;background:#eee;border-radius:4px;overflow:hidden}
      .bar-fill{height:100%;border-radius:4px}
      footer{margin-top:30px;padding-top:10px;border-top:1px solid #ccc;font-size:10px;color:#666}
      @media print{body{padding:0}}
    </style></head><body>
    <h1>TRINUS FIT — ${titulo}</h1>
    <p style="color:#666;font-size:12px">Gerado em ${new Date().toLocaleString("pt-BR")}</p>
    ${conteudo}
    <footer>Trinus Fit © ${anoHoje} | Sistema interno de gestão</footer>
    <script>window.onload=()=>{window.print()}</script>
    </body></html>
  `);
  win.document.close();
}

// ═══════════════════════════════════════════════════════════
// PÁGINA: DASHBOARD / RELATÓRIOS
// ═══════════════════════════════════════════════════════════
function DashboardPage({ db, rawAlunos }) {
  const atrasados   = rawAlunos.filter(a => a.statusAuto === "EM ATRASO");
  const emDia       = rawAlunos.filter(a => a.statusAuto === "EM DIA");
  const plataforma  = rawAlunos.filter(a => a.statusAuto === "PLATAFORMA");
  const venceHoje   = rawAlunos.filter(a => a.statusAuto === "VENCE HOJE" || a.statusAuto === "VENCE EM BREVE");
  const receitaConf = emDia.reduce((s,a) => s+a.valor, 0);
  const receitaAtr  = atrasados.reduce((s,a) => s+a.valor, 0);
  const conv        = db.experimentais.filter(e=>e.result==="Fechou").length;
  const cr          = db.experimentais.length ? Math.round(conv/db.experimentais.length*100) : 0;
  const faltas      = db.presenca.filter(p=>p.status==="Falta");

  // Alertas automáticos
  const alertas = [
    ...atrasados.map(a => ({ tipo:"financeiro", icon:"🚨", msg:`${a.nome} — ${a.diasAtraso}d em atraso · R$ ${a.valor}`, cor:C.red, fundo:C.rbg })),
    ...venceHoje.map(a => ({ tipo:"vencimento", icon:"⏰", msg:`${a.nome} — vence hoje/em breve · R$ ${a.valor}`, cor:C.yellow, fundo:C.ybg })),
    ...rawAlunos.filter(a => faltas.filter(f=>f.alunoId===a.id).length >= 2).map(a => ({ tipo:"churn", icon:"⚠️", msg:`${a.nome} — ${faltas.filter(f=>f.alunoId===a.id).length} faltas recentes (risco de cancelamento)`, cor:C.yellow, fundo:C.ybg })),
    ...db.fisioterapia.filter(f=>f.status==="Atenção").map(f => ({ tipo:"fisio", icon:"🩺", msg:`${f.nome} — revisão fisio: ${f.revisao}`, cor:C.purple, fundo:C.pbg })),
    ...db.experimentais.filter(e=>e.result==="Pendente").map(e => ({ tipo:"lead", icon:"📞", msg:`Follow-up: ${e.nome} — obj: ${e.obj||"sem objeção"}`, cor:C.blue, fundo:C.bbg })),
  ];

  function pdfFinanceiro() {
    const rows = rawAlunos.map(a => {
      const cls = a.statusAuto==="EM DIA"?"ok":a.statusAuto==="EM ATRASO"?"err":a.statusAuto==="VENCE HOJE"?"warn":"plat";
      return `<tr><td>${a.nome}</td><td>${a.pgto}</td><td>${a.plano}</td><td>${a.valor?`R$ ${a.valor}`:"-"}</td><td>dia ${a.venc||"—"}</td><td><span class="badge ${cls}">${a.statusAuto}</span></td></tr>`;
    }).join("");
    gerarPDF("Relatório Financeiro", `
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:12px;margin:16px 0">
        <div style="background:#f0fff4;padding:12px;border-radius:8px"><div style="font-size:22px;font-weight:bold">${emDia.length}</div><div style="font-size:11px;color:#555">Em dia</div></div>
        <div style="background:#fff0f0;padding:12px;border-radius:8px"><div style="font-size:22px;font-weight:bold">${atrasados.length}</div><div style="font-size:11px;color:#555">Em atraso</div></div>
        <div style="background:#f3f0ff;padding:12px;border-radius:8px"><div style="font-size:22px;font-weight:bold">${plataforma.length}</div><div style="font-size:11px;color:#555">Via plataforma</div></div>
        <div style="background:#fffff0;padding:12px;border-radius:8px"><div style="font-size:22px;font-weight:bold">R$ ${receitaConf.toLocaleString("pt-BR")}</div><div style="font-size:11px;color:#555">Receita confirmada</div></div>
      </div>
      <table><thead><tr><th>ALUNO</th><th>FORMA</th><th>PLANO</th><th>VALOR</th><th>VENCIMENTO</th><th>STATUS</th></tr></thead><tbody>${rows}</tbody></table>
    `);
  }

  function pdfMetas() {
    const rows = db.metas.map(m => {
      const inv = m.ind.includes("≤");
      const pct = inv?(m.meta/m.atual*100):(m.atual/m.meta*100);
      const ok = inv?m.atual<=m.meta:m.atual>=m.meta;
      const vStr = m.un==="R$"?`R$ ${m.atual.toLocaleString("pt-BR")}`:`${m.atual}${m.un}`;
      const tStr = m.un==="R$"?`R$ ${m.meta.toLocaleString("pt-BR")}`:`${m.meta}${m.un}`;
      return `<tr>
        <td>${m.ind}</td>
        <td style="font-weight:bold">${vStr}</td>
        <td>${tStr}</td>
        <td>
          <div class="meta-bar">
            <div class="bar-bg"><div class="bar-fill" style="width:${Math.min(Math.round(pct),100)}%;background:${ok?"#28a745":"#dc3545"}"></div></div>
            <span style="font-size:11px;font-weight:bold;color:${ok?"#28a745":"#dc3545"}">${Math.round(pct)}%</span>
          </div>
        </td>
        <td>${ok?"✅":"⚠️"}</td>
      </tr>`;
    }).join("");
    gerarPDF("Relatório de Metas", `
      <table><thead><tr><th>INDICADOR</th><th>ATUAL</th><th>META</th><th>PROGRESSO</th><th>STATUS</th></tr></thead><tbody>${rows}</tbody></table>
    `);
  }

  function pdfAlunos() {
    const rows = rawAlunos.map(a => {
      const faltsA = faltas.filter(f=>f.alunoId===a.id).length;
      const cls = a.statusAuto==="EM DIA"?"ok":a.statusAuto==="EM ATRASO"?"err":"plat";
      return `<tr><td>${a.nome}</td><td>${a.freq}</td><td>${a.professor}</td><td>${a.modal}</td><td>${faltsA}</td><td><span class="badge ${cls}">${a.statusAuto}</span></td></tr>`;
    }).join("");
    gerarPDF("Relatório de Alunos", `
      <table><thead><tr><th>ALUNO</th><th>FREQUÊNCIA</th><th>PROFESSOR</th><th>MODALIDADE</th><th>FALTAS</th><th>STATUS PGTO</th></tr></thead><tbody>${rows}</tbody></table>
    `);
  }

  return (
    <div>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:18}}>
        <div>
          <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:22,letterSpacing:1,color:C.white}}>Dashboard & Relatórios</div>
          <div style={{fontSize:12,color:C.muted,marginTop:2}}>Status calculado automaticamente · {new Date().toLocaleDateString("pt-BR")}</div>
        </div>
        <div style={{display:"flex",gap:8}}>
          <button className="btn btn-pdf btn-sm" onClick={pdfAlunos}>📄 Alunos PDF</button>
          <button className="btn btn-pdf btn-sm" onClick={pdfFinanceiro}>📄 Financeiro PDF</button>
          <button className="btn btn-pdf btn-sm" onClick={pdfMetas}>📄 Metas PDF</button>
        </div>
      </div>

      {/* KPIs financeiros automáticos */}
      <div className="section-title">FINANCEIRO — STATUS AUTOMÁTICO</div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,marginBottom:18}}>
        <Kpi val={`R$ ${receitaConf.toLocaleString("pt-BR")}`} label="RECEITA CONFIRMADA" color={C.green}/>
        <Kpi val={`R$ ${receitaAtr.toLocaleString("pt-BR")}`} label="EM ATRASO" color={C.red} sub={`${atrasados.length} aluno(s)`}/>
        <Kpi val={plataforma.length} label="VIA PLATAFORMA" color={C.purple} sub="Gympass + Totalpass"/>
        <Kpi val={venceHoje.length} label="VENCE HOJE/BREVE" color={C.yellow}/>
      </div>

      {/* KPIs operacionais */}
      <div className="section-title">OPERACIONAL</div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,marginBottom:18}}>
        <Kpi val={rawAlunos.filter(a=>a.ativo).length} label="ALUNOS ATIVOS"/>
        <Kpi val={`${cr}%`} label="CONVERSÃO EXP." color={C.lime}/>
        <Kpi val={db.fisioterapia.length} label="PACIENTES FISIO" color={C.purple}/>
        <Kpi val={db.reposicoes.filter(r=>r.status==="Pendente").length} label="REPOS. PENDENTES" color={C.orange}/>
      </div>

      {/* Alertas automáticos */}
      {alertas.length > 0 && <>
        <div className="section-title">🤖 ALERTAS AUTOMÁTICOS ({alertas.length})</div>
        <div style={{marginBottom:18}}>
          {alertas.slice(0,8).map((a,i)=>(
            <div key={i} className="alert-card" style={{background:a.fundo,border:`1px solid ${a.cor}22`}}>
              <span style={{fontSize:16}}>{a.icon}</span>
              <span style={{fontSize:12,color:a.cor,flex:1}}>{a.msg}</span>
            </div>
          ))}
        </div>
      </>}

      {/* Metas */}
      <div className="section-title">METAS DO MÊS</div>
      <div className="card" style={{padding:16,marginBottom:18}}>
        {db.metas.map(m=>{
          const inv = m.ind.includes("≤");
          const pct = inv?(m.meta/m.atual*100):(m.atual/m.meta*100);
          const ok = inv?m.atual<=m.meta:m.atual>=m.meta;
          const col = ok?C.green:C.red;
          const vStr = m.un==="R$"?`R$ ${m.atual.toLocaleString("pt-BR")}`:`${m.atual}${m.un}`;
          const tStr = m.un==="R$"?`R$ ${m.meta.toLocaleString("pt-BR")}`:`${m.meta}${m.un}`;
          return (
            <div key={m.id} style={{marginBottom:12}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                <span style={{fontSize:12,color:C.white}}>{m.ind}</span>
                <span style={{fontSize:12,fontWeight:700,color:col}}>{vStr} <span style={{color:C.muted,fontWeight:400}}>/ {tStr}</span> <span>{ok?"✅":"⚠️"}</span></span>
              </div>
              <Bar pct={Math.min(pct,100)} col={col}/>
            </div>
          );
        })}
      </div>

      {/* Experimentais */}
      <div className="section-title">EXPERIMENTAIS & CONVERSÃO</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:18}}>
        <div className="card" style={{padding:14}}>
          <div className="section-title" style={{marginBottom:8}}>Radar de objeções</div>
          {["Preço alto","Vai pesquisar","Horário complicado","Prefere convênio"].map((o,i)=>{
            const n = db.experimentais.filter(e=>e.obj===o).length;
            return n > 0 ? (
              <div key={i} style={{display:"flex",alignItems:"center",gap:10,marginBottom:7}}>
                <div style={{height:5,borderRadius:3,background:C.red,width:`${n*24}%`,minWidth:16}}/>
                <span style={{fontSize:11,color:C.muted,flex:1}}>{o}</span>
                <span style={{fontSize:10,color:C.red,fontWeight:700}}>{n}×</span>
              </div>
            ) : null;
          })}
        </div>
        <div className="card" style={{padding:14}}>
          <div className="section-title" style={{marginBottom:8}}>Por professor</div>
          {db.professores.slice(0,5).map(p=>{
            const total = db.experimentais.filter(e=>e.prof===p.nome).length;
            const fechou = db.experimentais.filter(e=>e.prof===p.nome&&e.result==="Fechou").length;
            const pct = total?Math.round(fechou/total*100):0;
            return total > 0 ? (
              <div key={p.id} style={{marginBottom:8}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
                  <span style={{fontSize:11,color:C.white}}>{p.nome}</span>
                  <span style={{fontSize:11,fontWeight:700,color:C.lime}}>{pct}%</span>
                </div>
                <Bar pct={pct} col={C.lime}/>
              </div>
            ) : null;
          })}
        </div>
      </div>

      {/* Fisioterapia */}
      <div className="section-title">FISIOTERAPIA — EVOLUÇÃO</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
        {db.fisioterapia.map(f=>{
          const sc = SCFG[f.status]||{c:C.muted,bg:C.border};
          return (
            <div key={f.id} className="card" style={{padding:14}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                <div>
                  <div style={{fontWeight:600,fontSize:13}}>{f.nome}</div>
                  <div style={{fontSize:11,color:C.muted}}>{f.cond}</div>
                </div>
                <span className="badge" style={{background:sc.bg,color:sc.c}}>{f.status}</span>
              </div>
              <div style={{marginBottom:6}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
                  <span style={{fontSize:10,color:C.muted}}>Evolução</span>
                  <span style={{fontSize:10,fontWeight:700,color:sc.c}}>{f.evo}%</span>
                </div>
                <Bar pct={f.evo} col={sc.c}/>
              </div>
              <div style={{fontSize:10,color:C.dim}}>Sessões: {f.sess} · Revisão: {f.revisao}</div>
              {f.restricao&&f.restricao!=="Nenhuma"&&<div style={{marginTop:6,background:C.rbg,border:`1px solid ${C.red}22`,borderRadius:7,padding:"5px 9px",fontSize:10,color:C.red}}>⚠ {f.restricao}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// PÁGINA: ALUNOS (com status automático)
// ═══════════════════════════════════════════════════════════
function AlunosPage({ db, rawAlunos, add, upd, del, genId, toast }) {
  const [modal, setModal] = useState(null);
  const [delM, setDelM] = useState(null);
  const [search, setSearch] = useState("");
  const [filterS, setFilterS] = useState("todos");
  const empty = { nome:"",tel:"",email:"",inicio:"",freq:"3x/semana",dias:"",hora:"06:00",plano:"Mensal",valor:"",pgto:"PIX",venc:"",dtPago:"",professor:"",modal:"Academia",ativo:true,obs:"",gymId:"" };
  const [form, setForm] = useState(empty);

  const filtered = rawAlunos
    .filter(a => a.nome.toLowerCase().includes(search.toLowerCase())||a.professor.toLowerCase().includes(search.toLowerCase()))
    .filter(a => filterS==="todos"||a.statusAuto===filterS);

  function openAdd() { setForm(empty); setModal("add"); }
  function openEdit(r) { setForm({...r,valor:String(r.valor),venc:String(r.venc)}); setModal(r); }
  function save() {
    if (!form.nome) return;
    const data = {...form,valor:+form.valor,venc:+form.venc};
    if (modal==="add") add("alunos",{...data,id:genId("s")});
    else upd("alunos",modal.id,data);
    setModal(null); toast("✓ Aluno salvo");
  }

  return (
    <div>
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:16}}>
        <div>
          <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:22,letterSpacing:1}}>Alunos</div>
          <div style={{fontSize:11,color:C.lime,marginTop:2}}>Status financeiro atualizado automaticamente</div>
        </div>
        <div style={{display:"flex",gap:8}}>
          <input className="chip" style={{borderRadius:9,width:180}} placeholder="Buscar aluno..." value={search} onChange={e=>setSearch(e.target.value)}/>
          <button className="btn btn-p btn-sm" onClick={openAdd}>+ Novo</button>
        </div>
      </div>

      <div style={{display:"flex",gap:6,marginBottom:12,flexWrap:"wrap"}}>
        {["todos","EM DIA","EM ATRASO","VENCE HOJE","PLATAFORMA"].map(s=>(
          <button key={s} className={`chip ${filterS===s?"on":""}`} onClick={()=>setFilterS(s)}>{s.charAt(0)+s.slice(1).toLowerCase()}</button>
        ))}
      </div>

      <div className="card">
        <table>
          <thead><tr><th>ALUNO</th><th>FREQUÊNCIA</th><th>PLANO</th><th>PROFESSOR</th><th>PAGAMENTO</th><th>STATUS AUTO</th><th>ATRASO</th><th>AÇÕES</th></tr></thead>
          <tbody>
            {filtered.map(a=>(
              <tr key={a.id}>
                <td><div style={{fontWeight:600}}>{a.nome}</div><div style={{fontSize:10,color:C.muted}}>{a.tel}</div></td>
                <td style={{color:C.lime,fontWeight:700,fontSize:11}}>{a.freq}</td>
                <td style={{fontSize:11}}>{a.plano}</td>
                <td style={{color:C.muted,fontSize:11}}>{a.professor}</td>
                <td style={{fontSize:11}}>{a.pgto}</td>
                <td><Bdg val={a.statusAuto}/></td>
                <td style={{color:a.diasAtraso>0?C.red:C.dim,fontWeight:a.diasAtraso>0?700:400,fontSize:11}}>
                  {a.diasAtraso>0?`${a.diasAtraso}d`:"—"}
                </td>
                <td><div style={{display:"flex",gap:4}}>
                  <button className="btn btn-g btn-sm" onClick={()=>openEdit(a)}>✏️</button>
                  <button className="btn btn-r btn-sm" onClick={()=>setDelM(a)}>🗑️</button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && <Modal title={modal==="add"?"Novo Aluno":"Editar Aluno"} onClose={()=>setModal(null)} onSave={save}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <Fld label="NOME COMPLETO"><input value={form.nome} onChange={e=>setForm(p=>({...p,nome:e.target.value}))} placeholder="Nome"/></Fld>
          <Fld label="TELEFONE"><input value={form.tel} onChange={e=>setForm(p=>({...p,tel:e.target.value}))}/></Fld>
          <Fld label="E-MAIL"><input value={form.email} onChange={e=>setForm(p=>({...p,email:e.target.value}))}/></Fld>
          <Fld label="DATA DE INÍCIO"><input type="date" value={form.inicio} onChange={e=>setForm(p=>({...p,inicio:e.target.value}))}/></Fld>
          <Fld label="FREQUÊNCIA"><select value={form.freq} onChange={e=>setForm(p=>({...p,freq:e.target.value}))}>
            {["1x/semana","2x/semana","3x/semana","4x/semana","5x/semana"].map(v=><option key={v}>{v}</option>)}
          </select></Fld>
          <Fld label="HORÁRIO FIXO"><input value={form.hora} onChange={e=>setForm(p=>({...p,hora:e.target.value}))} placeholder="06:00"/></Fld>
          <Fld label="DIAS FIXOS"><input value={form.dias} onChange={e=>setForm(p=>({...p,dias:e.target.value}))} placeholder="Seg+Qua+Sex"/></Fld>
          <Fld label="PROFESSOR"><select value={form.professor} onChange={e=>setForm(p=>({...p,professor:e.target.value}))}>
            <option value="">Selecione...</option>
            {db.professores.map(p=><option key={p.id}>{p.nome}</option>)}
          </select></Fld>
          <Fld label="PLANO"><select value={form.plano} onChange={e=>setForm(p=>({...p,plano:e.target.value}))}>
            {["Mensal","Trimestral","Semestral","Gympass","Totalpass"].map(v=><option key={v}>{v}</option>)}
          </select></Fld>
          <Fld label="VALOR (R$)"><input type="number" value={form.valor} onChange={e=>setForm(p=>({...p,valor:e.target.value}))}/></Fld>
          <Fld label="FORMA DE PAGAMENTO"><select value={form.pgto} onChange={e=>setForm(p=>({...p,pgto:e.target.value}))}>
            {["PIX","Cartão","Dinheiro","Gympass","Totalpass"].map(v=><option key={v}>{v}</option>)}
          </select></Fld>
          <Fld label="DIA DE VENCIMENTO"><input type="number" value={form.venc} onChange={e=>setForm(p=>({...p,venc:e.target.value}))} placeholder="1"/></Fld>
          <Fld label="MODALIDADE"><select value={form.modal} onChange={e=>setForm(p=>({...p,modal:e.target.value}))}>
            {["Academia","Fisioterapia","Academia+Fisio"].map(v=><option key={v}>{v}</option>)}
          </select></Fld>
          <Fld label="ATIVO?"><select value={String(form.ativo)} onChange={e=>setForm(p=>({...p,ativo:e.target.value==="true"}))}>
            <option value="true">Sim</option><option value="false">Não</option>
          </select></Fld>
        </div>
        <Fld label="ID GYMPASS/TOTALPASS"><input value={form.gymId||""} onChange={e=>setForm(p=>({...p,gymId:e.target.value}))} placeholder="WH-000000 ou TP-000000"/></Fld>
        <Fld label="OBSERVAÇÕES"><textarea rows={2} value={form.obs} onChange={e=>setForm(p=>({...p,obs:e.target.value}))}/></Fld>
        <div style={{background:C.bbg,border:`1px solid ${C.blue}33`,borderRadius:9,padding:"10px 13px",fontSize:12,color:C.blue}}>
          💡 O status financeiro é calculado automaticamente pelo sistema com base no dia de vencimento e data atual. Não precisa atualizar manualmente.
        </div>
      </Modal>}
      {delM && <ConfirmDel nome={delM.nome} onOk={()=>{del("alunos",delM.id);setDelM(null);toast("Aluno excluído");}} onNo={()=>setDelM(null)}/>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// PÁGINAS GENÉRICAS (CRUD simples)
// ═══════════════════════════════════════════════════════════
function PresencaPage({ db, rawAlunos, add, upd, del, genId, toast }) {
  const [modal, setModal] = useState(null);
  const [delM, setDelM] = useState(null);
  const empty = { data:new Date().toISOString().split("T")[0], alunoId:"", nome:"", hora:"06:00", prof:"", status:"Presente", checkin:"Confirmado" };
  const [form, setForm] = useState(empty);
  function save() {
    if (!form.nome) return;
    if (modal==="add") add("presenca",{...form,id:genId("pr")});
    else upd("presenca",modal.id,form);
    setModal(null); toast("✓ Presença salva");
  }
  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:16,alignItems:"center"}}>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:22,letterSpacing:1}}>Presença</div>
        <button className="btn btn-p btn-sm" onClick={()=>{setForm(empty);setModal("add")}}>+ Registrar</button>
      </div>
      <div className="card">
        <table>
          <thead><tr><th>DATA</th><th>ALUNO</th><th>HORÁRIO</th><th>PROFESSOR</th><th>PRESENÇA</th><th>CHECK-IN</th><th>AÇÕES</th></tr></thead>
          <tbody>
            {db.presenca.map(p=>(
              <tr key={p.id}>
                <td style={{color:C.muted,fontSize:11}}>{p.data}</td>
                <td style={{fontWeight:600}}>{p.nome}</td>
                <td style={{color:C.lime,fontWeight:700,fontFamily:"'Bebas Neue',sans-serif",fontSize:15}}>{p.hora}</td>
                <td style={{color:C.muted,fontSize:11}}>{p.prof}</td>
                <td><Bdg val={p.status}/></td>
                <td style={{fontSize:11,color:p.checkin.includes("pendente")||p.checkin.includes("Sem")?C.orange:C.green}}>{p.checkin}</td>
                <td><div style={{display:"flex",gap:4}}>
                  <button className="btn btn-g btn-sm" onClick={()=>{setForm({...p});setModal(p)}}>✏️</button>
                  <button className="btn btn-r btn-sm" onClick={()=>setDelM(p)}>🗑️</button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {modal && <Modal title={modal==="add"?"Registrar Presença":"Editar Presença"} onClose={()=>setModal(null)} onSave={save}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <Fld label="DATA"><input type="date" value={form.data} onChange={e=>setForm(p=>({...p,data:e.target.value}))}/></Fld>
          <Fld label="ALUNO"><select value={form.alunoId} onChange={e=>{const a=rawAlunos.find(a=>a.id===e.target.value);setForm(p=>({...p,alunoId:e.target.value,nome:a?.nome||""}))}}>
            <option value="">Selecione...</option>
            {rawAlunos.map(a=><option key={a.id} value={a.id}>{a.nome}</option>)}
          </select></Fld>
          <Fld label="HORÁRIO"><input value={form.hora} onChange={e=>setForm(p=>({...p,hora:e.target.value}))}/></Fld>
          <Fld label="PROFESSOR"><select value={form.prof} onChange={e=>setForm(p=>({...p,prof:e.target.value}))}>
            <option value="">Selecione...</option>
            {db.professores.map(p=><option key={p.id}>{p.nome}</option>)}
          </select></Fld>
          <Fld label="PRESENÇA"><select value={form.status} onChange={e=>setForm(p=>({...p,status:e.target.value}))}>
            {["Presente","Falta"].map(v=><option key={v}>{v}</option>)}
          </select></Fld>
          <Fld label="CHECK-IN"><select value={form.checkin} onChange={e=>setForm(p=>({...p,checkin:e.target.value}))}>
            {["Confirmado","Gympass ✅","Totalpass ✅","Gympass ⚠ pendente","Totalpass ⚠ pendente","Sem check-in","—"].map(v=><option key={v}>{v}</option>)}
          </select></Fld>
        </div>
      </Modal>}
      {delM && <ConfirmDel nome={delM.nome} onOk={()=>{del("presenca",delM.id);setDelM(null);toast("Excluído");}} onNo={()=>setDelM(null)}/>}
    </div>
  );
}

function ExperimentaisPage({ db, add, upd, del, genId, toast }) {
  const [modal, setModal] = useState(null);
  const [delM, setDelM] = useState(null);
  const [filter, setFilter] = useState("todos");
  const empty = { data:"",nome:"",prof:"",tipo:"Funcional",result:"Pendente",plano:"",obj:"",obs:"" };
  const [form, setForm] = useState(empty);
  const filtered = filter==="todos"?db.experimentais:db.experimentais.filter(e=>e.result===filter);
  function save() {
    if (!form.nome) return;
    if (modal==="add") add("experimentais",{...form,id:genId("e")});
    else upd("experimentais",modal.id,form);
    setModal(null); toast("✓ Experimental salva");
  }
  const conv = db.experimentais.filter(e=>e.result==="Fechou").length;
  const cr = db.experimentais.length?Math.round(conv/db.experimentais.length*100):0;
  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:14,alignItems:"center"}}>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:22,letterSpacing:1}}>Experimentais</div>
        <button className="btn btn-p btn-sm" onClick={()=>{setForm({...empty,data:new Date().toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit",year:"2-digit"})});setModal("add")}}>+ Nova</button>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,marginBottom:14}}>
        <Kpi val={db.experimentais.length} label="TOTAL"/>
        <Kpi val={conv} label="FECHARAM" color={C.green}/>
        <Kpi val={db.experimentais.filter(e=>e.result==="Pendente").length} label="PENDENTES" color={C.yellow}/>
        <Kpi val={`${cr}%`} label="CONVERSÃO" color={C.lime}/>
      </div>
      <div style={{display:"flex",gap:6,marginBottom:12}}>
        {["todos","Fechou","Pendente","Perdido"].map(s=>(
          <button key={s} className={`chip ${filter===s?"on":""}`} onClick={()=>setFilter(s)}>{s}</button>
        ))}
      </div>
      <div className="card">
        <table>
          <thead><tr><th>PROSPECT</th><th>DATA</th><th>PROFESSOR</th><th>TIPO</th><th>RESULTADO</th><th>OBJEÇÃO</th><th>AÇÕES</th></tr></thead>
          <tbody>
            {filtered.map(e=>(
              <tr key={e.id}>
                <td style={{fontWeight:600}}>{e.nome}</td>
                <td style={{color:C.muted,fontSize:11}}>{e.data}</td>
                <td style={{fontSize:11}}>{e.prof}</td>
                <td><span style={{fontSize:10,background:C.border,color:C.muted,padding:"2px 7px",borderRadius:20}}>{e.tipo}</span></td>
                <td><Bdg val={e.result}/></td>
                <td style={{fontSize:11,color:C.red}}>{e.obj||"—"}</td>
                <td><div style={{display:"flex",gap:4}}>
                  <button className="btn btn-g btn-sm" onClick={()=>{setForm({...e});setModal(e)}}>✏️</button>
                  <button className="btn btn-r btn-sm" onClick={()=>setDelM(e)}>🗑️</button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {modal && <Modal title={modal==="add"?"Nova Experimental":"Editar Experimental"} onClose={()=>setModal(null)} onSave={save}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <Fld label="NOME DO PROSPECT"><input value={form.nome} onChange={e=>setForm(p=>({...p,nome:e.target.value}))}/></Fld>
          <Fld label="DATA"><input value={form.data} onChange={e=>setForm(p=>({...p,data:e.target.value}))}/></Fld>
          <Fld label="PROFESSOR"><select value={form.prof} onChange={e=>setForm(p=>({...p,prof:e.target.value}))}>
            <option value="">Selecione...</option>
            {db.professores.map(p=><option key={p.id}>{p.nome}</option>)}
          </select></Fld>
          <Fld label="TIPO DE TREINO"><select value={form.tipo} onChange={e=>setForm(p=>({...p,tipo:e.target.value}))}>
            {["Funcional","Musculação","Fisioterapia","Mobilidade","Emagrecimento"].map(v=><option key={v}>{v}</option>)}
          </select></Fld>
          <Fld label="RESULTADO"><select value={form.result} onChange={e=>setForm(p=>({...p,result:e.target.value}))}>
            {["Fechou","Pendente","Perdido"].map(v=><option key={v}>{v}</option>)}
          </select></Fld>
          <Fld label="PLANO FECHADO"><input value={form.plano} onChange={e=>setForm(p=>({...p,plano:e.target.value}))} placeholder="Ex: Mensal 3x R$350"/></Fld>
        </div>
        <Fld label="OBJEÇÃO"><input value={form.obj} onChange={e=>setForm(p=>({...p,obj:e.target.value}))} placeholder="Ex: Preço alto"/></Fld>
        <Fld label="OBSERVAÇÕES"><textarea rows={3} value={form.obs} onChange={e=>setForm(p=>({...p,obs:e.target.value}))}/></Fld>
      </Modal>}
      {delM && <ConfirmDel nome={delM.nome} onOk={()=>{del("experimentais",delM.id);setDelM(null);toast("Excluído");}} onNo={()=>setDelM(null)}/>}
    </div>
  );
}

function TreinosPage({ db, rawAlunos, add, upd, del, genId, toast }) {
  const [modal, setModal] = useState(null);
  const [delM, setDelM] = useState(null);
  const [search, setSearch] = useState("");
  const empty = { data:"",alunoId:"",nome:"",prof:"",modal2:"Academia",tipo:"",exercicios:"",carga:"",intens:"Alta",evo:"→ Manteve",obs:"" };
  const [form, setForm] = useState(empty);
  const evoC = {"↑ Aumentou":C.green,"→ Manteve":C.yellow,"↓ Regrediu":C.red};
  const filtered = db.treinos.filter(t=>t.nome.toLowerCase().includes(search.toLowerCase()));
  function save() {
    if (!form.nome) return;
    if (modal==="add") add("treinos",{...form,id:genId("t")});
    else upd("treinos",modal.id,form);
    setModal(null); toast("✓ Treino salvo");
  }
  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:14,alignItems:"center"}}>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:22,letterSpacing:1}}>Treinos do Dia</div>
        <div style={{display:"flex",gap:8}}>
          <input style={{borderRadius:9,padding:"7px 12px",background:"#08081400",border:`1px solid ${C.border}`,color:C.white,fontSize:12,outline:"none",width:160}} placeholder="Buscar..." value={search} onChange={e=>setSearch(e.target.value)}/>
          <button className="btn btn-p btn-sm" onClick={()=>{setForm({...empty,data:new Date().toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit",year:"2-digit"})});setModal("add")}}>+ Novo</button>
        </div>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {filtered.map(t=>(
          <div key={t.id} className="card" style={{padding:14}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
              <div>
                <div style={{display:"flex",gap:8,alignItems:"center"}}>
                  <span style={{fontWeight:600,fontSize:14}}>{t.nome}</span>
                  <span style={{fontSize:10,background:C.border,color:C.muted,padding:"1px 7px",borderRadius:20}}>{t.modal2||t.modalidade||"—"}</span>
                  <span style={{fontSize:13,fontWeight:700,color:evoC[t.evo]||C.muted}}>{t.evo}</span>
                </div>
                <div style={{fontSize:11,color:C.muted,marginTop:2}}>{t.data} · {t.prof} · {t.tipo}</div>
              </div>
              <div style={{display:"flex",gap:4}}>
                <button className="btn btn-g btn-sm" onClick={()=>{setForm({...t,modal2:t.modal2||t.modalidade});setModal(t)}}>✏️</button>
                <button className="btn btn-r btn-sm" onClick={()=>setDelM(t)}>🗑️</button>
              </div>
            </div>
            <div style={{background:"#08081420",border:`1px solid ${C.border}`,borderRadius:8,padding:"9px 12px",fontSize:12}}>
              <span style={{color:C.lime,fontWeight:600}}>Exercícios: </span><span style={{color:C.white}}>{t.exercicios}</span>
              <div style={{marginTop:4,color:C.muted}}><span style={{fontWeight:600}}>Carga: </span>{t.carga}</div>
              {t.obs&&<div style={{marginTop:4,color:C.muted,fontSize:11,fontStyle:"italic"}}>{t.obs}</div>}
            </div>
          </div>
        ))}
      </div>
      {modal && <Modal title={modal==="add"?"Novo Treino":"Editar Treino"} onClose={()=>setModal(null)} onSave={save}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <Fld label="ALUNO"><select value={form.alunoId} onChange={e=>{const a=rawAlunos.find(a=>a.id===e.target.value);setForm(p=>({...p,alunoId:e.target.value,nome:a?.nome||""}))}}>
            <option value="">Selecione...</option>
            {rawAlunos.map(a=><option key={a.id} value={a.id}>{a.nome}</option>)}
          </select></Fld>
          <Fld label="DATA"><input value={form.data} onChange={e=>setForm(p=>({...p,data:e.target.value}))}/></Fld>
          <Fld label="PROFESSOR"><select value={form.prof} onChange={e=>setForm(p=>({...p,prof:e.target.value}))}>
            <option value="">Selecione...</option>
            {db.professores.map(p=><option key={p.id}>{p.nome}</option>)}
          </select></Fld>
          <Fld label="MODALIDADE"><select value={form.modal2} onChange={e=>setForm(p=>({...p,modal2:e.target.value}))}>
            {["Academia","Fisioterapia","Funcional","Mobilidade"].map(v=><option key={v}>{v}</option>)}
          </select></Fld>
        </div>
        <Fld label="TIPO DE TREINO"><input value={form.tipo} onChange={e=>setForm(p=>({...p,tipo:e.target.value}))} placeholder="Ex: Força + Condicionamento"/></Fld>
        <Fld label="EXERCÍCIOS"><textarea rows={2} value={form.exercicios} onChange={e=>setForm(p=>({...p,exercicios:e.target.value}))}/></Fld>
        <Fld label="CARGA / SÉRIES / REPS"><textarea rows={2} value={form.carga} onChange={e=>setForm(p=>({...p,carga:e.target.value}))}/></Fld>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <Fld label="INTENSIDADE"><select value={form.intens} onChange={e=>setForm(p=>({...p,intens:e.target.value}))}>
            {["Baixa","Moderada","Alta"].map(v=><option key={v}>{v}</option>)}
          </select></Fld>
          <Fld label="EVOLUÇÃO VS ÚLTIMA AULA"><select value={form.evo} onChange={e=>setForm(p=>({...p,evo:e.target.value}))}>
            {["↑ Aumentou","→ Manteve","↓ Regrediu"].map(v=><option key={v}>{v}</option>)}
          </select></Fld>
        </div>
        <Fld label="OBSERVAÇÕES"><textarea rows={2} value={form.obs} onChange={e=>setForm(p=>({...p,obs:e.target.value}))}/></Fld>
      </Modal>}
      {delM && <ConfirmDel nome={delM.nome} onOk={()=>{del("treinos",delM.id);setDelM(null);toast("Excluído");}} onNo={()=>setDelM(null)}/>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// COMPONENTES EXTRAÍDOS (eram render* inline)
// ═══════════════════════════════════════════════════════════
function FisioPage({ db, rawAlunos, add, upd, del, genId, toast: showToast }) {
  const empty = { alunoId:"",nome:"",cond:"",sess:"",evo:"",inicio:"",revisao:"",status:"Evoluindo",restricao:"",integra:false };
  const [mF, setMF] = useState(null);
  const [dF, setDF] = useState(null);
  const [fF, setFF] = useState(empty);
  function saveF() {
    if (!fF.nome) return;
    const data = {...fF,sess:+fF.sess,evo:+fF.evo,integra:fF.integra===true||fF.integra==="true"};
    if (mF==="add") add("fisioterapia",{...data,id:genId("fi")});
    else upd("fisioterapia",mF.id,data);
    setMF(null); showToast("✓ Paciente salvo");
  }
  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:14,alignItems:"center"}}>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:22,letterSpacing:1}}>Fisioterapia</div>
        <button className="btn btn-p btn-sm" onClick={()=>{setFF(empty);setMF("add")}}>+ Novo Paciente</button>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {db.fisioterapia.map(f=>{
          const sc=SCFG[f.status]||{c:C.muted,bg:C.border};
          return (
            <div key={f.id} className="card" style={{padding:14}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}>
                <div><div style={{fontWeight:600,fontSize:14}}>{f.nome}</div><div style={{fontSize:11,color:C.muted}}>{f.cond}</div></div>
                <div style={{display:"flex",gap:6,alignItems:"center"}}>
                  <span className="badge" style={{background:sc.bg,color:sc.c}}>{f.status}</span>
                  <button className="btn btn-g btn-sm" onClick={()=>{setFF({...f,sess:String(f.sess),evo:String(f.evo)});setMF(f)}}>✏️</button>
                  <button className="btn btn-r btn-sm" onClick={()=>setDF(f)}>🗑️</button>
                </div>
              </div>
              <div style={{marginBottom:7}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}><span style={{fontSize:10,color:C.muted}}>Evolução</span><span style={{fontSize:10,fontWeight:700,color:sc.c}}>{f.evo}%</span></div>
                <Bar pct={f.evo} col={sc.c}/>
              </div>
              <div style={{fontSize:10,color:C.dim}}>Sessões: {f.sess} · Revisão: {f.revisao} · Integra academia: {f.integra?"Sim":"Não"}</div>
              {f.restricao&&f.restricao!=="Nenhuma"&&<div style={{marginTop:7,background:C.rbg,border:`1px solid ${C.red}22`,borderRadius:7,padding:"5px 9px",fontSize:10,color:C.red}}>⚠ Academia: {f.restricao}</div>}
            </div>
          );
        })}
      </div>
      {mF && <Modal title={mF==="add"?"Novo Paciente":"Editar Paciente"} onClose={()=>setMF(null)} onSave={saveF}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <Fld label="NOME"><input value={fF.nome} onChange={e=>setFF(p=>({...p,nome:e.target.value}))}/></Fld>
          <Fld label="CONDIÇÃO"><input value={fF.cond} onChange={e=>setFF(p=>({...p,cond:e.target.value}))}/></Fld>
          <Fld label="SESSÕES"><input type="number" value={fF.sess} onChange={e=>setFF(p=>({...p,sess:e.target.value}))}/></Fld>
          <Fld label="EVOLUÇÃO (%)"><input type="number" value={fF.evo} onChange={e=>setFF(p=>({...p,evo:e.target.value}))}/></Fld>
          <Fld label="INÍCIO"><input value={fF.inicio} onChange={e=>setFF(p=>({...p,inicio:e.target.value}))}/></Fld>
          <Fld label="PRÓX. REVISÃO"><input value={fF.revisao} onChange={e=>setFF(p=>({...p,revisao:e.target.value}))}/></Fld>
          <Fld label="STATUS"><select value={fF.status} onChange={e=>setFF(p=>({...p,status:e.target.value}))}>
            {["Excelente","Evoluindo","Atenção"].map(v=><option key={v}>{v}</option>)}
          </select></Fld>
          <Fld label="INTEGRA ACADEMIA?"><select value={String(fF.integra)} onChange={e=>setFF(p=>({...p,integra:e.target.value==="true"}))}>
            <option value="true">Sim</option><option value="false">Não</option>
          </select></Fld>
        </div>
        <Fld label="RESTRIÇÕES PARA ACADEMIA"><input value={fF.restricao} onChange={e=>setFF(p=>({...p,restricao:e.target.value}))} placeholder="Ex: Sem agachamento / Nenhuma"/></Fld>
      </Modal>}
      {dF && <ConfirmDel nome={dF.nome} onOk={()=>{del("fisioterapia",dF.id);setDF(null);showToast("Excluído");}} onNo={()=>setDF(null)}/>}
    </div>
  );
}

function ReposicoesPage({ db, rawAlunos, add, upd, del, genId, toast: showToast }) {
  const empty = { alunoId:"",nome:"",plano:"Mensal",diaOrig:"",horaOrig:"",profOrig:"",solicit:"",via:"App",repos:"",status:"Pendente" };
  const [mR, setMR] = useState(null);
  const [dR, setDR] = useState(null);
  const [fR, setFR] = useState(empty);
  function saveR() {
    if (!fR.nome) return;
    if (mR==="add") add("reposicoes",{...fR,id:genId("r")});
    else upd("reposicoes",mR.id,fR);
    setMR(null); showToast("✓ Reposição salva");
  }
  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:14,alignItems:"center"}}>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:22,letterSpacing:1}}>Reposições</div>
        <button className="btn btn-p btn-sm" onClick={()=>{setFR(empty);setMR("add")}}>+ Nova</button>
      </div>
      <div style={{marginBottom:10,background:C.pbg,border:`1px solid ${C.purple}33`,borderRadius:9,padding:"9px 13px",fontSize:12,color:C.purple}}>
        ⚠ Gympass e Totalpass: reposições somente das 09h às 18h
      </div>
      <div className="card">
        <table>
          <thead><tr><th>ALUNO</th><th>PLANO</th><th>AULA ORIGINAL</th><th>SOLICITADO</th><th>VIA</th><th>REPOSIÇÃO</th><th>STATUS</th><th>AÇÕES</th></tr></thead>
          <tbody>
            {db.reposicoes.map(r=>(
              <tr key={r.id}>
                <td style={{fontWeight:600}}>{r.nome}</td>
                <td style={{fontSize:11}}>{r.plano}</td>
                <td style={{fontSize:11,color:C.muted}}>{r.diaOrig} {r.horaOrig} · {r.profOrig}</td>
                <td style={{fontSize:11,color:C.muted}}>{r.solicit}</td>
                <td style={{fontSize:11}}>{r.via}</td>
                <td style={{fontSize:11}}>{r.repos||"—"}</td>
                <td><Bdg val={r.status}/></td>
                <td><div style={{display:"flex",gap:4}}>
                  <button className="btn btn-g btn-sm" onClick={()=>{setFR({...r});setMR(r)}}>✏️</button>
                  <button className="btn btn-r btn-sm" onClick={()=>setDR(r)}>🗑️</button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {mR && <Modal title={mR==="add"?"Nova Reposição":"Editar Reposição"} onClose={()=>setMR(null)} onSave={saveR}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <Fld label="ALUNO"><select value={fR.alunoId} onChange={e=>{const a=rawAlunos.find(a=>a.id===e.target.value);setFR(p=>({...p,alunoId:e.target.value,nome:a?.nome||""}))}}>
            <option value="">Selecione...</option>
            {rawAlunos.map(a=><option key={a.id} value={a.id}>{a.nome}</option>)}
          </select></Fld>
          <Fld label="PLANO"><select value={fR.plano} onChange={e=>setFR(p=>({...p,plano:e.target.value}))}>
            {["Mensal","Trimestral","Semestral","Gympass","Totalpass"].map(v=><option key={v}>{v}</option>)}
          </select></Fld>
          <Fld label="DIA ORIGINAL"><input value={fR.diaOrig} onChange={e=>setFR(p=>({...p,diaOrig:e.target.value}))}/></Fld>
          <Fld label="HORA ORIGINAL"><input value={fR.horaOrig} onChange={e=>setFR(p=>({...p,horaOrig:e.target.value}))}/></Fld>
          <Fld label="PROFESSOR ORIGINAL"><input value={fR.profOrig} onChange={e=>setFR(p=>({...p,profOrig:e.target.value}))}/></Fld>
          <Fld label="VIA"><select value={fR.via} onChange={e=>setFR(p=>({...p,via:e.target.value}))}>
            {["App","WhatsApp","WhatsApp (IA)","Telefone"].map(v=><option key={v}>{v}</option>)}
          </select></Fld>
          <Fld label="AULA DE REPOSIÇÃO"><input value={fR.repos} onChange={e=>setFR(p=>({...p,repos:e.target.value}))} placeholder="Ex: Qua 09:00 — Bianca Reis"/></Fld>
          <Fld label="STATUS"><select value={fR.status} onChange={e=>setFR(p=>({...p,status:e.target.value}))}>
            {["Pendente","Agendado","Concluído","Bloqueado — inadimplente"].map(v=><option key={v}>{v}</option>)}
          </select></Fld>
        </div>
      </Modal>}
      {dR && <ConfirmDel nome={dR.nome} onOk={()=>{del("reposicoes",dR.id);setDR(null);showToast("Excluído");}} onNo={()=>setDR(null)}/>}
    </div>
  );
}

function ProfessoresPage({ db, add, upd, del, genId, toast: showToast }) {
  const empty = { nome:"",esp:"",seg:"",ter:"",qua:"",qui:"",sex:"" };
  const [mP, setMP] = useState(null);
  const [dP, setDP] = useState(null);
  const [fP, setFP] = useState(empty);
  function saveP() {
    if (!fP.nome) return;
    if (mP==="add") add("professores",{...fP,id:genId("p")});
    else upd("professores",mP.id,fP);
    setMP(null); showToast("✓ Professor salvo");
  }
  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:14,alignItems:"center"}}>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:22,letterSpacing:1}}>Professores</div>
        <button className="btn btn-p btn-sm" onClick={()=>{setFP(empty);setMP("add")}}>+ Novo</button>
      </div>
      <div className="card">
        <table>
          <thead><tr><th>PROFESSOR</th><th>ESPECIALIDADE</th><th>SEG</th><th>TER</th><th>QUA</th><th>QUI</th><th>SEX</th><th>AÇÕES</th></tr></thead>
          <tbody>
            {db.professores.map(p=>(
              <tr key={p.id}>
                <td style={{fontWeight:600,color:C.lime}}>{p.nome}</td>
                <td style={{fontSize:11,color:C.muted}}>{p.esp}</td>
                {["seg","ter","qua","qui","sex"].map(d=><td key={d} style={{fontSize:10,color:p[d]==="A preencher"?C.dim:C.white}}>{p[d]||"—"}</td>)}
                <td><div style={{display:"flex",gap:4}}>
                  <button className="btn btn-g btn-sm" onClick={()=>{setFP({...p});setMP(p)}}>✏️</button>
                  <button className="btn btn-r btn-sm" onClick={()=>setDP(p)}>🗑️</button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {mP && <Modal title={mP==="add"?"Novo Professor":"Editar Professor"} onClose={()=>setMP(null)} onSave={saveP}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <Fld label="NOME"><input value={fP.nome} onChange={e=>setFP(p=>({...p,nome:e.target.value}))}/></Fld>
          <Fld label="ESPECIALIDADE"><input value={fP.esp} onChange={e=>setFP(p=>({...p,esp:e.target.value}))}/></Fld>
        </div>
        <div style={{fontSize:10,color:C.muted,fontWeight:700,letterSpacing:1,margin:"10px 0 6px"}}>HORÁRIOS POR DIA</div>
        {[["seg","Segunda"],["ter","Terça"],["qua","Quarta"],["qui","Quinta"],["sex","Sexta"]].map(([k,l])=>(
          <Fld key={k} label={l.toUpperCase()}><input value={fP[k]} onChange={e=>setFP(p=>({...p,[k]:e.target.value}))} placeholder="Ex: 06:00–13:00"/></Fld>
        ))}
      </Modal>}
      {dP && <ConfirmDel nome={dP.nome} onOk={()=>{del("professores",dP.id);setDP(null);showToast("Excluído");}} onNo={()=>setDP(null)}/>}
    </div>
  );
}

function PlanosPage({ db, add, upd, del, genId, toast: showToast }) {
  const empty = { freq:"",mensal:"",tri:"",sem:"",aulas:"" };
  const [mPl, setMPl] = useState(null);
  const [dPl, setDPl] = useState(null);
  const [fPl, setFPl] = useState(empty);
  function savePl() {
    if (!fPl.freq) return;
    const data = {...fPl,mensal:+fPl.mensal,tri:+fPl.tri,sem:+fPl.sem,aulas:+fPl.aulas};
    if (mPl==="add") add("planos",{...data,id:genId("pl")});
    else upd("planos",mPl.id,data);
    setMPl(null); showToast("✓ Plano salvo");
  }
  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:14,alignItems:"center"}}>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:22,letterSpacing:1}}>Planos e Valores</div>
        <button className="btn btn-p btn-sm" onClick={()=>{setFPl(empty);setMPl("add")}}>+ Novo</button>
      </div>
      <div style={{marginBottom:10,fontSize:11,color:C.muted,background:C.ybg,border:`1px solid ${C.yellow}33`,borderRadius:9,padding:"8px 13px"}}>
        Tabela 2026 · Trimestral: até 3x sem juros · Semestral: até 6x sem juros
      </div>
      <div className="card">
        <table>
          <thead><tr><th>FREQUÊNCIA</th><th>MENSAL (R$)</th><th>TRIMESTRAL (R$)</th><th>SEMESTRAL (R$)</th><th>AULAS/MÊS</th><th>AÇÕES</th></tr></thead>
          <tbody>
            {db.planos.map(p=>(
              <tr key={p.id}>
                <td style={{fontWeight:700,color:C.lime}}>{p.freq}</td>
                <td style={{color:C.green,fontWeight:700}}>R$ {p.mensal}</td>
                <td style={{color:C.yellow,fontWeight:700}}>R$ {p.tri}</td>
                <td style={{color:C.blue,fontWeight:700}}>R$ {p.sem}</td>
                <td style={{color:C.muted}}>~{p.aulas}</td>
                <td><div style={{display:"flex",gap:4}}>
                  <button className="btn btn-g btn-sm" onClick={()=>{setFPl({...p,mensal:String(p.mensal),tri:String(p.tri),sem:String(p.sem),aulas:String(p.aulas)});setMPl(p)}}>✏️</button>
                  <button className="btn btn-r btn-sm" onClick={()=>setDPl(p)}>🗑️</button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {mPl && <Modal title={mPl==="add"?"Novo Plano":"Editar Plano"} onClose={()=>setMPl(null)} onSave={savePl}>
        <Fld label="FREQUÊNCIA"><input value={fPl.freq} onChange={e=>setFPl(p=>({...p,freq:e.target.value}))} placeholder="Ex: 3x / semana"/></Fld>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
          <Fld label="MENSAL (R$)"><input type="number" value={fPl.mensal} onChange={e=>setFPl(p=>({...p,mensal:e.target.value}))}/></Fld>
          <Fld label="TRIMESTRAL (R$)"><input type="number" value={fPl.tri} onChange={e=>setFPl(p=>({...p,tri:e.target.value}))}/></Fld>
          <Fld label="SEMESTRAL (R$)"><input type="number" value={fPl.sem} onChange={e=>setFPl(p=>({...p,sem:e.target.value}))}/></Fld>
        </div>
        <Fld label="AULAS POR MÊS (aprox.)"><input type="number" value={fPl.aulas} onChange={e=>setFPl(p=>({...p,aulas:e.target.value}))}/></Fld>
      </Modal>}
      {dPl && <ConfirmDel nome={dPl.freq} onOk={()=>{del("planos",dPl.id);setDPl(null);showToast("Excluído");}} onNo={()=>setDPl(null)}/>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// MENUS & NAVEGAÇÃO
// ═══════════════════════════════════════════════════════════
const MENUS = [
  { k:"dashboard", icon:"📊", label:"Dashboard",      group:"Gestão" },
  { k:"alunos",    icon:"🧑", label:"Alunos",         group:"Gestão" },
  { k:"presenca",  icon:"✅", label:"Presença",       group:"Operacional" },
  { k:"treinos",   icon:"🏋️", label:"Treinos do Dia", group:"Operacional" },
  { k:"experimentais",icon:"🧪",label:"Experimentais",group:"Operacional" },
  { k:"fisio",     icon:"🩺", label:"Fisioterapia",   group:"Operacional" },
  { k:"reposicoes",icon:"🔄", label:"Reposições",     group:"Operacional" },
  { k:"professores",icon:"👨‍🏫",label:"Professores",   group:"Config" },
  { k:"planos",    icon:"💰", label:"Planos e Valores",group:"Config" },
];

// ═══════════════════════════════════════════════════════════
// PÁGINAS SIMPLES RESTANTES
// ═══════════════════════════════════════════════════════════
function SimpleListPage({ title, items, cols, renderRow, onAdd, onEdit, onDel }) {
  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:14,alignItems:"center"}}>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:22,letterSpacing:1}}>{title}</div>
        <button className="btn btn-p btn-sm" onClick={onAdd}>+ Novo</button>
      </div>
      <div className="card">
        <table>
          <thead><tr>{cols.map(c=><th key={c}>{c}</th>)}<th>AÇÕES</th></tr></thead>
          <tbody>
            {items.map(item=>(
              <tr key={item.id}>
                {renderRow(item)}
                <td><div style={{display:"flex",gap:4}}>
                  <button className="btn btn-g btn-sm" onClick={()=>onEdit(item)}>✏️</button>
                  <button className="btn btn-r btn-sm" onClick={()=>onDel(item)}>🗑️</button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// APP PRINCIPAL
// ═══════════════════════════════════════════════════════════
export default function TrinusFitApp() {
  const { db, rawAlunos, add, upd, del, genId, save } = useDB();
  const [page, setPage] = useState("dashboard");
  const [toast, setToast] = useState(null);
  const [sideOpen, setSideOpen] = useState(true);
  const [showAI, setShowAI] = useState(false);
  const [modal, setModal] = useState(null);
  const [delM, setDelM] = useState(null);
  const [form, setForm] = useState({});

  function showToast(msg) { setToast(msg); setTimeout(()=>setToast(null),2400); }

  const groups = [...new Set(MENUS.map(m=>m.group))];

  // Contadores para badges
  const nAtraso = rawAlunos.filter(a=>a.statusAuto==="EM ATRASO").length;
  const nPending = db.reposicoes.filter(r=>r.status==="Pendente").length;

  // ── Render pages ──
  const pageProps = { db, rawAlunos, add, upd, del, genId, toast:showToast };

  const pages = {
    dashboard:    <DashboardPage    db={db} rawAlunos={rawAlunos}/>,
    alunos:       <AlunosPage       {...pageProps}/>,
    presenca:     <PresencaPage     {...pageProps}/>,
    treinos:      <TreinosPage      {...pageProps}/>,
    experimentais:<ExperimentaisPage {...pageProps}/>,
    fisio:        <FisioPage        {...pageProps}/>,
    reposicoes:   <ReposicoesPage  {...pageProps}/>,
    professores:  <ProfessoresPage {...pageProps}/>,
    planos:       <PlanosPage      {...pageProps}/>,
  };

  return (
    <div style={{display:"flex",minHeight:"100vh",background:C.bg,fontFamily:"'DM Sans',sans-serif",color:C.white}}>
      <style>{CSS}</style>
      {toast && <div className="toast">{toast}</div>}
      {showAI && <AIAssistant db={db} rawAlunos={rawAlunos} onClose={()=>setShowAI(false)}/>}

      {/* SIDEBAR */}
      <div style={{width:sideOpen?236:58,background:C.card,borderRight:`1px solid ${C.border}`,display:"flex",flexDirection:"column",transition:"width .2s",flexShrink:0,overflow:"hidden",position:"relative"}}>
        {/* Logo */}
        <div style={{padding:"16px 14px",borderBottom:`1px solid ${C.border}`,display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:30,height:30,background:C.lime,borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,cursor:"pointer",fontFamily:"'Bebas Neue',sans-serif",fontWeight:700,fontSize:14,color:"#06060e"}} onClick={()=>setSideOpen(o=>!o)}>TF</div>
          {sideOpen&&<div>
            <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:16,color:C.lime,letterSpacing:1.5}}>TRINUS FIT</div>
            <div style={{fontSize:9,color:C.dim,letterSpacing:1}}>GESTÃO COMPLETA</div>
          </div>}
        </div>

        {/* Botão IA */}
        <div style={{padding:"10px 10px 4px"}}>
          <button className="btn btn-ai" style={{width:"100%",fontSize:11,padding:"8px",borderRadius:9,display:"flex",alignItems:"center",gap:6,justifyContent:sideOpen?"flex-start":"center"}} onClick={()=>setShowAI(true)}>
            <span>🤖</span>{sideOpen&&"IA de Gestão"}
          </button>
        </div>

        {/* Nav */}
        <div style={{flex:1,overflowY:"auto",padding:"6px 8px"}}>
          {groups.map(g=>(
            <div key={g}>
              {sideOpen&&<div className="grp-label">{g.toUpperCase()}</div>}
              {MENUS.filter(m=>m.group===g).map(m=>{
                const badge = m.k==="alunos"&&nAtraso>0?nAtraso:m.k==="reposicoes"&&nPending>0?nPending:null;
                return (
                  <div key={m.k} className={`nav-i ${page===m.k?"on":""}`} onClick={()=>setPage(m.k)}
                    style={{justifyContent:sideOpen?"flex-start":"center",padding:sideOpen?"9px 12px":"9px"}}>
                    <span style={{fontSize:15,flexShrink:0}}>{m.icon}</span>
                    {sideOpen&&<span style={{flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{m.label}</span>}
                    {sideOpen&&badge&&<span style={{background:C.red,color:"#fff",fontSize:9,fontWeight:700,padding:"1px 6px",borderRadius:20,flexShrink:0}}>{badge}</span>}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {/* Status financeiro automático */}
        {sideOpen&&<div style={{padding:"10px 14px",borderTop:`1px solid ${C.border}`,fontSize:10}}>
          <div style={{color:C.lime,fontWeight:700,marginBottom:4}}>● Status automático ativo</div>
          <div style={{color:C.dim}}>Calculado em tempo real</div>
          <div style={{color:C.dim}}>Dia atual: {diaHoje}/{mesHoje}/{anoHoje}</div>
        </div>}
      </div>

      {/* MAIN */}
      <div style={{flex:1,overflow:"auto",padding:"26px 30px"}}>
        {pages[page]}
      </div>
    </div>
  );
}