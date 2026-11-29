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
["The Hunger Games: Sunrise on the Reaping","Movie · Nov 20, 2026","Dystopian Action","Lionsgate's prequel about young Haymitch Abernathy led the Thanksgiving weekend at No. 1 with an estimated $83.5 million over five days in North America.","In theaters (Lionsgate)"],
["Focker-In-Law","Movie · Nov 25, 2026","Comedy","The fourth Meet the Parents movie, with Ben Stiller, Robert De Niro and Ariana Grande, opened second with about $39.5 million over five days.","In theaters (Universal)"],
["Hexed","Movie · Nov 25, 2026","Animated Family","Disney Animation's original about a teen (voiced by Hailee Steinfeld) and her mother (Rashida Jones) who discover magical powers, with Jodie Foster as Queen Celeste.","In theaters (Disney)"],
["Ebenezer: A Christmas Carol","Movie · Nov 13, 2026","Holiday Horror","Ti West directs Johnny Depp as Scrooge in a darker take on the Dickens classic, with Rupert Grint, Andrea Riseborough and Ian McKellen.","In theaters"],
["Madden","Movie · Nov 18, 2026","Sports Biopic","Nicolas Cage is John Madden and Christian Bale is Raiders owner Al Davis, with Kathryn Hahn and Sienna Miller.","Prime Video"],
["Steps","Movie · Nov 20, 2026","Animated Comedy","An animated twist on Cinderella, with Ali Wong, Stephanie Hsu, Amanda Seyfried and Nikki Glaser voicing.","Netflix"],
["The Mosquito Bowl","Movie · Nov 25, 2026","War Drama","After Pearl Harbor, four college football stars (Nicholas Galitzine, Bill Skarsgård, Ray Nicholson, Tom Francis) enlist in the U.S. Marines.","Netflix"],
["Violent Night 2","Movie · Dec 4, 2026","Holiday Action","David Harbour returns as Santa Claus, who finds himself on the Naughty List with his magic gone, with Kristen Bell as Mrs. Claus.","In theaters (Universal)"],
["The Debut","Movie · Dec 11, 2026","Musical Comedy-Drama","Written and directed by Jesse Eisenberg, with Julianne Moore as a shy New Jersey housewife who lands a role in a musical, and Paul Giamatti.","In theaters"],
["Avengers: Doomsday","Movie · Coming Dec 18, 2026","Superhero Event","The Russo brothers direct Marvel's multiverse crossover with Robert Downey Jr. as Doctor Doom. Opens the same day as Dune: Part Three.","In theaters (Disney/Marvel)"],
["Dune: Part Three","Movie · Coming Dec 18, 2026","Sci-Fi Epic","Denis Villeneuve's final chapter, based on Dune Messiah, with Timothée Chalamet, Zendaya and Robert Pattinson.","In theaters (Warner Bros.)"]],
series:[
["Blade Runner 2099","Show · Premiered Nov 25, 2026","Sci-Fi","Michelle Yeoh leads the dystopian sequel set decades after Blade Runner 2049, with Hunter Schafer. Eight episodes at once.","Prime Video"],
["Dig","Show · Premiered Nov 23, 2026","Adventure Comedy","Amy Poehler leads archaeologists on a Greek dig site who stumble on a rare artifact, with Hugh Laurie and Geraldine Viswanathan. Ten episodes at once.","Peacock"],
["The Hunting Wives","Show · Season 2, Nov 26, 2026","Dark Comedy Thriller","Season 2 arrives with eight episodes at once.","Netflix"],
["Trinity","Show · Premieres Dec 1, 2026","Thriller","Gugu Mbatha-Raw and Richard Madden star in a seven-episode thriller, all episodes at once.","Netflix"],
["Pride and Prejudice","Show · Premieres Dec 3, 2026","Period Romance","A six-part adaptation with Emma Corrin as Elizabeth Bennet and Jack Lowden as Mr. Darcy.","Netflix"],
["P-Valley","Show · Final Season, Dec 4, 2026","Drama","Season 3 is the final season of the series.","Starz"],
["The Devil's Hour","Show · Final Season, Dec 4, 2026","Thriller","Season 3 is the final season of the series.","Prime Video"],
["Only Murders in the Building","Show · Season 6, Dec 8, 2026","Mystery Comedy","Steve Martin, Martin Short and Selena Gomez take the case to London, joined by Tina Fey, Olivia Colman, Meryl Streep and David Tennant.","Hulu"],
["The Murder of JonBenét Ramsey","Show · Premieres Dec 10, 2026","True Crime Drama","A new drama limited series about the 1996 case.","Netflix"],
["Garfield","Show · Premieres Dec 11, 2026","Animated Comedy","A new animated series starring the lasagna-loving cat.","Paramount+"]]};
document.querySelectorAll('[data-row]').forEach(r=>{const s=r.dataset.row;r.innerHTML=D[s].map(([t,y,g,d,w],i)=>{const[a,b]=s==="halloween"?(i%2?["#a855f7","#1e0a33"]:["#ff7a18","#2a0f00"]):P[i%P.length];return`<article class="tile rec" style="--a:${a};--b:${b}"><div class="rec-top"><span class="rec-no">${String(i+1).padStart(2,'0')}</span><span class="rec-g">${g}</span></div><h4>${t}</h4><p class="rec-y">${y}</p><p class="rec-d">${d}</p><p class="rec-w"><span>Where to watch</span>${w}</p></article>`}).join('')});
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js'));
