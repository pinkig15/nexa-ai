import { askAI } from "./ai";

export async function runAgent(
  userInput: string
) {
  const lower =
    userInput.toLowerCase();

  let role = "";

  if (
    lower.includes("explain")
  ) {
    role =
      "React Teacher";
  } else if (
    lower.includes("review")
  ) {
    role =
      "Senior React Reviewer";
  } else if (
    lower.includes("refactor")
  ) {
    role =
      "React Refactoring Expert";
  } else {
    role =
      "Senior React Mentor";
  }

  return askAI(`
You are ${role}.

${userInput}
`);
}