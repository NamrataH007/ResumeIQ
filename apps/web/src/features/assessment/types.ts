export type AssessmentDifficulty = "Easy" | "Medium" | "Hard" | "Extreme";

type AssessmentQuestionType = "multiple_choice" | "code_snippet" | "scenario_based";

export type AssessmentQuestion = {
	id: string;
	question: string;
	type: AssessmentQuestionType;
	codeSnippet?: string;
	options: string[];
	correctAnswerIndex: number;
	explanation: string;
	skill: string;
	difficulty: AssessmentDifficulty;
	timeLimitSeconds: number;
};

export type QuestionResult = {
	question: AssessmentQuestion;
	selectedAnswerIndex: number | null;
	isCorrect: boolean;
	timeTakenSeconds: number;
};

export type SkillPerformance = {
	skill: string;
	totalQuestions: number;
	correctQuestions: number;
	accuracyPercentage: number;
};

export type AssessmentReport = {
	id: string;
	assessmentId: string;
	role: string;
	difficulty: AssessmentDifficulty;
	scorePercentage: number;
	grade: "A+" | "A" | "B" | "C" | "F";
	totalQuestions: number;
	correctCount: number;
	incorrectCount: number;
	skippedCount: number;
	totalTimeSpentSeconds: number;
	skillPerformance: SkillPerformance[];
	questionResults: QuestionResult[];
	recommendations: string[];
	createdAt: string;
};

export type AssessmentSession = {
	id: string;
	role: string;
	difficulty: AssessmentDifficulty;
	skills: string[];
	questions: AssessmentQuestion[];
	answers: Record<number, number>; // questionIndex -> optionIndex
	status: "setup" | "in_progress" | "completed";
	report?: AssessmentReport;
	createdAt: string;
};
