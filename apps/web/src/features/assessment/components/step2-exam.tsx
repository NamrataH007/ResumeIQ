import { Trans } from "@lingui/react/macro";
import {
	ArrowLeftIcon,
	ArrowRightIcon,
	CheckCircleIcon,
	ClockIcon,
	FlagIcon,
	SparkleIcon,
	WarningCircleIcon,
	XIcon,
} from "@phosphor-icons/react";
import { m } from "motion/react";
import { useEffect, useState } from "react";
import { buildAssessmentReport } from "../ai-service";
import type {
	AssessmentReport,
	AssessmentSession,
} from "../types";

type Step2ExamProps = {
	session: AssessmentSession;
	onFinish: (report: AssessmentReport) => void;
	onExit: () => void;
};

export function Step2Exam({
	session,
	onFinish,
	onExit,
}: Step2ExamProps) {
	const { role, difficulty, questions } = session;
	const [currentIndex, setCurrentIndex] = useState(0);
	const [answers, setAnswers] = useState<Record<number, number>>({});
	const [flagged, setFlagged] = useState<Record<number, boolean>>({});
	const [showSubmitModal, setShowSubmitModal] = useState(false);
	const [showExitModal, setShowExitModal] = useState(false);

	const currentQuestion = questions[currentIndex] || questions[0];
	const totalQuestions = questions.length;

	// Total allocated exam time in seconds (e.g. 5 questions * 60s = 300s)
	const totalExamTimeSeconds = questions.reduce((acc, q) => acc + (q.timeLimitSeconds || 60), 0);
	const [remainingTimeSeconds, setRemainingTimeSeconds] = useState(totalExamTimeSeconds);

	useEffect(() => {
		const timer = setInterval(() => {
			setRemainingTimeSeconds((prev) => {
				if (prev <= 1) {
					clearInterval(timer);
					handleFinalSubmit();
					return 0;
				}
				return prev - 1;
			});
		}, 1000);

		return () => clearInterval(timer);
	}, []);

	const handleSelectOption = (optionIndex: number) => {
		setAnswers((prev) => ({ ...prev, [currentIndex]: optionIndex }));
	};

	const toggleFlag = () => {
		setFlagged((prev) => ({ ...prev, [currentIndex]: !prev[currentIndex] }));
	};

	const handleFinalSubmit = () => {
		const timeSpent = Math.max(1, totalExamTimeSeconds - remainingTimeSeconds);
		const report = buildAssessmentReport(session.id, role, difficulty, questions, answers, timeSpent);
		onFinish(report);
	};

	const formatTime = (secs: number) => {
		const m = Math.floor(secs / 60);
		const s = secs % 60;
		return `${m}:${s < 10 ? "0" : ""}${s}`;
	};

	const answeredCount = Object.keys(answers).length;
	const progressPercent = Math.round((answeredCount / totalQuestions) * 100);

	return (
		<div className="min-h-[85vh] bg-[#FBF9F5] dark:bg-[#121214] text-[#1E1E22] dark:text-[#FAF7F2] p-4 sm:p-6 lg:p-10 transition-colors duration-200">
			<div className="max-w-6xl mx-auto space-y-6">
				{/* Top Exam Action & Status Bar */}
				<div className="bg-white dark:bg-[#1A1A1E] rounded-3xl border border-[#EAE4DC] dark:border-[#2D2D35] p-4 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
					<div className="flex items-center gap-4">
						<button
							type="button"
							onClick={() => setShowExitModal(true)}
							className="p-2.5 rounded-full bg-[#FAF7F2] dark:bg-[#202026] border border-[#EAE4DC] dark:border-[#2D2D35] hover:bg-[#F4EFEA] text-[#18181B] dark:text-[#FAF7F2] transition cursor-pointer"
							title="Exit Exam"
						>
							<XIcon className="size-4" />
						</button>

						<div>
							<div className="inline-flex items-center gap-1.5 bg-[#F4EFEA] dark:bg-[#202026] border border-[#E5DFD5] dark:border-[#2D2D35] text-[#18181B] dark:text-[#FAF7F2] text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-0.5">
								<SparkleIcon className="size-3 text-purple-500" weight="fill" />
								<span>{difficulty} Exam Session</span>
							</div>
							<h1 className="text-base sm:text-lg font-bold text-[#18181B] dark:text-[#FAF7F2] tracking-tight">
								{role} <Trans>Assessment</Trans>
							</h1>
						</div>
					</div>

					<div className="flex items-center gap-4 sm:gap-6 justify-between sm:justify-end">
						{/* Progress Meter */}
						<div className="text-left sm:text-right">
							<p className="text-xs font-bold text-[#18181B] dark:text-[#FAF7F2]">
								{answeredCount} <Trans>of</Trans> {totalQuestions} <Trans>Answered</Trans>
							</p>
							<div className="w-28 sm:w-36 h-1.5 bg-[#F4EFEA] dark:bg-[#24242A] rounded-full mt-1.5 overflow-hidden">
								<div
									className="bg-[#18181B] dark:bg-[#FAF7F2] h-full rounded-full transition-all duration-300"
									style={{ width: `${progressPercent}%` }}
								/>
							</div>
						</div>

						{/* Countdown Timer */}
						<div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#FAF7F2] dark:bg-[#202026] border border-[#EAE4DC] dark:border-[#2D2D35]">
							<ClockIcon className="size-4 text-amber-500" />
							<span className="font-mono text-xs sm:text-sm font-bold text-[#18181B] dark:text-[#FAF7F2]">
								{formatTime(remainingTimeSeconds)}
							</span>
						</div>

						{/* Finish Exam Button */}
						<button
							type="button"
							onClick={() => setShowSubmitModal(true)}
							className="bg-[#18181B] dark:bg-[#FAF7F2] hover:bg-[#27272A] dark:hover:bg-white text-[#FAF7F2] dark:text-[#18181B] px-5 py-2 rounded-full text-xs font-semibold shadow-2xs transition cursor-pointer"
						>
							<Trans>Submit Exam</Trans>
						</button>
					</div>
				</div>

				{/* Main Exam Grid: Question Area + Question Navigator */}
				<div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
					{/* Left 8 Cols: Active Question Card */}
					<div className="lg:col-span-8 space-y-6">
						<m.div
							key={currentQuestion.id}
							initial={{ opacity: 0, y: 10 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.2 }}
							className="bg-white dark:bg-[#1A1A1E] rounded-3xl border border-[#EAE4DC] dark:border-[#2D2D35] p-6 sm:p-8 shadow-[0_4px_24px_-4px_rgba(24,24,27,0.03)]"
						>
							{/* Question Header Pill Info */}
							<div className="flex items-center justify-between gap-4 mb-6">
								<div className="flex items-center gap-2">
									<span className="bg-[#18181B] dark:bg-[#FAF7F2] text-[#FAF7F2] dark:text-[#18181B] text-xs font-mono font-bold px-3 py-1 rounded-full">
										Q{currentIndex + 1}
									</span>
									<span className="text-xs font-medium text-[#6B6862] dark:text-[#A1A1AA] bg-[#FAF7F2] dark:bg-[#202026] border border-[#EAE4DC] dark:border-[#2D2D35] px-3 py-1 rounded-full">
										{currentQuestion.skill}
									</span>
								</div>

								<button
									type="button"
									onClick={toggleFlag}
									className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full border transition cursor-pointer ${
										flagged[currentIndex]
											? "bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300"
											: "bg-[#FAF7F2] dark:bg-[#202026] border-[#EAE4DC] dark:border-[#2D2D35] text-[#6B6862] dark:text-[#A1A1AA] hover:text-[#18181B]"
									}`}
								>
									<FlagIcon className="size-3.5" weight={flagged[currentIndex] ? "fill" : "regular"} />
									<span>{flagged[currentIndex] ? <Trans>Flagged for Review</Trans> : <Trans>Flag</Trans>}</span>
								</button>
							</div>

							{/* Question Text */}
							<h3 className="text-base sm:text-lg font-semibold text-[#18181B] dark:text-[#FAF7F2] leading-relaxed mb-6">
								{currentQuestion.question}
							</h3>

							{/* Optional Code Snippet */}
							{currentQuestion.codeSnippet && (
								<pre className="bg-[#18181B] text-[#FAF7F2] p-4 rounded-2xl text-xs font-mono overflow-x-auto mb-6 leading-relaxed">
									<code>{currentQuestion.codeSnippet}</code>
								</pre>
							)}

							{/* 4 Options Radio Cards */}
							<div className="space-y-3">
								{currentQuestion.options.map((opt, optIndex) => {
									const isSelected = answers[currentIndex] === optIndex;
									const optionLabel = ["A", "B", "C", "D"][optIndex] || `${optIndex + 1}`;

									return (
										<div
											key={optIndex}
											onClick={() => handleSelectOption(optIndex)}
											className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer flex items-start gap-3.5 ${
												isSelected
													? "bg-[#FAF7F2] dark:bg-[#202026] border-[#18181B] dark:border-[#FAF7F2] ring-1 ring-[#18181B] dark:ring-[#FAF7F2]"
													: "bg-white dark:bg-[#1A1A1E] border-[#EAE4DC] dark:border-[#2D2D35] hover:border-[#D8D2C7] dark:hover:border-[#3F3F46]"
											}`}
										>
											<div
												className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold font-mono shrink-0 transition-colors ${
													isSelected
														? "bg-[#18181B] dark:bg-[#FAF7F2] text-[#FAF7F2] dark:text-[#18181B]"
														: "bg-[#F4EFEA] dark:bg-[#272730] text-[#6B6862] dark:text-[#A1A1AA]"
												}`}
											>
												{optionLabel}
											</div>
											<span className="text-xs sm:text-sm text-[#18181B] dark:text-[#FAF7F2] leading-relaxed pt-0.5">
												{opt}
											</span>
										</div>
									);
								})}
							</div>

							{/* Navigation Controls */}
							<div className="flex items-center justify-between pt-8 mt-6 border-t border-[#F0EAE1] dark:border-[#2D2D35]">
								<button
									type="button"
									onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
									disabled={currentIndex === 0}
									className="px-5 py-2.5 rounded-full border border-[#EAE4DC] dark:border-[#2D2D35] bg-white dark:bg-[#1A1A1E] hover:bg-[#FAF7F2] text-xs font-semibold text-[#18181B] dark:text-[#FAF7F2] transition disabled:opacity-30 disabled:pointer-events-none cursor-pointer flex items-center gap-1.5"
								>
									<ArrowLeftIcon className="size-3.5" />
									<span>
										<Trans>Previous</Trans>
									</span>
								</button>

								{currentIndex < totalQuestions - 1 ? (
									<button
										type="button"
										onClick={() => setCurrentIndex((prev) => Math.min(totalQuestions - 1, prev + 1))}
										className="px-6 py-2.5 rounded-full bg-[#18181B] dark:bg-[#FAF7F2] hover:bg-[#27272A] dark:hover:bg-white text-xs font-semibold text-[#FAF7F2] dark:text-[#18181B] transition cursor-pointer flex items-center gap-1.5 shadow-2xs"
									>
										<span>
											<Trans>Next Question</Trans>
										</span>
										<ArrowRightIcon className="size-3.5" />
									</button>
								) : (
									<button
										type="button"
										onClick={() => setShowSubmitModal(true)}
										className="px-6 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-xs font-semibold text-white transition cursor-pointer shadow-sm flex items-center gap-1.5"
									>
										<CheckCircleIcon className="size-4" weight="fill" />
										<span>
											<Trans>Complete & View Scorecard</Trans>
										</span>
									</button>
								)}
							</div>
						</m.div>
					</div>

					{/* Right 4 Cols: Question Navigator Palette */}
					<div className="lg:col-span-4 space-y-6">
						<div className="bg-white dark:bg-[#1A1A1E] rounded-3xl border border-[#EAE4DC] dark:border-[#2D2D35] p-6 shadow-xs space-y-6">
							<h4 className="text-xs font-bold uppercase tracking-wider text-[#8C887F] dark:text-[#A1A1AA]">
								<Trans>Question Navigation</Trans>
							</h4>

							{/* Grid Palette */}
							<div className="grid grid-cols-5 gap-2.5">
								{questions.map((_, idx) => {
									const isAnswered = answers[idx] !== undefined;
									const isCurrent = currentIndex === idx;
									const isFlagged = flagged[idx];

									let bgClass = "bg-[#FAF7F2] dark:bg-[#202026] text-[#6B6862] dark:text-[#A1A1AA] border-[#EAE4DC] dark:border-[#2D2D35]";
									if (isAnswered) {
										bgClass = "bg-[#18181B] dark:bg-[#FAF7F2] text-[#FAF7F2] dark:text-[#18181B] border-transparent font-bold";
									}
									if (isCurrent) {
										bgClass = "ring-2 ring-purple-500 " + bgClass;
									}

									return (
										<button
											key={idx}
											type="button"
											onClick={() => setCurrentIndex(idx)}
											className={`relative h-10 rounded-xl border text-xs font-mono font-medium transition cursor-pointer flex items-center justify-center ${bgClass}`}
										>
											{idx + 1}
											{isFlagged && (
												<span className="absolute top-1 right-1 size-2 rounded-full bg-amber-500" />
											)}
										</button>
									);
								})}
							</div>

							{/* Legend */}
							<div className="space-y-2 pt-4 border-t border-[#F0EAE1] dark:border-[#2D2D35] text-[11px] text-[#6B6862] dark:text-[#A1A1AA]">
								<div className="flex items-center gap-2">
									<div className="size-3 rounded-md bg-[#18181B] dark:bg-[#FAF7F2]" />
									<span>
										<Trans>Answered</Trans> ({answeredCount})
									</span>
								</div>
								<div className="flex items-center gap-2">
									<div className="size-3 rounded-md bg-[#FAF7F2] dark:bg-[#202026] border border-[#EAE4DC] dark:border-[#2D2D35]" />
									<span>
										<Trans>Unanswered</Trans> ({totalQuestions - answeredCount})
									</span>
								</div>
								<div className="flex items-center gap-2">
									<div className="size-3 rounded-full bg-amber-500" />
									<span>
										<Trans>Flagged for Review</Trans> ({Object.values(flagged).filter(Boolean).length})
									</span>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>

			{/* Submit Confirmation Modal */}
			{showSubmitModal && (
				<div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
					<m.div
						initial={{ opacity: 0, scale: 0.95 }}
						animate={{ opacity: 1, scale: 1 }}
						className="bg-white dark:bg-[#1A1A1E] border border-[#EAE4DC] dark:border-[#2D2D35] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-5"
					>
						<div className="w-12 h-12 rounded-2xl bg-[#FAF7F2] dark:bg-[#202026] border border-[#EAE4DC] dark:border-[#2D2D35] flex items-center justify-center text-emerald-600 mx-auto">
							<CheckCircleIcon className="size-6" weight="fill" />
						</div>

						<div className="text-center space-y-2">
							<h3 className="text-lg font-bold text-[#18181B] dark:text-[#FAF7F2]">
								<Trans>Submit Assessment?</Trans>
							</h3>
							<p className="text-xs text-[#6B6862] dark:text-[#A1A1AA] leading-relaxed">
								<Trans>You have answered</Trans>{" "}
								<span className="font-bold text-[#18181B] dark:text-[#FAF7F2]">{answeredCount}</span>{" "}
								<Trans>out of</Trans>{" "}
								<span className="font-bold text-[#18181B] dark:text-[#FAF7F2]">{totalQuestions}</span>{" "}
								<Trans>questions.</Trans>
								{answeredCount < totalQuestions && (
									<span className="block text-amber-600 dark:text-amber-400 font-semibold mt-1">
										<Trans>Warning: Unanswered questions will be scored as 0.</Trans>
									</span>
								)}
							</p>
						</div>

						<div className="grid grid-cols-2 gap-3 pt-2">
							<button
								type="button"
								onClick={() => setShowSubmitModal(false)}
								className="py-2.5 rounded-full border border-[#EAE4DC] dark:border-[#2D2D35] text-xs font-semibold text-[#18181B] dark:text-[#FAF7F2] hover:bg-[#FAF7F2] transition cursor-pointer"
							>
								<Trans>Back to Questions</Trans>
							</button>
							<button
								type="button"
								onClick={handleFinalSubmit}
								className="py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-xs font-semibold text-white transition cursor-pointer shadow-sm"
							>
								<Trans>Confirm & Submit</Trans>
							</button>
						</div>
					</m.div>
				</div>
			)}

			{/* Exit Modal */}
			{showExitModal && (
				<div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
					<m.div
						initial={{ opacity: 0, scale: 0.95 }}
						animate={{ opacity: 1, scale: 1 }}
						className="bg-white dark:bg-[#1A1A1E] border border-[#EAE4DC] dark:border-[#2D2D35] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-5"
					>
						<div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 flex items-center justify-center text-rose-600 mx-auto">
							<WarningCircleIcon className="size-6" weight="fill" />
						</div>

						<div className="text-center space-y-2">
							<h3 className="text-lg font-bold text-[#18181B] dark:text-[#FAF7F2]">
								<Trans>Quit Assessment Session?</Trans>
							</h3>
							<p className="text-xs text-[#6B6862] dark:text-[#A1A1AA] leading-relaxed">
								<Trans>
									Are you sure you want to exit? Your ongoing responses and timer progress will be discarded.
								</Trans>
							</p>
						</div>

						<div className="grid grid-cols-2 gap-3 pt-2">
							<button
								type="button"
								onClick={() => setShowExitModal(false)}
								className="py-2.5 rounded-full border border-[#EAE4DC] dark:border-[#2D2D35] text-xs font-semibold text-[#18181B] dark:text-[#FAF7F2] hover:bg-[#FAF7F2] transition cursor-pointer"
							>
								<Trans>Continue Exam</Trans>
							</button>
							<button
								type="button"
								onClick={onExit}
								className="py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 text-xs font-semibold text-white transition cursor-pointer shadow-sm"
							>
								<Trans>Yes, Exit</Trans>
							</button>
						</div>
					</m.div>
				</div>
			)}
		</div>
	);
}
