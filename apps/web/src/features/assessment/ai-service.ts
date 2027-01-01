import type {
	AssessmentDifficulty,
	AssessmentQuestion,
	AssessmentReport,
	QuestionResult,
	SkillPerformance,
} from "./types";

const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY ?? "";

async function callOpenRouter(messages: { role: string; content: string }[]): Promise<string> {
	const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
		method: "POST",
		headers: {
			Authorization: `Bearer ${OPENROUTER_API_KEY}`,
			"Content-Type": "application/json",
		},
		body: JSON.stringify({
			model: "openai/gpt-4o-mini",
			messages,
		}),
	});

	if (!response.ok) {
		const text = await response.text();
		throw new Error(`OpenRouter Error ${response.status}: ${text}`);
	}

	const data = await response.json();
	const content = data?.choices?.[0]?.message?.content;
	if (!content || !content.trim()) {
		throw new Error("AI returned empty response.");
	}
	return content.trim();
}

/**
 * Generates an assessment exam with multiple choice and scenario questions matching candidate skills and chosen difficulty.
 */
export async function generateAssessmentExam(
	role: string,
	skills: string[],
	difficulty: AssessmentDifficulty,
	questionCount = 5,
): Promise<AssessmentQuestion[]> {
	const timePerQuestion = difficulty === "Easy" ? 45 : difficulty === "Medium" ? 60 : difficulty === "Hard" ? 90 : 120;

	try {
		const skillsList = skills.length > 0 ? skills.join(", ") : "Modern Web Development, System Design, Algorithms";

		const systemPrompt = `
You are a Staff Technical Assessment Architect designing an exam for a "${role}".
Target Skills: ${skillsList}
Difficulty Level: ${difficulty}
Total Questions: ${questionCount}

Difficulty Rubrics:
- Easy: Core syntax, basic concepts, common API usage, fundamental definitions.
- Medium: Real-world practical scenarios, debugging edge cases, state management, SQL queries.
- Hard: Deep architectural trade-offs, concurrency, memory optimization, distributed systems patterns.
- Extreme: Staff/Principal-level system design failure modes, extreme scalability limits, low-level runtime internals, subtle concurrency races.

Question Format Rules:
- Return a JSON array with exactly ${questionCount} objects.
- Each object MUST match this structure:
{
  "id": "q1",
  "question": "Clear, concise technical question or scenario",
  "type": "multiple_choice" | "code_snippet" | "scenario_based",
  "codeSnippet": "optional code block if question is code analysis, otherwise omit or null",
  "options": [
    "Option A description",
    "Option B description",
    "Option C description",
    "Option D description"
  ],
  "correctAnswerIndex": 0, // 0-indexed integer (0, 1, 2, or 3)
  "explanation": "Detailed explanation why the correct answer is right and others are wrong (30-60 words).",
  "skill": "Matched Skill Name from the target skills list",
  "difficulty": "${difficulty}",
  "timeLimitSeconds": ${timePerQuestion}
}

Important:
- Return ONLY valid raw JSON array without markdown formatting if possible.
- Ensure all 4 options are distinct, plausible, and high quality.
`;

		const response = await callOpenRouter([
			{ role: "system", content: systemPrompt },
			{
				role: "user",
				content: `Generate ${questionCount} ${difficulty} assessment questions for ${role} on ${skillsList}.`,
			},
		]);

		let cleaned = response
			.replace(/```json/gi, "")
			.replace(/```/g, "")
			.trim();
		const firstBracket = cleaned.indexOf("[");
		const lastBracket = cleaned.lastIndexOf("]");
		if (firstBracket !== -1 && lastBracket !== -1) {
			cleaned = cleaned.substring(firstBracket, lastBracket + 1);
		}

		const parsed: AssessmentQuestion[] = JSON.parse(cleaned);

		if (Array.isArray(parsed) && parsed.length > 0) {
			return parsed.map((q, idx) => ({
				id: q.id || `q-${Date.now()}-${idx}`,
				question: q.question || `Technical Question ${idx + 1}`,
				type: q.type || "multiple_choice",
				codeSnippet: q.codeSnippet || undefined,
				options:
					Array.isArray(q.options) && q.options.length === 4
						? q.options
						: ["Option A", "Option B", "Option C", "Option D"],
				correctAnswerIndex: typeof q.correctAnswerIndex === "number" ? q.correctAnswerIndex : 0,
				explanation: q.explanation || "Correct based on standard industry specifications.",
				skill: q.skill || skills[idx % skills.length] || "General Engineering",
				difficulty,
				timeLimitSeconds: timePerQuestion,
			}));
		}
	} catch (error) {
		console.error("AI question generation failed, using intelligent fallback:", error);
	}

	// Fallback high-quality deterministic assessment questions
	const fallbackQuestions: AssessmentQuestion[] = [
		{
			id: `q-${Date.now()}-1`,
			question: `In ${role}, how does the JavaScript event loop handle Microtasks vs Macrotasks during frame execution?`,
			type: "multiple_choice",
			options: [
				"Microtasks (Promises, queueMicrotask) are executed immediately after the current call stack before any Macrotasks or rendering.",
				"Macrotasks (setTimeout, setInterval) always have higher execution priority than Microtasks.",
				"Microtasks and Macrotasks are executed concurrently across multiple CPU threads.",
				"Rendering frames always execute between every single resolved promise in the microtask queue.",
			],
			correctAnswerIndex: 0,
			explanation:
				"The event loop processes the entire microtask queue to completion before picking the next macrotask from the task queue or performing paint cycles.",
			skill: skills[0] || "JavaScript Runtime",
			difficulty,
			timeLimitSeconds: timePerQuestion,
		},
		{
			id: `q-${Date.now()}-2`,
			question:
				"When optimizing React application re-renders, which scenario warrants using useMemo or useCallback effectively?",
			type: "multiple_choice",
			options: [
				"Wrapping every single primitive number and string variable across all components.",
				"Passing stable function references to memoized child components (React.memo) or expensive calculation dependencies.",
				"Replacing all React useState calls with memoized callbacks.",
				"useMemo is automatically inserted by modern browsers and is no longer needed in React 19.",
			],
			correctAnswerIndex: 1,
			explanation:
				"useMemo/useCallback are specifically beneficial when passing callback references to React.memo child components or caching computationally heavy operations.",
			skill: skills[1] || "React",
			difficulty,
			timeLimitSeconds: timePerQuestion,
		},
		{
			id: `q-${Date.now()}-3`,
			question:
				"In relational database indexing, what happens when querying a composite index (A, B, C) with WHERE B = ? AND C = ?",
			type: "multiple_choice",
			options: [
				"The index is fully utilized with an optimal B-Tree index seek on both columns.",
				"The leading column (A) is missing, so the engine cannot perform an index seek and falls back to an index scan or table scan.",
				"The database throws a syntax error because composite indexes must always be queried in reverse order.",
				"The query planner automatically generates a temporary single-column index on runtime.",
			],
			correctAnswerIndex: 1,
			explanation:
				"B-Tree composite indexes require the leftmost prefix (Column A). Without the leading column, the database cannot perform an efficient index seek.",
			skill: skills[2] || "Database & SQL",
			difficulty,
			timeLimitSeconds: timePerQuestion,
		},
		{
			id: `q-${Date.now()}-4`,
			question:
				"Under high concurrency, what is the primary benefit of implementing an Idempotency Key in payment and order processing REST APIs?",
			type: "multiple_choice",
			options: [
				"Encrypts payment card data before sending to credit bureaus.",
				"Guarantees that repeated identical network requests produce the exact same outcome without duplicate transactions.",
				"Increases maximum TCP socket buffer sizes for faster throughput.",
				"Bypasses CORS preflight OPTIONS requests automatically.",
			],
			correctAnswerIndex: 1,
			explanation:
				"Idempotency keys ensure that accidental client retries or network drops don't result in duplicate charges or resource mutations.",
			skill: skills[3] || "API Architecture",
			difficulty,
			timeLimitSeconds: timePerQuestion,
		},
		{
			id: `q-${Date.now()}-5`,
			question:
				"In distributed caching architecture, how does the Cache-Aside (Lazy-Loading) pattern behave on a cache miss?",
			type: "multiple_choice",
			options: [
				"The application queries the database, writes the result to the cache, and returns it to the client.",
				"The cache automatically loads data from the database asynchronously while returning null to the client.",
				"The database directly notifies and populates all connected cache instances via WebSockets.",
				"All read traffic is blocked until the cache is fully pre-warmed on server reboot.",
			],
			correctAnswerIndex: 0,
			explanation:
				"In Cache-Aside, the application first checks the cache; on a miss, it reads from the primary database, populates the cache for future requests, and returns data.",
			skill: skills[4] || "System Architecture",
			difficulty,
			timeLimitSeconds: timePerQuestion,
		},
	];

	return fallbackQuestions.slice(0, questionCount);
}

/**
 * Builds the complete evaluation report from an assessment session.
 */
export function buildAssessmentReport(
	assessmentId: string,
	role: string,
	difficulty: AssessmentDifficulty,
	questions: AssessmentQuestion[],
	answers: Record<number, number>,
	totalTimeSpentSeconds: number,
): AssessmentReport {
	let correctCount = 0;
	let incorrectCount = 0;
	let skippedCount = 0;

	const skillMap: Record<string, { total: number; correct: number }> = {};
	const questionResults: QuestionResult[] = [];

	questions.forEach((q, idx) => {
		const selectedIndex = answers[idx] !== undefined ? answers[idx] : null;
		const isCorrect = selectedIndex !== null && selectedIndex === q.correctAnswerIndex;

		if (selectedIndex === null) {
			skippedCount++;
		} else if (isCorrect) {
			correctCount++;
		} else {
			incorrectCount++;
		}

		if (!skillMap[q.skill]) {
			skillMap[q.skill] = { total: 0, correct: 0 };
		}
		skillMap[q.skill].total += 1;
		if (isCorrect) {
			skillMap[q.skill].correct += 1;
		}

		questionResults.push({
			question: q,
			selectedAnswerIndex: selectedIndex,
			isCorrect,
			timeTakenSeconds: Math.round(totalTimeSpentSeconds / questions.length),
		});
	});

	const totalQuestions = questions.length;
	const scorePercentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

	let grade: AssessmentReport["grade"] = "F";
	if (scorePercentage >= 90) grade = "A+";
	else if (scorePercentage >= 75) grade = "A";
	else if (scorePercentage >= 60) grade = "B";
	else if (scorePercentage >= 45) grade = "C";
	else grade = "F";

	const skillPerformance: SkillPerformance[] = Object.entries(skillMap).map(([skill, stats]) => ({
		skill,
		totalQuestions: stats.total,
		correctQuestions: stats.correct,
		accuracyPercentage: Math.round((stats.correct / stats.total) * 100),
	}));

	// Actionable recommendations based on results
	const recommendations: string[] = [];
	if (scorePercentage >= 80) {
		recommendations.push("Demonstrated high domain mastery and strong technical intuition across core concepts.");
		recommendations.push("Ready for Senior and Staff-level technical round discussions.");
	} else if (scorePercentage >= 55) {
		recommendations.push(
			"Solid foundational understanding with a few edge-case gaps in deeper architectural trade-offs.",
		);
		recommendations.push("Review missed questions and practice scenario-driven system failure modes.");
	} else {
		recommendations.push("Core fundamentals require targeted revision before technical interview rounds.");
		recommendations.push(
			"Focus on hands-on debugging, language runtime internals, and standard system design patterns.",
		);
	}

	return {
		id: `rep-${Date.now()}`,
		assessmentId,
		role,
		difficulty,
		scorePercentage,
		grade,
		totalQuestions,
		correctCount,
		incorrectCount,
		skippedCount,
		totalTimeSpentSeconds,
		skillPerformance,
		questionResults,
		recommendations,
		createdAt: new Date().toLocaleDateString(undefined, {
			year: "numeric",
			month: "short",
			day: "numeric",
		}),
	};
}
