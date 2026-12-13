#pragma once
// Minimal C++ trace event serializer example. Link any JSON library in your own adapter.
// Each event is data; KinetiCode imports the resulting JSON and never runs it.
#include <string>
#include <utility>
#include <vector>

struct KinetiCodeEvent {
  int time_ms;
  int line; // 1-based source line; use 0 for the initial state.
  std::string kind;
  std::string title;
  std::string detail;
  std::string snapshot_json;
};

// Your adapter can serialize this envelope with nlohmann/json, RapidJSON, etc.:
// {
//   "format":"kineticode-trace", "version":1, "language":"C++",
//   "title":"List reversal", "code":["..."],
//   "events":[{"time":0,"line":1,"kind":"rewire","title":"...",
//     "detail":"...","focus":[7,4],"variables":{"current":"7"},
//     "stack":["reverse(head)"],"snapshot":{"type":"list","nodes":[]}}]
// }
inline KinetiCodeEvent make_event(int time, int line, std::string kind,
                                  std::string title, std::string detail,
                                  std::string snapshot_json) {
  return {time, line, std::move(kind), std::move(title),
          std::move(detail), std::move(snapshot_json)};
}
