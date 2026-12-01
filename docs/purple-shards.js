// Purple is an additional rare bonus; normal reward tables stay intact.
function purpleBalance(){saved.shards??={red:0,blue:0,green:0};let n=Number(saved.shards.purple);return saved.shards.purple=Number.isSafeInteger(n)&&n>=0?n:0}
const purpleFresh=initialProgress;initialProgress=function(){let p=purpleFresh();p.shards={...p.shards,purple:0};return p};
function findPurpleShard(source,chance,random=Math.random){purpleBalance();if(random()>=chance)return false;saved.shards.purple++;saved.purpleFinds??=[];saved.purpleFinds.unshift({source,at:Date.now()});saved.purpleFinds=saved.purpleFinds.slice(0,30);save();refreshLobby();toast('+1 PURPLE SHARD · '+source.toUpperCase());return true}
const purpleWallet=shardWalletMarkup;shardWalletMarkup=function(){return purpleWallet()+'<span class="shard-chip purple" title="Purple Shards · exchange at The Bank"><i>◆</i><b>'+purpleBalance()+'</b></span>'};
const PURPLE_EXCHANGE={red:10,blue:8,green:6};
function exchangePurple(kind){if(playing||!Object.hasOwn(PURPLE_EXCHANGE,kind)||purpleBalance()<1)return false;let amount=PURPLE_EXCHANGE[kind];saved.shards.purple--;if(kind==='blue')addBlueShards(amount);else saved.shards[kind]+=amount;save();refreshLobby();theBank();toast('EXCHANGED 1 PURPLE · +'+amount+' '+kind.toUpperCase()+(kind==='blue'&&allSnacksOwned()?' TO SERVING':' SHARDS'));return true}
function theBank(){if(playing)return;modal('<div class="eyebrow">RARE FINDS · YOUR SHARD EXCHANGE</div><h1>THE BANK</h1><div class="bank-balance"><span>◆</span><strong>'+purpleBalance()+'</strong> PURPLE SHARDS</div><p>Exchange one Purple Shard for a reward of your choice.</p><div class="bank-exchanges">'+Object.entries(PURPLE_EXCHANGE).map(([kind,amount])=>'<section class="bank-exchange '+kind+'"><span>◆</span><h2>'+amount+' '+kind.toUpperCase()+'</h2><button class="cta" onclick="exchangePurple(\''+kind+'\')" '+(purpleBalance()<1?'disabled':'')+'>EXCHANGE · 1 PURPLE</button></section>').join('')+'</div><p>Rare bonus finds: Core openings (3%), completed quest claims (2%), Calorie Road claims (1%) and finished matches (1%). Each find gives one Purple Shard.</p>'+(allSnacksOwned()?'<p>Blue shards go to Serving while you own every permanent snack.</p>':'')+'<h2>RECENT FINDS</h2><div class="bank-finds">'+(saved.purpleFinds||[]).slice(0,8).map(f=>'<p>◆ +1 · '+accountEscape(f.source)+'</p>').join('')+'</div>')}
const bankButton=document.createElement('button');bankButton.className='bank-button';bankButton.onclick=theBank;bankButton.setAttribute('aria-label','The Bank · exchange Purple Shards');bankButton.innerHTML='<span>◆</span>THE BANK';document.querySelector('.right-rail').prepend(bankButton);
const purpleRefresh=refreshLobby;refreshLobby=function(...args){purpleBalance();let r=purpleRefresh(...args);wallet.setAttribute('aria-label','Shard balances · red, blue, green and purple');return r};
const purplePress=pressCore;pressCore=function(id,...args){let result=purplePress(id,...args);if(result?.opened&&!result.core.purpleRolled){result.core.purpleRolled=true;result.core.purpleBonus=findPurpleShard('Core opening',.03)?1:0;save()}return result};
const purpleCoreMarkup=coreRewardMarkup;coreRewardMarkup=function(core){return purpleCoreMarkup(core)+(core.purpleBonus?'<p class="purple-bonus">◆ +1 PURPLE SHARD · BONUS FIND!</p>':'')};
const purpleQuest=claimKitchenQuest;claimKitchenQuest=function(...args){let ok=purpleQuest(...args);if(ok)findPurpleShard('Quest reward',.02);return ok};
const purpleRoad=claimCalorieMilestone;claimCalorieMilestone=function(step,...args){let claimed=saved.calorieRoadClaims.includes(step),r=purpleRoad(step,...args);if(!claimed&&saved.calorieRoadClaims.includes(step))findPurpleShard('Calorie Road',.01);return r};
let purpleLeaving=false;
const purpleHome=home;home=function(...args){purpleLeaving=true;try{return purpleHome(...args)}finally{purpleLeaving=false}};
const purpleFinish=finish;finish=function(...args){let eligible=playing&&!practice&&!rankedSession&&!bossSession&&!gamingBossSession,before=saved.matches,r=purpleFinish(...args);if(eligible&&saved.matches===before+1)findPurpleShard('Solo match',.01);return r};
const purpleRanked=completeRankedMatch;completeRankedMatch=function(...args){let before=rankedState().matches,eligible=!!rankedSession&&!purpleLeaving,r=purpleRanked(...args);if(eligible&&rankedState().matches===before+1)findPurpleShard('Ranked match',.01);return r};
const purpleBoss=completeBossFight;completeBossFight=function(...args){let before=saved.matches,r=purpleBoss(...args);if(saved.matches===before+1)findPurpleShard('Boss Fight match',.01);return r};
const purpleGaming=completeGamingBoss;completeGamingBoss=function(...args){let before=saved.matches,r=purpleGaming(...args);if(saved.matches===before+1)findPurpleShard('DJ Pizza attempt',.01);return r};
SNACKDOWN_UPDATES.unshift({date:'December 1, 2026',label:'PURPLE SHARDS',items:[{icon:'◆',title:'The Bank is open',text:'Find rare Purple Shards as bonus rewards, then exchange each one for 10 red, 8 blue or 6 green shards. Visit The Bank above Quests.'}]});
refreshLobby();

// The BurgerBlox calendar lives on the same origin as Snackdown.
const calendarWalletKey = 'burgerblox:advent:2026';
const calendarShardReceipt = 'burgerblox:advent:2026:snackdown:2';

function applyCalendarPurpleShards() {
  try {
    const calendar = JSON.parse(localStorage.getItem(calendarWalletKey));
    if (!calendar?.days?.includes(2) || localStorage.getItem(calendarShardReceipt)) return;
    const persisted = JSON.parse(localStorage.getItem('snackdown-save'));
    if (persisted?.receivedAdventPurple2026) {
      localStorage.setItem(calendarShardReceipt, 'claimed');
      return;
    }
    if (!saved.receivedAdventPurple2026) {
      saved.shards.purple = purpleBalance() + 50;
      saved.receivedAdventPurple2026 = true;
    }
    save();
    if (JSON.parse(localStorage.getItem('snackdown-save'))?.receivedAdventPurple2026) {
      localStorage.setItem(calendarShardReceipt, 'claimed');
      refreshLobby();
      toast('+50 PURPLE SHARDS · BURGERBLOX ADVENT');
    }
  } catch {
    // A blocked or full browser store can be retried on the next visit.
  }
}

function collectCalendarPurpleShards() {
  if (navigator.locks) navigator.locks.request(calendarShardReceipt, applyCalendarPurpleShards).catch(() => {});
  else applyCalendarPurpleShards();
}

addEventListener('pageshow', collectCalendarPurpleShards);
addEventListener('storage', event => {
  if (event.key === calendarWalletKey && !document.hidden) collectCalendarPurpleShards();
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) collectCalendarPurpleShards();
});
collectCalendarPurpleShards();
