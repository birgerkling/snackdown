(() => {
  const walletKey = 'burgerblox:advent:2026';
  const saveKey = 'snackdown-save';
  const table = [
    {weight:25, kind:'red', amount:100},
    {weight:25, kind:'blue', amount:75},
    {weight:25, kind:'green', amount:50},
    {weight:10, kind:'purple', amount:10},
    {weight:10, kind:'core', amount:1},
    {weight:4, kind:'skin', amount:1},
    {weight:1, kind:'snack', amount:1}
  ];
  function generate(random=Math.random) {
    const ownedSkins=new Set(saved.ownedSkins);
    const snacks=foods.map((_,id)=>id).filter(id=>!isSnackUnlocked(id));
    const skins=SKINS.filter(s=>!s.exclusive && !ownedSkins.has(s.id));
    return Array.from({length:5},()=>{
      let roll=random()*100;
      const choice=table.find(entry=>(roll-=entry.weight)<0);
      if(choice.kind==='skin'){
        if(!skins.length)return {kind:'green',amount:50};
        const [skin]=skins.splice(Math.floor(random()*skins.length),1);
        return {kind:'skin',id:skin.id};
      }
      if(choice.kind==='snack'){
        if(!snacks.length)return {kind:'blue',amount:75};
        const [id]=snacks.splice(Math.floor(random()*snacks.length),1);
        return {kind:'snack',id};
      }
      return {kind:choice.kind,amount:choice.amount};
    });
  }
  function apply(rewards){
    return rewards.map(entry=>{
      const {kind,amount,id}=entry;
      if(kind==='blue')addBlueShards(amount);
      else if(kind==='skin'){
        if(!saved.ownedSkins.includes(id))saved.ownedSkins.push(id);
      }else if(kind==='snack'){
        if(!isSnackUnlocked(id))saved.purchasedCharacters.push(id);
      }else if(kind==='core'){
        if(!entry.core){
          const core=createRewardCore();
          if(entry.rarity!=null)core.rarity=entry.rarity;
          return {...entry,core:{...core}};
        }
        const core=entry.core, inv=saved.coreInventory;
        if(!inv.pending.some(c=>c.id===core.id)&&!inv.history.some(c=>c.id===core.id)){
          inv.pending.push({...core});
          inv.serial=Math.max(inv.serial,core.sequence);
        }
      }else saved.shards[kind]=(saved.shards[kind]||0)+amount;
      return entry;
    });
  }
  function syncReceipts(disk){
    for(const [day,rewards] of Object.entries(disk?.julfridAdvent||{})){
      saved.julfridAdvent??={};
      if(saved.julfridAdvent[day])continue;
      saved.julfridAdvent[day]=apply(rewards);
    }
  }
  const baseSave=save;
  save=function(...args){
    try {syncReceipts(JSON.parse(localStorage.getItem(saveKey)));} catch {}
    return baseSave.apply(this,args);
  };
  function describe(entry){
    if(entry.kind==='skin')return SKINS.find(s=>s.id===entry.id)?.name||'Skin';
    if(entry.kind==='snack')return foods[entry.id]?.name||'Snack';
    if(entry.kind==='core')return entry.rarity===4?'1 Legendary Core':'1 Common Core';
    return entry.amount+' '+entry.kind[0].toUpperCase()+entry.kind.slice(1)+' Shards';
  }
  function showMystery(rewards){
    const dialog=document.createElement('dialog');
    dialog.className='advent-mystery';
    dialog.style.cssText='max-width:min(420px,90vw);border:1px solid #e6ba71;border-radius:16px;background:#1f233d;color:#fff4db;padding:24px';
    const title=document.createElement('h2');
    title.textContent='Christmas Mystery Gift';
    const list=document.createElement('ol');
    for(const entry of rewards){
      const item=document.createElement('li');
      item.textContent=describe(entry);
      list.append(item);
    }
    const close=document.createElement('button');
    close.className='cta';
    close.textContent='OK';
    close.onclick=()=>dialog.close();
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    dialog.setAttribute('aria-label',title.textContent);
    dialog.append(title,list,close);
    document.body.append(dialog);
    dialog.showModal();
  }
  let seenMystery=false;
  function collect(){
    try{
      const wallet=JSON.parse(localStorage.getItem(walletKey));
      if(!Array.isArray(wallet?.days))return;
      syncReceipts(JSON.parse(localStorage.getItem(saveKey)));
      saved.julfridAdvent??={};
      let changed=false;
      const grants={
        13:()=>Array.from({length:5},()=>({kind:'core',amount:1})),
        16:()=>[{kind:'green',amount:300}],
        20:()=>[{kind:'purple',amount:100}],
        22:()=>[{kind:'red',amount:500}],
        24:()=>Array.from({length:10},()=>({kind:'core',amount:1,rarity:4}))
      };
      for(const day of [10,13,16,20,22,24]){
        if(!wallet.days.includes(day)||saved.julfridAdvent[day])continue;
        saved.julfridAdvent[day]=apply(day===10?generate():grants[day]());
        changed=true;
      }
      if(changed){save();refreshLobby();}
      if(!seenMystery&&!playing&&saved.julfridAdvent[10]&&(changed||new URLSearchParams(location.search).get('advent')==='10')){
        seenMystery=true;
        showMystery(saved.julfridAdvent[10]);
      }
    }catch{}
  }
  function receive(){
    if(navigator.locks)navigator.locks.request(saveKey+':advent',collect).catch(()=>{});
    else collect();
  }
  addEventListener('pageshow',receive);
  addEventListener('storage',e=>{if(e.key===walletKey&&!document.hidden)receive();});
  receive();
})();

