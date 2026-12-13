export type TraceEvent = {
  time: number;
  line: number;
  kind: string;
  title: string;
  detail?: string;
  focus?: Array<string | number>;
  variables?: Record<string, string | number | boolean | null>;
  stack?: string[];
  snapshot: unknown;
};

export class TraceRecorder {
  private events: TraceEvent[] = [];
  constructor(
    private readonly code: string[],
    private readonly language = 'TypeScript',
    private readonly title = 'Instrumented run',
    private readonly filename = 'trace.ts',
  ) {}

  record(event: Omit<TraceEvent, 'time'> & { time?: number }): void {
    this.events.push({
      ...event,
      time: event.time ?? (this.events.length ? this.events.at(-1)!.time + 80 : 0),
      snapshot: JSON.parse(JSON.stringify(event.snapshot)),
    });
  }

  toJSON() {
    return {
      format: 'kineticode-trace',
      version: 1,
      language: this.language,
      title: this.title,
      filename: this.filename,
      functionName: 'instrumented()',
      category: 'TRACE IMPORTADO',
      visualLabel: 'SNAPSHOT EXTERNO',
      description: 'Execução instrumentada no runtime de origem.',
      code: this.code,
      events: this.events,
    };
  }
}

// Example:
// const trace = new TraceRecorder(source.split('\n'), 'TypeScript', 'AVL insert', 'avl.ts');
// trace.record({ line: 4, kind: 'compare', title: '22 < 30', focus: [22, 30], snapshot: { type: 'tree', root } });
// download(JSON.stringify(trace.toJSON(), null, 2));
