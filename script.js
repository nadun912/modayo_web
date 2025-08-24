/* ================== MEMBERS ================== */
let members = [];
const elCards = document.getElementById("memberCards");

const norm = s => String(s || "").trim().toLowerCase().replace(/\s+|_+/g, "");
function normalizeRow(row) {
  const out = {};
  for (const [k, v] of Object.entries(row)) {
    const nk = norm(k);
    if (!nk) continue;
    if (["name"].includes(nk)) out.Name = v;
    else if (["birthday","dob","dateofbirth"].includes(nk)) out.Birthday = v;
    else if (["age"].includes(nk)) out.Age = v;
    else if (["uomid","uom_id","id"].includes(nk)) out.UOM_ID = v;
    else if (["phonenumber","phone","mobile","tel"].includes(nk)) out["Phone number"]=String(v);
    else if (["email","mail"].includes(nk)) out.Email=v;
    else if (["district"].includes(nk)) out.District=v;
    else if (["about","bio","description"].includes(nk)) out.About=v;
    else if (["photo","image","avatar","photourl"].includes(nk)) out.Photo=v;
  }
  return out;
}

function render() {
  if(!elCards) return;
  elCards.innerHTML = members.map(m=>`
    <article class="card">
      <div class="card-header">
        <img class="avatar" src="${m.Photo?m.Photo:'images/logo.png'}" alt="${m.Name||''} photo"/>
        <h3 class="member-name">${m.Name||"Unnamed"}</h3>
      </div>
      <div class="meta">
        ${m.Birthday?`<div><strong>Birthday:</strong> ${m.Birthday}</div>`:''}
        ${m.Age?`<div><strong>Age:</strong> ${m.Age}</div>`:''}
        ${m.UOM_ID?`<div><strong>UOM ID:</strong> ${m.UOM_ID}</div>`:''}
        ${m["Phone number"]?`<div><strong>Phone:</strong> ${m["Phone number"]}</div>`:''}
        ${m.Email?`<div><strong>Email:</strong> <a href="mailto:${m.Email}">${m.Email}</a></div>`:''}
        ${m.District?`<div><strong>District:</strong> ${m.District}</div>`:''}
        ${m.About?`<div><strong>About:</strong> ${m.About}</div>`:''}
      </div>
    </article>
  `).join("");
}

(async function initMembers(){
  try{
    const res = await fetch("members.csv",{cache:"no-store"});
    if(!res.ok) throw new Error("members.csv not found");
    const text = await res.text();
    const parsed = Papa.parse(text,{header:true,skipEmptyLines:'greedy'});
    members = parsed.data.map(normalizeRow).filter(r=>r && Object.keys(r).length);
    render();
  }catch(err){
    console.warn("[members] not loaded:",err.message);
    if(elCards) elCards.innerHTML=`<p style="color:#ffb4a2">Could not load members. Please check if members.csv exists.</p>`;
  }
})();

/* ================== GALLERY ================== */
window.addEventListener("DOMContentLoaded",()=>{
  const gallerySection=document.getElementById("gallery");
  if(!gallerySection) return;

  const scroller=gallerySection.querySelector(".gallery-scroll");
  const btnLeft=gallerySection.querySelector("#gallery-left");
  const btnRight=gallerySection.querySelector("#gallery-right");

  let isDown=false,startX=0,scrollStart=0;

  // Mouse drag
  scroller.addEventListener("mousedown",e=>{
    isDown=true;
    startX=e.pageX-scroller.getBoundingClientRect().left;
    scrollStart=scroller.scrollLeft;
    scroller.classList.add("active");
  });
  scroller.addEventListener("mouseup",()=>{isDown=false; scroller.classList.remove("active");});
  scroller.addEventListener("mouseleave",()=>{isDown=false; scroller.classList.remove("active");});
  scroller.addEventListener("mousemove",e=>{
    if(!isDown) return;
    e.preventDefault();
    const x=e.pageX-scroller.getBoundingClientRect().left;
    scroller.scrollLeft=scrollStart-(x-startX)*1.5;
  });

  // Touch drag
  scroller.addEventListener("touchstart",e=>{
    isDown=true;
    startX=e.touches[0].pageX-scroller.getBoundingClientRect().left;
    scrollStart=scroller.scrollLeft;
  });
  scroller.addEventListener("touchend",()=>{isDown=false;});
  scroller.addEventListener("touchmove",e=>{
    if(!isDown) return;
    const x=e.touches[0].pageX-scroller.getBoundingClientRect().left;
    scroller.scrollLeft=scrollStart-(x-startX)*1.5;
  });

  // Mouse wheel → horizontal scroll
  scroller.addEventListener("wheel",e=>{
    if(Math.abs(e.deltaY) > Math.abs(e.deltaX)){
      scroller.scrollBy({
        left: e.deltaY * 1.2,
        behavior: "smooth"
      });
      e.preventDefault();
    }
  }, {passive:false});

  // Buttons
  btnLeft?.addEventListener("click",()=>{scroller.scrollBy({left:-scroller.clientWidth*0.7,behavior:"smooth"});});
  btnRight?.addEventListener("click",()=>{scroller.scrollBy({left:scroller.clientWidth*0.7,behavior:"smooth"});});
});

/* ===== Welcome Section Background Slideshow (b0, b1, b2 only) ===== */
(function welcomeSlideshow(){
  const section = document.querySelector(".welcome-section");
  if (!section) return;

  const layerA = section.querySelector(".layer-a");
  const layerB = section.querySelector(".layer-b");
  if (!layerA || !layerB) return;

  // Only use b0, b1, b2
  const images = [
    "images/b0.jpg",
    "images/b1.jpg",
    "images/b2.jpg"
  ];

  // Preload
  images.forEach(src => { const img = new Image(); img.src = src; });

  let idx = 0;
  let showA = true;

  // Init first two images
  layerA.style.backgroundImage = `url('${images[0]}')`;
  layerA.classList.add("show");
  layerB.style.backgroundImage = `url('${images[1]}')`;
  idx = 2;
  showA = false;

  function swap() {
    const nextSrc = images[idx % images.length];
    const showEl = showA ? layerA : layerB;
    const hideEl = showA ? layerB : layerA;

    showEl.style.backgroundImage = `url('${nextSrc}')`;
    hideEl.classList.remove("show");

    requestAnimationFrame(() => showEl.classList.add("show"));

    showA = !showA;
    idx++;
  }

  setInterval(swap, 7000); // change every 7 seconds
})();



/* ===== Scroll Reveal ===== */
document.addEventListener("DOMContentLoaded", () => {
  const reveals = document.querySelectorAll(".section, .site-footer");
  const galleryImages = document.querySelectorAll(".gallery-scroll img");

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add("active", "visible");
      }
    });
  }, { threshold: 0.15 });

  reveals.forEach(el => {
    el.classList.add("reveal");
    observer.observe(el);
  });

  galleryImages.forEach(img => observer.observe(img));
});
