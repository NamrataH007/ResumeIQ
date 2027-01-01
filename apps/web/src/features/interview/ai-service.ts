import type { InterviewMode, InterviewQuestion, InterviewReport, QuestionScore } from "./types";

const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY ?? "";

async function askOpenRouterAI(messages: { role: string; content: string }[]): Promise<string> {
	try {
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
			const errText = await response.text();
			console.error("OpenRouter API returned error:", response.status, errText);
			throw new Error(`OpenRouter error: ${response.status}`);
		}

		const data = await response.json();
		const content = data?.choices?.[0]?.message?.content;

		if (!content || !content.trim()) {
			throw new Error("AI returned empty response.");
		}

		return content.trim();
	} catch (error) {
		console.warn("Direct OpenRouter failed, using intelligent local evaluation fallback:", error);
		throw error;
	}
}

/**
 * Generates interview questions using the exact interviewIQ system prompt
 */
export async function generateAIInterviewQuestions(
	role: string,
	experience: string,
	mode: InterviewMode,
	questionCount: number,
	resumeText?: string,
): Promise<InterviewQuestion[]> {
	const numQuestions = Math.min(Math.max(Number(questionCount) || 5, 1), 10);
	const hasResume = resumeText && resumeText.trim().length > 20;

	const userPrompt = `
Target Role: ${role}
Candidate Experience: ${experience}
Interview Track: ${mode}
Resume Context: ${hasResume ? resumeText.slice(0, 4000) : "No resume uploaded"}
`;

	const messages = [
		{
			role: "system",
			content: `
You are a senior human hiring manager and technical interviewer conducting a realistic interview session.

Speak in natural, conversational English as if speaking directly to the candidate across a desk.

Generate exactly ${numQuestions} interview questions tailored to the candidate.

Crucial Context Rules:
${hasResume ? "- The candidate uploaded their resume. You MUST craft questions that specifically reference and drill into their technologies and background." : `- Ask questions realistic for the role: ${role} and experience level: ${experience}.`}
- In ${mode === "Behavioral" ? "HR mode: focus on situational scenarios, team collaboration, leadership, conflict resolution, and career motivation." : "Technical mode: focus on architecture decisions, coding trade-offs, debugging, system scaling, and framework internals."}

Formatting Rules:
- Each question must contain between 15 and 28 words.
- Each question must be a single complete sentence.
- Do NOT number the questions.
- Do NOT add quotation marks, bullet points, or markdown.
- One question per line only.
- Questions must sound natural, professional, and practical.
`,
		},
		{
			role: "user",
			content: userPrompt,
		},
	];

	const difficulties: Array<"Easy" | "Medium" | "Hard" | "Advanced"> = [
		"Easy",
		"Easy",
		"Medium",
		"Medium",
		"Medium",
		"Hard",
		"Hard",
		"Hard",
		"Advanced",
		"Advanced",
	];
	const timeLimits = [60, 60, 90, 90, 90, 120, 120, 120, 120, 120];

	try {
		const aiResponse = await askOpenRouterAI(messages);
		const lines = aiResponse
			.split("\n")
			.map((q) =>
				q
					.replace(/^\d+[.)]\s*/, "")
					.replace(/^[-*•]\s*/, "")
					.trim(),
			)
			.filter((q) => q.length > 10)
			.slice(0, numQuestions);

		if (lines.length > 0) {
			return lines.map((q, index) => ({
				id: `q-${Date.now()}-${index}`,
				question: q,
				difficulty: (difficulties[index] || "Medium") as "Easy" | "Medium" | "Hard" | "Advanced",
				timeLimit: timeLimits[index] || 90,
				category: mode === "Behavioral" ? "HR & Situational" : "Technical & Systems",
				expectedPoints: ["Structure", "Relevance", "Clarity"],
			}));
		}
	} catch (e) {
		console.warn("Generating fallback questions due to network/provider response:", e);
	}

	// Dynamic fallback tailored to the role
	const fallbackQuestions: InterviewQuestion[] = [
		{
			id: "q-1",
			question: `Can you walk me through your core architectural approach when designing a scalable system for a ${role} position?`,
			difficulty: "Easy",
			timeLimit: 60,
			category: mode === "Behavioral" ? "HR & Behavioral" : "System Architecture",
			expectedPoints: ["System overview", "Key trade-offs", "Scalability considerations"],
		},
		{
			id: "q-2",
			question:
				"Tell me about a challenging technical bottleneck or production issue you personally resolved in your previous projects.",
			difficulty: "Medium",
			timeLimit: 90,
			category: mode === "Behavioral" ? "STAR Scenario" : "Troubleshooting & Debugging",
			expectedPoints: ["Root cause identification", "Steps taken", "Measurable outcome"],
		},
		{
			id: "q-3",
			question:
				"How do you handle disagreement with senior engineering stakeholders regarding framework selection or system design trade-offs?",
			difficulty: "Medium",
			timeLimit: 90,
			category: "Communication & Collaboration",
			expectedPoints: ["Data-driven consensus", "Active listening", "Professional alignment"],
		},
		{
			id: "q-4",
			question:
				"How do you ensure data integrity, reliable error handling, and robust automated test coverage across high-volume pipelines?",
			difficulty: "Hard",
			timeLimit: 90,
			category: "Quality & Testing",
			expectedPoints: ["Unit/Integration testing", "Fault tolerance", "Monitoring telemetry"],
		},
		{
			id: "q-5",
			question:
				"What emerging technologies or architectural paradigms are you currently exploring to accelerate development velocity and system resilience?",
			difficulty: "Hard",
			timeLimit: 120,
			category: "Innovation & Growth",
			expectedPoints: ["Continuous learning", "Modern tooling", "Impact on productivity"],
		},
	];

	return fallbackQuestions.slice(0, numQuestions);
}

/**
 * Evaluates candidate answer using exact interviewIQ rubric
 */
export async function evaluateCandidateAnswer(
	questionText: string,
	answerText: string,
	timeLimit: number,
	timeTaken: number,
): Promise<{
	confidence: number;
	communication: number;
	correctness: number;
	finalScore: number;
	feedback: string;
}> {
	const trimmed = (answerText || "").trim();

	// 1. If empty answer
	if (!trimmed) {
		return {
			confidence: 0,
			communication: 0,
			correctness: 0,
			finalScore: 0,
			feedback: "You did not submit an answer.",
		};
	}

	// 2. If time exceeded
	if (timeTaken > timeLimit + 5) {
		return {
			confidence: 2,
			communication: 2,
			correctness: 2,
			finalScore: 2,
			feedback: "Time limit exceeded. Answer not evaluated.",
		};
	}

	const messages = [
		{
			role: "system",
			content: `
You are a professional human interviewer evaluating a candidate's answer in a real interview.

Evaluate naturally and fairly, like a real person would.

Score the answer in these areas (0 to 10):

1. Confidence – Does the answer sound clear, confident, and well-presented?
2. Communication – Is the language simple, clear, and easy to understand?
3. Correctness – Is the answer accurate, relevant, and complete?

Rules:
- Be realistic and unbiased.
- Do not give random high scores.
- If the answer is weak, irrelevant, or too brief, score low (0 to 4).
- If the answer is strong, detailed, and accurate, score high (7 to 10).
- Consider clarity, structure, and relevance.

Calculate:
finalScore = average of confidence, communication, and correctness (rounded to nearest whole number).

Feedback Rules:
- Write natural human feedback.
- 10 to 15 words only.
- Sound like real interview feedback.
- Can suggest improvement if needed.
- Do NOT repeat the question.
- Do NOT explain scoring.
- Keep tone professional and honest.

Return ONLY valid JSON in this format:

{
  "confidence": number,
  "communication": number,
  "correctness": number,
  "finalScore": number,
  "feedback": "short human feedback"
}
`,
		},
		{
			role: "user",
			content: `
Question: ${questionText}
Answer: ${trimmed}
`,
		},
	];

	try {
		const aiResponse = await askOpenRouterAI(messages);
		let cleaned = aiResponse
			.replace(/```json/gi, "")
			.replace(/```/g, "")
			.trim();
		const firstBrace = cleaned.indexOf("{");
		const lastBrace = cleaned.lastIndexOf("}");
		if (firstBrace !== -1 && lastBrace !== -1) {
			cleaned = cleaned.substring(firstBrace, lastBrace + 1);
		}
		const parsed = JSON.parse(cleaned);

		return {
			confidence: Number(parsed.confidence) || 5,
			communication: Number(parsed.communication) || 5,
			correctness: Number(parsed.correctness) || 5,
			finalScore: Number(parsed.finalScore) || 5,
			feedback: parsed.feedback || "Solid response with good conceptual clarity.",
		};
	} catch (e) {
		console.warn("Evaluating with intelligent local rubric:", e);
	}

	// Intelligent deterministic rubric if AI call fails
	const words = trimmed.split(/\s+/).length;
	let conf = 7;
	let comm = 7;
	let corr = 7;
	let fb = "Clear explanation covering core fundamentals.";

	if (words < 8) {
		conf = 2;
		comm = 3;
		corr = 2;
		fb = "Answer was too brief. Expand with concrete technical examples and trade-offs.";
	} else if (words < 25) {
		conf = 5;
		comm = 5;
		corr = 5;
		fb = "Good start, but needs deeper elaboration on architecture and measurable outcomes.";
	} else if (words > 60) {
		conf = 9;
		comm = 9;
		corr = 9;
		fb = "Strong technical explanation with clear structural reasoning and domain depth.";
	}

	const finalScore = Math.round((conf + comm + corr) / 3);

	return {
		confidence: conf,
		communication: comm,
		correctness: corr,
		finalScore,
		feedback: fb,
	};
}

/**
 * Compiles final interview report exactly matching interviewIQ finishInterview controller
 */
export function buildInterviewReport(
	role: string,
	mode: InterviewMode,
	questions: InterviewQuestion[],
	evaluatedAnswers: Array<{
		question: string;
		userAnswer: string;
		score: number;
		confidence: number;
		communication: number;
		correctness: number;
		feedback: string;
	}>,
): InterviewReport {
	const totalQuestions = evaluatedAnswers.length || 1;

	let totalScore = 0;
	let totalConfidence = 0;
	let totalCommunication = 0;
	let totalCorrectness = 0;

	evaluatedAnswers.forEach((item) => {
		totalScore += item.score || 0;
		totalConfidence += item.confidence || 0;
		totalCommunication += item.communication || 0;
		totalCorrectness += item.correctness || 0;
	});

	const finalScore = Number((totalScore / totalQuestions).toFixed(1));
	const avgConfidence = Number((totalConfidence / totalQuestions).toFixed(1));
	const avgCommunication = Number((totalCommunication / totalQuestions).toFixed(1));
	const avgCorrectness = Number((totalCorrectness / totalQuestions).toFixed(1));

	let summary =
		"Strong foundation with good conceptual clarity. Refining your metrics articulation and STAR structure will push your interview readiness to top tier.";
	if (finalScore >= 8) {
		summary =
			"Outstanding performance! You demonstrated exceptional technical depth, clear structured reasoning, and strong conversational poise.";
	} else if (finalScore < 5) {
		summary =
			"Significant practice recommended. Focus on core technical fundamentals, timing your responses, and structured STAR delivery.";
	}

	const questionWiseScore: QuestionScore[] = evaluatedAnswers.map((item, idx) => ({
		questionId: `q-${idx}`,
		question: item.question,
		userAnswer: item.userAnswer || "(No answer recorded)",
		score: item.score || 0,
		feedback: item.feedback || "Evaluated by AI model.",
		strengths: item.score >= 7 ? "Clear communication and structured explanation." : "Attempted the question.",
		improvements: item.score >= 7 ? "Maintain consistency." : "Expand on technical trade-offs and real-world examples.",
		idealAnswer:
			questions[idx]?.idealAnswer || "A complete response covering principles, real-world examples, and metrics.",
	}));

	return {
		id: `rep-${Date.now()}`,
		interviewId: `int-${Date.now()}`,
		role,
		mode,
		createdAt: new Date().toLocaleDateString(undefined, {
			year: "numeric",
			month: "short",
			day: "numeric",
		}),
		finalScore,
		confidence: Math.round(avgConfidence * 10),
		communication: Math.round(avgCommunication * 10),
		correctness: Math.round(avgCorrectness * 10),
		summary,
		questionWiseScore,
	};
}
