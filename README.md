<div align="center">

# KinetiCode

### O código anda. Você vê para onde os dados vão.

**Visual debugger · time travel · estruturas de dados ao vivo**

![TypeScript](https://img.shields.io/badge/TypeScript-Canvas_2D-51466f?style=flat-square&logo=typescript&logoColor=white)
![Sem dependências](https://img.shields.io/badge/dependências-zero-ee704e?style=flat-square)
![Licença](https://img.shields.io/badge/licença-MIT-6c9690?style=flat-square)

</div>

> **15 segundos de execução:** acompanhe uma inserção AVL, a rotação e o estado final. O GIF é uma prévia ilustrada do fluxo de depuração.

![Tour de 15 segundos do KinetiCode e da linha do tempo reversível](docs/previews/kineticode-time-travel.gif)

KinetiCode transforma uma execução instrumentada em uma sequência de snapshots navegáveis. Avance, recue, pause ou arraste a linha do tempo para ver a árvore, o grafo ou os ponteiros exatamente como estavam naquele evento. O painel também mostra a linha do código, variáveis, pilha e trilha de eventos.

## A bancada

A interface lembra uma oficina de depuração: editor à esquerda, estrutura em foco ao centro e inspeção de estado à direita. A paleta lilás, ameixa e laranja separa o fundo, os nós ativos e os eventos sem recorrer a painéis brilhantes ou efeitos decorativos.

| AVL · rotação dupla | BFS · busca em largura |
| --- | --- |
| ![Árvore AVL antes e depois dos giros](docs/previews/kineticode-avl.png) | ![Grafo com fila, nós visitados e caminho](docs/previews/kineticode-bfs.png) |

### Ponteiros em movimento

![Lista ligada durante a inversão de referências](docs/previews/kineticode-pointers.png)

As imagens são prévias ilustradas do layout e das estruturas. O GIF resume o fluxo visual para leitura rápida no GitHub.

## O que você pode explorar

- **Árvore AVL:** inserção recursiva, alturas, fator de equilíbrio e rotações simples ou duplas.
- **Busca BFS:** fila, conjunto de visitados, predecessores e reconstrução do menor caminho.
- **Lista ligada:** leitura de `next`, troca de referência e avanço dos ponteiros `previous`, `current` e `next`.
- **Time travel:** reproduza, pause, avance ou retroceda evento por evento; arraste a régua para qualquer snapshot.
- **Inspeção contextual:** linha ativa, variáveis locais, stack frames, foco e trilha recente.
- **Ritmo de leitura:** 0,5×, 1×, 2× ou 4×, além das teclas de seta e espaço.
- **Importação e exportação:** leia ou salve traces versionados em JSON.
- **Visualização adaptável:** Canvas 2D para desenhar nós, arestas e referências com custo leve.

## Começar

O visualizador não exige instalação de dependências. Sirva os arquivos estáticos por HTTP:

```bash
git clone https://github.com/allyxzs/kineticode.git
cd kineticode
python -m http.server 8000
```

Abra `http://localhost:8000` e escolha uma demonstração na coluna esquerda. Você também pode abrir `index.html` diretamente, mas alguns navegadores limitam importação/exportação em páginas `file://`.

## Importar um trace externo

O app **não executa código arbitrário**. Para usar Python, JavaScript ou C++, instrumente a execução no seu próprio runtime, registre snapshots e importe o JSON produzido. O formato precisa incluir `format: "kineticode-trace"`, versão `1`, linguagem, linhas de código e uma lista ordenada de eventos.

Cada evento pode ter:

| Campo | Conteúdo |
| --- | --- |
| `time` | Tempo relativo em milissegundos |
| `line` | Linha atual no array `code` (1-based; `0` para estado anterior à primeira linha) |
| `kind` | Tipo curto, por exemplo `compare`, `enqueue`, `rotate` ou `rewire` |
| `title`, `detail` | Resumo legível para a trilha e o painel de estado |
| `focus` | Valores/IDs que devem receber destaque |
| `variables` | Mapa com nomes e valores locais serializáveis |
| `stack` | Frames de chamada, do mais recente ao chamador |
| `snapshot` | Estrutura serializável (`tree`, `graph`, `list` ou um formato customizado) |

Exemplo reduzido:

```json
{
  "format": "kineticode-trace",
  "version": 1,
  "language": "Python",
  "title": "BFS · meu grafo",
  "filename": "search.py",
  "functionName": "bfs(graph, start, goal)",
  "category": "BUSCA EM GRAFOS",
  "visualLabel": "GRAFO · BFS",
  "description": "Uma busca instrumentada",
  "code": ["queue = [start]", "node = queue.pop(0)"],
  "events": [
    {
      "time": 0,
      "line": 1,
      "kind": "enqueue",
      "title": "Adicionar A à fila",
      "detail": "A é o primeiro nó a explorar.",
      "focus": ["A"],
      "variables": {"queue": "[A]", "visited": "{A}"},
      "stack": ["bfs(graph, A, H)"],
      "snapshot": {
        "type": "graph",
        "positions": {"A": [0.2, 0.5]},
        "graph": {"A": []},
        "queue": ["A"],
        "visited": ["A"],
        "previous": {},
        "current": "A",
        "path": []
      }
    }
  ]
}
```

Clique em **Importar trace** e escolha o arquivo. Os traces ficam no navegador e não são enviados a um servidor. O snapshot do exemplo é mínimo; para ver mais estrutura, informe outros nós e arestas em `positions` e `graph`.

### Instrumentação em JavaScript/TypeScript

O projeto inclui um helper pequeno em [`examples/trace-recorder.ts`](examples/trace-recorder.ts), que copia snapshots serializáveis e monta o documento JSON. Python e C++ têm exemplos mínimos em [`examples/python_trace.py`](examples/python_trace.py) e [`examples/cpp_trace.hpp`](examples/cpp_trace.hpp); ambos escrevem um trace compatível que você pode importar.

## Controles

| Ação | Controle |
| --- | --- |
| Reproduzir / pausar | `Espaço` ou botão ▶/Ⅱ |
| Evento anterior / próximo | `←` / `→` |
| Início e fim | botões `|◀` e `▶|` |
| Ir a qualquer evento | puxar o marcador da linha do tempo |
| Alterar o ritmo | menu de velocidade |
| Guardar ou compartilhar a sessão | `Exportar JSON` |

## Limites e segurança

As três demonstrações rodam funções instrumentadas incluídas no próprio app e gravam cópias de snapshots. O visualizador não conecta sozinho a um processo Python, Node ou C++, não modifica arquivos e não executa trace importado. A importação trata o JSON como dado e não avalia código.

As capturas e o GIF deste README foram gerados por um script de composição para documentar o layout; não são gravações reais do navegador. Ao carregar traces grandes, mantenha os snapshots enxutos para que o histórico e a régua continuem responsivos.

## Estrutura

```text
kineticode/
├── index.html                    # bancada e painéis do debugger
├── styles.css                    # layout responsivo
├── app.js                        # demos, snapshots, time travel e Canvas
├── assets/mark.svg               # marca KinetiCode
├── examples/                     # gravadores TypeScript, Python e C++
├── docs/previews/                # imagens e GIF ilustrativos
└── scripts/create_previews.py    # gera as prévias do README
```

Para recriar as imagens e o GIF, instale Pillow e rode `python scripts/create_previews.py`. O script mede as linhas do caderno lateral e interrompe a geração se o texto ultrapassar a largura definida para o cartão.

## Licença

MIT — consulte [LICENSE](LICENSE).
