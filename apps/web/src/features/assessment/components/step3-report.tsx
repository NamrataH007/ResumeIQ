import { Trans } from "@lingui/react/macro";
import {
	ArrowLeftIcon,
	CheckCircleIcon,
	DownloadSimpleIcon,
	SparkleIcon,
	TargetIcon,
	XCircleIcon,
} from "@phosphor-icons/react";
import { m } from "motion/react";
import type { AssessmentReport } from "../types";

type Step3ReportProps = {
	report: AssessmentReport;
	onReturnToHistory?: () => void;
	onStartNew?: () => void;
};

export function Step3Report({ report, onReturnToHistory, onStartNew }: Step3ReportProps) {
	if (!report) {
		return (
			<div className="min-h-[85vh] bg-[#FBF9F5] dark:bg-[#121214] flex items-center justify-center">
				<p className="text-[#6B6862] dark:text-[#A1A1AA] text-sm">
					<Trans>Loading Assessment Scorecard...</Trans>
				</p>
			</div>
		);
	}

	const {
		role,
		difficulty,
		scorePercentage,
		grade,
		correctCount,
		incorrectCount,
		skippedCount,
		totalQuestions,
		skillPerformance,
		recommendations,
		questionResults,
		createdAt,
		totalTimeSpentSeconds = 120,
	} = report;

	let strokeColor = "#10B981"; // emerald
	let gradeColor = "text-emerald-600 dark:text-emerald-400";
	if (grade === "B") {
		strokeColor = "#3B82F6"; // blue
		gradeColor = "text-blue-600 dark:text-blue-400";
	} else if (grade === "C") {
		strokeColor = "#F59E0B"; // amber
		gradeColor = "text-amber-600 dark:text-amber-400";
	} else if (grade === "F") {
		strokeColor = "#EF4444"; // rose
		gradeColor = "text-rose-600 dark:text-rose-400";
	}

	const radius = 42;
	const circumference = 2 * Math.PI * radius;
	const strokeDashoffset = circumference - (scorePercentage / 100) * circumference;

	const formatDuration = (secs: number) => {
		const m = Math.floor(secs / 60);
		const s = secs % 60;
		if (m === 0) return `${s}s`;
		return `${m}m ${s}s`;
	};

	const downloadPDF = () => {
		window.print();
	};

	return (
		<div className="min-h-[85vh] bg-[#FBF9F5] dark:bg-[#121214] text-[#1E1E22] dark:text-[#FAF7F2] px-4 sm:px-6 lg:px-10 py-8 sm:py-10 transition-colors duration-200">
			<div className="max-w-6xl mx-auto space-y-8">
				{/* Top Action Header */}
				<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
					<div className="flex items-center gap-4">
						<button
							type="button"
							onClick={onReturnToHistory}
							className="p-3 rounded-full bg-white dark:bg-[#1A1A1E] border border-[#EAE4DC] dark:border-[#2D2D35] shadow-xs hover:bg-[#FAF7F2] dark:hover:bg-[#24242A] transition text-[#18181B] dark:text-[#FAF7F2] cursor-pointer"
							title="Return to History"
						>
							<ArrowLeftIcon className="size-3.5" />
						</button>

						<div>
							<div className="inline-flex items-center gap-1.5 bg-[#F4EFEA] dark:bg-[#202026] border border-[#E5DFD5] dark:border-[#2D2D35] text-[#18181B] dark:text-[#FAF7F2] text-xs font-semibold px-3 py-0.5 rounded-full mb-1">
								<SparkleIcon className="size-3 text-purple-500" weight="fill" />
								<span>{difficulty} <Trans>Exam Analytics</Trans></span>
							</div>
							<h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#18181B] dark:text-[#FAF7F2]">
								{role} <Trans>Assessment Scorecard</Trans>
							</h1>
							<p className="text-xs text-[#8C887F] dark:text-[#71717A] mt-0.5 font-mono">
								<Trans>Completed on</Trans> {createdAt} • <Trans>Duration</Trans>: {formatDuration(totalTimeSpentSeconds)}
							</p>
						</div>
					</div>

					<div className="flex items-center gap-3">
						{onStartNew && (
							<button
								type="button"
								onClick={onStartNew}
								className="bg-[#FAF7F2] dark:bg-[#202026] hover:bg-[#F4EFEA] dark:hover:bg-[#282830] border border-[#EAE4DC] dark:border-[#2D2D35] text-[#18181B] dark:text-[#FAF7F2] px-6 py-3 rounded-full shadow-2xs text-xs sm:text-sm font-semibold transition duration-200 cursor-pointer"
							>
								<Trans>Take Another Test</Trans>
							</button>
						)}

						<button
							type="button"
							onClick={downloadPDF}
							className="bg-[#18181B] dark:bg-[#FAF7F2] hover:bg-[#27272A] dark:hover:bg-white text-[#FAF7F2] dark:text-[#18181B] px-6 py-3 rounded-full shadow-sm text-xs sm:text-sm font-semibold transition duration-200 flex items-center justify-center gap-2 cursor-pointer"
						>
							<DownloadSimpleIcon className="size-3.5" />
							<span>
								<Trans>Export PDF Report</Trans>
							</span>
						</button>
					</div>
				</div>

				{/* Analytics Grid */}
				<div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
					{/* Left Column: Overall Score Ring, Stats & Skill Breakdown */}
					<div className="space-y-6">
						{/* Score Ring Card */}
						<m.div
							initial={{ opacity: 0, y: 15 }}
							animate={{ opacity: 1, y: 0 }}
							className="bg-white dark:bg-[#1A1A1E] rounded-3xl border border-[#EAE4DC] dark:border-[#2D2D35] p-6 sm:p-8 text-center shadow-[0_4px_24px_-4px_rgba(24,24,27,0.03)]"
						>
							<h3 className="text-xs font-bold uppercase tracking-wider text-[#8C887F] dark:text-[#A1A1AA] mb-6">
								<Trans>Overall Test Accuracy</Trans>
							</h3>

							{/* Perfectly Centered Gauge Ring */}
							<div className="relative size-36 sm:size-40 mx-auto flex items-center justify-center">
								<svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
									<circle
										cx="50"
										cy="50"
										r={radius}
										stroke="currentColor"
										strokeWidth="6.5"
										className="text-[#EAE4DC] dark:text-[#2D2D35]"
										fill="transparent"
									/>
									<circle
										cx="50"
										cy="50"
										r={radius}
										stroke={strokeColor}
										strokeWidth="6.5"
										strokeDasharray={circumference}
										strokeDashoffset={strokeDashoffset}
										strokeLinecap="round"
										className="transition-all duration-1000 ease-out"
										fill="transparent"
									/>
								</svg>

								<div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none">
									<span className="text-3xl sm:text-4xl font-extrabold font-mono tracking-tight text-[#18181B] dark:text-[#FAF7F2]">
										{scorePercentage}%
									</span>
									<span className={`text-xs font-bold uppercase tracking-widest mt-0.5 ${gradeColor}`}>
										<Trans>Grade</Trans>: {grade}
									</span>
								</div>
							</div>

							{/* Score Overview Stats Table */}
							<div className="grid grid-cols-3 gap-2 mt-6 pt-6 border-t border-[#F0EAE1] dark:border-[#2D2D35]">
								<div className="bg-[#FAF7F2] dark:bg-[#202026] p-2.5 rounded-2xl">
									<p className="text-base font-bold text-emerald-600 dark:text-emerald-400 font-mono">
										{correctCount}
									</p>
									<p className="text-[10px] uppercase font-bold text-[#8C887F] dark:text-[#71717A]">
										<Trans>Correct</Trans>
									</p>
								</div>
								<div className="bg-[#FAF7F2] dark:bg-[#202026] p-2.5 rounded-2xl">
									<p className="text-base font-bold text-rose-600 dark:text-rose-400 font-mono">
										{incorrectCount}
									</p>
									<p className="text-[10px] uppercase font-bold text-[#8C887F] dark:text-[#71717A]">
										<Trans>Incorrect</Trans>
									</p>
								</div>
								<div className="bg-[#FAF7F2] dark:bg-[#202026] p-2.5 rounded-2xl">
									<p className="text-base font-bold text-[#6B6862] dark:text-[#A1A1AA] font-mono">
										{skippedCount}
									</p>
									<p className="text-[10px] uppercase font-bold text-[#8C887F] dark:text-[#71717A]">
										<Trans>Skipped</Trans>
									</p>
								</div>
							</div>
						</m.div>

						{/* Skill-by-Skill Competency Card */}
						<m.div
							initial={{ opacity: 0, y: 15 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: 0.1 }}
							className="bg-white dark:bg-[#1A1A1E] rounded-3xl border border-[#EAE4DC] dark:border-[#2D2D35] p-6 sm:p-8 shadow-[0_4px_24px_-4px_rgba(24,24,27,0.03)]"
						>
							<div className="flex items-center gap-2 mb-6">
								<TargetIcon className="size-4 text-purple-500" weight="fill" />
								<h3 className="text-xs font-bold uppercase tracking-wider text-[#8C887F] dark:text-[#A1A1AA]">
									<Trans>Skill Mastery Breakdown</Trans>
								</h3>
							</div>

							<div className="space-y-4">
								{skillPerformance.map((sp, idx) => (
									<div key={idx}>
										<div className="flex justify-between mb-1.5 text-xs font-medium">
											<span className="text-[#18181B] dark:text-[#FAF7F2]">{sp.skill}</span>
											<span className="font-mono font-bold text-[#18181B] dark:text-[#FAF7F2]">
												{sp.correctQuestions}/{sp.totalQuestions} ({sp.accuracyPercentage}%)
											</span>
										</div>

										<div className="bg-[#F4EFEA] dark:bg-[#24242A] h-2 rounded-full overflow-hidden">
											<div
												className={`h-full rounded-full transition-all duration-500 ${
													sp.accuracyPercentage >= 75
														? "bg-emerald-500"
														: sp.accuracyPercentage >= 50
														? "bg-amber-500"
														: "bg-rose-500"
												}`}
												style={{ width: `${sp.accuracyPercentage}%` }}
											/>
										</div>
									</div>
								))}
							</div>
						</m.div>
					</div>

					{/* Right 2 Columns: Recommendations & Question Review with Explanations */}
					<div className="lg:col-span-2 space-y-6">
						{/* Actionable Recommendations */}
						{recommendations.length > 0 && (
							<m.div
								initial={{ opacity: 0, y: 15 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ delay: 0.15 }}
								className="bg-purple-500/5 dark:bg-purple-500/10 rounded-3xl border border-purple-500/20 p-6 sm:p-8"
							>
								<div className="flex items-center gap-2 mb-3">
									<SparkleIcon className="size-4 text-purple-600 dark:text-purple-400" weight="fill" />
									<h3 className="text-xs font-bold uppercase tracking-wider text-purple-900 dark:text-purple-300">
										<Trans>AI Evaluator Recommendations</Trans>
									</h3>
								</div>

								<ul className="space-y-2 text-xs sm:text-sm text-purple-950 dark:text-purple-200">
									{recommendations.map((rec, i) => (
										<li key={i} className="flex items-start gap-2">
											<span className="text-purple-500 font-bold">•</span>
											<span>{rec}</span>
										</li>
									))}
								</ul>
							</m.div>
						)}

						{/* Detailed Question Explanations List */}
						<m.div
							initial={{ opacity: 0, y: 15 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: 0.2 }}
							className="bg-white dark:bg-[#1A1A1E] rounded-3xl border border-[#EAE4DC] dark:border-[#2D2D35] p-6 sm:p-8 shadow-[0_4px_24px_-4px_rgba(24,24,27,0.03)] space-y-6"
						>
							<div className="flex items-center justify-between">
								<h3 className="text-xs font-bold uppercase tracking-wider text-[#8C887F] dark:text-[#A1A1AA]">
									<Trans>Question-by-Question Review & Explanations</Trans>
								</h3>
								<span className="text-xs font-mono text-[#8C887F] dark:text-[#71717A]">
									{correctCount} / {totalQuestions} <Trans>Correct</Trans>
								</span>
							</div>

							<div className="space-y-6">
								{questionResults.map((res, i) => {
									const q = res.question;
									const candidateIndex = res.selectedAnswerIndex;
									const isCorrect = res.isCorrect;

									return (
										<div
											key={i}
											className="bg-[#FAF7F2] dark:bg-[#202026] p-5 sm:p-6 rounded-2xl border border-[#EAE4DC] dark:border-[#2D2D35] space-y-4"
										>
											{/* Top Question Row */}
											<div className="flex items-start justify-between gap-4">
												<div className="space-y-1">
													<div className="flex items-center gap-2">
														<span className="text-[10px] font-bold font-mono tracking-widest text-[#8C887F] dark:text-[#A1A1AA] uppercase">
															<Trans>Question</Trans> {i + 1} • {q.skill}
														</span>
													</div>
													<p className="font-semibold text-sm sm:text-base text-[#18181B] dark:text-[#FAF7F2] leading-relaxed">
														{q.question}
													</p>
												</div>

												{isCorrect ? (
													<span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/60 shrink-0">
														<CheckCircleIcon className="size-4" weight="fill" />
														<span>
															<Trans>Correct</Trans>
														</span>
													</span>
												) : (
													<span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/60 shrink-0">
														<XCircleIcon className="size-4" weight="fill" />
														<span>{candidateIndex === null ? <Trans>Skipped</Trans> : <Trans>Incorrect</Trans>}</span>
													</span>
												)}
											</div>

											{/* Code Snippet if present */}
											{q.codeSnippet && (
												<pre className="bg-[#18181B] text-[#FAF7F2] p-3.5 rounded-xl text-xs font-mono overflow-x-auto">
													<code>{q.codeSnippet}</code>
												</pre>
											)}

											{/* Options comparison */}
											<div className="space-y-2 pt-2">
												{q.options.map((opt, optIdx) => {
													const isCorrectOption = optIdx === q.correctAnswerIndex;
													const isCandidateChoice = optIdx === candidateIndex;

													let cardStyle = "bg-white dark:bg-[#1A1A1E] border-[#EAE4DC] dark:border-[#2D2D35] text-[#6B6862] dark:text-[#A1A1AA]";
													if (isCorrectOption) {
														cardStyle = "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 font-semibold";
													} else if (isCandidateChoice && !isCorrect) {
														cardStyle = "bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 line-through";
													}

													return (
														<div
															key={optIdx}
															className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-3 ${cardStyle}`}
														>
															<div className="flex items-center gap-2.5">
																<span className="font-mono font-bold">{["A", "B", "C", "D"][optIdx]}:</span>
																<span>{opt}</span>
															</div>

															{isCorrectOption && (
																<span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 shrink-0">
																	<Trans>Correct Answer</Trans>
																</span>
															)}
															{isCandidateChoice && !isCorrect && (
																<span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300 shrink-0">
																	<Trans>Your Choice</Trans>
																</span>
															)}
														</div>
													);
												})}
											</div>

											{/* Explanation Card */}
											<div className="bg-white dark:bg-[#1A1A1E] border border-[#EAE4DC] dark:border-[#2D2D35] p-4 rounded-xl">
												<p className="text-[10px] font-bold uppercase tracking-wider text-[#8C887F] dark:text-[#A1A1AA] mb-1">
													<Trans>Detailed Explanation</Trans>
												</p>
												<p className="text-xs sm:text-sm text-[#18181B] dark:text-[#FAF7F2] leading-relaxed">
													{q.explanation}
												</p>
											</div>
										</div>
									);
								})}
							</div>
						</m.div>
					</div>
				</div>
			</div>
		</div>
	);
}
