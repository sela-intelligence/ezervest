/* NATIVE NAVIGATION: browser history, back/forward, deep links, titles and focus (loaded after state.js).
   What this file does for every page of the portal:
   1) Top-level pages are pushed by goTab() (core.js), so Back / Forward / swipe-back / Alt+Left move between pages.
   2) Inner screens (NowPay steps, Community, Directory, Voice, Voting, Proposal steps) are recorded too.
   3) The menu drawer and pop-up readers (governing documents, vote confirmation) own a history entry, so Back closes them first.
   4) A page address (#nowpay) opens that page: shared links, reload, manual edits and installed-app shortcuts (see core.js ezStartTab).
   5) Every entry remembers its scroll position, and Back returns to it.
   6) The browser tab title and a screen-reader announcement follow the page; keyboard focus moves to the new page.
   7) No on-screen back buttons: the phone's or computer's own controls move between pages and leave the app.
   8) Signed out: Back/Forward never run signed-in code; signing out clears the page address. */
(function(){
  const baseUrl=function(){return window.location.href.split('#')[0]};
  try{history.scrollRestoration='manual'}catch(_){}

  /* ---- entry bookkeeping: every history entry gets an id (eid) and a depth (n) -------------------- */
  let seq=Math.floor(Date.now()/1000)%1000000,last=null,inPop=false;
  const scrollMap={};
  const rawPush=history.pushState.bind(history),rawReplace=history.replaceState.bind(history);
  const cur=function(){return history.state||{}};
  const saveScroll=function(){const e=cur().eid;if(e!=null)scrollMap[e]=window.scrollY||0};
  history.pushState=function(s,t,u){
    saveScroll();
    const prev=cur();s=Object.assign({},s||{});delete s.eid;s.eid=++seq;s.n=(prev.n||0)+1;
    const r=rawPush(s,t,u);last=s;return r;
  };
  history.replaceState=function(s,t,u){
    const prev=cur();s=Object.assign({},s||{});
    if(s.eid==null)s.eid=(prev.eid!=null&&(s.tab===undefined||s.tab===prev.tab))?prev.eid:++seq;
    if(s.n==null)s.n=prev.n||0;
    const r=rawReplace(s,t,u);last=s;return r;
  };
  let raf=0;
  window.addEventListener('scroll',function(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;saveScroll()})},{passive:true});
  function restoreScroll(y){
    const go=function(){const h=document.documentElement,b=document.body,p=h.style.scrollBehavior;h.style.scrollBehavior='auto';b.style.scrollBehavior='auto';window.scrollTo(0,y||0);h.style.scrollBehavior=p;b.style.scrollBehavior=''};
    go();requestAnimationFrame(go);setTimeout(go,150);
  }

  /* first entry of this page load: keep the id/depth the browser already holds, drop stale inner-screen data */
  (function(){
    const h=window.location.hash,t=h==='#menu'?'menu':(h?h.slice(1):'home'),old=cur();
    rawReplace({ezervest:true,tab:t,eid:old.eid!=null?old.eid:++seq,n:old.n||0},'',window.location.href);
    last=history.state;
  })();

  /* ---- inner screens ----------------------------------------------------------------------------- */
  function snap(){
    try{
      if(tab==='nowpay')return {np:[nowPayStage,nowPayNetwork,nowPayKind]};
      if(tab==='com')return {cm:[cmTab,cmCircle,cmThread],bz:(cmTab==='biz'&&!bz.done)?bz.step:undefined};
      if(tab==='govEdit')return {ge:govEditKey};
      if(tab==='ppl')return {dr:drTab};
      if(tab==='voice')return {vc:[vcView,vcBuild]};
      if(tab==='vote')return {vt:vtView};
      if(tab==='inv'&&typeof bz==='object'&&bz&&!bz.done)return {bz:bz.step};
    }catch(_){}
    return null;
  }
  function apply(sv){
    try{
      if(!sv)return;
      if(sv.np){nowPayStage=sv.np[0];nowPayNetwork=sv.np[1];nowPayKind=sv.np[2];nowPayJourney=null}
      if(sv.cm!==undefined){
        if(typeof cmRec!=='undefined'){if(cmRec)cmRecStop(false);if(cmAtt)cmAttClear()}
        cmTab=sv.cm[0];cmCircle=sv.cm[1]||'';cmThread=sv.cm[2]||'';cmNew=false;cmCNew=false;cmFilter='all'}
      if(sv.ge!==undefined){govEditKey=sv.ge;if(sv.ge&&(!govDraft||govDraft.key!==sv.ge))govDraft={key:sv.ge,html:govCurrentHtml(sv.ge),dirty:false}}
      if(sv.dr!==undefined){drTab=sv.dr;drOpen=''}
      if(sv.vc){vcView=sv.vc[0];vcBuild=!!sv.vc[1];vcFilter='all';vcReply='';vcCloseId=''}
      if(sv.vt!==undefined)vtView=sv.vt;
      if(sv.bz!==undefined&&typeof bz==='object'&&bz)bz.step=sv.bz;
    }catch(_){}
  }
  function sync(){
    const s=snap(),st=history.state;
    if(!s||!st||!st.ezervest||st.tab!==tab)return;
    const key=JSON.stringify(s);
    if(st.sv===undefined){history.replaceState(Object.assign({},st,{sv:key}),'',window.location.href);return}
    if(st.sv!==key)history.pushState({ezervest:true,tab:tab,sv:key},'',window.location.href);
  }

  /* ---- drawer + pop-up readers own a history entry ----------------------------------------------- */
  const OVERLAYS=[['govModal',function(){if(typeof govClose==='function')govClose()}],['vtModal',function(){if(typeof vtClose==='function')vtClose()}],['bookModal',function(){if(typeof bookClose==='function')bookClose()}]];
  const seen={};
  function keepView(extra){const s=cur(),o={ezervest:true,tab:s.tab,sv:s.sv,pd:s.pd,returnTab:s.returnTab};return Object.assign(o,extra)}
  if(typeof toggleWorkspaceDrawer==='function'){
    const baseToggle=toggleWorkspaceDrawer;
    toggleWorkspaceDrawer=function(force){
      const was=!!workspaceDrawerOpen,r=baseToggle.apply(this,arguments),now=!!workspaceDrawerOpen;
      if(now&&!was&&cur().ezervest&&!cur().dw)history.pushState(keepView({dw:1}),'',window.location.href);
      else if(!now&&was&&!inPop&&cur().dw)history.back();
      return r;
    };
  }
  try{
    new MutationObserver(function(){
      OVERLAYS.forEach(function(o){
        const el=document.getElementById(o[0]);
        if(el&&!seen[o[0]]){seen[o[0]]=1;if(cur().ezervest&&cur().ov!==o[0])history.pushState(keepView({ov:o[0]}),'',window.location.href)}
        else if(!el&&seen[o[0]]){seen[o[0]]=0;if(!inPop&&cur().ov===o[0])history.back()}
      });
    }).observe(document.body,{childList:true});
  }catch(_){}

  /* ---- title, announcement, focus ---------------------------------------------------------------- */
  function pageName(){
    const pick=function(sel){const e=document.querySelector(sel);return e?(e.textContent||'').replace(/\s+/g,' ').trim():''};
    if(tab==='menu')return 'Menu';
    return pick('#workspaceSidebar .workspace-nav-item.active span:last-child')||pick('.bottom-nav-item.is-active span')||pick('#app .portal-content h1')||pick('#app .portal-content h2')||'Member Portal';
  }
  let lastTab=null;
  function announce(){
    const name=pageName();
    document.title='Ezervest | '+name;
    let live=document.getElementById('ezNavLive');
    if(!live){live=document.createElement('div');live.id='ezNavLive';live.setAttribute('role','status');live.setAttribute('aria-live','polite');live.className='ez-sr-only';document.body.appendChild(live)}
    if(tab!==lastTab){
      live.textContent=name;
      const main=document.querySelector('#app .portal-content');
      if(main&&lastTab!==null){main.setAttribute('tabindex','-1');try{main.focus({preventScroll:true})}catch(_){}}
      lastTab=tab;
    }
  }

  /* ---- after every render ------------------------------------------------------------------------ */
  if(typeof render==='function'){
    const baseRender=render;
    render=function(){const r=baseRender.apply(this,arguments);try{sync()}catch(_){}try{announce()}catch(_){}return r};
  }

  /* ---- Back / Forward / address edits ------------------------------------------------------------ */
  window.addEventListener('popstate',function(e){
    const st=e.state,prev=last;
    inPop=true;
    try{
      if(typeof U==='undefined'||!U||typeof me==='undefined'||!me){last=st;return}   /* signed out or still loading: nothing to show */
      let t;
      if(st&&st.ezervest)t=st.tab;
      else{t=(typeof ezHashTab==='function'&&ezHashTab())||'home';rawReplace({ezervest:true,tab:t,eid:++seq,n:(prev&&prev.n)||0},'',window.location.href)}   /* typed/edited address */
      if(typeof canAccessTab==='function'&&!canAccessTab(t)){t='home';rawReplace({ezervest:true,tab:'home',eid:++seq,n:(cur().n)||0},'',baseUrl())}
      last=history.state;
      /* closing the drawer / a pop-up reader on the same screen: close it and leave the page as it is */
      const ov=OVERLAYS.find(function(o){return document.getElementById(o[0])&&!(st&&st.ov===o[0])});
      const drawerClosing=!!workspaceDrawerOpen&&!(st&&st.dw);
      const sameView=prev&&st&&st.tab===tab&&st.tab===prev.tab&&st.sv===prev.sv&&st.pd===prev.pd;
      const layerGone=!!(prev&&(prev.dw||prev.ov)&&!(st&&(st.dw||st.ov)));   /* the drawer/pop-up was already closed by its own button */
      if(ov)ov[1]();
      if(drawerClosing)toggleWorkspaceDrawer(false);
      if((ov||drawerClosing||layerGone)&&sameView)return;
      tab=t;
      try{pdView=(st&&st.pd)||'hub';pdEdit=false}catch(_){}
      if(st&&st.sv){try{apply(JSON.parse(st.sv))}catch(_){}}
      if(t!=='menu')menuReturnTab=t;
      toggleWorkspaceDrawer(false);
      render();
      restoreScroll(scrollMap[(history.state||{}).eid]);
    }finally{inPop=false}
  });

  /* ---- sign-out: forget the page address ---------------------------------------------------------- */
  try{
    let wasIn=false;
    auth.onAuthStateChanged(function(u){
      if(u){wasIn=true;return}
      if(!wasIn)return;wasIn=false;lastTab=null;
      try{tab='home';rawReplace({ezervest:true,tab:'home',eid:++seq,n:cur().n||0},'',baseUrl());document.title='Ezervest | Member Portal'}catch(_){}
    });
  }catch(_){}
})();
