import type { Lesson, LessonPracticeBlock, Quiz } from "@/domain/types";
import { shuffleQuizChoices, workshop } from "../python/shared";

// ML Foundations track. Mirrors the python/level-N.ts split: this file owns the
// track's lessons and quizzes, and the shared builders in
// src/content/python/shared.ts do the rest.

const mlMetricsPracticeReps: LessonPracticeBlock[] = [
  {
    tier: "diagnose",
    starterCode: "// An always-negative baseline on held-out examples\nconst total = 100, positives = 2;\nconsole.log('Accuracy', (total - positives) / total, 'Recall', 0 / positives);",
    expectedOutput: "The score is not trustworthy by itself: a model that always predicts negative can score 98% here while missing both positives.",
    checkYourAnswer: "Look at class balance before celebrating accuracy. What happens to the two positive examples?"
  },
  {
    tier: "transfer",
    starterCode: "// Compare two urgent ticket filters. Vary the cost of a miss.\nconst cost = (misses, alarms) => 20 * misses + alarms;\nconsole.log(cost(3, 1), cost(1, 10));",
    expectedOutput: "Favor recall for the urgent class, then report precision and the review cost alongside it.",
    checkYourAnswer: "The right metric depends on which error hurts more. Explain the tradeoff instead of choosing one number automatically."
  }
];

const mlConfusionMatrixPracticeReps: LessonPracticeBlock[] = [
  {
    tier: "diagnose",
    starterCode: "const matrix = { tp: 8, fp: 2, fn: 5, tn: 20 };\nconsole.log(matrix.fn);",
    expectedOutput: "The matrix reports 5 false negatives.",
    checkYourAnswer: "False negatives are real positives the model missed. Ask what user harm happens when this number is high."
  },
  {
    tier: "diagnose",
    starterCode: "const matrix = { tp: 12, fp: 6, fn: 1, tn: 30 };\nconsole.log(matrix.fp);",
    expectedOutput: "The matrix reports 6 false positives.",
    checkYourAnswer: "False positives are negative examples predicted positive. They matter when incorrect alerts or approvals are costly."
  },
  {
    tier: "transfer",
    starterCode: "const matrix = { tp: 9, fp: 1, fn: 9, tn: 40 };\nconsole.log(matrix.tp + matrix.fn);",
    expectedOutput: "18 actual positive examples",
    checkYourAnswer: "This rep ties the cells back to the data. Actual positives are true positives plus false negatives."
  }
];

export const mlLessons: Lesson[] = [
    {
      id: "lesson-ml-metrics",
      moduleId: "module-ml-core",
      slug: "ml-metrics",
      title: "Metrics Need Context",
      summary: "A model score is only useful when you know the split, metric, and failure cases.",
      bodyMarkdown: "Accuracy can hide weak spots. Always ask what was measured, what data was held out, and which examples failed. To estimate performance on new people, keep every record for one person on the same side of the split. Train on Jo and Sam, then test on Jo and Mia. Jo appears twice across the split, so regroup by person and rerun the evaluation before publishing a score.",
      estimatedMinutes: 7,
      difficulty: "foundation",
      skillIds: ["skill-ml-metrics", "skill-testing-debugging"],
      quizId: "quiz-ml-metrics",
      desktopTask: "Write a short model-card note for a toy classifier result.",
      evidencePrompt: "Capture the metric, sample size, and one known limitation.",
      workshop: workshop(
        "Explain one model result without overclaiming it.",
        "Practical AI work needs engineers who can read metrics and spot weak evidence.",
        "A metric needs context: split, sample size, target label, failure examples, and limits.",
        "Accuracy 92% on 50 examples is weaker than it sounds if the minority class only had 3 examples.",
        "Write a model-card note with metric, sample size, split, one failure, and one limitation.",
        "This prepares the ML Metrics Report mission.",
        "What would make this model result untrustworthy in production?",
        ["Reporting accuracy alone", "No failure example", "No sample-size context"],
        undefined,
        {
          language: "Machine learning evaluation",
          tools: ["model card note", "metrics", "sample results"],
          synopsis: "You are learning how to explain a model score with enough context that a reader knows what was measured and what could still fail.",
          prerequisites: ["Know that a model makes predictions on examples.", "Have a toy metric or sample result to describe."],
          testingFocus: "You will test whether the metric claim is honest by naming the split, sample size, failure example, and limitation."
        },
        {
          starterCode: "const test = {correct: 46, size: 50, minority: 3, miss: 'abbreviated notes'};\nconsole.log('Held-out accuracy', 100 * test.correct / test.size);\nconsole.log('Rare examples', test.minority, 'Failure', test.miss);",
          expectedOutput: "A metric note that includes score, sample size, split, one failure example, and one limitation.",
          checkYourAnswer: "If the note only says 92% accuracy, it is not enough. Add the context a reviewer needs to judge the claim."
        },
        {
          title: "Write a model metric card",
          goal: "Detect overlap between training and evaluation IDs before trusting the metric card.",
          steps: ["Check the split for repeated people, then record the metric and sample size", "Add one failure example", "Add one limitation and one next evaluation you would run"],
          deliverables: ["Metric card note", "Failure example", "Limitation and next-check note"],
          verifierCommand: "Review the note and confirm it includes score, split, sample size, failure, and limitation.",
          expectedEvidence: "A model-card style note that makes the metric claim inspectable.",
          projectConnection: "This is the mini version of the ML Metrics Report mission.",
          tester: {
            codeLabel: "Paste your metric card note",
            outputLabel: "Paste your checklist review",
            requiredCodeIncludes: ["accuracy", "sample size", "split", "failure", "limitation"],
          requiredOutputIncludes: ["score", "split", "sample size", "failure", "limitation"],
          successMessage: "Your metric card proof gives the score enough context to inspect.",
          failureMessage: "The tester needs metric context in the note and checklist output covering score, split, sample size, failure, and limitation."
          },
          runnerSpec: {
            language: "javascript",
            starterCode: "const metricCard = {\n  score: 'accuracy = 92%',\n  sampleSize: 50,\n  split: 'held-out test set',\n  failure: 'misses short notes with abbreviations',\n  limitation: 'minority class has 3 examples'\n};\n\n// IDs identify people. Return true if a person occurs in both sets.\n// Example: ['a','b'] and ['b','c'] leak information about b.\nfunction leaks(trainIds, testIds) { return false; }",
            visibleTests: [
              {
                id: "metric-card-has-context",
                name: "Metric card has context",
                code: "for (const key of ['score', 'sampleSize', 'split', 'failure', 'limitation']) {\n  if (!metricCard[key]) throw new Error(`missing ${key}`);\n}\nif (leaks(['u1','u2'],['u3','u2']) !== true || leaks(['x'],['x']) !== true) throw new Error('Look for a shared ID anywhere in both groups.');\nif (leaks(['a','a'],['b']) !== false || leaks([],['b']) !== false || leaks(['a'],['aa']) !== false) throw new Error('Compare whole IDs across the split. A repeat within training alone does not cross the split.');\nconsole.log('score split sample size failure limitation passed');",
                expectedOutputIncludes: ["score", "split", "sample size", "failure", "limitation"]
              }
            ],
            hiddenTests: [],
            expectedOutput: ["score", "split", "sample size", "failure", "limitation"]
          }
        },
        mlMetricsPracticeReps
      )
    },
    {
      id: "lesson-ml-confusion-matrix",
      moduleId: "module-ml-core",
      slug: "ml-confusion-matrix",
      title: "Confusion Matrices Reveal Failure Patterns",
      summary: "Count true positives, false positives, false negatives, and true negatives before trusting a model score.",
      bodyMarkdown: "Accuracy can look fine while one class fails badly. A confusion matrix shows which errors happened so the next evaluation can focus on the real weak spot. A classifier that always predicts 0 can look accurate on a rare class. Count its missed positives before deciding whether the model is useful.",
      estimatedMinutes: 11,
      difficulty: "foundation",
      skillIds: ["skill-ml-metrics", "skill-testing-debugging"],
      quizId: "quiz-ml-confusion-matrix",
      desktopTask: "Calculate a confusion matrix for six toy predictions and explain one failure pattern.",
      evidencePrompt: "Capture the counts, one derived metric, and a limitation of the tiny sample.",
      workshop: workshop(
        "Calculate a confusion matrix and use it to explain one model failure pattern.",
        "Practical ML evaluation starts with counts a reviewer can inspect before trusting summary metrics.",
        "For binary classification, true positives are positive examples predicted positive, false positives are negatives predicted positive, false negatives are positives predicted negative, and true negatives are negatives predicted negative.",
        "For labels [1, 1, 0, 0] and predictions [1, 0, 1, 0], the matrix has one true positive, one false negative, one false positive, and one true negative.",
        "Count TP, FP, FN, and TN for a tiny prediction list, then write one sentence about the failure pattern.",
        "This deepens the ML Metrics Report mission.",
        "Which error type would matter most if the model screened urgent support tickets?",
        ["Reporting only accuracy", "Swapping false positives and false negatives", "Ignoring sample size when interpreting counts"],
        undefined,
        {
          language: "Machine learning evaluation",
          tools: ["toy predictions", "confusion matrix", "metrics note"],
          synopsis: "You are learning how to inspect the kinds of mistakes a classifier makes instead of relying on one score.",
          prerequisites: ["Know that a classifier predicts labels.", "Know that evaluation compares predictions to true labels."],
          testingFocus: "You will test the count function against a tiny known example and then explain what the errors mean."
        },
        {
          starterCode: "function countMatrix(actual, predicted) {\n  const counts = {tp:0, fp:0, fn:0, tn:0};\n  actual.forEach((label, i) => {\n    const key = predicted[i] ? (label ? 'tp' : 'fp') : (label ? 'fn' : 'tn');\n    counts[key]++;\n  });\n  return counts;\n}\nconst labels = [1, 1, 0, 0];\nconst predictions = [1, 0, 1, 0];\nconst matrix = countMatrix(labels, predictions);\nconsole.log(matrix);",
          expectedOutput: "{ tp: 1, fp: 1, fn: 1, tn: 1 } plus a short note about the sample being too small for broad claims.",
          checkYourAnswer: "Check one row at a time. If an actual positive was predicted negative, that is a false negative, not a false positive."
        },
        {
          title: "Count classifier errors",
          goal: "Build a tiny confusion-matrix counter and explain one error pattern from the counts.",
          steps: ["Write countMatrix(labels, predictions)", "Verify the known four-example case", "Write one limitation about sample size"],
          deliverables: ["Count function", "Matrix output", "Failure-pattern note"],
          verifierCommand: "Run the Code Lab check or a local test.",
          expectedEvidence: "Matrix output with TP, FP, FN, and TN counts plus a short limitation note about what the tiny sample cannot prove.",
          projectConnection: "This is the error-analysis slice for the ML Metrics Report mission.",
          tester: {
            codeLabel: "Paste your confusion matrix function and note",
            outputLabel: "Paste check output",
            requiredCodeIncludes: ["tp", "fp", "fn", "tn"],
            requiredOutputIncludes: ["passed"],
            successMessage: "Your ML evaluation proof shows the error counts behind the metric.",
            failureMessage: "The tester needs TP/FP/FN/TN code plus check output."
          },
          runnerSpec: {
            language: "javascript",
            starterCode: "function countMatrix(labels, predictions) {\n  return { tp: 0, fp: 0, fn: 0, tn: 0 };\n}\n\nconst matrix = countMatrix([1, 1, 0, 0], [1, 0, 1, 0]);",
            visibleTests: [
              {
                id: "counts-confusion-matrix",
                name: "Counts binary confusion matrix",
                code: "if (matrix.tp !== 1 || matrix.fp !== 1 || matrix.fn !== 1 || matrix.tn !== 1) throw new Error('matrix counts are wrong');\nconst second = countMatrix([1, 0, 0, 1, 1], [1, 0, 0, 0, 1]);\nif (second.tp !== 2 || second.fp !== 0 || second.fn !== 1 || second.tn !== 2) throw new Error('second matrix counts are wrong');\nconst skewed = countMatrix([0,0,0,1],[1,1,0,0]);\nif (skewed.tp !== 0 || skewed.fp !== 2 || skewed.fn !== 1 || skewed.tn !== 1) throw new Error('A predicted 1 with a true 0 is a false positive. Count every row.');\nconsole.log('confusion matrix passed');",
                expectedOutputIncludes: ["confusion matrix", "passed"]
              }
            ],
            hiddenTests: [],
            expectedOutput: ["confusion matrix", "passed"]
          }
        }
        ,
        mlConfusionMatrixPracticeReps
      )
    }
];

export const mlQuizzes: Quiz[] = [
      {
      id: "quiz-ml-metrics",
      lessonId: "lesson-ml-metrics",
      title: "ML metrics checkpoint",
      passingScore: 80,
      questions: [
        {
          id: "question-ml-1",
          prompt: "Why can accuracy be misleading?",
          choices: ["It weights rare errors more heavily", "It may hide class imbalance or failure cases", "It counts correct positives only"],
          correctChoiceIndex: 1,
          explanation: "A single metric needs data context and error analysis."
        },
        {
          id: "question-ml-2",
          prompt: "Which situation makes a raw accuracy score look better than the model is?",
          choices: ["A dataset where one class is almost the whole dataset", "A stratified split that preserves an even class distribution", "A balanced test set with similar error rates for each class"],
          correctChoiceIndex: 0,
          explanation: "Predicting the majority class can score high on accuracy while missing every rare case."
        },
        {
          id: "question-ml-3",
          prompt: "What should accompany a metric before the model ships?",
          choices: ["An error analysis with examples the model missed", "Training duration and the name of the algorithm used", "The same score with extra digits"],
          correctChoiceIndex: 0,
          explanation: "Looking at specific errors explains what the metric hides and where the model is unsafe to trust."
        }
      ].map(shuffleQuizChoices)
    },
      {
      id: "quiz-ml-confusion-matrix",
      lessonId: "lesson-ml-confusion-matrix",
      title: "Confusion matrix checkpoint",
      passingScore: 80,
      questions: ([
        {
          id: "question-ml-confusion-1",
          prompt: "What is a false negative?",
          choices: ["A positive case flagged as negative", "A positive case correctly flagged as positive", "An actual negative classified as positive"],
          correctChoiceIndex: 0,
          explanation: "False negatives are missed positive cases."
        },
        {
          id: "question-ml-confusion-2",
          prompt: "Why use a confusion matrix instead of accuracy alone?",
          choices: ["It shows the kinds of errors the model made", "It corrects imbalanced samples", "It finds the cause of each prediction"],
          correctChoiceIndex: 0,
          explanation: "The matrix exposes false positives and false negatives that accuracy can hide."
        },
        {
          id: "question-ml-confusion-3",
          prompt: "What should a tiny confusion matrix include in its interpretation?",
          choices: ["A sample-size limitation", "A production guarantee", "A claim that no more tests are needed"],
          correctChoiceIndex: 0,
          explanation: "Small samples can teach error patterns but cannot justify broad quality claims."
        }
      ].map(shuffleQuizChoices))
    }
];
