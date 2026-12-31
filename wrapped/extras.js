// Counts are per entry. Keep ties at the same rank.
const topicsBoard = [...new Set(days.flatMap(day=>day.mentions))].map(name=>{
 const entries=days.flatMap((day,i)=>day.mentions.includes(name)?[i+1]:[]);
 return {name,entries,count:entries.length};
}).sort((a,b)=>b.count-a.count);
const codeBoard = days.map(({examples,title},i)=>({
 name:'Day '+(i+1),title,count:examples,entries:[i+1]
})).filter(row=>row.count).sort((a,b)=>b.count-a.count);
const boards=[
 {title:'技術關鍵字榜',color:'#ffbbcf',headline:topicsBoard[0].name+' 出現了<br>'+topicsBoard[0].count+' 天。',intro:'從第一個 Bean 到最後的雲端部署，這些字一再出現在我的筆記裡。',unit:'篇',data:topicsBoard,method:'選取 12 個技術關鍵字，比對每天的標題、內文與程式碼，排除網址。忽略大小寫，包含複合字，例如 InputStream 也計入 Stream。同一天同一詞只算一次。'},
 {title:'Java 範例榜',color:'#79dfca',headline:'Day 29，<br>一口氣寫了 7 段。',intro:'那天我在研究 Inner Class。兩天後，換 Annotation 讓我又寫了 6 段 Java。',unit:'段',data:codeBoard,method:'計算每天標記為 java 或 java= 的程式碼區塊數，僅列出有範例的日子。相同數量並列，依天數先後排列。'}
];
function populateBoard(target,board,limit=Infinity){
 let rank=0;
 board.data.forEach(({name,title,entries,count},i)=>{
   if(!i||board.data[i-1].count!==count)rank=i+1;
   if(rank>limit)return;
   const button=document.createElement('button');
   button.className='ranking';
   button.style.setProperty('--score',100*count/board.data[0].count+'%');
   button.innerHTML='<b>#'+pad(rank)+'</b><span></span><strong>'+count+' '+board.unit+' ↗</strong>';
   button.children[1].textContent=name+(title?' · '+title:'');
   button.onclick=()=>archive(entries,name);
   target.append(button);
 });
}
function fullBoard(board){
 openPanel(board.title);
 const p=document.createElement('p');
 p.textContent=board.method;
 panel.append(p);
 populateBoard(panel,board);
}
const cards=[
 ['365','天','全年連勝','出門玩，也帶上寫 Java 的電腦。','#b69afa','#c3fa49'],
 ['146','天','電商四部曲','從使用者註冊，一路做到雲端部署。','#ff90bc','#ffe358'],
 ['32','天','重回麥塊','Day 302，終於回到學 Java 的起點。','#c3fa49','#b69afa'],
 ['52','週','下一個願望','每週留下一件小作品，也留點時間休息。','#81cdff','#ff91bf']
];
// Draw at export resolution so the preview and downloaded PNG match.
function makeCard([number,unit,title,caption,paper,accent],index){
 const canvas=document.createElement('canvas');
 canvas.width=1080;canvas.height=1350;
 canvas.setAttribute('aria-label',title+' '+number+unit+'，'+caption);
 const ctx=canvas.getContext('2d'),ink='#101010';
 function textAt(str,x,y,size,weight=900,max=920){
   ctx.fillStyle=ink;
   ctx.font=weight+' '+size+'px Arial, "PingFang TC", sans-serif';
   ctx.fillText(str,x,y,max);
 }
 function circle(x,y,r,fill){
   ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
 }
 ctx.fillStyle=paper;ctx.fillRect(0,0,1080,1350);
 textAt('Java Wrapped',68,109,60);
 textAt('2026   /   '+pad(index+1),775,103,38);
 ctx.fillRect(70,148,940,4);
 circle(778,518,325,ink);
 for(let r=145;r<320;r+=8){
   ctx.beginPath();ctx.arc(778,518,r,0,Math.PI*2);
   ctx.strokeStyle='#555';ctx.lineWidth=2;ctx.stroke();
 }
 circle(778,518,136,accent);
 circle(778,518,19,ink);
 ctx.save();ctx.translate(185,344);ctx.rotate(-.15);
 ctx.beginPath();
 for(let n=0;n<32;n++){
   const r=n%2?115:148;
   ctx.lineTo(Math.cos(n*Math.PI/16)*r,Math.sin(n*Math.PI/16)*r);
 }
 ctx.closePath();ctx.fillStyle=accent;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=5;ctx.stroke();
 textAt('</>',-83,35,103);ctx.restore();
 ctx.beginPath();ctx.moveTo(-90,665);ctx.bezierCurveTo(380,205,475,1110,1190,600);
 ctx.strokeStyle=accent;ctx.lineWidth=100;ctx.stroke();
 ctx.font='1000 340px Arial';ctx.lineWidth=26;ctx.lineJoin='round';ctx.strokeStyle=paper;
 ctx.strokeText(number,50,925);ctx.fillStyle=ink;ctx.fillText(number,50,925);
 textAt(unit,70+ctx.measureText(number).width,925,86);
 textAt(title,68,1068,100);
 textAt(caption,72,1160,44,600);
 ctx.fillRect(70,1220,940,4);
 textAt('LEARNING-OFFICIAL',70,1300,36);
 textAt('01 JAN — 31 DEC',698,1300,36);
 return canvas;
}
function gallery(){
 openPanel('年度小卡 · 點選下載 PNG');
 const grid=document.createElement('div');
 grid.className='cards';
 cards.forEach((card,i)=>{
   const button=document.createElement('button');
   const canvas=makeCard(card,i);
   button.append(canvas,'↓ '+card[2]);
   button.onclick=()=>{
     const a=document.createElement('a');
     a.href=canvas.toDataURL('image/png');
     a.download='Java-Wrapped-2026-'+pad(i+1)+'.png';
     a.click();
   };
   grid.append(button);
 });
 panel.append(grid);
}
