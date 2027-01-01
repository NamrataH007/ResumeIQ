import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { generateAssessmentExam } from "@/features/assessment/ai-service";
import { AssessmentHistoryView } from "@/features/assessment/components/assessment-history";
import { Step1Setup } from "@/features/assessment/components/step1-setup";
import { Step2Exam } from "@/features/assessment/components/step2-exam";
import { Step3Report } from "@/features/assessment/components/step3-report";
import { useAssessmentStore } from "@/features/assessment/store";
import type {
	AssessmentDifficulty,
	AssessmentReport,
	AssessmentSession,
} from "@/features/assessment/types";

export const Route = createFileRoute("/dashboard/assessment/")({
	component: AssessmentPageComponent,
});

function AssessmentPageComponent() {
	const [view, setView] = useState<"setup" | "exam" | "report" | "history">("setup");
	const [loading, setLoading] = useState(false);
	const [session, setSession] = useState<AssessmentSession | null>(null);
	const [currentReport, setCurrentReport] = useState<AssessmentReport | null>(null);

	const { assessments, saveAssessment } = useAssessmentStore();

	const handleStartSession = async (params: {
		role: string;
		difficulty: AssessmentDifficulty;
		skills: string[];
		questionCount: number;
		resumeText?: string;
	}) => {
		setLoading(true);

		try {
			const questions = await generateAssessmentExam(
				params.role,
				params.skills,
				params.difficulty,
				params.questionCount,
			);

			const newSession: AssessmentSession = {
				id: `exam-${Date.now()}`,
				role: params.role,
				difficulty: params.difficulty,
				skills: params.skills,
				questions,
				answers: {},
				status: "in_progress",
				createdAt: new Date().toLocaleDateString(undefined, {
					year: "numeric",
					month: "short",
					day: "numeric",
				}),
			};

			setSession(newSession);
			setLoading(false);
			setView("exam");
		} catch (error) {
			console.error("Failed to start assessment session:", error);
			setLoading(false);
		}
	};

	const handleFinishExam = (report: AssessmentReport) => {
		setCurrentReport(report);

		if (session) {
			const completedSession: AssessmentSession = {
				...session,
				status: "completed",
				report,
			};
			saveAssessment(completedSession);
		}

		setView("report");
	};

	const handleSelectHistoricalAssessment = (item: AssessmentSession) => {
		if (item.report) {
			setCurrentReport(item.report);
			setView("report");
		}
	};

	return (
		<div className="min-h-[85vh] bg-[#FBF9F5] dark:bg-[#121214] text-[#1E1E22] dark:text-[#FAF7F2] transition-colors duration-200">
			{/* Top Secondary Bar on Setup */}
			{view === "setup" && (
				<div className="max-w-5xl mx-auto pt-6 px-4 flex justify-end">
					<button
						type="button"
						onClick={() => setView("history")}
						className="text-xs font-semibold text-[#6B6862] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAF7F2] px-4 py-2 rounded-full bg-white dark:bg-[#1A1A1E] border border-[#EAE4DC] dark:border-[#2D2D35] transition shadow-2xs cursor-pointer"
					>
						Assessment Records ({assessments.filter((a) => a.report).length})
					</button>
				</div>
			)}

			{view === "setup" && <Step1Setup onStart={handleStartSession} loading={loading} />}

			{view === "exam" && session && (
				<Step2Exam
					session={session}
					onFinish={handleFinishExam}
					onExit={() => setView("setup")}
				/>
			)}

			{view === "report" && currentReport && (
				<Step3Report
					report={currentReport}
					onReturnToHistory={() => setView("history")}
					onStartNew={() => setView("setup")}
				/>
			)}

			{view === "history" && (
				<AssessmentHistoryView
					assessments={assessments}
					onSelectAssessment={handleSelectHistoricalAssessment}
					onStartNew={() => setView("setup")}
				/>
			)}
		</div>
	);
}
