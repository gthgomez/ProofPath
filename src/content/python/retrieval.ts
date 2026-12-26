import type { Rehearsal } from "./rehearsals";

// Available after seven days of practice. The controlled study uses separate
// prompts, a clean editor and a facilitator. This activity carries no credit.
export const retrievalTasks: Record<string, Rehearsal> = {
  "lesson-python-decisions": {
    "title": "Restock a shelf",
    "goal": "An item is low when its quantity is at or below the minimum. Repair low(quantity, minimum) so it returns True or False. Leave the function name in place. Print nothing.",
    "explain": "Name an input on which the old comparison gave the wrong answer. How would you check both sides of the cutoff?",
    "starter": "def low(quantity, minimum):\n    return quantity < minimum",
    "output": "",
    "check": "assert low(4, 4) is True and low(5, 4) is False, 'Check exactly at the minimum and one above.'",
    "variation": "assert all(low(x, m) is (x <= m) for m in [0, 2, 9] for x in [0,1,2,3,4,8,9,10])"
  },
  "lesson-python-foundation-capstone": {
    "title": "Track late buses",
    "goal": "A bus is late only when its delay is more than 5 minutes. Add every delay, then count only late buses. Return the pair (total, late). Print nothing.",
    "explain": "What if a bus is exactly 5 minutes late? Which test would distinguish the two rules?",
    "starter": "def delays(minutes):\n    total = 0\n    late = 0\n    for value in minutes:\n        # Update both counters. Which update needs a condition?\n        total = total + 0\n        late = late + 0\n    return total, late",
    "output": "",
    "check": "assert delays([4,5,6]) == (15,1), 'Add all three values. Count only those above the limit.'",
    "variation": "assert all(delays(row[:]) == (sum(row),sum(x > 5 for x in row)) for row in [[],[0],[5,5],[8,2,9,8],[7,6,5]])"
  },
  "lesson-python-functions-capstone": {
    "title": "Short connections",
    "goal": "From a blank file, define risky(gap, minimum) to return True for a gap strictly shorter than the minimum and False otherwise. Write count_risks(gaps, minimum) to count risky connections. A tie is safe. Count repeated gaps separately. Return zero for an empty list. Print nothing.",
    "explain": "Which input separates a short connection from a safe one? Show how you would catch a hardcoded minimum.",
    "starter": "",
    "output": "",
    "check": "assert risky(4,5) is True and risky(5,5) is False and count_risks([3,5,6],5)==1, 'Check your helper at the boundary and your count with a mix of gaps.'",
    "variation": "assert all(risky(x, n) is (x < n) for x in [0,2,3,7,9] for n in [0,2,7])\nassert all(count_risks(a[:],n) == sum(x < n for x in a) for a,n in [([],1),([7,7,8],7),([1,2,5,3],4),([9,0],0),([4,1,1],2)])"
  }
};
