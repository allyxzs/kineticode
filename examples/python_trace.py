"""Tiny Python-side writer for the KinetiCode JSON import format."""
from __future__ import annotations
import json
from pathlib import Path

class TraceRecorder:
    def __init__(self, code: list[str], title: str, filename: str = "trace.py"):
        self.document = {
            "format": "kineticode-trace", "version": 1, "language": "Python",
            "title": title, "filename": filename, "functionName": "instrumented()",
            "category": "TRACE IMPORTADO", "visualLabel": "SNAPSHOT EXTERNO",
            "description": "Execução instrumentada no runtime Python.", "code": code, "events": [],
        }

    def record(self, *, line: int, kind: str, title: str, snapshot: dict,
               detail: str = "", focus: list | None = None,
               variables: dict | None = None, stack: list[str] | None = None) -> None:
        previous = self.document["events"][-1]["time"] if self.document["events"] else -80
        event = {"time": previous + 80, "line": line, "kind": kind, "title": title,
                 "detail": detail, "focus": focus or [], "variables": variables or {},
                 "stack": stack or [], "snapshot": json.loads(json.dumps(snapshot))}
        self.document["events"].append(event)

    def save(self, path: str = "trace.kineticode.json") -> None:
        Path(path).write_text(json.dumps(self.document, indent=2), encoding="utf-8")

if __name__ == "__main__":
    code = ["queue = [start]", "node = queue.pop(0)"]
    trace = TraceRecorder(code, "BFS · tiny graph", "search.py")
    trace.record(line=1, kind="enqueue", title="Adicionar A à fila",
                 snapshot={"type":"graph", "positions":{"A":[.2,.5]}, "graph":{"A":[]},
                           "queue":["A"], "visited":["A"], "previous":{}, "current":"A", "path":[]},
                 focus=["A"], variables={"queue":"[A]"}, stack=["bfs(graph, A, H)"])
    trace.save()
