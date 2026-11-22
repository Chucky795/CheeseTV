document.getElementById('yr').textContent=new Date().getFullYear();
const links=document.querySelector('.links');
document.querySelector('.burger').onclick=()=>links.classList.toggle('show');
links.querySelectorAll('a').forEach(a=>a.onclick=()=>links.classList.remove('show'));
document.querySelectorAll('.acc button').forEach(b=>b.onclick=()=>{const a=b.parentElement,p=b.nextElementSibling;a.classList.toggle('open');p.style.maxHeight=a.classList.contains('open')?p.scrollHeight+'px':0;});
const showThanks=()=>{if(location.hash==='#contact-thanks'){document.getElementById('thanks').hidden=false;document.getElementById('contact').scrollIntoView();}};showThanks();addEventListener('hashchange',showThanks);
// TV guide: real US listings from TVmaze (CC BY-SA), text only
const g=document.getElementById('guideGrid');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const tfmt=d=>d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
async function loadGuide(){
  const now=new Date(),tmr=new Date(now.getTime()+864e5);
  try{
    const res=await Promise.all([now,tmr].map(d=>fetch(`https://api.tvmaze.com/schedule?country=US&date=${ymd(d)}`).then(r=>{if(!r.ok)throw 0;return r.json()})));
    const by={};
    res.flat().forEach(e=>{const net=e.show&&e.show.network&&e.show.network.name;if(!net||!e.airstamp)return;
      const s=new Date(e.airstamp),en=new Date(s.getTime()+(e.runtime||e.show.runtime||30)*6e4);
      if(en<=now||s-now>4*36e5)return;(by[net]=by[net]||[]).push({s,en,show:e.show.name,ep:e.name,sn:e.season,num:e.number});});
    const rows=Object.entries(by).map(([n,l])=>{l.sort((a,b)=>a.s-b.s);return[n,l.slice(0,3)]})
      .sort((a,b)=>(b[1][0].s<=now)-(a[1][0].s<=now)||a[1][0].s-b[1][0].s).slice(0,14);
    if(!rows.length)throw 0;
    g.innerHTML=`<div class="lg-head"><span>Network</span><span>Now &amp; next · ${esc(tfmt(now))}</span></div>`+rows.map(([n,l])=>`<div class="lg-row"><div class="lg-net">${esc(n)}</div><div class="lg-progs">${l.map(p=>{const on=p.s<=now;const ep=p.ep&&p.ep!==p.show?`${p.sn&&p.num?`S${p.sn} E${p.num} · `:''}${esc(p.ep)}`:'';return`<div class="lg-p${on?' now':''}"><span class="lg-t">${on?'<em>ON NOW</em> ':''}${esc(tfmt(p.s))} – ${esc(tfmt(p.en))}</span><b>${esc(p.show)}</b>${ep?`<small>${ep}</small>`:''}</div>`}).join('')}</div></div>`).join('');
  }catch(_){g.innerHTML='<p class="lg-fail">📺 We couldn\'t load live TV listings right now. Please check back in a few minutes.</p>';}
}
loadGuide();setInterval(loadGuide,5*6e4);
// What's Worth Watching (text-only recommendation cards)
const P=[["#f0a500","#3a1c00"],["#4cc9f0","#0b1a4a"],["#f72585","#2b0538"],["#95d5b2","#0b2b1e"],["#ffd76a","#1b2a5a"],["#e09f3e","#3b0b0e"],["#a78bfa","#14103a"],["#fb8b24","#2a0f1e"]];
const D={movies:[
["The Hunger Games: Sunrise on the Reaping","Movie · Nov 20, 2026","Dystopian Action","Lionsgate's prequel about young Haymitch Abernathy opened at No. 1 with $120 million in North America and $225 million worldwide.","In theaters (Lionsgate)"],
["I Play Rocky","Movie · Nov 6, 2026 (wide Nov 20)","Biographical Drama","Peter Farrelly's film about a young Sylvester Stallone fighting to star in his own script expanded to 2,477 theaters and took second place with $9.3 million.","In theaters (Amazon MGM)"],
["Madden","Movie · Nov 18, 2026","Sports Biopic","Nicolas Cage is John Madden and Christian Bale is Raiders owner Al Davis, with Kathryn Hahn and Sienna Miller.","Prime Video"],
["Steps","Movie · Nov 20, 2026","Animated Comedy","An animated twist on Cinderella, with Ali Wong, Stephanie Hsu, Amanda Seyfried and Nikki Glaser voicing.","Netflix"],
["Clashing Through the Snow","Movie · Nov 23, 2026","Holiday Romance","A holiday snowstorm strands two rival publishing editors (Chris Briney and Michelle Randolph) at the airport, forcing them to share a rental car to New York.","Prime Video"],
["Hexed","Movie · Nov 25, 2026","Animated Family","Disney Animation's original about a teen (voiced by Hailee Steinfeld) and her mother (Rashida Jones) who discover magical powers, with Jodie Foster as Queen Celeste.","In theaters (Disney)"],
["Focker-In-Law","Movie · Nov 25, 2026","Comedy","The fourth Meet the Parents movie, with Ben Stiller, Robert De Niro and Ariana Grande, as Greg and Pam's son plans to marry.","In theaters (Universal)"],
["The Mosquito Bowl","Movie · Nov 25, 2026","War Drama","After Pearl Harbor, four college football stars (Nicholas Galitzine, Bill Skarsgård, Ray Nicholson, Tom Francis) enlist in the U.S. Marines.","Netflix"],
["Way of the Warrior Kid","Movie · Nov 25, 2026","Family Drama","A bullied middle schooler (Jude Hill) gets a crash course in courage from his Navy SEAL uncle (Chris Pratt), with Linda Cardellini.","Apple TV"],
["Violent Night 2","Movie · Dec 4, 2026","Holiday Action","David Harbour returns as Santa Claus in Universal's sequel.","In theaters (Universal)"]],
series:[
["The Lord of the Rings: The Rings of Power","Show · Season 3, Nov 11, 2026","Fantasy Epic","Sauron builds a bigger army while Galadriel and Elrond try to unite the free peoples. The season finale arrives Nov 24 with two episodes.","Prime Video"],
["The Altruists","Show · Nov 19, 2026","Drama","Anthony Boyle and Julia Garner play Sam Bankman-Fried and Caroline Ellison. Eight episodes at once.","Netflix"],
["Percy Jackson and the Olympians","Show · Season 3, Nov 20, 2026","Fantasy Adventure","Season 3 began with a two-episode premiere.","Disney+"],
["Yellowjackets","Show · Final Season, Nov 20, 2026","Survival Thriller","The survival thriller's final season premiered.","Paramount+"],
["Dig","Show · Premieres Nov 23, 2026","Adventure Comedy","Amy Poehler leads archaeologists on a Greek dig site who stumble on a rare artifact, with Hugh Laurie and Geraldine Viswanathan. Ten episodes at once.","Peacock"],
["The Trials of Karen Read","Show · Nov 23, 2026","True Crime Docuseries","Examines the death of Boston police officer John O'Keefe and the competing theories and courtroom battles around Karen Read. Three episodes at once.","Netflix"],
["Blade Runner 2099","Show · Premieres Nov 25, 2026","Sci-Fi","Michelle Yeoh leads the dystopian sequel set decades after Blade Runner 2049, with Hunter Schafer. Eight episodes at once.","Prime Video"],
["The Hunting Wives","Show · Season 2, Nov 26, 2026","Dark Comedy Thriller","Season 2 arrives with eight episodes at once.","Netflix"],
["Trinity","Show · Premieres Dec 1, 2026","Thriller","Gugu Mbatha-Raw and Richard Madden star in a seven-episode thriller, all episodes at once.","Netflix"],
["Pride and Prejudice","Show · Premieres Dec 3, 2026","Period Romance","A six-part adaptation with Emma Corrin as Elizabeth Bennet and Jack Lowden as Mr. Darcy.","Netflix"]]};
document.querySelectorAll('[data-row]').forEach(r=>{const s=r.dataset.row;r.innerHTML=D[s].map(([t,y,g,d,w],i)=>{const[a,b]=s==="halloween"?(i%2?["#a855f7","#1e0a33"]:["#ff7a18","#2a0f00"]):P[i%P.length];return`<article class="tile rec" style="--a:${a};--b:${b}"><div class="rec-top"><span class="rec-no">${String(i+1).padStart(2,'0')}</span><span class="rec-g">${g}</span></div><h4>${t}</h4><p class="rec-y">${y}</p><p class="rec-d">${d}</p><p class="rec-w"><span>Where to watch</span>${w}</p></article>`}).join('')});
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js'));
