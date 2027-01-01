export type InterviewMode = "Technical" | "Behavioral" | "Resume" | "Situational";

export type InterviewQuestion = {
	id: string;
	question: string;
	timeLimit: number; // in seconds
	difficulty: "Easy" | "Medium" | "Hard" | "Advanced";
	category: string;
	expectedPoints: string[];
	idealAnswer?: string;
};

export type QuestionScore = {
	questionId: string;
	question: string;
	userAnswer: string;
	score: number; // 0 to 10
	feedback: string;
	strengths: string;
	improvements: string;
	idealAnswer: string;
};

export type InterviewReport = {
	id: string;
	interviewId: string;
	role: string;
	mode: InterviewMode;
	createdAt: string;
	finalScore: number; // 0 to 10
	confidence: number; // 0 to 100
	communication: number; // 0 to 100
	correctness: number; // 0 to 100
	summary: string;
	questionWiseScore: QuestionScore[];
};
