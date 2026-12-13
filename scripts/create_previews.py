"""Create legible illustrative KinetiCode screen previews and a 15-second tour.
These are layout previews, not screenshots of a live browser session.
Install Pillow to regenerate: python -m pip install Pillow
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import math, random

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'docs'/'previews';OUT.mkdir(parents=True,exist_ok=True)
W,H=1440,960
C={'paper':'#e7e8f0','sheet':'#f6f5f8','white':'#fcfbfd','ink':'#302c43','muted':'#777586','line':'#d4d3df','purple':'#51466f','orange':'#ee704e','violet':'#8980b7','teal':'#6c9690','yellow':'#d2ad5a','pale':'#eeedf5','rose':'#f0e6e3'}
FONT='/usr/share/fonts/truetype/dejavu/'
def font(name,size):return ImageFont.truetype(FONT+name,size)
SANS=font('DejaVuSans.ttf',12);SMALL=font('DejaVuSans.ttf',10);TINY=font('DejaVuSansMono.ttf',8);MICRO=font('DejaVuSansMono.ttf',6);MONO=font('DejaVuSansMono.ttf',9);SERIF=font('DejaVuSerif.ttf',44);ITALIC=font('DejaVuSerif-Italic.ttf',44);TITLE=font('DejaVuSerif.ttf',22);NOTE=font('DejaVuSerif-Italic.ttf',15)

def box(d,xy,fill,outline=None,r=0,w=1):d.rounded_rectangle(xy,radius=r,fill=fill,outline=outline,width=w)
def txt(d,xy,s,f=TINY,c=None):d.text(xy,s,font=f,fill=c or C['ink'])
def wrap(d, text, font_obj, max_width):
    words=text.split();lines=[];current=''
    for word in words:
        candidate=f'{current} {word}'.strip()
        if d.textbbox((0,0),candidate,font=font_obj)[2]<=max_width:current=candidate;continue
        if current:lines.append(current);current=''
        if d.textbbox((0,0),word,font=font_obj)[2]<=max_width:current=word
        else:
            part=''
            for char in word:
                if d.textbbox((0,0),part+char,font=font_obj)[2]>max_width and part:lines.append(part);part=char
                else:part+=char
            current=part
    if current:lines.append(current)
    return lines

def paragraph(d,x,y,w,text,font_obj,fill,spacing=4,limit=None):
    lines=wrap(d,text,font_obj,w)
    if limit is not None and len(lines)>limit:raise ValueError(f'Text did not fit planned card: {lines}')
    for i,line in enumerate(lines):
        bounds=d.textbbox((x,y+i*(font_obj.size+spacing)),line,font=font_obj)
        if bounds[2]>x+w+1:raise ValueError(f'Overflowing text line: {line}')
        d.text((x,y+i*(font_obj.size+spacing)),line,font=font_obj,fill=fill)
    return len(lines)

def base(kind='avl',stage=0):
    im=Image.new('RGB',(W,H),C['paper']);d=ImageDraw.Draw(im)
    d.rectangle((0,0,W,59),fill='#efeff5');d.line((0,59,W,59),fill=C['line'])
    box(d,(22,15,51,44),C['paper'],C['purple'],r=8,w=2);d.line((30,37,30,22),fill=C['orange'],width=2);d.line((30,30,41,22),fill=C['orange'],width=2);d.line((34,27,42,37),fill=C['orange'],width=2)
    txt(d,(60,18),'kineti',font('DejaVuSans-Bold.ttf',18),C['ink']);txt(d,(112,18),'code',font('DejaVuSans.ttf',18),'#807b93')
    d.ellipse((753,25,760,32),fill=C['orange']);txt(d,(769,25),'TRACE EM PAUSA',MICRO,C['muted']);d.line((879,22,879,36),fill=C['line']);txt(d,(897,25),'SESSÃO LOCAL—01',MICRO,C['muted']);d.line((1021,22,1021,36),fill=C['line']);txt(d,(1039,25),'TYPESCRIPT',MICRO,C['muted']);box(d,(1170,16,1281,42),C['sheet'],C['line']);txt(d,(1180,25),'IMPORTAR TRACE ↑',MICRO,C['muted']);box(d,(1290,16,1394,42),C['sheet'],C['line']);txt(d,(1300,25),'EXPORTAR JSON ↓',MICRO,C['muted'])
    # Rail / demo cards
    d.line((211,60,211,H),fill=C['line']);txt(d,(22,82),'SESSÃO DE DEPURAÇÃO',MICRO,C['muted']);txt(d,(165,82),'01 / 03',MICRO,'#aaa8b3')
    demos=[('A','AVL · rotação dupla','Inserção e rebalanceamento'),('B','BFS · caminho mínimo','Fila e nós visitados'),('C','Lista · inverter ponteiros','Referências passo a passo')]
    for i,(letter,title,sub) in enumerate(demos):
        y=101+i*50;active=(kind=='avl' and i==0)or(kind=='bfs' and i==1)or(kind=='list' and i==2)
        if active:box(d,(17,y,198,y+43),'#edecf3','#dddae8');d.rectangle((17,y,19,y+43),fill=C['orange'])
        box(d,(26,y+11,45,y+30),'#f5e6df',None,r=9);txt(d,(32,y+16),letter,MICRO,C['orange']);txt(d,(54,y+9),title,SMALL,C['ink'] if active else C['muted']);txt(d,(54,y+25),sub,MICRO,'#9693a0')
    d.line((20,263,198,263),fill=C['line']);txt(d,(22,280),'FONTE INSTRUMENTADA',MICRO,C['muted']);box(d,(22,297,194,337),'#f0eff5',C['line']);box(d,(29,306,52,329),'#f5e6df');txt(d,(34,314),'TS',MICRO,'#bb6047');txt(d,(61,307),{'avl':'avl-insert.ts','bfs':'bfs-path.ts','list':'reverse-list.ts'}[kind],MICRO,C['ink']);txt(d,(61,322),'trace events · local',MICRO,C['muted'])
    # quote card with wrapping + measured bounds
    box(d,(18,585,195,817),C['rose','#f0e6e3'] if False else '#f0e6e3','#e5d7d4')
    txt(d,(29,602),'NOTA DE BANCADA 04',MICRO,'#b46753')
    phrase='Um algoritmo fica mais claro quando você pode voltar até a decisão que mudou tudo.'
    lines=paragraph(d,30,631,151,phrase,NOTE,C['ink'],spacing=5,limit=7)
    d.line((30,631+lines*20+4,55,631+lines*20+4),fill=C['orange'])
    txt(d,(30,784),'— KinetiCode / oficina',MICRO,'#96909a')
    d.line((21,853,195,853),fill=C['line']);d.ellipse((28,871,35,878),fill=C['teal']);txt(d,(44,868),'TRACE LOCAL',MICRO,C['muted']);txt(d,(44,882),'NENHUM CÓDIGO EXTERNO',MICRO,C['muted'])
    # Center heading
    category={'avl':'ÁRVORES BALANCEADAS','bfs':'BUSCA EM GRAFOS','list':'LISTAS ENCADEADAS'}[kind]
    title={'avl':('Quando a árvore','se ajusta sozinha.'),'bfs':('Uma fila revela','o caminho mais curto.'),'list':('Um nó por vez.','Um ponteiro por vez.')}[kind]
    txt(d,(232,80),'LABORATÓRIO DE EXECUÇÃO  ·  '+category,TINY,'#a96756');txt(d,(229,101),title[0],SERIF,C['ink']);txt(d,(229,143),title[1],ITALIC,C['purple']);
    desc={'avl':'A inserção de 22 desequilibra a subárvore esquerda. A rotação devolve a altura ao eixo.','bfs':'A fila visita os vizinhos em camadas até alcançar H. O predecessor reconstrói o caminho.','list':'A variável next guarda a rota antes de cada nó inverter sua referência.'}[kind]
    paragraph(d,233,194,690,desc,SMALL,'#858293',spacing=2,limit=2)
    d.ellipse((958,103,1001,146),outline='#c5c3d2');txt(d,(969,119),'K·C',MICRO,C['orange']);txt(d,(1012,112),'TRACE',MICRO,C['muted']);txt(d,(1012,128),f'{stage+1:02d} / REVERSÍVEL',MICRO,C['ink'])
    # editor
    box(d,(229,229,1102,376),C['sheet'],'#d3d1de',r=2);d.line((230,260,1101,260),fill='#dedce7');d.ellipse((242,241,249,248),fill=C['orange']);txt(d,(258,240),{'avl':'avl-insert.ts','bfs':'bfs-path.ts','list':'reverse-list.ts'}[kind],MICRO,'#5c586b');txt(d,(986,241),{'avl':'insertAVL(root, 22)','bfs':'bfs(graph, "A", "H")','list':'reverse(head)'}[kind],MICRO,C['muted'])
    code={'avl':['function insertAVL(node, key) {','  if (node === null) return new Node(key);','  if (key < node.key) {','    node.left = insertAVL(node.left, key);','  } else if (key > node.key) {','    node.right = insertAVL(node.right, key);','  }','  updateHeight(node);','  const balance = height(node.left) - height(node.right);','  if (balance > 1 && key > node.left.key) {','    node.left = rotateLeft(node.left);','    return rotateRight(node);','  }'],
          'bfs':['function bfs(graph, start, goal) {','  const queue = [start];','  const visited = new Set([start]);','  while (queue.length) {','    const node = queue.shift();','    if (node === goal) return path(previous, goal);','    for (const next of graph[node]) {','      if (visited.has(next)) continue;','      visited.add(next);','      previous.set(next, node);','      queue.push(next);'],
          'list':['function reverse(head) {','  let previous = null;','  let current = head;','  while (current !== null) {','    const next = current.next;','    current.next = previous;','    previous = current;','    current = next;','  }','  return previous;'] }[kind]
    active={'avl':11,'bfs':8,'list':6}[kind] if stage<2 else {'avl':12,'bfs':12,'list':7}[kind]
    for i,line in enumerate(code[:6]):
      yy=270+i*16
      if i+1==active:d.rectangle((230,yy-1,1100,yy+14),fill='#f2e8e4');d.rectangle((230,yy-1,232,yy+14),fill=C['orange'])
      txt(d,(245,yy),f'{i+1:02d}',MICRO,'#aaa7b4');txt(d,(277,yy),line,MONO,'#9b5276' if line.strip().startswith(('function','if ','while ','for ')) else '#555164')
    # visual card
    box(d,(229,389,1102,798),C['sheet'],'#d1cfdb',r=2);d.line((230,429,1101,429),fill='#dddae5');txt(d,(244,405),'ESTRUTURA EM MEMÓRIA',MICRO,'#a5a2ad');txt(d,(383,403),{'avl':'ÁRVORE AVL','bfs':'GRAFO · BFS','list':'LISTA LIGADA · REVERSE'}[kind],MONO,C['ink']);txt(d,(979,404),f'PASSO {stage+1:02d} / 24',MICRO,C['muted']);txt(d,(244,443),{'avl':'HEAP VIEW · AVL','bfs':'GRAPH VIEW · BFS','list':'POINTER VIEW · LINKED LIST'}[kind],MICRO,'#aaa6b4')
    # canvas field
    d.rectangle((231,431,1100,732),fill='#eeedf5')
    for x in range(246,1100,25):d.line((x,432,x,731),fill='#e2e0ea')
    for y in range(446,733,25):d.line((232,y,1099,y),fill='#e2e0ea')
    if kind=='avl':draw_tree(d,stage)
    elif kind=='bfs':draw_graph(d,stage)
    else:draw_list(d,stage)
    # legend / event strip
    labels={'avl':['FILHO','FOCO','ARESTA'],'bfs':['VISITADO','ATUAL','ARESTA'],'list':['PONTEIRO ATUAL','ANTERIOR','NEXT']}[kind]
    box(d,(245,710,650,737),C['white']);x=256
    for i,label in enumerate(labels):
      col=[C['teal'],C['orange'],C['violet']][i];d.ellipse((x,720,x+7,727),fill=col);txt(d,(x+12,720),label,MICRO,C['muted']);x+=104 if kind!='list' else 122
    # event detail caption
    d.rectangle((230,740,1101,787),fill='#f0eff5');box(d,(243,749,270,777),'#f1e3df','#ead1ca');txt(d,(250,758),f'{stage+1:02d}',MICRO,C['orange']);eventTitle={'avl':['Comparar 22 com 30','Descer para o filho esquerdo','Giro à esquerda em 20','Giro à direita em 30','Subárvore volta ao equilíbrio','Execução concluída'][stage], 'bfs':['Enfileirar A','Visitar vizinhos de A','Adicionar E à fila','Remover D da fila','Alcançar H','Reconstruir caminho'][stage], 'list':['Guardar next','Inverter 28.next','Avançar current','Reapontar 19.next','Avançar os ponteiros','Lista invertida'][stage]}[kind]
    txt(d,(281,748),'OPERAÇÃO · SNAPSHOT',MICRO,'#a56858');txt(d,(281,760),eventTitle,TITLE,C['ink']);txt(d,(790,762),'ESTADO GRAVADO · REVERSÍVEL',MICRO,C['muted'])
    # timeline + transport
    d.line((230,798,1101,798),fill='#dddae5');txt(d,(244,810),'LINHA DO TEMPO',MICRO,'#9895a2');txt(d,(960,810),f'00:00.{stage*190:03d} · 24 estados',MICRO,C['muted']);d.line((248,839,1084,839),fill='#d4d1dc',width=2);d.line((248,839,248+stage*140,839),fill=C['orange'],width=2)
    for i in range(24):
      x=248+i*(836/23);d.line((x,835,x,843),fill='#b2aebf' if i%5==0 else '#cac7d4')
    d.ellipse((248+stage*140-5,834,248+stage*140+5,844),fill=C['orange'],outline=C['white'],width=2);txt(d,(244,853),'INÍCIO',MICRO,'#aaa7b2');txt(d,(994,853),'FIM DA EXECUÇÃO',MICRO,'#aaa7b2')
    d.rectangle((230,869,1101,909),fill='#f2f1f6');
    for i,sym in enumerate(['|◀','‹','Ⅱ','›','▶|']):
      x=244+i*29;box(d,(x,877,x+24,900),C['purple'] if sym=='Ⅱ' else C['white'],C['purple'] if sym=='Ⅱ' else '#d8d6e0');txt(d,(x+6,884),sym,MICRO,'#fff' if sym=='Ⅱ' else '#716c81')
    txt(d,(411,885),'VELOCIDADE',MICRO,C['muted']);txt(d,(476,885),'0.5×    1×    2×    4×',MICRO,C['orange']);txt(d,(967,885),f'00:00.{stage*190:03d}',MICRO,C['muted'])
    # Inspector with variables and a time-travel log
    d.line((1116,77,1116,921),fill=C['line']);txt(d,(1134,84),'INSPEÇÃO DO ESTADO',MICRO,'#a96756');
    inspectTitle={'avl':['Comparar valores','Descer à esquerda','Giro duplo','Nova raiz: 25','Árvore equilibrada','Trace finalizado'][stage], 'bfs':['Fila preparada','Visitar A','Explorar vizinhos','Fila avança','Encontrar H','Caminho mínimo'][stage], 'list':['Ler a cabeça','Guardar next','Trocar referência','Avançar current','Reapontar nós','Nova cabeça: 28'][stage]}[kind]
    txt(d,(1133,105),inspectTitle,TITLE,C['ink']);paragraph(d,1136,140,265,'Snapshot capturado neste ponto da execução.',MICRO,C['muted'],spacing=2,limit=2);txt(d,(1364,84),f'S—{stage+1:02d}',MICRO,'#aaa7b2')
    txt(d,(1135,178),'VARIÁVEIS LOCAIS',MICRO,'#595569');txt(d,(1324,178),'ESCOPO',MICRO,'#a5a2ae');d.line((1134,193,1414,193),fill=C['line'])
    vars={'avl':[('key','22'),('node.key','30'),('balance','+2'),('node.left','20'),('node.right','40')], 'bfs':[('queue','[B, C, E]'),('visited','{A, B, C}'),('current','D'),('goal','H'),('previous[E]','B')], 'list':[('head','4'),('previous','19'),('current','28'),('next','null'),('node.next','19')]}[kind]
    for i,(k,v) in enumerate(vars):
      y=202+i*22;txt(d,(1139,y),k,MONO,'#7a6685');txt(d,(1340,y),v,MONO,C['orange'] if i==stage%len(vars) else '#58556a');d.line((1135,y+17,1411,y+17),fill='#e1dfe8')
    txt(d,(1135,331),'PILHA DE CHAMADAS',MICRO,'#595569');txt(d,(1363,331),'03 FRAMES',MICRO,'#a5a2ae');d.line((1134,346,1414,346),fill=C['line'])
    for i,label in enumerate(['insertAVL(node, key)','rebalanceIfNeeded(node)','main()'] if kind=='avl' else ['bfs(graph, A, H)','for (next of graph[node])','main()'] if kind=='bfs' else ['reverse(head)','while (current !== null)','main()']):
      y=354+i*26;box(d,(1135,y,1413,y+22),'#f4e9e5' if i==0 else '#f0eff5');txt(d,(1141,y+7),f'{i:02d}',MICRO,'#aaa7b4');txt(d,(1166,y+7),label,MICRO,C['ink'] if i==0 else '#6b687b');txt(d,(1372,y+7),'ATIVO' if i==0 else 'LOCAL',MICRO,'#b0aeba')
    txt(d,(1135,452),'TRILHA DE EVENTOS',MICRO,'#595569');txt(d,(1370,452),'LIMPAR',MICRO,'#a5a2ae');d.line((1134,467,1414,467),fill=C['line'])
    log=['alloc Node(30)','compare 22 < 30','descend left','update height','rotateLeft(20)','rotateRight(30)'] if kind=='avl' else ['queue ← A','visit A','enqueue B','enqueue C','dequeue B','visit D'] if kind=='bfs' else ['read head','save next','write current.next','advance prev','advance current','return previous']
    for i,label in enumerate(log[-(stage+1):]):
      y=477+i*25;col=C['orange'] if i==min(stage,len(log)-1) else '#8d8999';txt(d,(1139,y),f'{i+1:02d}',MICRO,'#aaa7b4');txt(d,(1166,y),label,MICRO,col)
    d.line((1134,857,1413,857),fill=C['line']);txt(d,(1135,873),'CHECKPOINT',MICRO,'#a09daa');txt(d,(1301,873),f'KC-{0x8f21+stage*37:04X} · REVERSÍVEL',MICRO,C['teal'])
    return im

def draw_tree(d,stage):
    states=[{30:(0,0),20:(-1,1),40:(1,1),10:(-1.5,2),25:(-.5,2),22:(-1,3)}, {30:(0,0),20:(-1,1),40:(1,1),10:(-1.5,2),25:(-.5,2),22:(-1,3)}, {30:(0,0),25:(-1,1),40:(1,1),20:(-1.5,2),22:(-.5,2),10:(-2,3)}, {25:(0,0),20:(-1,1),30:(1,1),10:(-1.5,2),22:(-.5,2),40:(1.5,2)}, {25:(0,0),20:(-1,1),30:(1,1),10:(-1.5,2),22:(-.5,2),40:(1.5,2)}, {25:(0,0),20:(-1,1),30:(1,1),10:(-1.5,2),22:(-.5,2),40:(1.5,2)}][stage]
    cx,cy=660,520;xs=100;ys=69;points={v:(cx+x*xs,cy+y*ys) for v,(x,y) in states.items()}
    for v,(x,y) in points.items():
      children=[]
      if v==25:children=[20,30]
      elif v==30:children=[40]
      elif v==20:children=[10,22]
      elif v==40:children=[]
      elif v==30 and 25 in points:children=[25,40]
      for c in children:
        if c in points:d.line((x,y,points[c][0],points[c][1]),fill='#c6c3d2',width=2)
    # reliable edges according to actual pictured topology
    edges=[(25,20),(25,30),(20,10),(20,22),(30,40)] if 25 in points else [(30,20),(30,40),(20,10),(20,25),(25,22)]
    for a,b in edges:
      if a in points and b in points:d.line((points[a][0],points[a][1],points[b][0],points[b][1]),fill='#c6c3d2',width=2)
    focus={20,25,30} if stage<4 else {25}
    for val,(x,y) in points.items():
      active=val in focus;d.ellipse((x-18,y-18,x+18,y+18),fill=C['orange'] if active else C['white'],outline='#cf5f43' if active else '#aaa6bb',width=2);bb=d.textbbox((0,0),str(val),font=MONO);d.text((x-(bb[2]-bb[0])/2,y-5),str(val),font=MONO,fill='#fff' if active else C['ink']);d.text((x-7,y+24),f'h{3 if val==20 else 2 if val==25 else 1}',font=MICRO,fill='#9692a1')

def draw_graph(d,stage):
    pos={'A':(355,560),'B':(470,486),'C':(470,626),'D':(610,475),'E':(610,555),'F':(610,657),'G':(770,516),'H':(900,600)};edges={'A':['B','C'],'B':['D','E'],'C':['E','F'],'D':['G'],'E':['G','H'],'F':['H'],'G':['H']};visited=set(['A','B','C','D','E','G','H'][:max(1,stage+1)]);active=['A','A','B','D','E','H'][stage];path={'H','E','B','A'} if stage>=4 else set()
    for a,ns in edges.items():
      for b in ns:
        d.line((*pos[a],*pos[b]),fill=C['violet'] if b in path and a in path else '#c7c4d2',width=2)
    for name,(x,y) in pos.items():
      col=C['orange'] if name==active else C['yellow'] if name in path else C['teal'] if name in visited else C['white'];d.ellipse((x-18,y-18,x+18,y+18),fill=col,outline='#aaa6b9',width=1);bb=d.textbbox((0,0),name,font=MONO);d.text((x-(bb[2]-bb[0])/2,y-5),name,font=MONO,fill='#fff' if col!=C['white'] else C['ink'])

def draw_list(d,stage):
    vals=[4,7,12,19,28];positions=[360,490,620,750,880];rev=stage>=2
    arr=list(reversed(vals[:max(1,min(5,stage+1))])) if rev else vals
    for i,v in enumerate(vals):
      x=positions[i];active=(v==[4,28,28,19,7,4][stage]);d.rounded_rectangle((x-25,530,x+25,570),radius=5,fill=C['orange'] if active else C['white'],outline='#cf5f43' if active else '#b4b0c3',width=2);bb=d.textbbox((0,0),str(v),font=MONO);d.text((x-(bb[2]-bb[0])/2,545),str(v),font=MONO,fill='#fff' if active else C['ink']);d.text((x-9,579),f'@{i}',font=MICRO,fill='#92909d')
    links=[(0,1),(1,2),(2,3),(3,4)] if stage<2 else [(4,3),(3,2),(2,1),(1,0)]
    for a,b in links:
      x1=positions[a]+(24 if b>a else -24);x2=positions[b]-(24 if b>a else -24);d.line((x1,550,x2,550),fill=C['violet'],width=2);sign=1 if b>a else -1;d.polygon([(x2,550),(x2-7*sign,546),(x2-7*sign,554)],fill=C['violet'])
    text_y=480;txt(d,(positions[0]-12,text_y),'head',MICRO,C['purple']);txt(d,(positions[min(stage,4)]-12,text_y-24),'curr',MICRO,C['orange']);txt(d,(positions[max(0,3-stage%4)]-12,text_y+24),'prev',MICRO,C['teal'])

frames=[base('avl',i) for i in range(6)]
base('avl',3).quantize(colors=160,method=2).save(OUT/'kineticode-avl.png',optimize=True)
base('bfs',4).quantize(colors=160,method=2).save(OUT/'kineticode-bfs.png',optimize=True)
base('list',3).quantize(colors=160,method=2).save(OUT/'kineticode-pointers.png',optimize=True)
tour=[im.resize((1120,747),Image.Resampling.LANCZOS).quantize(colors=128,method=2) for im in frames]
tour[0].save(OUT/'kineticode-time-travel.gif',save_all=True,append_images=tour[1:],duration=[2500]*6,loop=0,optimize=True,disposal=2)
print('Created three layout previews and one 15-second time-travel GIF. All quote lines were width-checked against the sidebar card.')
