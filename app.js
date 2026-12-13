(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const palette={ink:'#302c43',muted:'#8d8999',line:'#c9c6d6',purple:'#51466f',orange:'#ee704e',violet:'#8980b7',teal:'#6c9690',paper:'#eeedf5',white:'#fcfbfd',yellow:'#d2ad5a'};
  const state={trace:null,index:0,playing:false,timer:null,selectedDemo:'avl',layout:'balanced',logStart:0};
  const canvas=$('#visual-canvas'),ctx=canvas.getContext('2d');
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clone=value=>JSON.parse(JSON.stringify(value));
  const fmtTime=ms=>{const n=Math.max(0,Math.round(ms||0));return `${String(Math.floor(n/60000)).padStart(2,'0')}:${String(Math.floor(n/1000)%60).padStart(2,'0')}.${String(Math.floor(n%1000)).padStart(3,'0')}`};
  function buildAVL(){
    const code=[
      'function insertAVL(node, key) {',
      '  if (node === null) return new Node(key);',
      '  if (key < node.key) {',
      '    node.left = insertAVL(node.left, key);',
      '  } else if (key > node.key) {',
      '    node.right = insertAVL(node.right, key);',
      '  } else return node;',
      '  updateHeight(node);',
      '  const balance = height(node.left) - height(node.right);',
      '  if (balance > 1 && key > node.left.key) {',
      '    node.left = rotateLeft(node.left);',
      '    return rotateRight(node);',
      '  }',
      '  if (balance > 1) return rotateRight(node);',
      '  if (balance < -1 && key < node.right.key) {',
      '    node.right = rotateRight(node.right);',
      '    return rotateLeft(node);',
      '  }',
      '  if (balance < -1) return rotateLeft(node);',
      '  return node;',
      '}'
    ];
    let root=null,events=[],time=0;
    const height=n=>n?n.h:0;
    const snap=n=>n?{key:n.key,height:n.h,left:snap(n.left),right:snap(n.right)}:null;
    const rec=(kind,title,detail,line,focus=[],variables={})=>{events.push({time:time+=95,line,kind,title,detail,focus,variables,stack:['insertAVL(node, key)','updateHeight(node)','rebalanceIfNeeded(node)'],snapshot:{type:'tree',root:snap(root)}})};
    const newNode=key=>({key,h:1,left:null,right:null});
    const update=n=>{n.h=1+Math.max(height(n.left),height(n.right));return n};
    const rotateRight=y=>{const x=y.left,t=x.right;x.right=y;y.left=t;update(y);update(x);return x};
    const rotateLeft=x=>{const y=x.right,t=y.left;y.left=x;x.right=t;update(x);update(y);return y};
    function insert(node,key){
      if(!node){root=root||newNode(key);rec('allocate',`Criar folha ${key}`,`Um novo nó ocupa a primeira posição vazia.`,2,[key],{key,root:root?.key??key});return newNode(key)}
      rec('compare',`${key} ${key<node.key?'<' : '>'} ${node.key}`,`A descida segue para o filho ${key<node.key?'esquerdo':'direito'} de ${node.key}.`,key<node.key?3:5,[node.key,key],{key,node:node.key,branch:key<node.key?'left':'right'});
      if(key<node.key)node.left=insert(node.left,key);else if(key>node.key)node.right=insert(node.right,key);else return node;
      update(node);rec('height',`Atualizar altura de ${node.key}`,`Altura recalculada para ${node.h}.`,8,[node.key],{node:node.key,height:node.h});
      const balance=height(node.left)-height(node.right);rec('balance',`Fator de ${node.key}: ${balance}`,balance>1||balance< -1?'O nó saiu da faixa de equilíbrio AVL.':'A diferença entre os lados continua em −1…+1.',9,[node.key],{node:node.key,balance});
      if(balance>1&&key>node.left.key){rec('rotate',`Giro à esquerda em ${node.left.key}`,`Prepara o caso esquerda-direita antes do giro principal.`,10,[node.left.key,node.key],{pivot:node.left.key,direction:'left'});node.left=rotateLeft(node.left);rec('rotate',`Subir ${node.left.key}`,`O filho interno passa para a raiz da subárvore esquerda.`,11,[node.left.key,node.key],{pivot:node.left.key,direction:'left'});}
      if(balance>1){const old=node.key;const newRoot=rotateRight(node);if(root===node)root=newRoot;rec('rotate',`Giro à direita em ${old}`,`A raiz da subárvore muda de ${old} para ${newRoot.key}.`,12,[old,newRoot.key],{pivot:old,direction:'right'});return newRoot}
      if(balance< -1&&key<node.right.key){rec('rotate',`Giro à direita em ${node.right.key}`,`Prepara o caso direita-esquerda antes do giro principal.`,15,[node.right.key,node.key],{pivot:node.right.key,direction:'right'});node.right=rotateRight(node.right)}
      if(balance< -1){const old=node.key;const newRoot=rotateLeft(node);if(root===node)root=newRoot;rec('rotate',`Giro à esquerda em ${old}`,`A raiz da subárvore muda de ${old} para ${newRoot.key}.`,16,[old,newRoot.key],{pivot:old,direction:'left'});return newRoot}
      return node;
    }
    rec('start','Preparar inserção','Estado inicial antes de inserir a chave 30.',1,[],{key:30,root:null});
    for(const key of [30,20,40,10,25,22]){root=insert(root,key);rec('return',`Inserção de ${key} concluída`,`A recursão retorna ao nível anterior. Altura da raiz: ${height(root)}.`,19,[key,root.key],{key,root:root.key,height:height(root)})}
    rec('done','Árvore balanceada','Todos os nós mantêm fator de balanceamento entre −1 e +1.',20,[root?.key],{root:root?.key,height:height(root)});
    return {format:'kineticode-trace',version:1,language:'TypeScript',title:'AVL · rotação dupla',category:'ÁRVORES BALANCEADAS',filename:'avl-insert.ts',functionName:'insertAVL(root, 22)',description:'A inserção de 22 desequilibra a subárvore esquerda. Observe o giro duplo devolver a altura ao eixo.',visualLabel:'ÁRVORE AVL',code,events};
  }
  function buildBFS(){
    const code=['function bfs(graph, start, goal) {','  const queue = [start];','  const visited = new Set([start]);','  const previous = new Map();','  while (queue.length) {','    const node = queue.shift();','    if (node === goal) return path(previous, goal);','    for (const next of graph[node]) {','      if (visited.has(next)) continue;','      visited.add(next);','      previous.set(next, node);','      queue.push(next);','    }','  }','}'];
    const positions={A:[.12,.47],B:[.31,.2],C:[.31,.73],D:[.52,.18],E:[.51,.49],F:[.52,.81],G:[.73,.34],H:[.88,.6]};
    const graph={A:['B','C'],B:['D','E'],C:['E','F'],D:['G'],E:['G','H'],F:['H'],G:['H'],H:[]};
    const queue=['A'],visited=['A'],previous={},events=[];let time=0,current=null,path=[];
    const rec=(kind,title,detail,line,focus=[])=>events.push({time:time+=78,line,kind,title,detail,focus,variables:{queue:`[${queue.join(', ')}]`,visited:`{${visited.join(', ')}}`,current:current||'—',goal:'H'},stack:['bfs(graph, A, H)','for (next of graph[node])'],snapshot:{type:'graph',positions,graph,queue:[...queue],visited:[...visited],previous:{...previous},current,path:[...path]}});
    rec('start','Busca começa em A','A entra na fila e passa a constar como visitado.',2,['A']);
    while(queue.length){current=queue.shift();rec('dequeue',`Retirar ${current} da fila`,`O próximo nó a explorar é ${current}.`,6,[current]);if(current==='H'){let p='H';while(p){path.unshift(p);p=previous[p]}rec('found','Caminho encontrado',`Menor caminho em largura: ${path.join(' → ')}.`,7,path);break}
      for(const next of graph[current]){if(visited.includes(next)){rec('skip',`${next} já foi visitado`,`Ignorar aresta ${current} → ${next}; a busca não repete nós.`,9,[current,next]);continue}visited.push(next);previous[next]=current;queue.push(next);rec('enqueue',`Adicionar ${next} à fila`,`Registrar predecessor ${current} e marcar ${next} como visitado.`,12,[current,next])}
    }
    rec('done','Busca finalizada','A fila está vazia e o caminho mínimo ficou registrado.',14,path);
    return {format:'kineticode-trace',version:1,language:'TypeScript',title:'BFS · caminho mínimo',category:'BUSCA EM GRAFOS',filename:'bfs-path.ts',functionName:'bfs(graph, "A", "H")',description:'A fila visita os vizinhos em camadas até alcançar H. O predecessor de cada nó reconstrói o caminho.',visualLabel:'GRAFO · BFS',code,events};
  }
  function buildList(){
    const code=['function reverse(head) {','  let previous = null;','  let current = head;','  while (current !== null) {','    const next = current.next;','    current.next = previous;','    previous = current;','    current = next;','  }','  return previous;','}'];
    const values=[4,7,12,19,28],nodes=values.map((value,i)=>({id:i,value,next:i<values.length-1?i+1:null}));let head=0,previous=null,current=head,next=null;const events=[];let time=0;
    const snap=()=>({type:'list',nodes:nodes.map(n=>({...n})),head,previous,current,next});
    const rec=(kind,title,detail,line,focus=[])=>events.push({time:time+=105,line,kind,title,detail,focus,variables:{head:head===null?'null':String(nodes[head]?.value??'null'),previous:previous===null?'null':String(nodes[previous]?.value??'null'),current:current===null?'null':String(nodes[current]?.value??'null'),next:next===null?'null':String(nodes[next]?.value??'null')},stack:['reverse(head)','while (current !== null)'],snapshot:snap()});
    rec('start','Lista original','Cinco nós conectados em ordem crescente.',1,[4]);
    let guard=0;while(current!==null&&guard++<nodes.length+1){rec('inspect',`Ler nó ${nodes[current].value}`,`Guardar o próximo endereço antes de alterar o ponteiro.`,4,[nodes[current].value]);next=nodes[current].next;rec('save',`Salvar next → ${next===null?'null':nodes[next].value}`,`A referência antiga fica preservada na variável next.`,5,[nodes[current].value,next===null?null:nodes[next].value].filter(x=>x!==null));nodes[current].next=previous;rec('rewire',`Reapontar ${nodes[current].value}.next`,`O ponteiro passa a apontar para o nó anterior.`,6,[nodes[current].value,previous===null?null:nodes[previous].value].filter(x=>x!==null));previous=current;current=next;rec('advance','Avançar os ponteiros','previous assume o nó atual; current segue para next.',8,[previous===null?null:nodes[previous].value].filter(x=>x!==null))}
    head=previous;rec('done','Lista invertida','A cabeça agora aponta para 28; nenhum nó foi copiado ou removido.',10,values);
    return {format:'kineticode-trace',version:1,language:'TypeScript',title:'Lista · inverter ponteiros',category:'LISTAS ENCADEADAS',filename:'reverse-list.ts',functionName:'reverse(head)',description:'A variável next guarda a rota de saída antes de cada nó inverter sua referência.',visualLabel:'LISTA LIGADA · REVERSE',code,events};
  }
  const demos={avl:buildAVL(),bfs:buildBFS(),list:buildList()};
  function frameAt(){return state.trace?.events?.[state.index]||null}
  function chooseDemo(id){stop();state.selectedDemo=id;state.trace=demos[id];state.index=0;state.logStart=0;$$('.demo-card').forEach(b=>b.classList.toggle('active',b.dataset.demo===id));renderAll()}
  function renderCode(){
    const event=frameAt(),host=$('#code-lines');host.replaceChildren();(state.trace.code||[]).forEach((line,i)=>{const row=document.createElement('span');row.className='code-line'+(i+1===event?.line?' active':'');const num=document.createElement('span');num.className='line-number';num.textContent=String(i+1).padStart(2,' ');row.append(num,document.createTextNode(line));host.append(row)});
    $('#source-filename').textContent=state.trace.filename||'imported-trace';$('#code-tab-name').textContent=state.trace.filename||'imported-trace';$('#code-function').textContent=state.trace.functionName||'trace event';$('#language-tag').textContent=(state.trace.language||'CUSTOM').toUpperCase();
    const active=host.querySelector('.active');if(active)host.scrollTop=Math.max(0,active.offsetTop-host.offsetTop-48);
  }
  function drawTree(root,focus){
    const box=canvas.getBoundingClientRect(),w=box.width,h=box.height;const nodes=[];function walk(n,depth=0,path=''){if(!n)return;nodes.push({n,depth,path});walk(n.left,depth+1,path+'L');walk(n.right,depth+1,path+'R')};walk(root);
    if(!nodes.length){ctx.fillStyle='#9693a0';ctx.font='12px DM Mono, monospace';ctx.textAlign='center';ctx.fillText('Árvore vazia',w/2,h/2);return}
    const maxDepth=Math.max(...nodes.map(x=>x.depth)),top=62,bottom=35,level=(h-top-bottom)/Math.max(maxDepth,1);
    const position=new Map();for(const item of nodes){let x;if(item.depth===0)x=w/2;else{let index=0;for(const c of item.path)index=index*2+(c==='R'?1:0);const span=w*.43/Math.pow(2,item.depth-1);x=w/2+(index-(Math.pow(2,item.depth)-1)/2)*span}position.set(item.n.key,{x,y:top+item.depth*level})}
    ctx.strokeStyle='#c6c3d2';ctx.lineWidth=1.2;for(const {n} of nodes){const a=position.get(n.key);for(const c of [n.left,n.right])if(c){const b=position.get(c.key);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}
    for(const {n} of nodes){const p=position.get(n.key),active=focus.includes(n.key);ctx.beginPath();ctx.arc(p.x,p.y,active?19:16,0,Math.PI*2);ctx.fillStyle=active?palette.orange:palette.white;ctx.fill();ctx.lineWidth=active?2:1.3;ctx.strokeStyle=active?'#cf5f43':'#aaa6bb';ctx.stroke();ctx.fillStyle=active?'#fff':palette.ink;ctx.font='500 11px DM Mono, monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(n.key),p.x,p.y);ctx.textBaseline='alphabetic';ctx.fillStyle='#9692a1';ctx.font='8px DM Mono, monospace';ctx.fillText(`h${n.height}`,p.x,p.y+29)}
  }
  function drawGraph(s,focus){
    const r=canvas.getBoundingClientRect(),w=r.width,h=r.height,positions=s.positions||{};ctx.lineWidth=1.5;
    for(const [from,neighbors] of Object.entries(s.graph||{})){for(const to of neighbors){const a=positions[from],b=positions[to];if(!a||!b)continue;const ax=a[0]*w,ay=a[1]*h,bx=b[0]*w,by=b[1]*h;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.strokeStyle=s.previous?.[to]===from?'#8980b7':'#c7c4d2';ctx.stroke();if(s.previous?.[to]===from){ctx.fillStyle='#8980b7';ctx.font='8px DM Mono, monospace';ctx.fillText('→',(ax+bx)/2,(ay+by)/2-4)}}}
    for(const [name,pos] of Object.entries(positions)){const x=pos[0]*w,y=pos[1]*h,isCur=name===s.current,isVisited=(s.visited||[]).includes(name),queued=(s.queue||[]).includes(name),inPath=(s.path||[]).includes(name);ctx.beginPath();ctx.arc(x,y,isCur?19:16,0,Math.PI*2);ctx.fillStyle=isCur?palette.orange:inPath?'#d2ad5a':isVisited?'#6c9690':queued?'#e8e6f1':'#fcfbfd';ctx.fill();ctx.strokeStyle=isCur?'#c95d43':'#aaa6b9';ctx.lineWidth=1.3;ctx.stroke();ctx.fillStyle=isCur||inPath||isVisited?'#fff':palette.ink;ctx.font='500 11px DM Mono, monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name,x,y);ctx.textBaseline='alphabetic';if(queued){ctx.fillStyle='#8a8797';ctx.font='7px DM Mono, monospace';ctx.fillText('Q',x,y+29)}}
  }
  function drawList(s,focus){
    const r=canvas.getBoundingClientRect(),w=r.width,h=r.height,nodes=s.nodes||[],count=nodes.length;const gap=Math.min(100,(w-130)/Math.max(count-1,1)),start=(w-gap*(count-1))/2,y=h*.48;
    nodes.forEach((node,i)=>{const x=start+i*gap,selected=focus.includes(node.value);if(i<count-1){const nextIndex=node.next;if(nextIndex!==null&&nodes[nextIndex]){const nextX=start+nextIndex*gap;ctx.beginPath();ctx.moveTo(x+24,y);ctx.lineTo(nextX-25,y);ctx.strokeStyle=selected?'#ee704e':'#bdbac9';ctx.lineWidth=2;ctx.stroke();const direction=nextX>=x?1:-1;ctx.beginPath();ctx.moveTo(nextX-25*direction,y);ctx.lineTo(nextX-32*direction,y-4);ctx.lineTo(nextX-32*direction,y+4);ctx.closePath();ctx.fillStyle='#8980b7';ctx.fill()}}
      ctx.beginPath();ctx.roundRect(x-24,y-20,48,40,6);ctx.fillStyle=selected?'#ee704e':'#fcfbfd';ctx.fill();ctx.strokeStyle=selected?'#cf5f43':'#b4b0c3';ctx.lineWidth=1.2;ctx.stroke();ctx.fillStyle=selected?'#fff':palette.ink;ctx.font='500 11px DM Mono, monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(node.value),x,y);ctx.textBaseline='alphabetic';ctx.fillStyle='#92909d';ctx.font='7px DM Mono, monospace';ctx.fillText(`@${node.id}`,x,y+34)});
    const ptr=(label,index,color)=>{if(index===null||index===undefined)return;const node=nodes[index];if(!node)return;const x=start+index*gap;ctx.fillStyle=color;ctx.font='8px DM Mono, monospace';ctx.textAlign='center';ctx.fillText(label,x,y-42)};
    ptr('head',s.head,'#8980b7');ptr('prev',s.previous,'#6c9690');ptr('curr',s.current,'#ee704e');if(s.next!==null)ptr('next',s.next,'#d2ad5a');
  }
  function renderCanvas(){
    const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);if(!r.width||!r.height)return;const w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,r.width,r.height);
    ctx.strokeStyle='#e2e0ea';ctx.lineWidth=1;for(let x=14;x<r.width;x+=25){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,r.height);ctx.stroke()}for(let y=17;y<r.height;y+=25){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(r.width,y);ctx.stroke()}
    const frame=frameAt();if(!frame)return;const focus=frame.focus||[],snap=frame.snapshot||{};
    if(snap.type==='tree')drawTree(snap.root,focus);else if(snap.type==='graph')drawGraph(snap,focus);else if(snap.type==='list')drawList(snap,focus);else{ctx.fillStyle=palette.muted;ctx.font='11px DM Mono, monospace';ctx.textAlign='center';ctx.fillText('Trace importado · snapshot',r.width/2,r.height/2)}
  }
  function renderInspector(){
    const f=frameAt();if(!f)return;
    $('#inspector-name').textContent=f.title||'Estado da execução';$('#inspector-summary').textContent=f.detail||'Snapshot importado.';$('#inspect-number').textContent=`S—${String(state.index+1).padStart(2,'0')}`;$('#variable-scope').textContent=state.trace.functionName||'local scope';
    const vars=f.variables||{};const list=Object.entries(vars);$('#variables-list').innerHTML=list.length?list.map(([k,v])=>`<div class="var-row"><span class="var-name">${esc(k)}</span><span class="var-value ${f.focus?.some(x=>String(v).includes(String(x)))?'changed':''}" title="${esc(v)}">${esc(v)}</span></div>`).join(''):'<div class="var-row"><span class="var-name">snapshot</span><span class="var-value">gravado</span></div>';
    const stack=f.stack||[];$('#stack-count').textContent=`${String(stack.length).padStart(2,'0')} frames`;$('#stack-list').innerHTML=stack.length?stack.map((s,i)=>`<div class="stack-frame ${i===0?'active':''}"><span>${String(i).padStart(2,'0')}</span><b>${esc(s)}</b><small>${i===0?'ATIVO':'LOCAL'}</small></div>`).join(''):'<div class="stack-frame active"><span>00</span><b>trace importado</b><small>LOCAL</small></div>';
    const log=$('#event-log'),events=state.trace.events;const start=Math.max(0,state.index-4);const recent=events.slice(start,state.index+1);log.innerHTML=recent.map((e,j)=>{const idx=start+j;return `<div class="log-row ${idx===state.index?'active':''}" data-index="${idx}"><span>${String(idx+1).padStart(2,'0')}</span><span><b>${esc(e.kind||'step')}</b> · ${esc(e.title||'Evento')}</span></div>`}).join('');$$('.log-row',log).forEach(row=>row.addEventListener('click',()=>seek(Number(row.dataset.index))));log.scrollTop=log.scrollHeight;
    $('#checkpoint-hash').textContent=`KC-${hashSnapshot(f.snapshot).slice(0,4)} · REVERSÍVEL`;
  }
  function hashSnapshot(s){let str=JSON.stringify(s||{}),h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16).toUpperCase()}
  function renderAll(){
    const t=state.trace,f=frameAt();if(!t||!f)return;
    $('#demo-title').innerHTML=t.title==='AVL · rotação dupla'?'Quando a árvore<br><em>se ajusta sozinha.</em>':t.title==='BFS · caminho mínimo'?'Uma fila revela<br><em>o caminho mais curto.</em>':'Um nó por vez.<br><em>Um ponteiro por vez.</em>';
    $('#demo-description').textContent=t.description;$('#category-label').textContent=t.category;$('#visual-label').textContent=t.visualLabel;$('#trace-count').textContent=`${t.events.length} ESTADOS`;$('#event-total').textContent=String(t.events.length).padStart(2,'0');$('#event-index').textContent=String(state.index+1).padStart(2,'0');$('#event-mark').textContent=String(state.index+1).padStart(2,'0');$('#event-kind').textContent=(f.kind||'STEP').replaceAll('_',' ').toUpperCase();$('#event-title').textContent=f.title||'Evento';$('#event-detail').textContent=f.detail||'';$('#event-focus').textContent=(f.focus||[]).length?`FOCO · ${f.focus.join(' · ')}`:'ESTADO INICIAL';$('#inspector-name').textContent=f.title||'Estado da execução';$('#time-display').textContent=fmtTime(f.time);$('#timeline-meta').textContent=`${fmtTime(f.time)} · ${t.events.length} estados`;$('#timeline-slider').max=String(t.events.length-1);$('#timeline-slider').value=String(state.index);const pct=t.events.length<=1?0:state.index/(t.events.length-1)*100;$('#timeline-slider').style.setProperty('--progress',`${pct}%`);$('#midpoint-label').textContent=t.title.includes('AVL')?'REBALANCEAMENTO':t.title.includes('BFS')?'FILA': 'REAPONTAR';$('#canvas-coordinates').textContent=f.snapshot?.type==='tree'?'HEAP VIEW · AVL':f.snapshot?.type==='graph'?'GRAPH VIEW · BFS':'POINTER VIEW · LINKED LIST';
    const legend=f.snapshot?.type==='graph'?[['visited','VISITADO'],['active','ATUAL'],['edge','ARESTA']]:f.snapshot?.type==='list'?[['active','PONTEIRO ATUAL'],['visited','ANTERIOR'],['edge','NEXT']]:[['visited','FILHO'],['active','FOCO'],['edge','ARESTA']];$('#canvas-legend').innerHTML=legend.map(([cl,label])=>`<span class="legend-item"><i class="legend-swatch ${cl}"></i>${label}</span>`).join('');
    const count=Math.min(t.events.length,80),tickIndexes=Array.from({length:count},(_,i)=>Math.round(i*(t.events.length-1)/Math.max(count-1,1)));$('#timeline-ticks').innerHTML=tickIndexes.map(i=>`<i class="${i%5===0?'major':''}"></i>`).join('');
    $('#language-tag').textContent=(t.language||'CUSTOM').toUpperCase();$('#run-state').textContent=state.playing?'TRACE EM REPRODUÇÃO':'TRACE EM PAUSA';$('#play-button').textContent=state.playing?'Ⅱ':'▶';$('#play-button').title=state.playing?'Pausar':'Reproduzir';
    renderCode();renderInspector();renderCanvas();
  }
  function seek(index){state.index=Math.max(0,Math.min(state.trace.events.length-1,index));renderAll()}
  function stop(){state.playing=false;if(state.timer){clearInterval(state.timer);state.timer=null}}
  function togglePlay(){if(state.playing){stop();renderAll();return}if(state.index>=state.trace.events.length-1)state.index=0;state.playing=true;renderAll();state.timer=setInterval(()=>{if(state.index>=state.trace.events.length-1){stop();renderAll();return}seek(state.index+1)},Number($('#speed-select').value))}
  function exportTrace(){const blob=new Blob([JSON.stringify(state.trace,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`kineticode-${(state.trace.filename||'trace').replace(/\.[^.]+$/,'')}.json`;a.click();URL.revokeObjectURL(url);toast('Trace exportado como JSON.')}
  function validateTrace(t){if(t?.format!=='kineticode-trace'||t.version!==1||!Array.isArray(t.code)||!Array.isArray(t.events)||t.events.length<1||t.events.length>10000)throw new Error('Trace inválido: esperado kineticode-trace v1 com pelo menos um evento.');for(const [i,e] of t.events.entries())if(typeof e!=='object'||!Number.isInteger(e.line)||e.line<0||e.line>t.code.length)throw new Error(`Evento ${i+1}: linha de código inválida.`);return t}
  function importTrace(file){const reader=new FileReader();reader.onload=()=>{try{const t=validateTrace(JSON.parse(reader.result));stop();state.trace=t;state.selectedDemo='custom';state.index=0;$$('.demo-card').forEach(b=>b.classList.remove('active'));renderAll();toast(`Trace importado · ${t.events.length} estados.`)}catch(e){toast(e.message||'Não foi possível ler o trace.')}finally{$('#trace-file').value=''}};reader.readAsText(file)}
  function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2600)}
  $$('.demo-card').forEach(b=>b.addEventListener('click',()=>chooseDemo(b.dataset.demo)));
  $('#first-button').addEventListener('click',()=>seek(0));$('#back-button').addEventListener('click',()=>seek(state.index-1));$('#next-button').addEventListener('click',()=>seek(state.index+1));$('#last-button').addEventListener('click',()=>seek(state.trace.events.length-1));$('#play-button').addEventListener('click',togglePlay);$('#timeline-slider').addEventListener('input',e=>{stop();seek(Number(e.target.value))});$('#speed-select').addEventListener('change',()=>{if(state.playing){stop();togglePlay()}});
  $('#export-button').addEventListener('click',exportTrace);$('#import-button').addEventListener('click',()=>$('#trace-file').click());$('#trace-file').addEventListener('change',e=>{if(e.target.files?.[0])importTrace(e.target.files[0])});$('#about-button').addEventListener('click',()=>$('#about-dialog').showModal());$('#fold-code').addEventListener('click',()=>$('#code-window').classList.toggle('collapsed'));$('#fit-button').addEventListener('click',renderCanvas);$('#layout-button').addEventListener('click',()=>{state.layout=state.layout==='balanced'?'wide':'balanced';renderCanvas();toast(`Layout ${state.layout==='wide'?'amplo':'balanceado'}.`)});$('#clear-log').addEventListener('click',()=>{state.logStart=state.index;$('#event-log').innerHTML='';toast('A trilha visual foi limpa; o trace continua intacto.')});
  $('#copy-sdk').addEventListener('click',async()=>{const snippet=`trace.record({ line: 12, kind: "rotate", title: "Giro à direita", snapshot: treeSnapshot(root) });`;try{await navigator.clipboard.writeText(snippet);toast('Exemplo de instrumentação copiado.')}catch{toast(snippet)}});
  window.addEventListener('keydown',e=>{if(e.target.matches('input,textarea,select'))return;if(e.code==='Space'){e.preventDefault();togglePlay()}else if(e.key==='ArrowLeft'){stop();seek(state.index-1)}else if(e.key==='ArrowRight'){stop();seek(state.index+1)}});
  window.addEventListener('resize',renderCanvas);
  $$('.demo-card').forEach(b=>{const trace=demos[b.dataset.demo];if(trace)b.querySelector('.demo-duration').textContent=`${trace.events.length} eventos`});state.trace=demos.avl;renderAll();
})();
