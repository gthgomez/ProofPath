import { afterAll, beforeAll, expect, it } from "vitest";
import { contentPack } from "@/content/seed";
import { rehearsalSpec, rehearsals } from "@/content/python/rehearsals";
import { runLessonSandbox } from "@/sandbox/runner";

const examples: Record<string,string> = {
  "zero-files-folders": "print('Welcome')\nprint('py')",
  "zero-terminal": "print('python fare.py')\nprint('Total 8')",
  "zero-first-script": "print('East')\nprint('Platform 6')",
  "zero-change-rerun": "print('2 places')",
  "zero-first-error": "print('Boarding')",
  "literals": "print(type(\"07\"))\nprint(type(2))\nprint(type(False))",
  "assignment": "points=4\nprint(points)\npoints=9\nprint(points)",
  "print-values": "player='Ava'\nprint('player')\nprint(player)",
  "numbers": "price=7\npacks=4\ntotal=price*packs\nprint(total)",
  "strings": "raw='  nB7  '\nclean=raw.strip().upper()\nprint(clean)",
  "fstrings": "item='Pear'\nquantity=3\nprint(f'{item} x {quantity}')",
  "lists": "stops=['Oak','Pine','Lake']\nstops[1]='Ash'\nprint(stops[1])",
  "dicts": "ticket={'zone':'West'}\nprint(ticket['zone'])",
  "list-of-dicts": "orders=[{'price':6},{'price':11}]\nprint(orders[1]['price'])",
  "strings-cleanup": "raw='  PaPEr  '\nlabel=raw.strip().lower()\nprint(label)",
  "decisions": "def size(kg):\n    return 'small' if kg <= 5 else 'large'",
  "loops": "def total(gifts):\n    return sum(gifts)",
  "foundation-capstone": "def report(orders):\n    return sum(o['price'] for o in orders), sum(o['price'] >= 20 for o in orders)",
  "why-functions": "def charge(n):\n    return n*3\nprint(charge(2))\nprint(charge(3))",
  "def-call": "def bell():\n    print('Ring')\nbell()\nbell()",
  "parameters": "def welcome(name):\n    print(f'Hi {name}')\nwelcome('Kai')\nwelcome('Lou')",
  "return": "def double(fare):\n    return 2 * fare",
  "print-vs-return": "def after_discount(price):\n    return price-2\nnet=after_discount(10)\nprint(net*3)",
  "functions-capstone": "def qualifies(price,limit):\n    return price>=limit\ndef count_free(prices,limit):\n    return sum(qualifies(p,limit) for p in prices)"
};
const active = contentPack.modules.filter(m => m.trackId === "track-python")
  .sort((a,b) => a.sortOrder - b.sortOrder).flatMap(m => m.lessonIds)
  .map(id => id.slice("lesson-python-".length));
it("attaches one follow-up per active lesson, in order", () => {
  expect(Object.keys(rehearsals)).toEqual(active);
  expect(Object.keys(examples)).toEqual(active.slice(0,24));
  for (const key of active.slice(24)) expect(typeof rehearsals[key]).toBe("string");
});
beforeAll(() => { globalThis.__proofpathImportRuntimeModuleForTests = name => import(name); });
afterAll(() => { globalThis.__proofpathImportRuntimeModuleForTests = undefined; });
it.each(Object.entries(examples))("checks %s using independent code and rejects an unfinished attempt", async (key, code) => {
  const task = rehearsals[key]!;
  if (typeof task === "string") throw new Error(key);
  const spec = { ...rehearsalSpec(task), timeoutMs: 30000 };
  const run = (text: string) => runLessonSandbox(spec, "rehearse-" + key, text);
  const solved = await run(code);
  expect(solved.passed, solved.stderr + JSON.stringify(solved.testResults)).toBe(true);
  expect((await run(spec.starterCode || 'print("other")')).passed).toBe(false);
  expect((await run(code + '\nprint("extra")')).passed).toBe(false);
}, 35000);
it.each([
  ["decisions", "def size(kg): return 'small' if kg == 5 else 'large'"],
  ["loops", "def total(gifts): return 9 if gifts else 0"],
  ["foundation-capstone", "def report(orders): return 60,2"],
  ["why-functions", "def charge(n): return {2:6,3:9}.get(n,0)\nprint(6)\nprint(9)"],
  ["def-call", "def bell(): pass\nprint('Ring')\nprint('Ring')"],
  ["parameters", "def welcome(name): pass\nprint('Hi Kai')\nprint('Hi Lou')"],
  ["return", "def double(fare): return 8"],
  ["print-vs-return", "def after_discount(price): return 8\nnet=8\nprint(24)"],
  ["functions-capstone", "def qualifies(price,limit): return price == limit\ndef count_free(prices,limit): return 2"]
])("a plausible shortcut in %s must fail after the public example passes", async (key, code) => {
  const task = rehearsals[key]!;
  if (typeof task === "string") throw new Error(key);
  const run = await runLessonSandbox({ ...rehearsalSpec(task), timeoutMs: 30000 }, "rehearse-" + key, code);
  expect(run.testResults[0]?.passed, run.stderr).toBe(true);
  expect(run.passed).toBe(false);
}, 35000);
