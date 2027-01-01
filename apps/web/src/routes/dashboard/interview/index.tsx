import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { generateAIInterviewQuestions } from "@/features/interview/ai-service";
import { InterviewHistoryView } from "@/features/interview/components/interview-history";
import { Step1Setup } from "@/features/interview/components/step1-setup";
import { Step2Interview } from "@/features/interview/components/step2-interview";
import { Step3Report } from "@/features/interview/components/step3-report";
import { useInterviewStore, type StoredInterview } from "@/features/interview/store";
import type { InterviewMode, InterviewQuestion, InterviewReport } from "@/features/interview/types";

export const Route = createFileRoute("/dashboard/interview/")({
	component: InterviewPageComponent,
});

function InterviewPageComponent() {
	const [view, setView] = useState<"setup" | "interview" | "report" | "history">("setup");
	const [loading, setLoading] = useState(false);
	const [interviewData, setInterviewData] = useState<{
		id: string;
		questions: InterviewQuestion[];
		role: string;
		experience: string;
		mode: InterviewMode;
	} | null>(null);
	const [currentReport, setCurrentReport] = useState<InterviewReport | null>(null);

	const { interviews, saveInterview } = useInterviewStore();

	const handleStartSession = async (params: {
		role: string;
		experience: string;
		mode: InterviewMode;
		questionCount: number;
		resumeText?: string;
	}) => {
		setLoading(true);

		try {
			const generatedQuestions = await generateAIInterviewQuestions(
				params.role,
				params.experience,
				params.mode,
				params.questionCount,
				params.resumeText,
			);

			const session = {
				id: `int-${Date.now()}`,
				questions: generatedQuestions,
				role: params.role,
				experience: params.experience,
				mode: params.mode,
			};

			setInterviewData(session);
			setLoading(false);
			setView("interview");
		} catch {
			setLoading(false);
		}
	};

	const handleFinishInterview = (report: InterviewReport) => {
		setCurrentReport(report);

		if (interviewData) {
			const stored: StoredInterview = {
				id: interviewData.id,
				role: interviewData.role,
				experience: interviewData.experience,
				mode: interviewData.mode,
				questions: interviewData.questions,
				answers: {},
				report,
				finalScore: report.finalScore,
				status: "completed",
				createdAt: new Date().toLocaleDateString(undefined, {
					year: "numeric",
					month: "short",
					day: "numeric",
				}),
			};
			saveInterview(stored);
		}

		setView("report");
	};

	const handleSelectHistoricalInterview = (item: StoredInterview) => {
		if (item.report) {
			setCurrentReport(item.report);
			setView("report");
		}
	};

	return (
		<div className="min-h-[85vh] bg-[#FBF9F5] dark:bg-[#121214] text-[#1E1E22] dark:text-[#FAF7F2] transition-colors duration-200">
			{/* Top Secondary Bar if on Setup / History */}
			{view === "setup" && (
				<div className="max-w-5xl mx-auto pt-6 px-4 flex justify-end">
					<button
						type="button"
						onClick={() => setView("history")}
						className="text-xs font-semibold text-[#6B6862] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAF7F2] px-4 py-2 rounded-full bg-white dark:bg-[#1A1A1E] border border-[#EAE4DC] dark:border-[#2D2D35] transition shadow-2xs cursor-pointer"
					>
						Past History ({interviews.length})
					</button>
				</div>
			)}

			{view === "setup" && <Step1Setup onStart={handleStartSession} loading={loading} />}

			{view === "interview" && interviewData && (
				<Step2Interview
					interviewData={interviewData}
					onFinish={handleFinishInterview}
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
				<InterviewHistoryView
					interviews={interviews}
					onSelectInterview={handleSelectHistoricalInterview}
					onStartNew={() => setView("setup")}
				/>
			)}
		</div>
	);
}
