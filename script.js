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
["Zero A.D.: The Birth of Christ","Movie · Dec 11, 2026","Biblical Drama","Angel Studios' biblical drama took the No. 1 spot at the box office this weekend with about $14 million, narrowly ahead of The Hunger Games.","In theaters (Angel Studios)"],
["The Hunger Games: Sunrise on the Reaping","Movie · Nov 20, 2026","Dystopian Action","Lionsgate's prequel about young Haymitch Abernathy is still going strong in its fourth weekend, with about $289.8 million in North America.","In theaters (Lionsgate)"],
["The Debut","Movie · Dec 11, 2026 (wide Dec 25)","Musical Comedy-Drama","Jesse Eisenberg's film with Julianne Moore as a shy New Jersey housewife who lands a role in a musical posted the best theater average of 2026 in limited release.","In theaters (A24)"],
["Ink","Movie · Dec 11, 2026","Drama","Danny Boyle's drama, which premiered at the Venice Film Festival, is in select theaters now and streams on Netflix Jan 8.","In theaters, then Netflix"],
["Ray Gunn","Movie · Streaming Dec 18, 2026","Animated Sci-Fi Noir","Brad Bird's retrofuturistic detective story, with Sam Rockwell as private eye Raymond Gunn and Scarlett Johansson as Venus Nova.","Netflix"],
["Avengers: Doomsday","Movie · Dec 18, 2026","Superhero Event","The Russo brothers direct Marvel's multiverse crossover with Robert Downey Jr. as Doctor Doom. Opens the same day as Dune: Part Three.","In theaters (Disney/Marvel)"],
["Dune: Part Three","Movie · Dec 18, 2026","Sci-Fi Epic","Denis Villeneuve's final chapter, based on Dune Messiah, with Timothée Chalamet and Zendaya. Playing in IMAX.","In theaters (Warner Bros.)"],
["The Further Mis-Adventures of Cliff Booth","Movie · Streaming Dec 23, 2026","Crime Drama","Brad Pitt returns as Cliff Booth in 1977 Los Angeles, directed by David Fincher from a Quentin Tarantino script.","Netflix"],
["Jumanji: Open World","Movie · Dec 25, 2026","Family Adventure","Characters from the game escape into the real world, with Dwayne Johnson and Kevin Hart.","In theaters (Sony)"],
["Werwulf","Movie · Dec 25, 2026","Gothic Horror","Robert Eggers' black-and-white werewolf tale, with Aaron Taylor-Johnson and Willem Dafoe.","In theaters (Focus Features)"]],
series:[
["The Murder of JonBenét Ramsey","Show · Premiered Dec 10, 2026","True Crime Drama","A Netflix limited series about the 1996 case, with Melissa McCarthy and Clive Owen as Patsy and John Ramsey.","Netflix"],
["Timberlake","Show · Premiered Dec 11, 2026","Docuseries","A four-part docuseries in which Justin Timberlake looks back on the drama, the headlines and the cost of never slowing down.","Apple TV"],
["Only Murders in the Building","Show · Season 6, Dec 8, 2026","Mystery Comedy","Steve Martin, Martin Short and Selena Gomez take the case to London. New episodes every Tuesday through Dec 29.","Hulu"],
["My Next Guest Needs No Introduction With David Letterman","Show · Season 7, Dec 15, 2026","Talk Show","Four new episodes of David Letterman's interview series, all at once.","Netflix"],
["Beast Games: World Champions","Show · Season 3, Dec 16, 2026","Competition","Players from 196 nations compete. Three episodes at premiere, then two a week until Jan 13.","Prime Video"],
["Ted: The Animated Series","Show · Premieres Dec 17, 2026","Animated Comedy","Seth MacFarlane reunites with Mark Wahlberg, Amanda Seyfried and Jessica Barth for an eight-episode sequel series.","Peacock"],
["Unaccustomed Earth","Show · Premieres Dec 17, 2026","Drama","An Indian American community navigates love, desire and belonging, with Freida Pinto. All eight episodes at once.","Netflix"],
["Frisco King","Show · Premieres Dec 18, 2026","Crime Drama","A Tulsa King spinoff with Samuel L. Jackson as a New Orleans gangster who lands in Frisco, Texas. Two-episode premiere.","Paramount+"],
["Emily in Paris","Show · Final Season, Dec 24, 2026","Comedy Drama","Season 6 is the last, taking Emily to Greece and Monaco before Paris.","Netflix"],
["Harry Potter and the Philosopher's Stone","Show · Premieres Dec 25, 2026","Fantasy","HBO's first Harry Potter series retells the first book over eight episodes.","HBO Max"]]};
document.querySelectorAll('[data-row]').forEach(r=>{const s=r.dataset.row;r.innerHTML=D[s].map(([t,y,g,d,w],i)=>{const[a,b]=s==="halloween"?(i%2?["#a855f7","#1e0a33"]:["#ff7a18","#2a0f00"]):P[i%P.length];return`<article class="tile rec" style="--a:${a};--b:${b}"><div class="rec-top"><span class="rec-no">${String(i+1).padStart(2,'0')}</span><span class="rec-g">${g}</span></div><h4>${t}</h4><p class="rec-y">${y}</p><p class="rec-d">${d}</p><p class="rec-w"><span>Where to watch</span>${w}</p></article>`}).join('')});
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js'));
