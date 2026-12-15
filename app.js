const $ = id => document.getElementById(id);
let balance = 5250;
let hiddenBalance = false;
let cardFrozen = false;
let pendingPix = null;
let transactions = [
  {name:"Compra demonstrativa",detail:"Hoje • 14:32",amount:-48.90},
  {name:"Crédito de teste",detail:"Ontem • 09:10",amount:250.00},
  {name:"Pagamento fictício",detail:"12 dez • 18:45",amount:-32.50}
];
const money = n => n.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
function renderBalance(){ $("balance").textContent = hiddenBalance ? "••••••" : money(balance); }
function renderTransactions(){
  const html = transactions.map(t=>`<div class="transaction"><div>${escapeHtml(t.name)}<small>${escapeHtml(t.detail)}</small></div><span class="amount ${t.amount>=0?"positive":"negative"}">${t.amount>=0?"+":"−"} ${money(Math.abs(t.amount))}</span></div>`).join("");
  $("homeTransactions").innerHTML = html;
  $("allTransactions").innerHTML = html || '<p class="muted">Nenhuma movimentação.</p>';
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function showView(name){
  ["home","pix","confirm","cards","statement","deposit","settings"].forEach(v=>{
    const el = $(v+"View");
    if(el) el.hidden = v!==name;
  });
  $("homeView").hidden = name!=="home";
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===name));
}
function enter(){ $("loginScreen").hidden=true; $("bankScreen").hidden=false; $("bottomNav").hidden=false; renderBalance();renderTransactions();showView("home");}
$("loginBtn").addEventListener("click",()=>{if($("pin").value==="1234"){ $("loginError").textContent="";enter();}else{$("loginError").textContent="PIN incorreto. Use o PIN de demonstração 1234.";}});
$("pin").addEventListener("keydown",e=>{if(e.key==="Enter")$("loginBtn").click();});
$("toggleBalance").addEventListener("click",()=>{hiddenBalance=!hiddenBalance;renderBalance();});
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
$("continuePix").addEventListener("click",()=>{
  const name=$("pixName").value.trim(), key=$("pixKey").value.trim(), amount=Number($("pixAmount").value);
  if(!name||!key||!Number.isFinite(amount)||amount<=0){$("pixError").textContent="";alert("Preencha nome, chave fictícia e um valor válido.");return;}
  if(amount>balance){alert("Saldo demonstrativo insuficiente.");return;}
  pendingPix={name,key,amount};$("pixSummary").innerHTML=`<b>Destinatário:</b> ${escapeHtml(name)}<br><b>Chave fictícia:</b> ${escapeHtml(key)}<br><b>Valor:</b> ${money(amount)}<br><small>Transferência apenas simulada</small>`;
  $("confirmPin").value="";$("pixError").textContent="";showView("confirm");
});
$("confirmPix").addEventListener("click",()=>{
  if($("confirmPin").value!=="1234"){$("pixError").textContent="PIN incorreto. Use 1234.";return;}
  if(!pendingPix)return;
  balance-=pendingPix.amount;
  transactions.unshift({name:"Pix para "+pendingPix.name,detail:"Agora • Simulação",amount:-pendingPix.amount});
  pendingPix=null;$("pixName").value="";$("pixKey").value="";$("pixAmount").value="";
  renderBalance();renderTransactions();alert("Pix simulado com sucesso! Nenhum dinheiro foi transferido.");showView("home");
});
$("addDeposit").addEventListener("click",()=>{
  const amount=Number($("depositAmount").value);
  if(!Number.isFinite(amount)||amount<=0){alert("Digite um valor válido.");return;}
  if(amount>100000){alert("Para esta demonstração, adicione até R$ 100.000 por vez.");return;}
  balance+=amount;transactions.unshift({name:"Adição de saldo demo",detail:"Agora • Simulação",amount});
  $("depositAmount").value="";renderBalance();renderTransactions();alert("Saldo fictício adicionado.");showView("home");
});
$("freezeCard").addEventListener("click",()=>{cardFrozen=!cardFrozen;$("cardStatus").textContent="Status: "+(cardFrozen?"bloqueado":"desbloqueado")+" (simulação)";$("freezeCard").textContent=cardFrozen?"Desbloquear cartão demonstrativo":"Bloquear cartão demonstrativo";});
$("logoutBtn").addEventListener("click",()=>{ $("bankScreen").hidden=true;$("bottomNav").hidden=true;$("loginScreen").hidden=false;$("pin").value="";});
