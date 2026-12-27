/* NowPay bank transfer instructions screen — modern professional styling (self-injected) */
(function(){if(document.getElementById('np-ins-style'))return;const st=document.createElement('style');st.id='np-ins-style';st.textContent=`
.np-page .np-ins{max-width:720px;margin:14px 0 28px;padding:26px;border:1px solid #dde6f6;border-radius:22px;background:#fff;box-shadow:0 1px 2px rgba(6,43,114,.05),0 14px 36px rgba(6,43,114,.09)}
.np-page .np-ins .np-back{display:inline-flex;align-items:center;margin:0 0 20px;padding:8px 14px;border:1px solid #dde6f6;border-radius:30px;background:#f5f8ff;color:#0D3990;font-size:12.5px;font-weight:700}
.np-page .np-ins-head{display:flex;align-items:center;gap:16px}
.np-page .np-ins-logo{flex:none;display:grid;place-items:center;width:64px;height:64px;border-radius:18px;background:#fff;border:1px solid #e6edf9;box-shadow:0 4px 12px rgba(6,43,114,.08)}
.np-page .np-ins-logo svg{width:44px;height:44px;display:block}
.np-page .np-ins-head h2{margin:8px 0 0;font-size:clamp(22px,4.6vw,28px);line-height:1.15;letter-spacing:-.03em;color:#062B72}
.np-page .np-ins .np-step{display:inline-block;margin-left:8px;padding:3px 9px;border-radius:30px;background:#e8effc;color:#0D3990;font-size:10px;font-weight:700;letter-spacing:.05em;vertical-align:1px}
.np-page .np-ins-lead{margin:18px 0 26px!important;font-size:14.5px!important;line-height:1.6;color:#5d6b82!important}
.np-page .np-ins-block{display:flex;gap:16px;align-items:flex-start;margin:0 0 26px}
.np-page .np-ins-num{flex:none;display:grid;place-items:center;width:30px;height:30px;margin-top:2px;border-radius:50%;background:linear-gradient(145deg,#062B72,#0D3990);color:#EDBB4A;font-size:13px;font-weight:800;box-shadow:0 4px 10px rgba(6,43,114,.25)}
.np-page .np-ins-body{flex:1;min-width:0}
.np-page .np-ins .np-copy-warning{margin:0 0 16px;padding:18px;border:1px solid #f1cdc9;border-left:5px solid #c9342d;border-radius:14px;background:linear-gradient(180deg,#fff6f5,#fff0ef)}
.np-page .np-ins .np-copy-warning b{font-size:12.5px;letter-spacing:.04em}
.np-page .np-ins .np-copy-warning p{margin:5px 0 0;font-size:13px;line-height:1.5}
.np-page .np-ins .np-copy-account{margin:0 0 12px;padding:18px;gap:14px;border:1px solid #dde6f6;border-radius:16px;background:#f8faff}
.np-page .np-ins .np-copy-account small{font-size:10.5px}
.np-page .np-ins .np-copy-account input{font-size:22px;letter-spacing:.05em;font-variant-numeric:tabular-nums}
.np-page .np-ins .np-copy-button{min-height:46px;padding:0 20px;border-radius:12px;background:linear-gradient(135deg,#062B72,#0D3990);color:#fff;font-size:13px;box-shadow:0 6px 14px rgba(6,43,114,.22)}
.np-page .np-ins .np-confirm-copy{min-height:48px;margin:0;border:1.5px solid #cbdaf3;border-radius:12px;background:#fff;color:#0D3990;font-size:13.5px}
.np-page .np-ins .np-confirm-copy:not(:disabled):hover{border-color:#0D3990;background:#f5f8ff}
.np-page .np-ins .np-ussd-code{margin:0;padding:20px 22px;gap:10px;border:0;border-radius:16px;background:linear-gradient(135deg,#041a4a 0%,#062B72 60%,#0D3990 100%);box-shadow:0 10px 24px rgba(6,43,114,.22)}
.np-page .np-ins .np-ussd-code small{color:#EDBB4A;font-size:10.5px}
.np-page .np-ins .np-ussd-code strong{color:#fff;font-size:clamp(24px,6vw,34px);letter-spacing:.05em}
.np-page .np-ins a.np-ussd-dial{display:grid;text-decoration:none;cursor:pointer;transition:transform .18s ease,box-shadow .18s ease}
.np-page .np-ins a.np-ussd-dial:hover{transform:translateY(-2px);box-shadow:0 14px 30px rgba(6,43,114,.3)}
.np-page .np-ins a.np-ussd-dial:active{transform:scale(.99)}
.np-page .np-ins a.np-ussd-dial:focus-visible{outline:3px solid #EDBB4A;outline-offset:3px}
.np-page .np-dial-hint{display:inline-flex;align-items:center;justify-self:start;gap:6px;margin-top:2px;padding:6px 12px;border-radius:30px;background:rgba(237,187,74,.16);border:1px solid rgba(237,187,74,.35);color:#EDBB4A;font-size:12px;font-weight:650}
.np-page .np-dial-hint::before{content:"☎";font-size:13px}
.np-page .np-ins-actions{padding-top:22px;border-top:1px solid #e6edf9}
.np-page .np-ins .np-continue-button{width:100%;min-height:54px;margin:0;display:flex;align-items:center;justify-content:space-between;padding:0 22px;border:0;border-radius:14px;background:linear-gradient(135deg,#062B72,#0D3990);color:#fff;font-size:15px;font-weight:750;box-shadow:0 10px 22px rgba(6,43,114,.25);cursor:pointer}
.np-page .np-ins .np-continue-button span{color:#EDBB4A;font-size:20px}
.np-page .np-ins .np-continue-button:disabled{background:#e4eaf6;color:#8a97ad;box-shadow:none;cursor:not-allowed}
.np-page .np-ins .np-continue-button:disabled span{color:#b4bfd2}
.np-page .np-ins .np-usdd-note{margin:14px 0 0!important;font-size:12px!important;line-height:1.5;color:#7a879b!important}
@media(max-width:700px){
.np-page .np-ins{padding:20px 16px;border-radius:18px}
.np-page .np-ins-block{gap:12px;margin-bottom:22px}
.np-page .np-ins-num{width:26px;height:26px;font-size:12px}
.np-page .np-ins .np-copy-account{flex-direction:column;align-items:stretch;padding:16px}
.np-page .np-ins .np-copy-button{width:100%}
.np-page .np-ins-logo{width:56px;height:56px;border-radius:16px}
.np-page .np-ins-logo svg{width:40px;height:40px}
}

#app .np-page .np-cat-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin:14px 0 16px}
#app .np-page .np-cat{appearance:none;-webkit-appearance:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:74px;padding:10px 6px;border:1.5px solid #D5E0F5;border-radius:14px;background:#fff;color:#0F1F3D;font:inherit;text-align:center;cursor:pointer;transition:transform .15s,border-color .2s,background .2s,box-shadow .2s;-webkit-tap-highlight-color:transparent}
#app .np-page .np-cat b{font-size:13px;font-weight:750}
#app .np-page .np-cat small{font-size:10.5px;line-height:1.3;color:#64748B;font-weight:500}
#app .np-page .np-cat:active{transform:scale(.96)}
#app .np-page .np-cat.on{border-color:#0D3990;background:#EEF3FD;box-shadow:0 0 0 3px rgba(13,57,144,.12)}
#app .np-page .np-cat:disabled{opacity:.6;cursor:not-allowed}
#app .np-page .np-success-note{margin:12px 0 0;padding:11px 13px;border-radius:12px;background:#E5F6EA;color:#14532D;font-size:13px;line-height:1.5}
#app .np-page .np-continue-button{width:100%;margin:6px 0 10px}
@media(max-width:560px){#app .np-page .np-cat small{display:none}#app .np-page .np-cat{min-height:56px}}
`;document.head.appendChild(st)})();
/* NowPay network screen and activity card — modern professional styling (self-injected) */
(function(){if(document.getElementById('np-modern-style'))return;const st=document.createElement('style');st.id='np-modern-style';st.textContent=`
.np-page .np-intro-net{padding:14px 0 30px}
.np-page .np-intro-net .np-eyebrow{display:inline-block}
.np-page .np-step{display:inline-block;margin-left:10px;padding:4px 10px;border-radius:30px;background:#e8effc;color:#0D3990;font-size:10.5px;font-weight:700;letter-spacing:.06em;vertical-align:1px}
.np-page .np-intro-net h1{margin:12px 0 10px;font-size:clamp(30px,5vw,40px);line-height:1.12;letter-spacing:-.035em;color:#062B72}
.np-page .np-intro-net p{max-width:520px;font-size:15px;line-height:1.6;color:#5d6b82}
.np-page .np-net-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px;margin:6px 0 42px}
.np-page .np-network-card.np-net{position:relative;overflow:hidden;min-height:132px;padding:26px 26px 26px 30px;gap:20px;border:1px solid #dde6f6;border-radius:20px;background:linear-gradient(180deg,#fff 0%,#f8faff 100%);box-shadow:0 1px 2px rgba(6,43,114,.05),0 10px 30px rgba(6,43,114,.08);transition:transform .2s ease,box-shadow .2s ease,border-color .2s ease}
.np-page .np-network-card.np-net::before{content:"";position:absolute;left:0;top:0;bottom:0;width:6px}
.np-page .np-network-mtn.np-net::before{background:#FFCC00}
.np-page .np-network-airtel.np-net::before{background:#E40000}
.np-page .np-network-card.np-net:hover{transform:translateY(-3px);box-shadow:0 2px 4px rgba(6,43,114,.06),0 18px 40px rgba(6,43,114,.14)}
.np-page .np-network-mtn.np-net:hover{border-color:#FFCC00}
.np-page .np-network-airtel.np-net:hover{border-color:#E40000}
.np-page .np-network-card.np-net:focus-visible{outline:3px solid #C89021;outline-offset:2px}
.np-page .np-net-logo{flex:none;display:grid;place-items:center;width:68px;height:68px;border-radius:18px;background:#fff;border:1px solid #e6edf9;box-shadow:0 4px 12px rgba(6,43,114,.08)}
.np-page .np-net-logo svg{display:block;width:46px;height:46px}
.np-page .np-net-text{display:grid;gap:6px;flex:1;min-width:0}
.np-page .np-network-card.np-net b{font-size:21px;font-weight:800;letter-spacing:-.02em;color:#062B72}
.np-page .np-network-card.np-net small{font-size:13px;line-height:1.4;color:#6b7a92}
.np-page .np-net-go{flex:none;display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:#eef3fd;color:#0D3990;font-size:18px;font-weight:700;transition:background .2s ease,color .2s ease}
.np-page .np-network-card.np-net:hover .np-net-go{background:#062B72;color:#EDBB4A}
.np-page .np-history{margin:12px 0 24px;padding:0;border:1px solid #dde6f6;border-radius:20px;background:#fff;box-shadow:0 1px 2px rgba(6,43,114,.05),0 10px 30px rgba(6,43,114,.07);overflow:hidden}
.np-page .np-history .np-section-head{margin:0;padding:22px 26px;background:linear-gradient(135deg,#062B72 0%,#0D3990 100%);border-bottom:3px solid #C89021;align-items:center}
.np-page .np-history .np-section-head h3{margin:4px 0 0;font-size:20px;letter-spacing:-.02em;color:#fff}
.np-page .np-history .np-eyebrow{color:#EDBB4A}
.np-page .np-history .np-count{background:rgba(255,255,255,.14);color:#fff;border:1px solid rgba(255,255,255,.18)}
.np-page .np-history .np-table-wrap{padding:8px 14px 14px}
.np-page .np-history .np-empty-copy{margin:26px;padding:34px 20px;border:1.5px dashed #cdd9ee;border-radius:16px;background:#f8faff;text-align:center;font-size:14px;color:#6b7a92}
.np-page .np-history .np-empty-copy::before{content:"▤";display:grid;place-items:center;width:46px;height:46px;margin:0 auto 12px;border-radius:14px;background:#e8effc;color:#0D3990;font-size:20px}
@media(max-width:700px){
.np-page .np-intro-net{padding:8px 0 24px}
.np-page .np-net-grid{grid-template-columns:1fr;gap:18px;margin:4px 0 34px}
.np-page .np-network-card.np-net{min-height:110px;padding:20px 18px 20px 24px;gap:16px;border-radius:18px}
.np-page .np-net-logo{width:60px;height:60px;border-radius:16px}
.np-page .np-net-logo svg{width:42px;height:42px}
.np-page .np-network-card.np-net b{font-size:19px}
.np-page .np-history{border-radius:18px}
.np-page .np-history .np-section-head{padding:18px 20px}
.np-page .np-history .np-empty-copy{margin:18px;padding:28px 16px}
}
@media(prefers-reduced-motion:reduce){.np-page .np-network-card.np-net,.np-page .np-net-go{transition:none}.np-page .np-network-card.np-net:hover{transform:none}}
`;document.head.appendChild(st)})();
/* NowPay modern layout v2 — logo-only network row, gold activity heading (self-injected) */
(function(){if(document.getElementById('np-modern2-style'))return;const st=document.createElement('style');st.id='np-modern2-style';st.textContent=`
#app .np-page{max-width:760px;padding:22px 18px 120px}
#app .np-page .np-intro-net{padding:6px 0 18px}
#app .np-page .np-intro-net h1{margin:14px 0 8px;font-size:clamp(30px,8vw,40px);font-weight:800;letter-spacing:-.04em;color:#062B72}
#app .np-page .np-intro-net p{margin:0;max-width:460px;font-size:15px;line-height:1.55;color:#5d6b82}
#app .np-page .np-progress{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;max-width:260px;margin:14px 0 4px}
#app .np-page .np-progress i{display:block;height:5px;border-radius:5px;background:#dfe7f6}
#app .np-page .np-progress i.on{background:linear-gradient(90deg,#C89021,#EDBB4A)}
#app .np-page .np-net-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin:8px 0 34px}
#app .np-page .np-net-row .np-network-card.np-net{display:grid;place-items:center;min-height:0;aspect-ratio:3/2;padding:0;gap:0;border:0;border-radius:22px;background:transparent;box-shadow:none;-webkit-tap-highlight-color:transparent;cursor:pointer}
#app .np-page .np-net-row .np-network-card.np-net::before{display:none}
/* beats the shared #app button rule in css/portal.css (uses !important) so the logos sit with no box */
#app .np-page .np-net-row button.np-net.np-net.np-net.np-net.np-net.np-net.np-net.np-net.np-net.np-net.np-net.np-net,#app .np-page .np-net-row button.np-net.np-net.np-net.np-net.np-net.np-net.np-net.np-net.np-net.np-net.np-net.np-net:hover,#app .np-page .np-net-row button.np-net.np-net.np-net.np-net.np-net.np-net.np-net.np-net.np-net.np-net.np-net.np-net:focus,#app .np-page .np-net-row button.np-net.np-net.np-net.np-net.np-net.np-net.np-net.np-net.np-net.np-net.np-net.np-net:active{border:0!important;background:transparent!important;box-shadow:none!important;padding:0!important;min-height:0!important}
#app .np-page .np-net-row .np-network-card.np-net:hover{box-shadow:none;transform:scale(1.04)}
#app .np-page .np-net-row .np-net-logo{width:auto;height:auto;border:0;border-radius:0;background:transparent;box-shadow:none}
#app .np-page .np-net-row .np-net-logo svg{width:min(24vw,104px);height:min(24vw,104px);max-width:100%}
#app .np-page .np-net-row .np-network-card.np-net:active{transform:scale(.97)}
#app .np-page .np-history{margin:8px 0 24px;border-radius:24px;border:1px solid #dde6f6;box-shadow:0 14px 34px rgba(6,43,114,.10)}
#app .np-page .np-history .np-section-head{padding:24px 26px 22px;background:linear-gradient(135deg,#041a4a 0%,#062B72 55%,#0D3990 100%);border-bottom:3px solid #C89021}
#app .np-page .np-history .np-section-head .np-eyebrow{color:#fff;opacity:.75}
#app .np-page .np-history .np-section-head h3{margin:6px 0 0!important;font-size:22px;font-weight:800;letter-spacing:-.02em;color:#EDBB4A!important;-webkit-text-fill-color:#EDBB4A!important}
#app .np-page .np-history .np-empty-copy{margin:22px;padding:34px 18px;border-radius:18px}
@media(max-width:700px){#app .np-page{padding:16px 16px 120px}#app .np-page .np-net-row{gap:14px}#app .np-page .np-net-row .np-network-card.np-net{border-radius:22px}#app .np-page .np-history .np-section-head{padding:20px 20px 18px}}
#app .np-page .np-ins{position:relative}
#app .np-page .np-ins>.np-ins-logo{position:absolute;top:14px;right:16px;width:52px;height:52px;border-radius:15px;margin:0}
#app .np-page .np-ins>.np-ins-logo svg{width:36px;height:36px}
#app .np-page .np-ins .np-ins-head{display:block;text-align:center}
#app .np-page .np-ins .np-ins-head .np-eyebrow,#app .np-page .np-ins .np-ins-head .np-step{display:inline-block}
#app .np-page .np-ins .np-ins-head .np-progress{margin:10px auto 0;max-width:150px}
#app .np-page .np-ins .np-ins-head h2{text-align:center}
#app .np-page .np-ins .np-copied-note{margin:10px 2px 0;font-size:13.5px;font-weight:700;color:#16794a;display:flex;align-items:center;gap:6px}
#app .np-page .np-ins{overflow-x:clip}
@media(prefers-reduced-motion:reduce){#app .np-page .np-net-row .np-network-card.np-net:active{transform:none}}
`;document.head.appendChild(st)})();
/* NowPay Step 2 modern layout v3 (self-injected) */
(function(){if(document.getElementById('np-modern3-style'))return;const st=document.createElement('style');st.id='np-modern3-style';st.textContent=`
#app .np-page .np-ins{margin:10px 0 40px;padding:22px 18px}
#app .np-page .np-ins .np-ins-head{gap:14px;align-items:center;margin-bottom:4px}
#app .np-page .np-ins .np-ins-logo{width:60px;height:60px;border-radius:18px}
#app .np-page .np-ins .np-ins-head h2{margin:8px 0 0;font-size:clamp(20px,5.6vw,26px);line-height:1.15;letter-spacing:-.03em}
#app .np-page .np-ins .np-ins-head .np-progress{margin:10px 0 0;max-width:150px}
#app .np-page .np-ins .np-ins-lead{margin:14px 0 20px!important;font-size:14px!important}
#app .np-page .np-ins .np-ins-block{position:relative;display:block;margin:0 0 16px}
#app .np-page .np-ins .np-ins-num{position:absolute;z-index:2;top:-11px;left:-7px;width:26px;height:26px;margin:0;font-size:12px}
#app .np-page .np-ins .np-ins-body{width:100%}
#app .np-page .np-ins .np-copy-warning{display:flex;gap:10px;margin:0 0 10px;padding:16px 14px 14px 16px}
#app .np-page .np-ins .np-warning-icon{width:24px;height:24px;flex-basis:24px;font-size:15px}
#app .np-page .np-ins .np-copy-warning b{font-size:11.5px;line-height:1.35}
#app .np-page .np-ins .np-copy-warning p{font-size:12.5px;line-height:1.45}
#app .np-page .np-ins .np-copy-account{padding:14px;gap:10px;margin:0}
#app .np-page .np-ins .np-copy-account input{width:100%;padding:12px 14px;border:1px solid #dde6f6;border-radius:12px;background:#fff;font-size:20px}
#app .np-page .np-ins .np-copy-button{width:100%;min-height:48px;border:0!important;border-radius:12px;background:linear-gradient(135deg,#062B72,#0D3990)!important;color:#fff!important;font-size:14px;font-weight:750;box-shadow:0 6px 14px rgba(6,43,114,.25)}
#app .np-page .np-ins .np-copy-button.np-copied{background:linear-gradient(135deg,#16794a,#1f9a60)!important}
#app .np-page .np-ins a.np-pay-dial{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:54px;margin:0;padding:0 22px;border:0;border-radius:14px;background:linear-gradient(135deg,#C89021,#EDBB4A);box-shadow:0 8px 18px rgba(200,144,33,.32);text-decoration:none}
#app .np-page .np-ins a.np-pay-dial strong{margin:0;font-size:17px;font-weight:800;letter-spacing:.02em;color:#062B72}
#app .np-page .np-ins a.np-pay-dial .np-pay-arrow{font-size:20px;font-weight:800;color:#062B72}
#app .np-page .np-ins .np-ins-actions{padding-top:18px;margin-top:6px}
#app .np-page .np-ins a.np-pay-dial{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;width:92px;height:92px;min-height:0;aspect-ratio:1/1;margin:6px auto 4px;padding:0;border:0;border-radius:50%;background:radial-gradient(circle at 32% 26%,#F8DC86 0%,#EDBB4A 40%,#C89021 100%);box-shadow:0 0 0 6px rgba(237,187,74,.2),0 0 0 13px rgba(237,187,74,.09),0 14px 26px rgba(200,144,33,.4),inset 0 2px 3px rgba(255,255,255,.55);-webkit-tap-highlight-color:transparent}
#app .np-page .np-ins a.np-pay-dial strong{font-size:21px;line-height:1;letter-spacing:.03em}
#app .np-page .np-ins a.np-pay-dial .np-pay-arrow{font-size:19px;line-height:1}
#app .np-page .np-ins a.np-pay-dial:active{transform:scale(.95)}
#app .np-page .np-ins .np-amount-input{display:flex;align-items:center;gap:10px;margin:0;padding:6px 12px;border:1px solid #dde6f6;border-radius:12px;background:#fff}
#app .np-page .np-ins .np-amount-input span{font-weight:800;color:#062B72}
#app .np-page .np-ins .np-amount-input input{flex:1;min-width:0;border:0;outline:0;background:transparent;padding:8px 0;font-size:20px}
`;document.head.appendChild(st)})();
/* NowPay transaction ID: member field, reminder dialog, CFO lookup (self-injected) */
(function(){if(document.getElementById('np-txn-style'))return;const st=document.createElement('style');st.id='np-txn-style';st.textContent=`
.np-txn{display:grid;gap:10px;padding:16px;border:1px solid #dde6f6;border-radius:16px;background:#f8faff}
.np-txn>small{font-size:10.5px;font-weight:700;letter-spacing:.06em;color:#64748B}
.np-txn-row{display:flex;gap:8px}
.np-txn-row input{flex:1;min-width:0;padding:13px 14px;border:1px solid #cbd8ee;border-radius:12px;background:#fff;color:#062B72;font:inherit;font-size:17px;font-weight:700;letter-spacing:.04em;text-transform:uppercase}
.np-paste-btn{flex:none;min-height:48px;padding:0 16px;border:1.5px solid #cbdaf3;border-radius:12px;background:#fff;color:#0D3990;font-size:13px;font-weight:750;cursor:pointer}
.np-txn-save{width:100%;min-height:50px;border:0;border-radius:12px;background:linear-gradient(135deg,#062B72,#0D3990);color:#fff;font-size:14.5px;font-weight:750;cursor:pointer;box-shadow:0 6px 14px rgba(6,43,114,.22)}
.np-txn-save:disabled,.np-paste-btn:disabled,.np-txn-row input:disabled{opacity:.55;cursor:not-allowed}
.np-txn-hint{margin:0;font-size:12.5px;line-height:1.5;color:#64748B}
.np-txn-alert{border-color:#EDBB4A;background:#fffaf0;box-shadow:0 0 0 4px rgba(237,187,74,.22)}
.np-txn-back{margin:0;font-size:13px;font-weight:700;line-height:1.45;color:#8a5a00}
.np-txn-saved{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border:1px solid #bfe3cd;border-radius:12px;background:#E5F6EA;color:#14532D}
.np-txn-saved b{font-size:17px;letter-spacing:.04em;word-break:break-all}
.np-txn-saved span{flex:none;font-size:12px;font-weight:800}
.np-txn-msg{margin:0;font-size:12.5px;line-height:1.45;color:#a8431f}
.np-tid{font-variant-numeric:tabular-nums;letter-spacing:.03em;font-weight:700;color:#062B72}
.np-addid{padding:6px 11px;border:1.5px solid #C89021;border-radius:20px;background:#fffaf0;color:#8a5a00;font-size:11px;font-weight:750;cursor:pointer}
.np-open-banner{display:flex;align-items:center;justify-content:space-between;gap:14px;margin:6px 0 18px;padding:16px 18px;border:1px solid #EDBB4A;border-radius:16px;background:#fffaf0}
.np-open-banner b{display:block;font-size:14px;color:#062B72}
.np-open-banner p{margin:4px 0 0;font-size:12.5px;line-height:1.45;color:#6b5a2a}
.np-open-banner button{flex:none;min-height:42px;padding:0 16px;border:0;border-radius:12px;background:#062B72;color:#EDBB4A;font-size:13px;font-weight:750;cursor:pointer}
@media(max-width:560px){.np-open-banner{flex-direction:column;align-items:stretch}}
.np-remind{position:fixed;inset:0;z-index:10000;display:grid;place-items:center;padding:20px;background:rgba(4,26,74,.55)}
.np-remind-box{width:100%;max-width:420px;padding:26px 22px 18px;border-radius:22px;background:#fff;text-align:center;box-shadow:0 24px 60px rgba(4,26,74,.35)}
.np-remind-icon{display:grid;place-items:center;width:44px;height:44px;margin:0 auto 10px;border-radius:50%;background:#EDBB4A;color:#062B72;font-size:22px;font-weight:900}
.np-remind-box h3{margin:0 0 10px;font-size:22px;letter-spacing:-.02em;color:#062B72}
.np-remind-box p{margin:0 0 10px;font-size:14.5px;line-height:1.55;color:#33435f}
.np-remind-go{width:100%;min-height:52px;margin-top:6px;border:0;border-radius:13px;background:linear-gradient(135deg,#062B72,#0D3990);color:#fff;font-size:15px;font-weight:750;cursor:pointer}
.np-remind-cancel{width:100%;min-height:44px;margin-top:4px;border:0;background:transparent;color:#64748B;font-size:13.5px;font-weight:700;cursor:pointer}
.np-find{margin:6px 0 22px;padding:22px;border:1px solid #dde6f6;border-radius:22px;background:#fff;box-shadow:0 1px 2px rgba(6,43,114,.05),0 14px 34px rgba(6,43,114,.10)}
.np-find-head .np-eyebrow{display:inline-block}
.np-find-head h3{margin:6px 0 6px;font-size:22px;font-weight:800;letter-spacing:-.02em;color:#062B72}
.np-find-head p{margin:0 0 16px;font-size:13.5px;line-height:1.55;color:#5d6b82}
.np-find-row{display:flex;gap:8px}
.np-find-row input{flex:1;min-width:0;padding:13px 14px;border:1px solid #cbd8ee;border-radius:12px;background:#fbfcff;color:#062B72;font:inherit;font-size:16px;font-weight:700;letter-spacing:.04em;text-transform:uppercase}
.np-find-btn{flex:none;min-height:48px;padding:0 20px;border:0;border-radius:12px;background:linear-gradient(135deg,#062B72,#0D3990);color:#fff;font-size:14px;font-weight:750;cursor:pointer}
.np-find-btn:disabled{opacity:.6;cursor:progress}
#npFindOut{margin-top:14px}
.np-find-none{padding:16px;border:1px solid #f0d3c9;border-radius:14px;background:#fff7f4;color:#963f24;font-size:13px;line-height:1.5}
.np-find-none b{display:block;margin-bottom:4px}
.np-find-none p{margin:0 0 8px}
.np-find-sim{display:flex;width:100%;justify-content:space-between;gap:10px;margin-top:6px;padding:11px 13px;border:1px solid #e3c7bd;border-radius:11px;background:#fff;color:#33435f;font-size:12.5px;text-align:left;cursor:pointer}
.np-find-card{padding:18px;border:1px solid #dde6f6;border-radius:16px;background:#f8faff;margin-bottom:10px}
.np-find-who{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.np-find-avatar{flex:none;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:linear-gradient(145deg,#062B72,#0D3990);color:#EDBB4A;font-size:17px;font-weight:800}
.np-find-who>div{flex:1;min-width:0}
.np-find-who b{display:block;font-size:16px;color:#062B72}
.np-find-who small{display:block;font-size:12px;color:#64748B;word-break:break-all}
.np-find-pill{flex:none;padding:5px 10px;border-radius:20px;background:#fff5df;color:#91610b;font-size:10.5px;font-weight:800}
.np-find-pill.ok{background:#E5F6EA;color:#14532D}
.np-find-pill.no{background:#fde8e6;color:#963f24}
.np-find-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:16px 0 4px}
.np-find-grid small{display:block;font-size:10.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:#64748B}
.np-find-grid b{display:block;margin-top:2px;font-size:14px;color:#062B72;word-break:break-all}
.np-find-record{width:100%;min-height:52px;margin-top:14px;border:0;border-radius:13px;background:linear-gradient(135deg,#C89021,#EDBB4A);color:#062B72;font-size:15px;font-weight:800;cursor:pointer;box-shadow:0 8px 18px rgba(200,144,33,.3)}
.np-find-record:disabled{opacity:.6;cursor:progress}
.np-find-help{margin:8px 0 0;font-size:12px;line-height:1.45;color:#64748B}
.np-find-done{margin:14px 0 0;padding:11px 13px;border-radius:12px;background:#E5F6EA;color:#14532D;font-size:13px;line-height:1.5}
.np-find-warn{margin:14px 0 0;padding:11px 13px;border-radius:12px;background:#fff5df;color:#7a4f00;font-size:13px;line-height:1.5}
@media(max-width:560px){.np-find{padding:18px 16px;border-radius:18px}.np-find-grid{grid-template-columns:1fr}}
`;document.head.appendChild(st)})();
/* NOWPAY — member payment instructions and auditable payment journey submissions.
   This module records a member's declared payment intent; it does not process or verify a bank transfer. */
let nowPayKind='',nowPayAmount='',nowPayJourney=null,nowPayBank=null,nowPayRows=[],nowPayBusy=false,nowPayLoaded=false,nowPayError='',nowPayNetwork='',nowPayCopied=false,nowPayBankChanged=false,nowPayStage='network',nowPayTxnDraft='',nowPayTxnBusy=false,nowPayTxnMsg='',nowPayWelcomeBack=false,nowPayFindQuery='',nowPayFind=null,nowPayFindBusy=false;
const NOWPAY_TYPES={subscription:{label:'Subscribe',type:'subscription',hint:'Annual membership subscription'},saving:{label:'Save',type:'saving',hint:'Your savings contribution'},fine:{label:'Pay Fine',type:'fine',hint:'Payment of an Ezervest fine'}};
const nowPayOfficer=()=>!!(me&&((me.role==='cfo'&&me.status==='active')||(me.role==='admin'&&U&&(U.email||'').toLowerCase()===ADMIN&&U.emailVerified===true)));
const nowPayDate=v=>v&&v.toDate?v.toDate().toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'}):'Just submitted';
/* Live bank details: when the CFO or Administrator saves a new bank or account number, every open NowPay page updates at once
   (no reload needed). The member must copy the new number again, so the "copied" tick is cleared and a notice is shown. */
const npBankSame=(a,b)=>!!a===!!b&&['bankName','accountName','accountNumber','branch','instructions'].every(k=>String((a&&a[k])||'')===String((b&&b[k])||''));
function nowPayApplyBank(data){
 if(npBankSame(nowPayBank,data))return false;
 const hadBank=!!nowPayBank;
 nowPayBank=data;nowPayCopied=false;
 nowPayBankChanged=hadBank&&nowPayStage==='instructions'&&!nowPayOfficer();
 if(tab==='nowpay')render();
 return true;
}
function nowPayWatchBank(){
 if(!U||!db||window.__npBankWatch===U.uid)return;
 try{if(window.__npBankOff)window.__npBankOff()}catch(e){}
 window.__npBankWatch=U.uid;
 try{window.__npBankOff=db.collection('nowPaySettings').doc('bankAccount').onSnapshot(
  s=>{if(s.metadata&&s.metadata.hasPendingWrites)return;nowPayApplyBank(s.exists?s.data():null)},
  e=>{console.warn('NowPay bank watch stopped:',e&&e.code||e);window.__npBankWatch=null})}
 catch(e){window.__npBankWatch=null}
}
const nowPayLoad=async()=>{
 if(nowPayLoaded||nowPayBusy)return;nowPayBusy=true;nowPayError='';
 try{
  const [bs,rs]=await Promise.all([
   db.collection('nowPaySettings').doc('bankAccount').get(),
   nowPayOfficer()?db.collection('nowPayJourneys').get():db.collection('nowPayJourneys').where('uid','==',U.uid).get()
  ]);
  nowPayBank=bs.exists?bs.data():null;
  nowPayRows=rs.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>{const x=a.createdAt&&a.createdAt.toMillis?a.createdAt.toMillis():0,y=b.createdAt&&b.createdAt.toMillis?b.createdAt.toMillis():0;return y-x});nowPayBackfillClaims(nowPayRows);
  nowPayLoaded=true;
  await nowPayReconcile(nowPayRows);
 }catch(e){console.warn('NowPay records could not be loaded:',e);nowPayLoaded=true;nowPayError='Some NowPay information could not be loaded. Check your connection and try again.';}
 finally{nowPayBusy=false;if(tab==='nowpay')render();}
};
function nowPayHomeCard(){return `<button type="button" class="np-home-card" onclick="goTab('nowpay')" aria-label="Open NowPay"><span>NowPay</span></button>`}
function nowPaySelectNetwork(network){if(!['mtn','airtel'].includes(network))return;nowPayNetwork=network;nowPayCopied=false;nowPayBankChanged=false;nowPayJourney=null;nowPayStage='instructions';render();jumpTop()}
function nowPayCopyAccount(){const account=String(((_o)=>_o==null?void 0:_o.accountNumber)(nowPayBank)||'').trim();if(!account){alert('The bank account number has not been configured by the CFO or Administrator.');return;}const markCopied=()=>{nowPayCopied=true;render();};if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(account).then(markCopied).catch(()=>{const box=$('npAccountCopyValue');if(box){box.focus();box.select();}alert('Your browser blocked automatic copying. Please press and hold the highlighted account number to copy it, then continue.');nowPayCopied=true;render();setTimeout(()=>{const b=$('npAccountCopyValue');if(b){b.focus();b.select();}},0);});}else{const box=$('npAccountCopyValue');if(box){box.focus();box.select();}alert('Your browser blocked automatic copying. Please press and hold the highlighted account number to copy it, then continue.');nowPayCopied=true;render();setTimeout(()=>{const b=$('npAccountCopyValue');if(b){b.focus();b.select();}},0);}}
function nowPayConfirmCopied(){if(!((_o)=>_o==null?void 0:_o.accountNumber)(nowPayBank))return;nowPayCopied=true;render()}
function nowPayBack(){nowPayNetwork='';nowPayCopied=false;nowPayBankChanged=false;nowPayJourney=null;nowPayWelcomeBack=false;nowPayTxnMsg='';nowPayStage='network';render();jumpTop()}
function nowPaySetKind(k){if(!NOWPAY_TYPES[k])return;const i=$('nowPayAmount');if(i)nowPayAmount=i.value;nowPayKind=k;render()}
function nowPayPage(){
 nowPayWatchBank();if(!nowPayLoaded&&!nowPayBusy)setTimeout(nowPayLoad,0);
 const officer=nowPayOfficer(),items=Object.entries(NOWPAY_TYPES),
 bank=nowPayBank,
 bankHtml=bank?`<section class="np-bank-card"><div class="np-section-head"><div><span class="np-eyebrow">PAYMENT DESTINATION</span><h3>Bank Account</h3></div><span class="np-secure">Bank details</span></div><div class="np-bank-grid"><div><small>Bank</small><b>${esc(bank.bankName||'—')}</b></div><div><small>Account name</small><b>${esc(bank.accountName||'—')}</b></div><div><small>Account number</small><b>${esc(bank.accountNumber||'—')}</b></div><div><small>Branch</small><b>${esc(bank.branch||'—')}</b></div></div>${bank.instructions?`<p class="np-instructions">${esc(bank.instructions)}</p>`:''}<p class="np-reminder">Use your member name and payment category as the transfer reference. Keep your bank confirmation for your records. Your payment remains pending until it is checked and recorded by Ezervest.</p></section>`:`<section class="np-empty"><b>Bank details are not available yet.</b><p>The CFO or Administrator must add the approved bank account before members can proceed.</p></section>`,
 history=nowPayJourneyHtml();
 const npLogo={mtn:`<svg viewBox="0 0 72 72" width="44" height="44" role="img" aria-label="MTN logo"><ellipse cx="36" cy="36" rx="33" ry="21" fill="#FFCC00"/><text x="36" y="43.5" text-anchor="middle" font-family="Arial Black,Arial,Helvetica,sans-serif" font-weight="900" font-size="21" fill="#0b0b0b" letter-spacing="-.5">MTN</text></svg>`,airtel:`<svg viewBox="0 0 72 72" width="44" height="44" role="img" aria-label="Airtel logo"><rect x="3" y="14" width="66" height="44" rx="12" fill="#E40000"/><text x="36" y="43" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="21" fill="#fff" letter-spacing="-.6">airtel</text></svg>`},
 networkScreen=`<section class="np-intro np-intro-net"><div class="np-top"><span class="np-eyebrow">NowPay</span><span class="np-step">Step 1 of 2</span></div><h1>Choose your network</h1><div class="np-progress" aria-hidden="true"><i class="on"></i><i></i></div><p>Select the mobile money network you will use to make your bank transfer.</p></section><h2 class="np-from">Pay from</h2><div class="np-network-grid np-net-grid np-net-row"><button type="button" class="np-network-card np-network-mtn np-net" onclick="nowPaySelectNetwork('mtn')" aria-label="Pay using MTN Mobile Money"><span class="np-net-logo">${npLogo.mtn}<img src="icons/net-mtn.png" alt="" hidden onload="this.hidden=false;this.previousElementSibling&&this.previousElementSibling.remove()" onerror="this.remove()"></span><span class="np-net-name">MTN Mobile Money</span></button><button type="button" class="np-network-card np-network-airtel np-net" onclick="nowPaySelectNetwork('airtel')" aria-label="Pay using Airtel Money"><span class="np-net-logo">${npLogo.airtel}<img src="icons/net-airtel.png" alt="" hidden onload="this.hidden=false;this.previousElementSibling&&this.previousElementSibling.remove()" onerror="this.remove()"></span><span class="np-net-name">Airtel Money</span></button></div>`;
 const instructionScreen=nowPayStage==='instructions'?`<section class="np-instruction-card np-ins np-ins4 np-ins-${nowPayNetwork}"><div class="np-ins-top"><span class="np-step">Step 2 of 2</span><div class="np-progress" aria-hidden="true"><i class="on"></i><i class="on"></i></div></div><div class="np-ins-hero"><span class="np-ins-logo">${npLogo[nowPayNetwork]||''}</span><div class="np-ins-titles"><span class="np-eyebrow">${nowPayNetwork==='mtn'?'MTN MOBILE MONEY':'AIRTEL MONEY'}</span><h2>${nowPayNetwork==='mtn'?'MTN bank transfer':'Airtel bank transfer'}</h2></div></div><p class="np-ins-lead">Follow the four steps below to pay Ezervest from your mobile money wallet by bank transfer.</p><div class="np-ins-block"><span class="np-ins-num">1</span><div class="np-ins-body"><h4 class="np-ins-title">What are you paying for?</h4><div class="np-copy-account np-pay-for"><div class="np-cat-row" role="group" aria-label="Payment category">${Object.entries(NOWPAY_TYPES).map(([k,v])=>`<button type="button" class="np-cat${nowPayKind===k?' on':''}" aria-pressed="${nowPayKind===k}" onclick="nowPaySetKind('${k}')"><b>${v.label}</b><small>${v.hint}</small></button>`).join('')}</div><div class="np-amount-input"><span>UGX</span><input id="nowPayAmount" type="number" min="1" max="1000000000" step="1" inputmode="numeric" placeholder="Amount in UGX" value="${esc(nowPayAmount)}" oninput="nowPayAmount=this.value" aria-label="Amount in UGX"></div></div></div></div><div class="np-ins-block"><span class="np-ins-num">2</span><div class="np-ins-body"><h4 class="np-ins-title">Copy the bank account number</h4><div class="np-copy-warning"><span class="np-warning-icon" aria-hidden="true">!</span><div><b>Do this before you leave this screen</b><p>Copy and keep the number, then open your mobile money menu.</p></div></div>${bank?`<div class="np-copy-account"><div><small>${esc(String(bank.bankName||'Bank').toUpperCase())} ACCOUNT NUMBER</small><input id="npAccountCopyValue" value="${esc(bank.accountNumber||'')}" readonly aria-label="Bank account number">${bank.accountName?`<span class="np-acct-meta">${esc(bank.accountName)}${bank.branch?' · '+esc(bank.branch):''}</span>`:''}</div><button type="button" class="np-copy-button" onclick="nowPayCopyAccount()">Copy number</button></div>${nowPayBankChanged?`<p class="np-bank-updated" role="status">The bank account details were just updated. Please copy the new number.</p>`:''}${nowPayCopied?`<p class="np-copied-note" role="status">✓ Account number copied</p>`:''}`:`<div class="np-empty"><b>Bank account not configured</b><p>The CFO or Administrator must add the approved bank account before members can continue.</p></div>`}</div></div><div class="np-ins-block"><span class="np-ins-num">3</span><div class="np-ins-body"><h4 class="np-ins-title">Open the menu on your phone</h4><a class="np-ussd-code np-ussd-dial np-pay-dial" href="tel:${(nowPayNetwork==='mtn'?'*165*6*1*2*2#':'*185*7*1*7*2#').replace('#','%23')}" onclick="nowPayPay(event,this)" aria-label="Pay: record this payment and open the USSD menu sequence in your phone dialer"><strong>Pay</strong></a><p id="npPayError" class="np-inline-note" role="alert" style="display:none"></p>${nowPayJourney?`<p class="np-success-note" role="status">✓ Recorded as <b>${esc(((_o)=>_o==null?void 0:_o.label)(NOWPAY_TYPES[nowPayJourney.category])||nowPayJourney.category)}</b> · ${NF(nowPayJourney.amount)}. It stays <b>pending</b> until the CFO sees the money in the bank and confirms it. Only then will it show as confirmed in your statement. After you pay, paste the Transaction ID from your phone message in step 4.</p>`:''}</div></div>${nowPayTxnBlock(4)}<div class="np-ins-actions"><p class="np-usdd-note">The code is a menu sequence for guidance. Your mobile network may require you to select each menu option manually.</p></div></section>`:'';
 const bankAdmin=officer?`<section class="np-admin-card"><div class="np-section-head"><div><span class="np-eyebrow">FINANCE CONTROL</span><h3>Bank account details</h3><p>Manage the account members see when they tap Pay.</p></div><span class="np-admin-badge">${me.role==='cfo'?'CFO':'Administrator'}</span></div><form class="np-bank-form" onsubmit="nowPaySaveBank(event)"><label>Bank name<input id="npBankName" maxlength="100" required value="${esc(((_o)=>_o==null?void 0:_o.bankName)(bank)||'')}"></label><label>Account name<input id="npAccountName" maxlength="120" required value="${esc(((_o)=>_o==null?void 0:_o.accountName)(bank)||'')}"></label><label>Account number<input id="npAccountNumber" maxlength="50" required value="${esc(((_o)=>_o==null?void 0:_o.accountNumber)(bank)||'')}"></label><label>Branch (optional)<input id="npBranch" maxlength="100" value="${esc(((_o)=>_o==null?void 0:_o.branch)(bank)||'')}"></label><label class="np-full">Payment instructions (optional)<textarea id="npInstructions" maxlength="500" rows="3">${esc(((_o)=>_o==null?void 0:_o.instructions)(bank)||'')}</textarea></label><div class="np-full np-form-actions"><button type="submit" class="np-save-button" ${nowPayBusy?'disabled':''}>Save bank details</button><span id="npBankMessage" role="status"></span></div></form></section>`:'';
 nowPayIndex();
 const onNet=!(nowPayStage==='instructions')&&!(nowPayStage==='txn'&&nowPayJourney);
 return `<div class="np-page">${nowPaySearchCard()}${nowPayError?`<div class="np-alert">${esc(nowPayError)} <button type="button" onclick="nowPayLoaded=false;nowPayLoad()">Retry</button></div>`:''}${nowPayBusy&&!nowPayLoaded?'<div class="np-loading">Loading NowPay…</div>':''}${onNet?nowPayOpenBanner():''}${(nowPayStage==='txn'&&nowPayJourney)?nowPayTxnScreen():(nowPayStage==='instructions'?instructionScreen:networkScreen)}${bankAdmin}${bankHistoryCard()}${history}</div>`;
}
function nowPayShowError(m){const e=$('npPayError');if(e){e.textContent=m;e.style.display=m?'block':'none'}else if(m)alert(m)}
/* Pay button: records the member's declared payment as PENDING (never confirmed), then opens the phone dialer.
   Nothing counts as paid until the CFO confirms the money in the bank (see NOWPAY <-> CFO RECONCILIATION below). */
async function nowPayPay(ev,el){
 ev.preventDefault();
 const dial=el.getAttribute('href'),input=$('nowPayAmount'),amount=Number(input&&input.value);
 nowPayShowError('');
 if(!NOWPAY_TYPES[nowPayKind]){nowPayShowError('Choose Subscribe, Save or Pay Fine first.');return;}
 if(!Number.isSafeInteger(amount)||amount<=0||amount>1000000000){nowPayShowError('Enter the amount you are paying, in whole UGX.');if(input)input.focus();return;}
 if(!nowPayBank){nowPayShowError('The approved bank account has not been configured yet.');return;}
 /* Reminder first: the member must know to come back and paste the Transaction ID before leaving for the dialer. */
 nowPayRemind(()=>nowPayProceed(dial,amount));
}
function nowPayRemind(onOk){
 if(document.getElementById('npRemind'))return;
 const o=document.createElement('div');o.id='npRemind';o.className='np-remind';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','npRemindTitle');
 o.innerHTML='<div class="np-remind-box"><span class="np-remind-icon" aria-hidden="true">!</span><h3 id="npRemindTitle">Before you pay</h3><p>When your payment goes through, your phone will send you a message that contains a <b>Transaction ID</b>.</p><p><b>Come back to this page</b>, copy that ID and paste it in the <b>Transaction ID</b> box just below the Pay button. The CFO cannot match your payment to you without it.</p><button type="button" class="np-remind-go" id="npRemindGo">I understand, continue to pay</button><button type="button" class="np-remind-cancel" id="npRemindNo">Cancel</button></div>';
 document.body.appendChild(o);
 const close=()=>{document.removeEventListener('keydown',esc2);o.remove()},esc2=e=>{if(e.key==='Escape')close()};
 document.addEventListener('keydown',esc2);
 $('npRemindGo').onclick=()=>{close();onOk()};
 $('npRemindNo').onclick=close;
 o.addEventListener('click',e=>{if(e.target===o)close()});
 $('npRemindGo').focus();
}
/* Records the declared payment as PENDING (never confirmed), then opens the phone dialer. */
async function nowPayProceed(dial,amount){
 if(nowPayJourney&&!nowPayJourney.transactionId&&nowPayJourney.category===nowPayKind&&nowPayJourney.amount===amount){window.location.href=dial;return;}
 if(nowPayBusy)return;nowPayBusy=true;
 try{
  const record={uid:U.uid,memberName:me.name,memberEmail:U.email||'',category:nowPayKind,amount,currency:'UGX',status:'awaiting_bank_payment',createdAt:TS(),bankDetailsSnapshot:{bankName:nowPayBank.bankName||'',accountName:nowPayBank.accountName||'',accountNumber:nowPayBank.accountNumber||'',branch:nowPayBank.branch||'',instructions:nowPayBank.instructions||''}};
  const ref=await db.collection('nowPayJourneys').add(record);nowPayJourney={id:ref.id,...record};nowPayAmount=String(amount);nowPayTxnDraft='';nowPayTxnMsg='';nowPayWelcomeBack=false;nowPayRows.unshift(nowPayJourney);nowPayBusy=false;render();
  window.location.href=dial;
 }catch(e){console.error('NowPay journey submission failed:',e);nowPayBusy=false;nowPayShowError(e.code==='permission-denied'?'The payment was not accepted. Reload the page to get the latest bank details, then try again.':'Could not record your payment. Check your connection and tap Pay again.');}
}

/* ---- MEMBER: transaction ID from the mobile money / mobile banking message ---- */
/* Takes whatever the member pasted (a bare ID, "Transaction ID: XYZ", or a whole message) and returns the ID in capitals with no spaces. */
const nowPayNormTxn=v=>{const raw=String(v||'').trim(),m=raw.match(/(?:^|[^A-Za-z0-9])(?:financial\s*transaction\s*id|transaction\s*id|trans\.?\s*id|txn\s*id|tid|ref(?:erence)?(?:\s*(?:no|number|id))?)(?![A-Za-z0-9])\s*[:#=\-]?\s*([A-Za-z0-9][A-Za-z0-9._-]{4,39})/i);return (m?m[1]:raw).replace(/\s+/g,'').replace(/[._-]+$/,'').toUpperCase()};
const nowPayTxnKey=t=>String(t||'').replace(/[._-]/g,'');
const nowPayTxnValid=t=>/^[A-Z0-9._-]{6,40}$/.test(t)&&nowPayTxnKey(t).length>=6;
const nowPayCatName=c=>LB[c]||c||'Payment';
function nowPayTxnShow(m){nowPayTxnMsg=m||'';const e=$('npTxnMsg');if(e){e.textContent=nowPayTxnMsg;e.style.display=nowPayTxnMsg?'block':'none'}}
function nowPayTxnBlock(num){
 const j=nowPayJourney,saved=!!(j&&j.transactionId),locked=!j,alert1=nowPayWelcomeBack&&!saved;
 return `<div class="np-ins-block" id="npTxnBlock"><span class="np-ins-num">${num}</span><div class="np-ins-body"><h4 class="np-ins-title">Add your Transaction ID</h4><div class="np-txn${alert1?' np-txn-alert':''}"><small>FROM THE MESSAGE YOUR PHONE SENT</small>${alert1?'<p class="np-txn-back" role="status">Welcome back. Copy the Transaction ID from your payment message and paste it below.</p>':''}${saved?`<div class="np-txn-saved"><b>${esc(j.transactionId)}</b><span>✓ Saved</span></div><p class="np-success-note" role="status">Your Transaction ID is saved. The CFO will use it to match the money in the bank to your payment.</p>`:`<div class="np-txn-row"><input id="nowPayTxn" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Paste Transaction ID" value="${esc(nowPayTxnDraft)}" oninput="nowPayTxnDraft=this.value" onkeydown="if(event.key==='Enter'){event.preventDefault();nowPaySaveTxn()}" ${locked?'disabled':''} aria-label="Transaction ID"><button type="button" class="np-paste-btn" onclick="nowPayPasteTxn()" ${locked?'disabled':''}>Paste</button></div><button type="button" class="np-txn-save" onclick="nowPaySaveTxn()" ${locked||nowPayTxnBusy?'disabled':''}>${nowPayTxnBusy?'Saving…':'Submit Transaction ID'}</button>`}${locked?'<p class="np-txn-hint">Tap <b>Pay</b> first. When you have paid, come back here and paste the ID from your phone message.</p>':''}<p id="npTxnMsg" class="np-txn-msg" role="alert" style="display:${nowPayTxnMsg?'block':'none'}">${esc(nowPayTxnMsg)}</p></div></div></div>`;
}
function nowPayTxnScreen(){
 const j=nowPayJourney;if(!j)return '';
 return `<section class="np-instruction-card np-ins"><div class="np-ins-head"><div><span class="np-eyebrow">TRANSACTION ID</span><h2>Add your Transaction ID</h2></div></div><p class="np-ins-lead">${esc(nowPayCatName(j.category))} payment of <b>${NF(j.amount)}</b>, submitted ${nowPayDate(j.createdAt)}. Copy the Transaction ID from the message your phone sent after you paid, then paste it below.</p>${nowPayTxnBlock(1)}</section>`;
}
async function nowPayPasteTxn(){
 try{const t=await navigator.clipboard.readText(),i=$('nowPayTxn');if(i){i.value=String(t||'').trim();nowPayTxnDraft=i.value;i.focus()}nowPayTxnShow('')}
 catch(e){nowPayTxnShow('Your browser did not allow automatic pasting. Press and hold inside the box, then choose Paste.');const i=$('nowPayTxn');if(i)i.focus()}
}
async function nowPaySaveTxn(){
 const j=nowPayJourney;if(!j||j.transactionId||nowPayTxnBusy)return;
 const i=$('nowPayTxn'),id=nowPayNormTxn(i?i.value:nowPayTxnDraft);
 if(!id){nowPayTxnShow('Paste the Transaction ID from your payment message.');return}
 if(!nowPayTxnValid(id)){nowPayTxnShow('That does not look like a Transaction ID. Use 6 to 40 letters or numbers, exactly as written in your payment message.');return}
 if(!confirm('Submit this Transaction ID?\n\n'+id+'\n\nCheck that it matches your payment message exactly. You will not be able to change it afterwards.'))return;
 nowPayTxnBusy=true;nowPayTxnShow('');
 try{
  const b=db.batch();
  b.set(db.collection('nowPayTxnIds').doc(nowPayTxnKey(id)),{uid:U.uid,journeyId:j.id,transactionId:nowPayTxnKey(id),createdAt:TS()});
  b.update(db.collection('nowPayJourneys').doc(j.id),{transactionId:id,transactionIdAt:TS()});
  await b.commit();
  j.transactionId=id;const row=nowPayRows.find(r=>r.id===j.id);if(row)row.transactionId=id;
  nowPayTxnDraft='';nowPayTxnMsg='';nowPayWelcomeBack=false;nowPayTxnBusy=false;render();
 }catch(e){
  console.error('NowPay transaction ID save failed:',e);nowPayTxnBusy=false;
  nowPayTxnMsg=e&&e.code==='permission-denied'?'This Transaction ID was not accepted. It may already have been submitted for another payment. Check the ID in your message, and contact the CFO if it is correct.':'Could not save the Transaction ID. Check your connection and try again.';
  render();
 }
}
function nowPayAddId(id){
 const r=nowPayRows.find(x=>x.id===id&&x.uid===U.uid);if(!r||r.transactionId)return;
 nowPayJourney=r;nowPayKind=r.category;nowPayAmount=String(r.amount);nowPayTxnDraft='';nowPayTxnMsg='';nowPayWelcomeBack=false;nowPayStage='txn';render();jumpTop();
}
function nowPayOpenRows(){
 return nowPayRows.filter(r=>r.uid===U.uid&&!r.transactionId&&(()=>{const e=nowPayEntries[nowPayEntryId(r.id)];return !e||e.status==='pending'})());
}
function nowPayOpenBanner(){
 const o=nowPayOpenRows();if(!o.length)return '';
 return `<section class="np-open-banner" role="status"><div><b>${o.length===1?'A payment is waiting for its Transaction ID':o.length+' payments are waiting for their Transaction IDs'}</b><p>Paste the ID from your payment message so the CFO can match your money to you.</p></div><button type="button" onclick="nowPayAddId('${esc(o[0].id)}')">Add ID${o.length>1?' (latest)':''}</button></section>`;
}
function nowPayIdCell(r){
 if(r.transactionId)return `<span class="np-tid">${esc(r.transactionId)}</span>`;
 const e=nowPayEntries[nowPayEntryId(r.id)];
 if(e&&e.status!=='pending')return '—';
 return r.uid===U.uid?`<button type="button" class="np-addid" onclick="nowPayAddId('${esc(r.id)}')">Add ID</button>`:'—';
}
/* When the member returns from the phone dialer / messages, take them straight to the ID box. */
if(!window.__npVis){window.__npVis=1;document.addEventListener('visibilitychange',()=>{
 try{
  if(document.visibilityState!=='visible'||tab!=='nowpay'||!nowPayJourney||nowPayJourney.transactionId||nowPayStage!=='instructions')return;
  nowPayWelcomeBack=true;render();
  setTimeout(()=>{const i=$('nowPayTxn');if(i){i.scrollIntoView({behavior:'smooth',block:'center'});i.focus()}},60);
 }catch(_){}
})}

/* ---- CFO: find the owner of a payment from its transaction ID, then record it ---- */
function nowPaySearchCard(){
 if(!isCfo())return '';
 return `<section class="np-find" id="npFind"><div class="np-find-head"><span class="np-eyebrow">PAYMENT MESSAGE LOOKUP</span><h3>Find who made a payment</h3><p>Paste the Transaction ID from the payment message you received. The portal shows the member who submitted it, so you can record the payment.</p></div><div class="np-find-row"><input id="npFindInput" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Paste Transaction ID" value="${esc(nowPayFindQuery)}" oninput="nowPayFindQuery=this.value" onkeydown="if(event.key==='Enter'){event.preventDefault();nowPayFindRun()}" aria-label="Transaction ID to search"><button type="button" class="np-paste-btn" onclick="nowPayFindPaste()">Paste</button><button type="button" id="npFindBtn" class="np-find-btn" onclick="nowPayFindRun()" ${nowPayFindBusy?'disabled':''}>${nowPayFindBusy?'Searching…':'Search'}</button></div><div id="npFindOut" role="status">${nowPayFindResultHtml()}</div></section>`;
}
function nowPayFindResultHtml(){
 const f=nowPayFind;if(!f)return '';
 if(f.kind==='msg')return `<div class="np-find-none"><p>${esc(f.msg)}</p></div>`;
 if(f.kind==='none')return `<div class="np-find-none"><b>No payment found with ID ${esc(f.q)}</b><p>The member may not have submitted the ID yet, or typed it differently. Do not record this payment until its owner is identified.</p></div>`;
 if(f.kind==='similar')return `<div class="np-find-none"><b>No exact match for ${esc(f.q)}</b><p>These submitted IDs look similar. Compare the spelling with your message:</p>${f.matches.map(j=>`<button type="button" class="np-find-sim" onclick="nowPayFindPick('${esc(j.id)}')"><span class="np-tid">${esc(j.transactionId)}</span><span>${esc(((members[j.uid]||{}).name)||j.memberName||'Member')} · ${NF(j.amount)}</span></button>`).join('')}</div>`;
 if(f.kind==='found')return f.journeys.map(j=>nowPayFoundCard(j,f.entries||{})).join('');
 return '';
}
function nowPayFoundCard(j,entries){
 const e=entries[nowPayEntryId(j.id)],m=members[j.uid]||{},name=m.name||j.memberName||'Member',email=m.email||j.memberEmail||'';
 let pill='Awaiting recording',cls='',action;
 if(e&&e.status==='approved'){pill='Recorded';cls=' ok';action=`<p class="np-find-done">✓ Already recorded in ${esc(name)}'s statement. Nothing more to do.</p>`}
 else if(e&&e.status==='rejected'){return ''}
 else action=`<button type="button" class="np-find-record" onclick="nowPayFindRecord('${esc(j.id)}')">Record this payment</button><p class="np-find-help">Record it only after your payment message shows this same Transaction ID and amount.</p>`;
 return `<article class="np-find-card"><div class="np-find-who"><span class="np-find-avatar" aria-hidden="true">${esc((name.trim()[0]||'?').toUpperCase())}</span><div><b>${esc(name)}</b><small>${esc(email)}</small></div><span class="np-find-pill${cls}">${pill}</span></div><div class="np-find-grid"><div><small>Payment</small><b>${esc(nowPayCatName(j.category))}</b></div><div><small>Amount</small><b>${NF(j.amount)}</b></div><div><small>Transaction ID</small><b class="np-tid">${esc(j.transactionId||'')}</b></div><div><small>Submitted</small><b>${nowPayDate(j.createdAt)}</b></div></div>${action}</article>`;
}
function nowPayFindRefresh(){
 const o=$('npFindOut');if(o)o.innerHTML=nowPayFindResultHtml();
 const b=$('npFindBtn');if(b){b.disabled=nowPayFindBusy;b.textContent=nowPayFindBusy?'Searching…':'Search'}
}
async function nowPayFindPaste(){
 try{const t=await navigator.clipboard.readText(),i=$('npFindInput');if(i){i.value=String(t||'').trim();nowPayFindQuery=i.value;i.focus()}}
 catch(e){nowPayFind={kind:'msg',msg:'Your browser did not allow automatic pasting. Press and hold inside the box, then choose Paste.'};nowPayFindRefresh()}
}
/* Makes sure the pending ledger line exists for each payment found, and reads its current status. */
async function nowPayFindShow(rows,q){
 await nowPayReconcile(rows);
 const entries={};
 for(const j of rows){const s=await db.collection('entries').doc(nowPayEntryId(j.id)).get();if(s.exists)entries[s.id]={id:s.id,...s.data()}}
 /* A rejected payment is not shown to leadership at all (only its owner is told why). */
 const live=rows.filter(j=>{const e=entries[nowPayEntryId(j.id)];return !(e&&e.status==='rejected')});
 nowPayFind=live.length?{kind:'found',journeys:live,entries,q}:{kind:'none',q};
}
async function nowPayFindRun(){
 if(!isCfo()||nowPayFindBusy)return;
 const i=$('npFindInput');if(i)nowPayFindQuery=i.value;
 const id=nowPayNormTxn(nowPayFindQuery);
 if(!id){nowPayFind={kind:'msg',msg:'Paste the Transaction ID from the payment message first.'};nowPayFindRefresh();return}
 nowPayFindQuery=id;if(i)i.value=id;nowPayFindBusy=true;nowPayFind=null;nowPayFindRefresh();
 try{
  const s=await db.collection('nowPayJourneys').where('transactionId','==',id).limit(5).get();
  if(s.docs.length)await nowPayFindShow(s.docs.map(d=>({id:d.id,...d.data()})),id);
  else{
   let matches=[];
   if(id.length>=4){const all=await db.collection('nowPayJourneys').get();matches=all.docs.map(d=>({id:d.id,...d.data()})).filter(j=>j.transactionId&&(nowPayTxnKey(j.transactionId).includes(nowPayTxnKey(id))||nowPayTxnKey(id).includes(nowPayTxnKey(j.transactionId)))).slice(0,5)}
   const keep=[];for(const j of matches){try{const es=await db.collection('entries').doc(nowPayEntryId(j.id)).get();if(es.exists&&es.data().status==='rejected')continue}catch(_){}keep.push(j)}matches=keep;
   nowPayFind=matches.length?{kind:'similar',q:id,matches}:{kind:'none',q:id};
  }
 }catch(e){console.error('NowPay transaction ID search failed:',e);nowPayFind={kind:'msg',msg:'The search could not be completed. Check your connection and try again.'}}
 finally{nowPayFindBusy=false;nowPayFindRefresh()}
}
async function nowPayFindPick(journeyId){
 const f=nowPayFind;const j=f&&f.matches&&f.matches.find(x=>x.id===journeyId);if(!j)return;
 nowPayFindBusy=true;nowPayFindRefresh();
 try{await nowPayFindShow([j],j.transactionId);nowPayFindQuery=j.transactionId;const i=$('npFindInput');if(i)i.value=j.transactionId}
 catch(e){nowPayFind={kind:'msg',msg:'That payment could not be opened. Try again.'}}
 finally{nowPayFindBusy=false;nowPayFindRefresh()}
}
/* Record = confirm the money arrived and approve the member's pending NowPay entry (same approval and audit trail as Review approvals). */
async function nowPayFindRecord(journeyId){
 if(!isCfo())return;
 const f=nowPayFind,j=f&&f.journeys&&f.journeys.find(x=>x.id===journeyId);if(!j)return;
 const eid=nowPayEntryId(j.id),e=f.entries&&f.entries[eid];
 if(!e){alert('This payment could not be prepared for recording. Open Review approvals and try again.');return}
 if(e.status!=='pending'){nowPayFindRefresh();return}
 const name=((members[j.uid]||{}).name)||j.memberName||'this member';
 if(!confirm('Record this payment?\n\nMember: '+name+'\nPayment: '+nowPayCatName(j.category)+'\nAmount: '+NF(j.amount)+'\nTransaction ID: '+j.transactionId+'\n\nRecord it only if your payment message shows this Transaction ID and amount, and the money has reached the company account.'))return;
 try{
  if(!queue.some(x=>x.id===eid))await refresh();
  window.__npSkipConfirm=true;window.__npApproveNote='Recorded using transaction ID '+j.transactionId;
  await rv(eid,'approved');
 }finally{window.__npSkipConfirm=false;window.__npApproveNote=''}
 try{const s=await db.collection('entries').doc(eid).get();if(s.exists)f.entries[eid]={id:s.id,...s.data()}}catch(_){}
 nowPayFindRefresh();
}
async function nowPaySaveBank(e){
 e.preventDefault();if(!nowPayOfficer())return alert('Only the CFO or Administrator can manage bank details.');
 const bankName=$('npBankName').value.trim(),accountName=$('npAccountName').value.trim(),accountNumber=$('npAccountNumber').value.trim(),branch=$('npBranch').value.trim(),instructions=$('npInstructions').value.trim(),msg=$('npBankMessage');
 if(!bankName||!accountName||!accountNumber){msg.textContent='Complete the bank, account name and account number.';return;}
 const btn=e.submitter;if(btn){btn.disabled=true;btn.textContent='Saving…';}
 try{const ref=db.collection('nowPaySettings').doc('bankAccount'),old=(await ref.get()).data()||{},h=db.collection('bankAccountHistory').doc(),b=db.batch();
  b.set(h,{bankName,accountName,accountNumber,previousBankName:old.bankName||'',previousAccountName:old.accountName||'',previousAccountNumber:old.accountNumber||'',changedBy:U.uid,changedAt:TS()});
  b.set(ref,{bankName,accountName,accountNumber,branch,instructions,updatedBy:U.uid,updatedAt:TS(),changeId:h.id});
  await b.commit();await nowPayTellOfficers(accountNumber);nowPayBank={bankName,accountName,accountNumber,branch,instructions};nowPayBankChanged=false;msg.textContent='Bank details saved successfully.';msg.className='np-success';}
 catch(err){console.error('NowPay bank details save failed:',err);msg.textContent='Could not save bank details. Check your permissions and try again.';msg.className='np-error';}
 finally{if(btn){btn.disabled=false;btn.textContent='Save bank details';}}
}

/* NOWPAY <-> CFO RECONCILIATION
   Every member payment journey is mirrored as ONE pending ledger entry in the CFO space (id 'np'+journeyId, so it can never be duplicated).
   The entry stays pending until the CFO confirms the money reached the company bank account and approves it in Review & approvals.
   Approving credits the member's statement; rejecting records that the transfer was not confirmed. Only the CFO can create or approve it. */
let nowPayEntries={};
const nowPayEntryId=id=>'np'+id;
const nowPayIsEntry=e=>!!e&&String(e.id||'').startsWith('np');
function nowPayIndex(){nowPayEntries={};[...queue,...allA,...mine].forEach(e=>{if(nowPayIsEntry(e))nowPayEntries[e.id]=e})}
function nowPayPendingEntries(){return queue.filter(e=>nowPayIsEntry(e)&&e.status==='pending')}
function nowPayStatusCell(r){
 const e=nowPayEntries[nowPayEntryId(r.id)];
 let label=r.transactionId?'Awaiting bank payment':'Not finished · add your Transaction ID',cls='';
 if(e&&e.status==='pending'){label=r.transactionId?'Recorded · awaiting CFO bank confirmation':'Recorded · add your Transaction ID'}
 else if(e&&e.status==='approved'){label='Confirmed in bank · approved';cls=' approved'}
 else if(e&&e.status==='rejected'){label='Not confirmed'+(e.reviewNote?': '+e.reviewNote:'');cls=' rejected'}
 return `<span class="np-status${cls}">${esc(label)}</span>`;
}
function nowPayApprovalCard(){
 if(typeof nowPayIndex==='function')nowPayIndex();
 if(!isCfo())return '';
 const search=nowPaySearchCard(),p=nowPayPendingEntries();if(!p.length)return search;
 const total=p.reduce((a,e)=>a+(Number(e.amount)||0),0),open=p.filter(e=>{const j=nowPayRows.find(r=>nowPayEntryId(r.id)===e.id);return j&&!j.transactionId}).length;
 return search+`<section class="workspace-section"><h3>NowPay payments awaiting your bank confirmation (${p.length})</h3>${open?`<p class="s"><b>${open} of these ${open===1?'has':'have'} no Transaction ID</b>: the member tapped Pay but has not finished. They were recorded by an earlier version; new unfinished payments are no longer added. Confirm them in the bank before approving, or reject them.</p>`:''}<p class="s">${NF(total)} declared by members through NowPay. Check the company bank account first. Approve only what has actually arrived, and reject anything that has not. Approved payments are reconciled to the member's statement.</p><button type="button" class="p" onclick="goTab('off')">Review &amp; approve</button></section>`;
}
async function nowPayReconcile(rows){
 nowPayIndex();
 if(!nowPayOfficer()||!Array.isArray(rows))return;
 let made=0;
 for(const r of rows){
  const eid=nowPayEntryId(r.id);if(nowPayEntries[eid])continue;
  try{
   const ex=await db.collection('entries').doc(eid).get();
   if(ex.exists){nowPayEntries[eid]={id:eid,...ex.data()};continue}
   // A ledger record the CFO deliberately deleted must not be mirrored back in.
   const del=await db.collection('financialAudit').doc('delete_'+eid).get().catch(()=>null);if(del&&del.exists)continue;
   /* A journey is saved the moment a member taps Pay, before any money has moved. Only mirror it into the CFO ledger once the member has finished the flow by submitting the Transaction ID from their payment message. */
   if(!isCfo()||r.status!=='awaiting_bank_payment'||!r.transactionId||!r.uid||!(Number(r.amount)>0)||!['subscription','saving','fine'].includes(r.category))continue;
   const when=r.createdAt&&r.createdAt.toMillis?new Date(r.createdAt.toMillis()+3*3600*1000):new Date(),date=when.toISOString().slice(0,10),
   b=db.batch(),ref=db.collection('entries').doc(eid);
   b.set(ref,{uid:r.uid,type:r.category,date,amount:Number(r.amount),detail:('NowPay '+((NOWPAY_TYPES[r.category]||{}).label||r.category)+' payment declared by member. Verify '+NF(r.amount)+' in the company bank account before approving. Journey '+String(r.id).slice(0,8)).slice(0,300),status:'pending',createdBy:U.uid,createdAt:TS()});
   auditSet(b,'create','create','entries',eid,'NowPay '+r.category+' '+NF(r.amount)+' recorded pending bank confirmation');
   await b.commit();made++;
  }catch(e){console.warn('NowPay record could not be mirrored to the CFO ledger:',r.id,e&&e.code||e)}
 }
 if(made){await refresh();nowPayIndex();if(typeof render==='function')render()}
}
async function nowPayBootSync(){
 if(!isCfo()||window.__npBoot)return;window.__npBoot=1;
 try{const s=await db.collection('nowPayJourneys').get();await nowPayReconcile(s.docs.map(d=>({id:d.id,...d.data()})))}
 catch(e){console.warn('NowPay sync skipped:',e&&e.code||e)}
}

/* ===== PAYMENT JOURNEY (member): approved payments only =====
   Only payments the CFO has approved are part of the journey. Pending payments are summarised in a strip; rejected payments are
   never listed here - the member is sent a notice with the CFO's reason (see rv() in shared.js and nowPayRejectBody below). */
const NPJ_ICON={subscription:'<path d="M3.5 7.5h17v9h-17zM3.5 11h17M7 14.5h3"/>',saving:'<path d="M4 18.5h16M6 15l4-4 3 3 5-6"/><path d="M15 8h3.5v3.5"/>',fine:'<path d="M12 4l8 14H4z"/><path d="M12 10v4M12 16.8v.1"/>'};
const npjIcon=k=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NPJ_ICON[k]||NPJ_ICON.saving}</svg>`;
const npjMs=v=>v&&v.toMillis?v.toMillis():0;
const npjDay=ms=>ms?new Date(ms).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'—';
function nowPayRejectBody(q,reason){
 const label=(NOWPAY_TYPES[q.type]&&NOWPAY_TYPES[q.type].label)||LB[q.type]||'Payment',tail=' This payment will not appear in your Payment Journey. If you did pay, contact the CFO with your Transaction ID.';
 const head='Your NowPay '+label+' payment of '+NF(q.amount)+' could not be confirmed. Reason: ';
 const room=Math.max(20,390-head.length-tail.length);
 return head+String(reason||'').slice(0,room)+'.'+tail;
}
function nowPayJourneyData(){
 nowPayIndex();
 const mineE=nowPayRows.filter(r=>r.uid===U.uid).map(r=>({r,e:nowPayEntries[nowPayEntryId(r.id)]})).filter(x=>x.e&&x.e.uid===U.uid||x.e&&!x.e.uid);
 const ok=mineE.filter(x=>x.e.status==='approved').map(x=>({r:x.r,e:x.e,when:npjMs(x.e.reviewedAt)||npjMs(x.r.createdAt)})).sort((a,b)=>b.when-a.when);
 const pend=mineE.filter(x=>x.e.status==='pending');
 const cut=Date.now()-14*864e5;
 const rej=(typeof notes!=='undefined'&&Array.isArray(notes)?notes:[]).filter(n=>n&&n.title==='NowPay payment not confirmed'&&npjMs(n.createdAt)>cut);
 return {ok,pend,rej};
}
function nowPayJourneyHtml(){
 const {ok,pend,rej}=nowPayJourneyData(),head=(count)=>`<div class="npj-head"><div><span class="npj-eyebrow">PAYMENT JOURNEY</span><h3>Confirmed payments</h3><p>Only payments the CFO has confirmed in the Ezervest bank account appear here.</p></div>${count}</div>`;
 const total=ok.reduce((a,x)=>a+(Number(x.r.amount)||0),0),yr=new Date().getFullYear();
 const yTotal=ok.filter(x=>new Date(x.when).getFullYear()===yr).reduce((a,x)=>a+(Number(x.r.amount)||0),0);
 const attn=rej.length?`<div class="npj-attn" role="alert">${rej.map(n=>`<div><b>Payment not confirmed · ${npjDay(npjMs(n.createdAt))}</b><p>${esc(n.body||'')}</p></div>`).join('')}</div>`:'';
 const pendTotal=pend.reduce((a,x)=>a+(Number(x.r.amount)||0),0);
 const pendHtml=pend.length?`<div class="npj-pend" role="status"><span class="npj-dot"></span><div><b>${pend.length} payment${pend.length===1?'':'s'} awaiting CFO confirmation · ${NF(pendTotal)}</b><small>They join your journey once the CFO sees the money in the bank.</small></div></div>`:'';
 if(!ok.length)return `<section class="npj">${head('')}${attn}${pendHtml}<div class="npj-empty"><b>No confirmed payments yet</b><p>After you pay and the CFO confirms it, the payment appears here with its date and Transaction ID.</p></div></section>`;
 const cats=['subscription','saving','fine'],by=cats.map(k=>{const l=ok.filter(x=>x.r.category===k);return {k,n:l.length,sum:l.reduce((a,x)=>a+(Number(x.r.amount)||0),0)}});
 const tiles=by.map(c=>`<div class="npj-tile npj-${c.k}"><span class="npj-ico">${npjIcon(c.k)}</span><small>${esc(NOWPAY_TYPES[c.k].label==='Save'?'Savings':NOWPAY_TYPES[c.k].label==='Subscribe'?'Subscriptions':'Fines')}</small><b>${NF(c.sum)}</b><span class="npj-bar"><i style="width:${total?Math.round(c.sum*100/total):0}%"></i></span><em>${c.n} payment${c.n===1?'':'s'}</em></div>`).join('');
 const groups={};ok.forEach(x=>{const d=new Date(x.when),k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');(groups[k]=groups[k]||[]).push(x)});
 const tl=Object.keys(groups).sort().reverse().map(k=>{const l=groups[k],m=new Date(l[0].when).toLocaleDateString('en-GB',{month:'long',year:'numeric'}),sub=l.reduce((a,x)=>a+(Number(x.r.amount)||0),0);
  return `<div class="npj-month"><div class="npj-mh"><b>${m}</b><span>${NF(sub)}</span></div>${l.map(x=>`<article class="npj-row"><span class="npj-ico npj-${esc(x.r.category)}">${npjIcon(x.r.category)}</span><div class="npj-main"><b>${esc((NOWPAY_TYPES[x.r.category]||{}).hint||'Payment')}</b><small>Confirmed ${npjDay(x.when)}${x.r.transactionId?' · ID <span class="np-tid">'+esc(x.r.transactionId)+'</span>':''}</small></div><div class="npj-amt"><b>${NF(x.r.amount)}</b><span class="npj-ok">✓ Confirmed</span></div></article>`).join('')}</div>`}).join('');
 return `<section class="npj">${head(`<span class="npj-count">${ok.length} confirmed</span>`)}${attn}<div class="npj-kpis"><div class="npj-kpi main"><small>TOTAL CONFIRMED</small><b>${NF(total)}</b><span>Last payment ${npjDay(ok[0].when)}</span></div><div class="npj-kpi"><small>THIS YEAR (${yr})</small><b>${NF(yTotal)}</b><span>${ok.filter(x=>new Date(x.when).getFullYear()===yr).length} payment(s)</span></div></div><div class="npj-tiles">${tiles}</div>${pendHtml}<div class="npj-list">${tl}</div></section>`;
}
(function(){if(document.getElementById('np-journey-style'))return;const st=document.createElement('style');st.id='np-journey-style';st.textContent=`
.npj{margin:14px 0 28px;border:1px solid #dde6f6;border-radius:22px;background:#fff;box-shadow:0 1px 2px rgba(6,43,114,.05),0 12px 32px rgba(6,43,114,.08);overflow:hidden}
.npj-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:22px 22px 18px;background:linear-gradient(135deg,#041a4a,#0D3990);border-bottom:3px solid #C89021}
.npj-eyebrow{font-size:10.5px;font-weight:700;letter-spacing:.12em;color:rgba(255,255,255,.7)}
#app .npj .npj-head h3{margin:4px 0 4px!important;font-size:21px;font-weight:800;letter-spacing:-.02em;color:#EDBB4A!important;-webkit-text-fill-color:#EDBB4A!important;background:none!important}
.npj-head p{margin:0;font-size:12.5px;line-height:1.5;color:rgba(255,255,255,.8)}
.npj-count{flex:none;padding:6px 12px;border-radius:30px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.2);color:#fff;font-size:12px;font-weight:700}
.npj-kpis{display:grid;grid-template-columns:1.4fr 1fr;gap:12px;padding:18px 18px 6px}
.npj-kpi{padding:16px;border:1px solid #e3eaf8;border-radius:16px;background:#f8faff}
.npj-kpi.main{background:linear-gradient(145deg,#062B72,#0D3990);border-color:#062B72;color:#fff}
.npj-kpi small{display:block;font-size:10px;font-weight:700;letter-spacing:.1em;color:#6b7a92}
.npj-kpi.main small{color:rgba(255,255,255,.72)}
.npj-kpi b{display:block;margin:6px 0 4px;font-size:clamp(19px,5vw,26px);font-weight:800;letter-spacing:-.02em;color:#062B72}
.npj-kpi.main b{color:#EDBB4A}
.npj-kpi span{font-size:12px;color:#6b7a92}.npj-kpi.main span{color:rgba(255,255,255,.8)}
.npj-tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:6px 18px 12px}
.npj-tile{padding:12px;border:1px solid #e3eaf8;border-radius:14px;background:#fff}
.npj-tile small{display:block;margin-top:8px;font-size:11px;font-weight:600;color:#5d6b82}
.npj-tile b{display:block;margin:2px 0 8px;font-size:14px;font-weight:800;color:#062B72;word-break:break-word}
.npj-tile em{display:block;margin-top:6px;font-style:normal;font-size:11px;color:#6b7a92}
.npj-bar{display:block;height:6px;border-radius:6px;background:#e8effc;overflow:hidden}.npj-bar i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#0D3990,#C89021)}
.npj-ico{flex:none;display:grid;place-items:center;width:36px;height:36px;border-radius:11px;background:#e8effc;color:#0D3990}
.npj-ico.npj-saving,.npj-saving>.npj-ico{background:#e6f6ee;color:#157347}.npj-ico.npj-fine,.npj-fine>.npj-ico{background:#fdeeee;color:#b42318}.npj-ico.npj-subscription,.npj-subscription>.npj-ico{background:#fff5df;color:#9a6a0a}
.npj-attn{margin:16px 18px 0;padding:14px 16px;border:1px solid #f3c7c3;border-radius:14px;background:#fff5f4}
.npj-attn div+div{margin-top:10px;padding-top:10px;border-top:1px solid #f3c7c3}
.npj-attn b{display:block;font-size:13.5px;color:#b42318}.npj-attn p{margin:4px 0 0;font-size:12.5px;line-height:1.5;color:#5d3a37}
.npj-pend{display:flex;align-items:center;gap:12px;margin:0 18px 12px;padding:12px 14px;border:1px solid #f1deb0;border-radius:14px;background:#fffaf0}
.npj-pend b{display:block;font-size:13px;color:#7a5200}.npj-pend small{font-size:12px;color:#8a6a1f}
.npj-dot{flex:none;width:10px;height:10px;border-radius:50%;background:#C89021;box-shadow:0 0 0 4px #f6e7bd}
.npj-list{padding:0 18px 18px}
.npj-mh{display:flex;justify-content:space-between;align-items:baseline;margin:14px 0 8px;padding-bottom:6px;border-bottom:1px solid #e3eaf8;font-size:12px;color:#6b7a92}
.npj-mh b{font-size:13px;letter-spacing:.02em;color:#062B72}
.npj-row{display:flex;align-items:center;gap:12px;padding:11px 0;border-bottom:1px solid #f0f4fb}.npj-row:last-child{border-bottom:0}
.npj-main{flex:1;min-width:0}.npj-main b{display:block;font-size:14px;color:#1d2b45}.npj-main small{display:block;margin-top:2px;font-size:12px;color:#6b7a92;word-break:break-word}
.npj-amt{text-align:right}.npj-amt b{display:block;font-size:14.5px;font-weight:800;color:#062B72;white-space:nowrap}
.npj-ok{display:inline-block;margin-top:3px;padding:2px 8px;border-radius:20px;background:#e6f6ee;color:#157347;font-size:10.5px;font-weight:700}
.npj-empty{margin:18px;padding:30px 18px;border:1.5px dashed #cdd9ee;border-radius:16px;background:#f8faff;text-align:center;color:#6b7a92}
.npj-empty b{display:block;margin-bottom:4px;color:#062B72;font-size:15px}.npj-empty p{margin:0;font-size:13px;line-height:1.5}
@media(max-width:560px){.npj-kpis{grid-template-columns:1fr}.npj-tiles{gap:8px}.npj-tile{padding:10px}.npj-tile b{font-size:12.5px}.npj-head{padding:18px}}
`;document.head.appendChild(st)})();

/* NowPay Step 2 clean timeline layout v4 (self-injected) */
(function(){if(document.getElementById('np-modern4-style'))return;const st=document.createElement('style');st.id='np-modern4-style';st.textContent=`
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4{max-width:none;margin:8px 0 36px;padding:22px 18px 26px;border:1px solid #e3eaf7;border-radius:26px;background:#fff;box-shadow:0 1px 2px rgba(6,43,114,.04),0 18px 44px rgba(6,43,114,.10);overflow:visible}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-top{display:flex;align-items:center;justify-content:space-between;gap:14px}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-top .np-step{display:inline-block;margin:0;padding:6px 12px;border-radius:999px;background:#eaf0fc;color:#0D3990;font-size:12px;font-weight:800;letter-spacing:.04em}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-top .np-progress{display:grid;grid-template-columns:1fr 1fr;gap:6px;width:96px;max-width:none;margin:0}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-hero{display:flex;align-items:center;gap:14px;margin:20px 0 6px;text-align:left}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-hero .np-ins-logo{position:static;flex:none;display:grid;place-items:center;width:auto;height:auto;margin:0;border:0;border-radius:0;background:transparent;box-shadow:none}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-hero .np-ins-logo svg{width:54px;height:54px}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-titles{display:grid;gap:4px;min-width:0}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-titles .np-eyebrow{display:block;margin:0;font-size:11.5px;font-weight:800;letter-spacing:.14em;color:#9c6b0b}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4.np-ins-airtel .np-ins-titles .np-eyebrow{color:#c52b38}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-titles h2{margin:0;font-size:clamp(22px,6.4vw,28px);line-height:1.12;font-weight:800;letter-spacing:-.03em;color:#062B72;text-align:left}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-lead{margin:10px 0 24px!important;font-size:14px!important;line-height:1.55;color:#5d6b82!important;text-align:left}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-block{position:relative;display:grid;grid-template-columns:34px minmax(0,1fr);gap:14px;margin:0;padding:0 0 26px;border:0;background:transparent;box-shadow:none}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-block::before{content:"";position:absolute;left:16px;top:38px;bottom:6px;width:2px;border-radius:2px;background:linear-gradient(#dbe5f6,#eef3fc)}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-block:last-of-type::before,#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-block:has(+ .np-ins-actions)::before{display:none}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-num{position:static;display:grid;place-items:center;width:34px;height:34px;margin:0;border-radius:50%;background:linear-gradient(135deg,#062B72,#0D3990);color:#EDBB4A;font-size:15px;font-weight:800;box-shadow:0 4px 10px rgba(6,43,114,.22)}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-body{min-width:0;padding:0}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-title{margin:6px 0 12px;font-size:16px;line-height:1.25;font-weight:800;letter-spacing:-.01em;color:#062B72}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-copy-account.np-pay-for{display:grid;gap:12px;margin:0;padding:0;border:0;background:transparent;box-shadow:none}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-cat-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4 button.np-cat{display:grid!important;align-content:center;justify-items:center;gap:2px;min-height:58px!important;padding:8px 6px!important;border:1.5px solid #dbe5f6!important;border-radius:14px!important;background:#fff!important;color:#062B72!important;box-shadow:none!important;text-align:center;transition:border-color .15s,background .15s}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4 button.np-cat b{font-size:13px;font-weight:800;line-height:1.15}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4 button.np-cat small{font-size:10.5px;line-height:1.2;font-weight:600;color:#7a879b}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4 button.np-cat.on{border-color:#C89021!important;background:#FFF7E3!important;box-shadow:0 0 0 3px rgba(237,187,74,.28)!important}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-amount-input{display:flex;align-items:center;gap:10px;margin:0;padding:4px 16px;border:1.5px solid #dbe5f6;border-radius:14px;background:#f8faff;transition:border-color .15s,box-shadow .15s,background .15s}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-amount-input:focus-within{border-color:#0D3990;background:#fff;box-shadow:0 0 0 4px rgba(13,57,144,.10)}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-amount-input span{flex:none;font-size:13px;font-weight:800;letter-spacing:.06em;color:#7a879b}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-amount-input input{flex:1;min-width:0;height:48px;padding:0;border:0;outline:0;background:transparent;font-size:22px;font-weight:800;letter-spacing:-.01em;color:#062B72}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-copy-warning{display:flex;align-items:flex-start;gap:10px;margin:0 0 12px;padding:11px 13px;border:1px solid #f3dfaa;border-left:1px solid #f3dfaa;border-radius:12px;background:#FFF8E6;box-shadow:none}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-warning-icon{flex:none;display:grid;place-items:center;width:22px;height:22px;margin-top:1px;border-radius:50%;background:#C89021;color:#fff;font-size:13px;font-weight:800}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-copy-warning b{display:block;margin:0 0 2px;font-size:13px;font-weight:800;letter-spacing:0;text-transform:none;color:#7a4e06}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-copy-warning p{margin:0;font-size:12.5px;line-height:1.45;color:#8a6a2a}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-copy-account:not(.np-pay-for){display:grid;gap:14px;margin:0;padding:18px;border:0;border-radius:18px;background:linear-gradient(135deg,#041a4a 0%,#062B72 55%,#0D3990 100%);box-shadow:0 12px 26px rgba(6,43,114,.22)}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-copy-account:not(.np-pay-for) small{font-size:10.5px;font-weight:800;letter-spacing:.14em;color:#EDBB4A}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-copy-account:not(.np-pay-for) input{width:100%;margin-top:6px;padding:0;border:0;outline:0;background:transparent;font-size:clamp(20px,6vw,26px);font-weight:800;letter-spacing:.06em;font-variant-numeric:tabular-nums;color:#fff;-webkit-text-fill-color:#fff}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4 button.np-copy-button{width:100%;min-height:46px!important;padding:0 18px!important;border:0!important;border-radius:12px!important;background:linear-gradient(135deg,#C89021,#EDBB4A)!important;color:#062B72!important;font-size:14px;font-weight:800;box-shadow:none!important}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4 button.np-copy-button.np-copied{background:linear-gradient(135deg,#16794a,#1f9a60)!important;color:#fff!important}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-copied-note{margin:10px 0 0;font-size:13px;font-weight:700;color:#16794a}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 a.np-pay-dial{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;height:56px;min-height:0;aspect-ratio:auto;margin:0;padding:0 22px;border:0;border-radius:16px;background:linear-gradient(135deg,#C89021,#EDBB4A);box-shadow:0 10px 22px rgba(200,144,33,.34);text-decoration:none}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 a.np-pay-dial strong{margin:0;font-size:18px;font-weight:800;letter-spacing:.04em;color:#062B72}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 a.np-pay-dial::after{content:"→";font-size:20px;font-weight:800;color:#062B72}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-inline-note,#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-success-note{margin:12px 0 0;font-size:13px;line-height:1.5}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-txn{display:grid;gap:12px;margin:0;padding:0;border:0;background:transparent;box-shadow:none}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-txn>small{font-size:11px;font-weight:700;letter-spacing:.08em;color:#7a879b}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-txn-row{display:flex;gap:8px}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-txn-row input{height:50px;padding:0 14px;border:1.5px solid #dbe5f6;border-radius:14px;background:#f8faff;font-size:16px}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-txn-row input:focus{outline:0;border-color:#0D3990;background:#fff;box-shadow:0 0 0 4px rgba(13,57,144,.10)}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4 button.np-paste-btn{min-height:50px!important;padding:0 18px!important;border:1.5px solid #dbe5f6!important;border-radius:14px!important;background:#fff!important;color:#0D3990!important;font-weight:800;box-shadow:none!important}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4 button.np-txn-save{width:100%;min-height:52px!important;padding:0 18px!important;border:0!important;border-radius:14px!important;background:linear-gradient(135deg,#062B72,#0D3990)!important;color:#fff!important;font-size:15px;font-weight:800;box-shadow:0 8px 18px rgba(6,43,114,.24)!important}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4 button.np-txn-save:disabled,#app .np-page .np-ins.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4 button.np-paste-btn:disabled{opacity:.5!important}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-txn-hint{margin:0;font-size:12.5px;line-height:1.5;color:#7a879b}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-actions{margin:4px 0 0;padding:16px 0 0;border-top:1px solid #edf1f9}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-usdd-note{margin:0!important;font-size:12px!important;line-height:1.55;text-align:center;color:#7a879b!important}

#app .np-page .np-ins.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4 input{-webkit-appearance:none;appearance:none;box-shadow:none!important;border-radius:0!important}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4 input#nowPayAmount,#app .np-page .np-ins.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4 input#npAccountCopyValue{border:0!important;background:transparent!important;padding:0!important;margin:0!important;min-height:0!important}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4 input#npAccountCopyValue{margin-top:6px!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font-size:clamp(19px,5.6vw,25px)!important;letter-spacing:.05em!important}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4 input#nowPayAmount{height:48px!important;font-size:22px!important;font-weight:800!important;color:#062B72!important}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4 input#nowPayAmount::placeholder{font-size:15px;font-weight:600;color:#9aa6ba}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4 input#nowPayTxn{height:50px!important;padding:0 14px!important;border:1.5px solid #dbe5f6!important;border-radius:14px!important;background:#f8faff!important;font-size:15px!important}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4 input#nowPayTxn::placeholder{font-size:13px;letter-spacing:0;text-transform:none;font-weight:600;color:#9aa6ba}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 a.np-pay-dial{flex-direction:row!important}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 a.np-pay-dial strong{display:inline!important;width:auto!important}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-titles h2{font-size:clamp(20px,5.6vw,26px)}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-cat-row{gap:6px}

#app .np-page .np-ins.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4 button.np-cat{padding:8px 2px!important;min-height:54px!important}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4 button.np-cat b{font-size:12.5px;letter-spacing:-.01em}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4 input#nowPayTxn::placeholder{font-size:12px}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4.np-ins4 button.np-paste-btn{padding:0 14px!important}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-cat-row{margin:0}

/* balanced layout: centred header, equal-width step cards, round Pay button */
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-hero{flex-direction:column;justify-content:center;gap:10px;margin:22px 0 4px;text-align:center}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-hero .np-ins-logo svg{width:64px;height:64px}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-titles{justify-items:center;text-align:center}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-titles h2{text-align:center}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-lead{max-width:420px;margin:10px auto 22px!important;text-align:center}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-block{display:grid;grid-template-columns:34px minmax(0,1fr);column-gap:12px;row-gap:14px;align-items:center;margin:0 0 14px;padding:16px;border:1px solid #e3eaf7;border-radius:20px;background:#f9fbff}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-block::before{display:none!important}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-body{display:contents}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-num{grid-column:1;grid-row:1}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-title{grid-column:2;grid-row:1;margin:0}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-body>:not(.np-ins-title){grid-column:1/-1;min-width:0}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-block:has(.np-pay-dial){justify-items:stretch}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 a.np-pay-dial{flex-direction:column!important;align-items:center;justify-content:center;gap:0;width:104px;height:104px;aspect-ratio:1/1;margin:4px auto 2px;padding:0;border-radius:50%;background:radial-gradient(circle at 32% 26%,#F8DC86 0%,#EDBB4A 42%,#C89021 100%);box-shadow:0 0 0 8px rgba(237,187,74,.22),0 12px 24px rgba(200,144,33,.38)}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 a.np-pay-dial::after{content:none}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 a.np-pay-dial strong{font-size:24px;letter-spacing:.03em}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-inline-note,#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-success-note{text-align:center}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-copy-account:not(.np-pay-for){background:linear-gradient(135deg,#041a4a 0%,#062B72 55%,#0D3990 100%)}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-copy-account:not(.np-pay-for)>div{text-align:center}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-copy-account:not(.np-pay-for) input{text-align:center}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-copied-note{text-align:center}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-txn>small,#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-txn-hint{text-align:center}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-ins-actions{margin-top:8px}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-bank-updated{margin:10px 0 0;padding:9px 12px;border-radius:12px;background:#FFF8E6;border:1px solid #f3dfaa;font-size:13px;font-weight:700;line-height:1.4;text-align:center;color:#7a4e06}
#app .np-page .np-ins.np-ins4.np-ins4.np-ins4 .np-acct-meta{display:block;margin-top:6px;font-size:12.5px;font-weight:600;color:rgba(255,255,255,.72);text-align:center}
@media(min-width:700px){#app .np-page .np-ins.np-ins4.np-ins4.np-ins4{padding:28px 32px 32px}}
`;document.head.appendChild(st)})();
