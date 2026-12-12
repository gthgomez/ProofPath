import { describe, expect, it } from "vitest";
import { contentPack } from "@/content/seed";
import { getMissionSupportedLessonIds } from "@/domain/progress";
import { runLessonSandbox } from "@/sandbox/runner";

const solutions: Record<string, string> = {
  "ai-test-loop": `
    function formatUser(user) {
      return typeof user?.name === 'string' && user.name.trim() || 'Unknown user';
    }
    const aiJudgmentNote = 'AI missed whitespace';
    const counterexample = {name:'   '};`,
  "ai-diff-review": `
    const aiReview = { accepted:['label'], rejected:['library'], verification:'test passed' };
    function inScope(paths) { return paths.length > 0 && paths.every(p => p === 'labels.js'); }`,
  "ai-app-boundaries": `
    const boundary = {mobile:['task'], server:['provider API key']};
    function validPlan(x) {
      return typeof x?.task === 'string' && x.task.trim().length > 0 &&
        Number.isInteger(x.minutes) && x.minutes > 0 && x.minutes <= 60;
    }`,
  "ai-retrieval-grounding": `
    const retrievedIds = ['abc'];
    const answer = { text: 'A', citations: ['abc'] };
    function citationsAreGrounded(result, ids) {
      return Array.isArray(result?.citations) && result.citations.length > 0 &&
        result.citations.every(id => ids.includes(id));
    }`,
  "ml-metrics": `
    const metricCard = {score:'accuracy 80%',sampleSize:10,split:'by person',failure:'false positives',limitation:'small'};
    function leaks(train,test) {return test.some(id => train.includes(id));}`,
  "ml-confusion-matrix": `
    function countMatrix(labels, guesses) {
      const counts = {tp:0,fp:0,tn:0,fn:0};
      labels.forEach((y,i) => counts[(y === guesses[i] ? 't' : 'f') + (guesses[i] ? 'p' : 'n')]++);
      return counts;
    }
    const matrix = countMatrix([0,0,1,1], [0,1,0,1]);`,
  "testing-regression-harness": `
    const cases = [1,0,30,''].map(minutes => ({input:{minutes},expected:minutes || 'invalid'}));
    function summarizeMinutes({minutes}) {
      return Number.isInteger(minutes) && minutes > 0 ? minutes : 'invalid';
    }`,
  "debugging-failure-log": `
    function isUsefulLog(log) {
      return ['symptom','hypothesis','fix','verifier','residualRisk'].every(k =>
        typeof log[k] === 'string' && log[k].trim().length > 0);
    }`
};

describe("Offline transfer tasks", () => {
  it.each(Object.entries(solutions))("%s rejects the starter and accepts a solution", async (slug, code) => {
    const lesson = contentPack.lessons.find(entry => entry.id === "lesson-" + slug)!;
    const spec = lesson.workshop.miniProject.runnerSpec;
    expect((await runLessonSandbox(spec, lesson.id, spec.starterCode)).passed).toBe(false);
    const result = await runLessonSandbox(spec, lesson.id, code);
    expect(result.passed, result.stderr || result.testResults[0]?.message).toBe(true);
  });

  it("pairs each mission with preparation, a distinct repair case and a reviewer artifact", () => {
    const cases = new Set<string>();
    for (const mission of contentPack.projectMissions) {
      expect(getMissionSupportedLessonIds(mission, contentPack.lessons, contentPack).length).toBeGreaterThan(0);
      expect(mission.expectedArtifacts.length).toBeGreaterThan(0);
      expect(mission.verificationCommands.length).toBeGreaterThan(0);
      const task = mission.phases.find(phase => phase.id.endsWith("-verify"))!.tasks[0];
      expect(task).toBeTruthy();
      expect(cases.has(task)).toBe(false);
      cases.add(task);
    }
  });
});
