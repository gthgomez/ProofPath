// Short oral or scratchpad tasks. The earlier lesson must have been completed,
// even if placement opened a later lesson. They award no extra proof.
export const reviewConnections = [
  {
    lesson: "zero-first-script", earlier: "zero-terminal",
    prompt: "A terminal shows $ python bell.py and then Ring! on the next line. What did you type, and which line inside the file could have printed that message?",
    hint: 'Type python bell.py without the prompt symbol. The file could contain print("Ring!").'
  },
  {
    lesson: "zero-first-error", earlier: "zero-change-rerun",
    prompt: 'The editor shows print("Blue") but the terminal still reports a missing quote in print("Blue). What would you check before editing again?',
    hint: "Check that you saved the corrected file and ran that same file again. The next output should be Blue."
  },
  {
    lesson: "assignment", earlier: "literals",
    prompt: 'A game starts with lives = "3". Which kind of value did it store? Rewrite that line so the game can subtract a life.',
    hint: "Quotes made the value text. Use lives = 3 to store an integer."
  },
  {
    lesson: "numbers", earlier: "assignment",
    prompt: "A bike costs 4 tokens per hour. Store the rate and a 3-hour ride under separate names. How would you compute the cost if the ride changes to 5 hours?",
    hint: "Use rate = 4 and hours = 3. Compute cost = rate * hours. Change hours to 5 before computing the cost to get 20."
  },
  {
    lesson: "fstrings", earlier: "numbers",
    prompt: 'With seats = 12 and sold = 7, write an f-string for "5 seats left" that still works after the next sale.',
    hint: 'Use f"{seats - sold} seats left". When sold becomes 8, evaluating the expression again gives 4 seats left.'
  },
  {
    lesson: "list-of-dicts", earlier: "dicts",
    prompt: 'Given bins = [{"size": "S"}, {"size": "L"}], retrieve the size of the second bin. Why do you need two pairs of brackets?',
    hint: 'bins[1]["size"] picks the second record, then reads its size, L.'
  },
  {
    lesson: "decisions", earlier: "strings-cleanup",
    prompt: 'A visitor entered " YES ". How would you accept that input and "yes" but reject "yesterday"?',
    hint: 'Compare the whole cleaned value with "yes" using answer.strip().lower() == "yes".'
  },
  {
    lesson: "loops", earlier: "decisions",
    prompt: "A delivery list contains weights 2, 6, 4 and 5. Count packages weighing at least 5. Where does the count start, and when does it change?",
    hint: "Start at zero before the loop. Add one only when weight >= 5. Both 6 and 5 qualify, giving two packages."
  },
  {
    lesson: "parameters", earlier: "fstrings",
    prompt: "A sign printer needs to display Gate A and then Gate B. Write one function with a parameter and describe the two calls.",
    hint: 'Define def sign(letter): with an indented print(f"Gate {letter}"). Call sign("A") then sign("B").'
  },
  {
    lesson: "print-vs-return", earlier: "numbers",
    prompt: "A function prints the area of one tile. Why might doubling its result fail, and how would you let another function use the area?",
    hint: "A function that only prints gives its caller None. Return the numeric area so the caller can multiply it by two."
  },
  {
    lesson: "nameerror", earlier: "assignment",
    prompt: "The code sets tickets = 4 and then runs print(ticket). Which name would Python report? Fix the line without creating a second variable.",
    hint: "The missing name is ticket. The assigned name has an s, so use print(tickets)."
  },
  {
    lesson: "assertions", earlier: "return",
    prompt: "A function named double should return twice its input. Write one check that would catch a function that only printed the answer.",
    hint: "assert double(4) == 8 compares the returned value with 8. Printing alone leaves the result as None."
  },
  {
    lesson: "parser-tests", earlier: "try-except",
    prompt: 'A parser must skip a broken price and keep reading. Which two input rows, in what order, would expose a parser that stops on the first ValueError?',
    hint: 'Put a bad price like "oops" first and a valid price like "4" second. Check for both a rejection and the accepted 4.'
  },
  {
    lesson: "module-guard", earlier: "import",
    prompt: "A receipt module prints a sample invoice when another script imports its tax function. Which lines belong inside the guard?",
    hint: 'Keep the function definition outside. Place the demo call and print under if __name__ == "__main__": so importing stays quiet.'
  },
  {
    lesson: "json-reports", earlier: "dicts",
    prompt: 'Send a report with 3 open seats. After reading the JSON back, what value and type should you get for the "open" key?',
    hint: 'Encode {"open": 3}. After decoding, report["open"] should be the integer 3. Quoting the 3 would give text.'
  },
  {
    lesson: "pytest-ci", earlier: "assertions",
    prompt: "A teammate lists a test named test_empty_basket. What would you put inside it to expose a basket_total function that always returns 1?",
    hint: "Run assert basket_total([]) == 0 inside the test. Check that it fails against the broken version and passes after a repair."
  },
  {
    lesson: "sqlite-persistence", earlier: "loops",
    prompt: "Two orders worth 6 and 4 belong to customer A. Customer B spent 3. What totals should a grouped query produce? How could a loop independently check them?",
    hint: "Group by customer and sum amounts. A gets 10 and B gets 3. A loop can keep one running total per customer and compare both results."
  },
  {
    lesson: "testing-mocks", earlier: "try-except",
    prompt: "A weather service is offline. How would you test the error path without making a real request?",
    hint: "Have the mock raise the expected connection error. Call the client and check the promised fallback or the error passed to its caller."
  },
  {
    lesson: "api-retry", earlier: "testing-mocks",
    prompt: "A mock returns a 503 response, then a 200, then another 503. How many calls should a successful retry make, and how would you check?",
    hint: "Allow at least one retry. Check that the result came from the 200 and the mock recorded exactly two calls."
  },
  {
    lesson: "api-caching", earlier: "dicts",
    prompt: "A weather cache is keyed by city. You request Rome, Lima and Rome again before anything expires. Which requests should reach the service?",
    hint: "Start with an empty dictionary. Fetch Rome and Lima once each. The final Rome lookup should use the stored value."
  },
  {
    lesson: "env-config", earlier: "dicts",
    prompt: 'Your settings dictionary has no "PORT" key. How can you read it with the default text "8080" without adding a key?',
    hint: 'settings.get("PORT", "8080") returns the fallback when the key is absent and leaves the dictionary unchanged.'
  },
  {
    lesson: "monitoring-basics", earlier: "deployment-strategies",
    prompt: "The new version of a store stops passing health checks while the previous one still works. Which version should receive requests, and what would you check next?",
    hint: "Route requests to the healthy previous version. Confirm restored health and check the error rate before trying the new version again."
  }
];
