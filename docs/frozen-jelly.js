(() => {
  if (!globalThis.burgerAdvent?.christmasCompleted()) return;
  const skin = {
    id:'jelly-frozen', food:JELLY, atlas:102, asset:'jelly-frozen.webp',
    name:'Frozen Jelly', rarity:'LEGENDARY', price:0, color:'#a1e8ff',
    note:'Operation Christmas reward. Icy crystals, frosty attacks and a trail of snowflakes.'
  };
  JELLY_SKINS.push(skin);
  SKINS.push(skin);
  function importReward() {
    if (!saved.ownedSkins.includes(skin.id)) {
      saved.ownedSkins.push(skin.id);
      save();
    }
  }
  importReward();
  const refresh = refreshLobby;
  refreshLobby = function(...args) {
    importReward();
    return refresh.apply(this,args);
  };
  const art = new Image();
  skinImages[skin.id] = art;
  art.onload = () => { refreshLobby(); if (playing) draw(); };
  art.src = 'assets/' + skin.asset;
  const frozen = actor => actorSkinDefinition(actor)?.id === skin.id;
  const baseVisuals = jellyVisuals;
  jellyVisuals = actor => frozen(actor) ? {main:'#92d8ff',accent:'#e3fbff',shade:'#346996'} : baseVisuals(actor);
  const oldFighter = fighter;
  fighter = function(actor) {
    if (frozen(actor) && (isFriendlyToPlayer(actor) || !hiddenInBush(actor,player))) {
      const mist = ctx.createRadialGradient(actor.x,actor.y+17,1,actor.x,actor.y+17,44);
      mist.addColorStop(0,'#a4deffaa');
      mist.addColorStop(1,'#a4deff00');
      ctx.save();
      ctx.fillStyle = mist;
      ctx.fillRect(actor.x-44,actor.y-27,88,88);
      const walk = actor.walk || 0;
      for(let i=0;i<4;i++){
        const angle=walk*.38+i*1.72;
        const x=actor.x+Math.cos(angle)*(27+i*3), y=actor.y+17+Math.sin(angle)*13;
        ctx.strokeStyle='#e3f7ff';ctx.lineWidth=1.2;
        for(let branch=0;branch<3;branch++){
          const a=branch*Math.PI/3+angle;
          ctx.beginPath();ctx.moveTo(x-Math.cos(a)*3,y-Math.sin(a)*3);
          ctx.lineTo(x+Math.cos(a)*3,y+Math.sin(a)*3);ctx.stroke();
        }
      }
      ctx.restore();
    }
    return oldFighter(actor);
  };
  refreshLobby();
})();

