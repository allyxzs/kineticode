import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";

const root = new URL("../", import.meta.url);

test("entry files exist", () => {
  for (const file of ["index.html", "app.js", "styles.css", "README.md", "LICENSE"]) {
    assert.ok(existsSync(new URL(file, root)), `${file} should exist`);
  }
});

test("index.html wires stylesheet, script and title", () => {
  const html = readFileSync(new URL("index.html", root), "utf8");
  assert.match(html, /styles\.css/);
  assert.match(html, /app\.js/);
  assert.match(html, /<title>[^<]*KinetiCode/i);
  assert.match(html, /lang="pt-BR"/);
});

test("app.js parses as valid JavaScript", () => {
  execFileSync(process.execPath, ["--check", new URL("app.js", root).pathname]);
});

test("README documents the visual debugger", () => {
  const readme = readFileSync(new URL("README.md", root), "utf8");
  assert.match(readme, /KinetiCode/);
  assert.match(readme, /time travel/i);
});
