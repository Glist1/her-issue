const pages = [
 {src:"pages/page-01.webp",title:"Обложка"},
 {src:"pages/page-02.webp",title:"Содержание"},
 {src:"pages/page-03.webp",title:"Cover story"},
 {src:"pages/page-04.webp",title:"От редакции"},
 {src:"pages/page-05.webp",title:"Свои в обиду не даёт"},
 {src:"pages/page-06.webp",title:"Единомышленник по жизни"},
 {src:"pages/page-07.webp",title:"От врагов до лучших подруг"},
 {src:"pages/page-08.webp",title:"Самая красивая на свете"},
 {src:"pages/page-09.webp",title:"Интернет-герой"},
 {src:"pages/page-10.webp",title:"Ты тоже любишь Kizaru?"},
 {src:"pages/page-11.webp",title:"С тобой просто хорошо"},
 {src:"pages/page-12.webp",title:"Камера, мотор, эфир!"},
 {src:"pages/page-13.webp",title:"Помни"}
];
const total=pages.length;
let current=Number(localStorage.getItem("herIssuePage")||0);
if(!Number.isInteger(current)||current<0||current>=total) current=0;
let busy=false;
const $=id=>document.getElementById(id);
const staticPage=$("staticPage"), underImage=$("underImage"), frontImage=$("frontImage"), backImage=$("backImage"), flipSheet=$("flipSheet");
const counter=$("counter"), progressFill=$("progressFill"), progressLabel=$("progressLabel");
const prevButtons=[$("prev"),$("onePrev")], nextButtons=[$("next"),$("oneNext")];

function updateUI(){
 counter.innerHTML=String(current+1).padStart(2,"0")+" <i>/</i> "+String(total).padStart(2,"0");
 progressFill.style.width=((current+1)/total*100)+"%";
 progressLabel.textContent=`СТРАНИЦА ${current+1} ИЗ ${total}`;
 prevButtons.forEach(b=>b.disabled=current===0);
 nextButtons.forEach(b=>b.disabled=current===total-1);
 [...$("tocLinks").children].forEach((a,i)=>a.classList.toggle("active",i===current));
}
function setPage(n){
 current=Math.max(0,Math.min(total-1,n));
 staticPage.src=pages[current].src;
 staticPage.alt=pages[current].title;
 underImage.src=pages[current].src;
 frontImage.src=pages[current].src;
 backImage.src=pages[Math.min(current+1,total-1)].src;
 localStorage.setItem("herIssuePage",String(current));
 updateUI();
}
function turn(direction){
 if(busy) return;
 const target=current+direction;
 if(target<0||target>=total) return;
 busy=true;
 const old=current;
 underImage.src=pages[target].src;
 frontImage.src=pages[old].src;
 backImage.src=pages[target].src;
 flipSheet.className="flip-sheet active "+(direction>0?"turn-next":"turn-prev");
 staticPage.classList.add("hidden");
 requestAnimationFrame(()=>requestAnimationFrame(()=>flipSheet.classList.add("animate")));
 const duration=window.matchMedia("(prefers-reduced-motion: reduce)").matches?30:880;
 window.setTimeout(()=>{
   current=target;
   staticPage.src=pages[current].src;
   staticPage.alt=pages[current].title;
   underImage.src=pages[current].src;
   frontImage.src=pages[current].src;
   backImage.src=pages[Math.min(current+1,total-1)].src;
   flipSheet.className="flip-sheet";
   staticPage.classList.remove("hidden");
   localStorage.setItem("herIssuePage",String(current));
   updateUI();
   busy=false;
 },duration);
}
function jump(n){
 if(busy) return;
 setPage(n);
 closeTOC();
}
function openTOC(){$("tocPanel").classList.add("open");$("scrim").classList.add("show");$("tocPanel").setAttribute("aria-hidden","false")}
function closeTOC(){$("tocPanel").classList.remove("open");$("scrim").classList.remove("show");$("tocPanel").setAttribute("aria-hidden","true")}
pages.forEach((p,i)=>{
 const a=document.createElement("a");
 a.href="#";
 a.innerHTML=`${p.title}<span>${String(i+1).padStart(2,"0")}</span>`;
 a.addEventListener("click",e=>{e.preventDefault();jump(i)});
 $("tocLinks").appendChild(a);
});
$("tocOpen").onclick=openTOC;$("tocClose").onclick=closeTOC;$("scrim").onclick=closeTOC;
$("next").onclick=()=>turn(1);$("oneNext").onclick=()=>turn(1);
$("prev").onclick=()=>turn(-1);$("onePrev").onclick=()=>turn(-1);
$("rightHit").onclick=()=>turn(1);$("leftHit").onclick=()=>turn(-1);
$("homePage").onclick=()=>jump(0);
$("openBook").onclick=()=>{$("landing").classList.add("dismissed");$("reader").scrollIntoView({behavior:"smooth"});setPage(Number(localStorage.getItem("herIssuePage")||0))};
$("goHome").onclick=()=>{ $("landing").classList.remove("dismissed");window.scrollTo({top:0,behavior:"smooth"})};
$("fullScreen").onclick=async()=>{
 try{
   if(!document.fullscreenElement){await document.documentElement.requestFullscreen();}
   else{await document.exitFullscreen();}
 }catch(e){showToast("ПОЛНЫЙ ЭКРАН НЕДОСТУПЕН В ЭТОМ БРАУЗЕРЕ");}
};
document.addEventListener("keydown",e=>{
 if(e.key==="ArrowRight"||e.key==="PageDown"){e.preventDefault();turn(1)}
 if(e.key==="ArrowLeft"||e.key==="PageUp"){e.preventDefault();turn(-1)}
 if(e.key==="Escape")closeTOC();
});
let touchX=0,touchY=0;
$("book").addEventListener("touchstart",e=>{touchX=e.changedTouches[0].clientX;touchY=e.changedTouches[0].clientY},{passive:true});
$("book").addEventListener("touchend",e=>{
 const dx=e.changedTouches[0].clientX-touchX,dy=e.changedTouches[0].clientY-touchY;
 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.2)turn(dx<0?1:-1);
},{passive:true});
let downX=0;
$("book").addEventListener("pointerdown",e=>{downX=e.clientX});
$("book").addEventListener("pointerup",e=>{
 if(e.pointerType==="mouse"){
  const dx=e.clientX-downX;
  if(Math.abs(dx)>65)turn(dx<0?1:-1);
 }
});
let toastTimer;
function showToast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2200)}
setPage(current);
if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").catch(()=>{});
