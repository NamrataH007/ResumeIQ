import type { Context } from "hono";

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY ?? "";

async function askAi(messages: { role: string; content: string }[]) {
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

export async function handleGenerateQuestions(c: Context) {
	try {
		const body = await c.req.json();
		const { role, experience, mode, resumeText, questionCount } = body;

		if (!role || !experience) {
			return c.json({ message: "Role and Experience are required." }, 400);
		}

		const numQuestions = Math.min(Math.max(Number(questionCount) || 5, 1), 10);
		const hasResume = resumeText && resumeText.trim().length > 20;

		const userPrompt = `
Target Role: ${role}
Candidate Experience: ${experience}
Interview Track: ${mode || "Technical"}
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
${hasResume ? `- The candidate uploaded their resume. You MUST craft questions that specifically reference and drill into their technologies and background.` : `- Ask questions realistic for the role: ${role} and experience level: ${experience}.`}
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

		const aiResponse = await askAi(messages);
		const difficulties = ["Easy", "Easy", "Medium", "Medium", "Medium", "Hard", "Hard", "Hard", "Advanced", "Advanced"];
		const timeLimits = [60, 60, 90, 90, 90, 120, 120, 120, 120, 120];

		const questionsArray = aiResponse
			.split("\n")
			.map((q: string) => q.replace(/^\d+[\.\)]\s*/, "").replace(/^[-*•]\s*/, "").trim())
			.filter((q: string) => q.length > 0)
			.slice(0, numQuestions);

		const questions = questionsArray.map((q: string, index: number) => ({
			id: `q-${Date.now()}-${index}`,
			question: q,
			difficulty: difficulties[index] || "Medium",
			timeLimit: timeLimits[index] || 90,
			category: mode === "Behavioral" ? "HR & Behavioral" : "Technical & Architecture",
		}));

		return c.json({
			interviewId: `int-${Date.now()}`,
			questions,
		});
	} catch (error) {
		console.error("Failed to generate interview questions:", error);
		return c.json({ message: `Failed to create interview questions: ${error}` }, 500);
	}
}

export async function handleSubmitAnswer(c: Context) {
	try {
		const body = await c.req.json();
		const { question, answer, timeLimit, timeTaken } = body;

		if (!answer || !answer.trim()) {
			return c.json({
				confidence: 0,
				communication: 0,
				correctness: 0,
				finalScore: 0,
				feedback: "You did not submit an answer.",
			});
		}

		if (timeTaken > (timeLimit || 60) + 5) {
			return c.json({
				confidence: 2,
				communication: 2,
				correctness: 2,
				finalScore: 2,
				feedback: "Time limit exceeded. Answer not evaluated.",
			});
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

Feedback Rules:
- Write natural human feedback.
- 10 to 15 words only.
- Sound like real interview feedback.
- Can suggest improvement if needed.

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
				content: `Question: ${question}\nAnswer: ${answer}`,
			},
		];

		const aiResponse = await askAi(messages);
		let cleaned = aiResponse.replace(/```json/gi, "").replace(/```/g, "").trim();
		const firstBrace = cleaned.indexOf("{");
		const lastBrace = cleaned.lastIndexOf("}");
		if (firstBrace !== -1 && lastBrace !== -1) {
			cleaned = cleaned.substring(firstBrace, lastBrace + 1);
		}
		const parsed = JSON.parse(cleaned);

		return c.json(parsed);
	} catch (error) {
		console.error("Failed to submit answer:", error);
		return c.json({ message: `Failed to evaluate answer: ${error}` }, 500);
	}
}
