/* /owner/chats: private list of website chat conversations. First draft written by OmniRoute (Groq gpt-oss-120b), checked by Claude.
   All customer text is added with textContent, never as HTML. */
export const CHATS_PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex,nofollow">
<title>Chats · Cherry Design & Build</title>
<style>
:root{--bg:#0b0b0b;--card:#141414;--line:#262626;--tx:#eee;--mut:#9a9a9a;--teal:#2bb3a3}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--tx);font:15px/1.45 system-ui,-apple-system,Segoe UI,sans-serif}
header{position:sticky;top:0;background:rgba(11,11,11,.92);padding:14px 18px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line)}
header h1{margin:0;font-size:18px}
nav a{color:var(--teal);margin-left:16px;text-decoration:none}
main{max-width:900px;margin:0 auto;padding:16px}
.card{background:var(--card);border:1px solid var(--line);margin:12px 0;padding:14px;border-radius:14px;cursor:pointer}
.card:hover{border-color:#3a3a3a}
.meta{display:flex;justify-content:space-between;gap:10px;color:var(--mut);font-size:13px;flex-wrap:wrap}
.preview{margin-top:6px}
.summary{margin:8px 0;color:var(--mut)}
input{width:100%;padding:11px 12px;border-radius:12px;border:1px solid #333;background:#0b0b0b;color:var(--tx);font:inherit}
.error{color:#f99}
.message{margin:6px 0;padding:8px 12px;border-radius:12px;max-width:80%;white-space:pre-wrap}
.message.user{background:var(--teal);color:#041;margin-left:auto}
.message.assistant{background:#222;color:#eee;margin-right:auto}
.transcript{display:none;flex-direction:column;margin-top:10px;cursor:auto}
</style>
</head>
<body>
<header>
<h1>Website chats</h1>
<nav><a href="/owner">Leads</a><a href="/owner/visitors">Visitors</a></nav>
</header>
<main>
<div class="summary" id="summary"></div>
<input type="text" id="searchBox" placeholder="Search chats…" aria-label="Search chats">
<p id="error" class="error"></p>
<div id="chatsContainer"></div>
<p id="emptyState" class="summary"></p>
</main>
<script>
(function(){
function fmtDate(s){return new Date(s).toLocaleString('en-GB',{timeZone:'Europe/London',dateStyle:'medium',timeStyle:'short'});}
function createCard(chat){
  var msgs=Array.isArray(chat.messages)?chat.messages:[];
  var users=msgs.filter(function(m){return m.role==='user';});
  var card=document.createElement('div');card.className='card';
  card.dataset.text=msgs.map(function(m){return m.content;}).join(' ').toLowerCase();
  var meta=document.createElement('div');meta.className='meta';
  var a=document.createElement('span');a.textContent=fmtDate(chat.updated_at||chat.created_at);
  var b=document.createElement('span');b.textContent=(chat.page||'/')+' · '+users.length+' customer message'+(users.length===1?'':'s');
  meta.appendChild(a);meta.appendChild(b);
  var preview=document.createElement('div');preview.className='preview';
  preview.textContent=users[0]?users[0].content:'';
  var transcript=document.createElement('div');transcript.className='transcript';
  msgs.forEach(function(m){var d=document.createElement('div');d.className='message '+(m.role==='user'?'user':'assistant');d.textContent=m.content;transcript.appendChild(d);});
  transcript.addEventListener('click',function(e){e.stopPropagation();});
  card.appendChild(meta);card.appendChild(preview);card.appendChild(transcript);
  card.addEventListener('click',function(){transcript.style.display=transcript.style.display==='flex'?'none':'flex';});
  return card;
}
function render(chats){
  var c=document.getElementById('chatsContainer');c.textContent='';
  document.getElementById('emptyState').textContent=chats.length?'':'No chats yet.';
  chats.forEach(function(ch){c.appendChild(createCard(ch));});
}
function updateSummary(chats){
  var weekAgo=Date.now()-7*864e5;
  var recent=chats.filter(function(c){return Date.parse(c.updated_at||c.created_at)>=weekAgo;}).length;
  var cust=chats.reduce(function(n,c){return n+(c.messages||[]).filter(function(m){return m.role==='user';}).length;},0);
  document.getElementById('summary').textContent=chats.length+' chats · '+recent+' in the last 7 days · '+cust+' customer messages';
}
document.getElementById('searchBox').addEventListener('input',function(){
  var t=this.value.trim().toLowerCase();
  document.querySelectorAll('#chatsContainer .card').forEach(function(card){card.style.display=!t||card.dataset.text.indexOf(t)!==-1?'block':'none';});
});
fetch('/owner/api/chats',{credentials:'same-origin'}).then(function(res){
  if(res.status===401){location.href='/owner';return;}
  return res.json().then(function(data){
    if(data.error){document.getElementById('error').textContent=data.error;return;}
    var chats=data.chats||[];updateSummary(chats);render(chats);
  });
}).catch(function(){document.getElementById('error').textContent='Could not load chats.';});
})();
</script>
</body>
</html>`;
