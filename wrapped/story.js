const $ = selector => document.querySelector(selector);
const pad = n => String(n).padStart(2,'0');
const parts = [
  {
    title:'從第一行程式，到第一支 API', headline:'Hello World!<br>然後呢？', color:'#ff91bf',
    intro:'Day 1 的程式印完 Hello World!，還多印了一句 YEAH。到了 Day 65，我已經在替使用者系統做登入驗證。',
    rows:[
      [1,5,'第一次編譯','在終端機用 javac 產生 class 檔，再用 java 執行。從整數常值要不要加 L，練到用迴圈逐一讀取陣列元素。'],
      [6,20,'物件的分工','用建構式設定初始狀態，用存取修飾子劃分界線。沿著 super 追父類別的建構流程，再看同一個介面怎麼透過多型呼叫不同實作，最後把單一抽象方法寫成 Lambda。'],
      [21,32,'親手拆開集合','自己寫雙向鏈結串列的 remove，才看見刪除節點時前後指標都要接好。接著比較 ArrayList 與 LinkedList，再一路追到 HashMap、泛型、GC，還用反射讀取自訂註解。'],
      [33,48,'請求進了 Spring','從靜態檔路徑、參數和 Header 開始，釐清容器怎麼管理 Bean、注入依賴，以及 AOP 怎麼把共用行為抽出去。再用 MVC 和 HTTP 狀態碼表達 API 的結果。'],
      [49,62,'把資料存下來','用 JDBC 跑過新增、查詢、更新和刪除，把接請求、做決策、查資料拆成不同層。用 MockitoBean 替換依賴，再寫斷言檢查結果。'],
      [63,65,'使用者系統開張','先畫出註冊流程，再拆解 JWT 的組成與驗證方式。這個練習一路延伸，變成後來部署到雲端的電商系統。']
    ]
  },
  {
    title:'使用者系統長成電商',headline:'本來只想做登入，<br>結果開了間店。',color:'#c3fa49',
    intro:'商品、分類、購物車、訂單接連出現。連一封忘記密碼的信，都讓我回頭學了執行緒和 Kafka。',
    rows:[
      [66,80,'帳號的完整旅程','接續 JWT 驗證，加入 BCrypt、忘記密碼寄信和刪除帳號。不同失敗情境交給 ControllerAdvice 分流，讓前端可以辨識業務狀態。'],
      [81,90,'寄信可以晚一點','從 Thread 和 Runnable 換到 Callable、Future 與執行緒池。看過共享資源的可見性與原子性問題，再把非同步處理帶回寄信流程。'],
      [91,110,'百日里程碑','由序列化進入檔案與位元組串流，親手疊上緩衝層，用 try-with-resources 收尾。第 100 天讀寫文字，接著整理自訂例外、HashSet、方法參照與 Optional。'],
      [111,137,'商品上架','用 JPA 的 Entity 和 Repository 表達商品關聯。分類樹讓 N+1 查詢浮上檯面，分頁、刪除和角色權限又讓我重新思考誰能看見、修改哪些資料。'],
      [138,156,'從購物車到付款','用 CartItem 表示商品和數量，接上綠界與 Webhook。交易回滾和寄信時機牽出一致性問題，於是引入 Kafka，並把 JWT 驗證和權限檢查抽成切面。'],
      [157,171,'回頭讀懂工具','拿 Collectors 練分組、分區、計數與歸約，拆開 Function、Predicate、Supplier、Consumer，再親自實作 Iterable，看看增強型 for 迴圈背後如何取值。']
    ]
  },
  {
    title:'深入 JVM、排程與權限',headline:'當訂單逾時，<br>誰來取消它？',color:'#ffad65',
    intro:'一張沒付款的訂單，把排程、鎖和權限串在一起。這回，輪到背景工作發起操作。',
    rows:[
      [172,180,'物件會複製什麼','從 Enum 的成員物件讀到 Object 的 clone，對照淺複製與深複製。即使 Record 的欄位參照固定，裡面那份可變集合仍可能被共用。'],
      [181,191,'回到 Day 1 的指令','拆開 JDK、JRE 與 JVM，沿著位元組碼追到 HotSpot、JIT、執行期記憶體和 JNI。再用 Callable<Void> 思考背景工作沒有結果值時，型別該怎麼寫。'],
      [192,204,'讓程式更好讀','用 Comparable 定義自然順序，用 Comparator 換排序規則，再把 Deque 當堆疊。比較字串工具後，研究鏈式呼叫、Lombok Builder 與必填欄位檢查。'],
      [205,214,'自己走一遍 MVC','把 Web 專案打包放上 Tomcat，從 Cookie 和 Session 追蹤狀態。用 Servlet 接請求、JSP 與 JSTL 顯示資料，重新看懂 Spring MVC 替我處理了什麼。'],
      [215,226,'排程也會撞車','從原生排程與 Cron 走到 Spring TaskScheduler。定期清理未付款訂單時，分開思考多台機器重複執行任務，以及同一筆訂單同時被修改的問題。'],
      [227,245,'背景工作是誰','整理 FilterChain、JWT、SecurityContext 與方法授權，讓自訂 PermissionEvaluator 判斷權限。排程和非同步工作換了執行緒，身分資訊的傳遞也得重新處理。'],
      [246,254,'買家與賣家的視角','補上購物車增減、取消訂單、通知已讀、分類總目錄和個人頁。切換到管理員與賣家時，先從後台要顯示的資訊反推 DTO。']
    ]
  },
  {
    title:'從考題、麥塊到雲端',headline:'繞了一圈，<br>回到麥塊。',color:'#7fd9ff',
    intro:'當初想學 Java，其中一個原因就是寫 Minecraft 插件。Day 302，我終於帶著前面學過的東西回來了。',
    rows:[
      [255,265,'後台收尾','用 JPQL 算營業額，讓 COALESCE 在 SUM 沒有結果時補零。再用 MapStruct 處理 DTO、Swagger 整理 API，針對超賣情境加入樂觀鎖衝突處理與重試。'],
      [266,301,'31 篇 OCP 練習','從 Foundation、OCA 暖身，到連續 31 篇 OCP 測驗筆記。從值傳遞、萬用字元、模組依賴到 Stream.reduce，反覆區分編譯錯誤和執行結果，最後一篇停在死結。'],
      [302,317,'回到最初的理由','這次選了 Paper。從啟動伺服器、註冊事件，到處理背包介面點擊。把指令拆成樹，為參數和權限訂規則，再讓文字訊息也能互動。'],
      [318,333,'做出清道夫插件','把設定抽到配置檔，試玩 MiniMessage、向量和 Dialog。最後用排程串起清道夫功能，把公告內容也交給設定檔管理。'],
      [334,346,'把環境一起打包','用 Dockerfile 建映像，Compose 管理服務順序、健康檢查與資料卷。先建表再放初始資料，接著用 Redis 快取分類樹，更新分類時清掉舊快取。'],
      [347,359,'Redis 的四份工作','除了快取，還用有期限的 jti 記錄登出、用 ZSet 排熱銷榜，等交易提交才加銷量。限流則把計數與設定期限放進同一段 Lua，避免中途斷掉留下永不過期的鍵。'],
      [360,364,'電商上雲','把環境變數抽到 .env，分開開發與正式環境的連接埠設定。把服務放上 GCP VM，讓 Nginx 反向代理請求，最後實測登入限流能否讀到使用者 IP。'],
      [365,365,'履行年初的約定','出門玩也要背著電腦，終於寫滿一年。回頭看，從寄信學到非同步，從超賣學到鎖。下一年想試試每週做一個小作品，留點時間給自己。']
    ]
  }
];
const slides = [
  {title:'Java Wrapped',color:'#b69afa'},
  {title:'這一年的數字',color:'#ffce48',headline:'365 天，<br>一篇都沒漏。',intro:'從 Day 1 到 Day 365，四部筆記合計留下了 '+days.reduce((n,d)=>n+d.examples,0)+' 個標記為 Java 的程式碼區塊。',lines:parts.map((p,i)=>['Part 0'+(i+1),days.filter(d=>d.part===i+1).length+' 篇 · '+p.title])},
  ...parts,
  {title:'電商專案四部曲',color:'#ff8eac',headline:'一封信，<br>改寫了架構。',intro:'把四次專案結業式放在一起看，最能看出變化的，是那些最早就做過的功能。',lines:[['Day 80','忘記密碼，寄出一封信。'],['Day 156','寄信先移到背景，後來改由 Kafka 傳遞事件。'],['Day 265','驗證從 AOP 走到 Spring Security，排程也得有身分。'],['Day 364','訂單提交後才更新熱銷榜，整套系統跑上 GCP。']]},
  {title:'學習雜談',color:'#c2fb52',headline:'寫筆記，<br>比學習還累。',intro:'「突然發現，最累人的不是學習，是寫筆記🤣」',lines:[['Day 33','寫下來，是怕自己學了又忘。'],['Day 80','做完第一版，反而不知道接下來該學什麼。'],['Day 144','每完成一個功能，就多一個要學的概念。'],['Day 339','終於承認，偶爾也得給自己放個小假。']]},
  ...boards,
  {title:'年度小卡',color:'#ffcd56',headline:'這一年，<br>收進四張唱片。',intro:'一年裡有 146 天在做電商專案，也有 32 天留給了麥塊。挑一張小卡，帶走最想記住的那一段。',cards:true,lines:[]},
  {title:'Day 365 · 年度終曲',headline:'2026 年的我，<br>辛苦啦！',color:'#b69afa',intro:'「好難想像我做到了！」為了守住年初的約定，連出去玩都背著電腦。明天起床，終於可以不用先想今天要學什麼了。',lines:[['Day 1','在終端機印出 Hello World! 和 YEAH。'],['Day 364','電商專案收工，從本機一路走到 GCP。'],['Day 365','365 天、4 部筆記，終於寫下「完結」。'],['下一站','想試試 52 週計畫，每週一件小作品，也想和別人一起開發、把 AI 接進後端。']]}
];
$('#grooves').innerHTML=Array.from({length:54},(_,i)=>`<circle cx="350" cy="320" r="${136+i*2.58}" stroke-width="${i%9===0?1.6:.7}" opacity="${i%9===0?.64:.38}"/>`).join('');
$('#burst').setAttribute('points',Array.from({length:32},(_,i)=>{
 const angle=i*Math.PI/16,r=i%2?71:101;
 return [Math.cos(angle)*r,Math.sin(angle)*r].join(',');
}).join(' '));
const dialog=$('dialog'),panel=$('#panel'),story=$('#story');
const jazz=$('#jazz'),music=$('#music'),volume=$('#volume');
let musicChosen=false;
function updateVolume(){
 jazz.volume=volume.valueAsNumber/100;
 volume.setAttribute('aria-valuetext',volume.value+'%');
}
updateVolume();
volume.oninput=updateVolume;
function syncPlayer(){
 const label=jazz.paused?'播放輕爵士':'暫停輕爵士';
 $('#mix').classList.toggle('playing',!jazz.paused);
 music.title=label;
 music.setAttribute('aria-label',label);
}
jazz.onplay=jazz.onpause=syncPlayer;
async function playJazz(){
 musicChosen=true;
 try{await jazz.play()}
 catch(error){
   syncPlayer();
   if(error.name==='AbortError')return;
   $('output').textContent='音樂暫時無法播放，請點音符重試。';
   $('output').hidden=false;
   setTimeout(()=>$('output').hidden=true,3000);
 }
}
music.onclick=()=>{
 music.focus({preventScroll:true});
 if(jazz.paused)playJazz();
 else jazz.pause();
};
let current=0;
function go(i){
 if(i<0||i>=slides.length)return;
 if(dialog.open)dialog.close();
 if(i>0&&!musicChosen)playJazz();
 current=i;
 const s=slides[i],part=s.rows;
 const end=i===slides.length-1;
 const stat=part?String(part.at(-1)[1]-part[0][0]+1):s.data?String(s.data[0].count):s.cards?'04':end?'365':({1:days.length,6:'04',7:'08'}[i]||'');
 $('#cup').style.display=stat?'none':'';
 $('#stat').firstElementChild.textContent=stat;
 $('#stat').lastElementChild.textContent=stat?(end?'天達成':s.cards?'張小卡':s.data?s.unit+'・榜首':i===6?'結業回顧':i===7?'篇雜談':'篇筆記'):'';
 $('#art .disc circle[fill="#ff73b6"]').style.fill=['','#ae96ff','#ffde52','#ff92bb','#a6e5ff','#cdf758','#ffdf65','#b49aff','#c3fa49','#ffce48','#b69afa','#c3fa49'][i];
 document.body.classList.toggle('inner',i!==0);
 document.body.style.setProperty('--paper',s.color);
 $('#counter').innerHTML=pad(i+1)+' <span>/ '+pad(slides.length)+'</span>';
 $('nav').querySelectorAll('button').forEach((button,j)=>{
   button.classList.toggle('done',j<=i);
   button.setAttribute('aria-current',j===i?'step':'false');
 });
 $('#prev').disabled=!i;
 $('#next').disabled=i===slides.length-1;
 const lines=part?part.map(([a,b,t])=>[a===b?'Day '+a:pad(a)+' – '+pad(b),t]):s.lines;
 story.innerHTML=i?`
 <div class="eyebrow">${part?'PART '+pad(i-1)+'　/　DAY '+part[0][0]+' – '+part.at(-1)[1]:s.title}</div>
 <h2>${s.headline}</h2><p>${s.intro}</p>
 <div class="rows">${(lines||[]).map(([a,b])=>`<div class="row"><strong>${a}</strong>${b}</div>`).join('')}</div>`:
 `<div class="eyebrow">2026 年度學習回顧</div>
 <h1>Java<span class="year">2026</span><br>Wrapped</h1>
 <p>365 天，4 部筆記。<br>從 Hello World 到電商系統上雲。</p>`;
 const cta=document.createElement('button');
 cta.className='cta';
 let label='探索每日筆記',action=()=>archive();
 if(!i){label='<span class="play"></span>開始回顧';action=()=>go(1)}
 else if(part){label='閱讀詳細回顧';action=()=>details(s)}
 else if(s.data){
   populateBoard($('#story .rows'),s,5);
   label='完整排行與統計方式';action=()=>fullBoard(s);
 }else if(s.cards){
   const stack=$('#story .rows');
   stack.className='card-stack';
   cards.forEach((card,j)=>{
     const preview=document.createElement('button');
     preview.setAttribute('aria-label',card[2]+' · 查看小卡');
     preview.append(makeCard(card,j));preview.onclick=gallery;
     stack.append(preview);
   });
   label='收藏年度小卡';action=gallery;
 }else if(end){
   story.insertAdjacentHTML('beforeend','<a class="read-day" href="../?javaDay=365">讀 Day 365 原文 ↗</a>');
   label='重新播放';action=()=>go(0);
 }else if(i===6){
   label='回看專案歷程';action=()=>archive([63,80,90,127,145,150,156,224,245,265,353,363,364],'專案歷程');
 }else if(i===7){label='讀雜談原文';action=diary}
 cta.innerHTML=label+(i?' <svg><use href="#arrow"/></svg>':'');
 cta.onclick=action;
 story.append(cta);
 story.getAnimations().forEach(a=>{a.cancel();a.play()});
 window.scrollTo(0,0);
}
function openPanel(title){
 $('#panelTitle').textContent=title;
 panel.replaceChildren();
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
function choice(label,fn){
 const button=document.createElement('button');
 button.innerHTML=label+'<span class="jump">↗</span>';
 button.onclick=fn;
 panel.append(button);
}
function archive(list=null,title='每日筆記'){
 openPanel(title);
 const search=document.createElement('input');
 search.placeholder='搜尋天數或主題，例如 302、Redis';
 search.type='search';
 search.setAttribute('aria-label','搜尋每日筆記');
 const results=document.createElement('div');
 panel.append(search,results);
 function filter(){
   results.replaceChildren();
   const query=search.value.toLowerCase().trim();
   days.forEach(({part,title,topics},j)=>{
     const day=j+1;
     if(list&&!list.includes(day))return;
     if(query&&(/^\d+$/.test(query)?day!==Number(query):!['day '+day,'day'+day,'part '+part,title,...topics].join(' ').toLowerCase().includes(query)))return;
     const link=document.createElement('a');
     link.href='../?javaDay='+day;
     link.innerHTML='<b>Day '+pad(day)+'</b><span></span><span class="jump">↗</span>';
     link.children[1].textContent=title;
     const small=document.createElement('small');
     small.textContent='Part '+part+(topics.length?' · '+topics.join(' · '):'');
     link.children[1].append(small);
     results.append(link);
   });
   if(!results.childElementCount)results.textContent='找不到符合的筆記，試試其他關鍵字。';
 }
 search.oninput=filter;
 filter();
}
function details(s){
 openPanel(s.title);
 s.rows.forEach(([a,b,t,body])=>{
   panel.insertAdjacentHTML('beforeend',`<h3>${t}</h3><p>${body}</p>`);
   choice('Day '+a+(a===b?'':' – '+b)+'　查看這段筆記',()=>archive(Array.from({length:b-a+1},(_,j)=>a+j)));
 });
}
function diary(){
 openPanel('學習雜談 · 原文節選');
 for(const [day,quote] of [[20,'我從來沒有想過可以這麼認真學一樣東西'],[33,'不然通常是學了又忘，忘了又學。'],[40,'逐漸感受到每天學習的痛苦了ww，撐下去啊!!'],[80,'倒不是說熱忱不見，而是不知道該怎麼學習了QAQ'],[144,'做好一部份，就有下一個概念要學，做個系統到底要學多少技術rrrrr。'],[176,'時間過好快ouo，總感覺我現在都是在亂學ww'],[220,'似乎可以開始收斂並審視過往的學習成果了emmm...。'],[339,'我覺得還是得適時給自己放個小假，不然做到最後只能依靠毅力了QAQ']]){
   panel.insertAdjacentHTML('beforeend',`<h3>Day ${day}</h3><p>「${quote}」</p>`);
 }
}
$('#menu').onclick=()=>{
 openPanel('章節總覽');
 choice('搜尋全部 365 篇筆記',()=>archive());
 choice('下載年度小卡',gallery);
 slides.forEach((s,i)=>choice('<b>'+pad(i+1)+'</b>'+s.title,()=>go(i)));
};
$('#share').onclick=async()=>{
 try{
   if(navigator.share)await navigator.share({title:document.title,url:location.href});
   else{
     await navigator.clipboard.writeText(location.href);
     $('output').hidden=false;
     setTimeout(()=>$('output').hidden=true,2200);
   }
 }catch(e){if(e.name!=='AbortError')prompt('複製回顧連結',location.href)}
};
$('#close').onclick=()=>dialog.close();
$('#prev').onclick=()=>go(current-1);
$('#next').onclick=()=>go(current+1);
slides.forEach(({title},i)=>{
 const button=document.createElement('button');
 button.setAttribute('aria-label',title);
 button.onclick=()=>go(i);
 $('nav').append(button);
});
document.addEventListener('keydown',e=>{
 if(e.target===volume||dialog.open||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='ArrowRight')go(current+1);
 if(e.key==='ArrowLeft')go(current-1);
});
let start;
$('main').ontouchstart=e=>start=e.touches[0];
$('main').ontouchend=e=>{
 if(!start)return;
 const dx=e.changedTouches[0].clientX-start.clientX;
 if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-start.clientY)*1.5)go(current-Math.sign(dx));
 start=null;
};
go(0);
