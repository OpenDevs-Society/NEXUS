// Local visual review. One isolated browser context per screen, no outgoing requests.
import { chromium } from "playwright";
import { readdirSync, mkdirSync, writeFileSync, existsSync, statSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { insideRoot } from "./script-utils.cjs";

const www=resolve(import.meta.dirname,"../www");
const out=process.env.NEXUS_REVIEW_DIR || join(tmpdir(),"nexus-screen-review");
const names=readdirSync(www).filter(n=>/^nexus-.*\.html$/.test(n)).sort();
const origin="http://127.0.0.1:4826";
const browser=await chromium.launch();
const profiles={phone:[390,844,"tr"],small:[320,700,"de"],tablet:[834,1112,"es"],desktop:[1440,900,"en"]};
function inspectScreen(){
  const rect=e=>e.getBoundingClientRect();
  const report={overflow:document.documentElement.scrollWidth-innerWidth,clipped:[],wrapped:[],obscured:[],small:[],heading:document.querySelector("h1")?.innerText};
  for(const e of document.querySelectorAll("button,a[href],input,select,textarea,h1,h2,h3,[role=tab],[role=button]")){
    const r=rect(e),s=getComputedStyle(e);
    if(!r.width||!r.height||s.visibility==="hidden"||e.closest("[inert]")||s.opacity==="0")continue;
    const label=(e.id||e.getAttribute("aria-label")||e.innerText||e.tagName).trim().slice(0,48);
    if(["hidden","clip"].includes(s.overflowX) && e.scrollWidth>e.clientWidth+3 && e.clientWidth && s.textOverflow!=="ellipsis" && !e.matches("input,textarea"))report.clipped.push(label);
    if(e.matches("[role=tab],nav button,nav a,h1") && !e.children.length && e.innerText.trim()){
      const range=document.createRange();range.selectNodeContents(e);
      if(range.getClientRects().length>1)report.wrapped.push(label);
    }
    if(!e.matches("button,a,input,select,textarea,[role=tab],[role=button]"))continue;
    const hit=["::before","::after"].map(p=>getComputedStyle(e,p)).filter(p=>p.content!=="none"&&p.display!=="none"&&p.visibility!=="hidden"&&p.pointerEvents!=="none").map(p=>({w:parseFloat(p.width)||0,h:parseFloat(p.height)||0}));
    const hitW=Math.max(r.width,...hit.map(p=>p.w)),hitH=Math.max(r.height,...hit.map(p=>p.h));
    if(Math.min(hitW,hitH)<24 && !e.closest("label")) report.small.push(label);
    const x=r.left+r.width/2,y=r.top+r.height/2;
    if(x<0||y<0||x>=innerWidth||y>=innerHeight||s.pointerEvents==="none")continue;
    const top=document.elementFromPoint(x,y);
    if(top && !e.contains(top) && !top.contains(e) && !top.closest("label") && !top.closest('nav[data-purpose="bottom-nav"]'))report.obscured.push(label);
  }
  return report;
}
try{
  for(const key of process.argv.slice(2).length?process.argv.slice(2):["phone"]){
    const [width,height,lang]=profiles[key],folder=join(out,key);
    mkdirSync(folder,{recursive:true});
    const rows=[];
    let next=0;
    async function worker(){
      while(next<names.length){
        const i=next++,name=names[i],anon=/^nexus-(login|register|forgot-password|onboarding)\.html$/.test(name);
        const ctx=await browser.newContext({viewport:{width,height},locale:lang,hasTouch:width<1024,serviceWorkers:"block"});
        await ctx.route("**/*",route=>{
          const url=new URL(route.request().url());
          if(url.origin!==origin)return route.abort();
          const path=insideRoot(www,decodeURIComponent(url.pathname));
          return path && existsSync(path) && statSync(path).isFile()?route.fulfill({path}):route.fulfill({status:404});
        });
        await ctx.addInitScript(({anon,lang})=>{
          const user="qa@nexus.local";
          localStorage.setItem("nexusLanguage",lang);
          localStorage.setItem("nexusLanguageManual","1");
          if(!anon){
            localStorage.setItem("nexusCurrentUser",user);
            localStorage.setItem(user+"_nexusUserName","Deniz");
            localStorage.setItem(user+"_nexusUserEmail",user);
            localStorage.setItem(user+"_nexusNotifSetupDone","1");
          }
        },{anon,lang});
        const p=await ctx.newPage(),row={name,errors:[]};
        rows[i]=row;
        p.on("pageerror",e=>row.errors.push(e.message.slice(0,120)));
        try{
          await p.goto(origin+"/"+name,{timeout:18000});
          await p.evaluate(()=>document.fonts.ready.then(()=>true));
          await p.waitForTimeout(450);
          row.landed=new URL(p.url()).pathname.slice(1);
          Object.assign(row,await p.evaluate(inspectScreen));
          await p.screenshot({path:join(folder,i+".jpg"),type:"jpeg",quality:80,animations:"disabled",timeout:8000});
        }catch(e){row.errors.push(e.message.slice(0,120));}
        finally{await ctx.close();}
      }
    }
    await Promise.all(Array.from({length:3},worker));
    writeFileSync(join(folder,"results.json"),JSON.stringify(rows,null,2));
    const page=await browser.newPage();
    const w=width>1000?355:width>700?225:176,h=Math.round(height*w/width),cols=width>1000?3:6;
    for(let i=0;i<names.length;i+=18){
      const group=rows.slice(i,i+18);
      await page.setViewportSize({width:cols*w,height:Math.ceil(group.length/cols)*(h+21)});
      await page.setContent('<style>body{margin:0;display:grid;grid-template-columns:repeat('+cols+',1fr);background:#172433;color:white;font:12px/21px Arial}img{display:block}</style>'+group.map((row,j)=>{
        const path=join(folder,(i+j)+".jpg");
        return '<div>'+(i+j)+' '+row.name.slice(6,-5)+'<img width="'+w+'" height="'+h+'" src="data:image/jpeg;base64,'+(existsSync(path)?readFileSync(path).toString("base64"):"")+'"></div>';
      }).join(""));
      await page.screenshot({path:join(folder,"sheet"+i+".jpg"),type:"jpeg",quality:90});
    }
    await page.close();
    console.log(folder,rows.length,rows.filter(r=>r.errors.length||r.overflow>1||r.landed!==r.name).map(r=>[r.name,r.landed,r.errors,r.overflow]));
  }
}finally{await browser.close();}
