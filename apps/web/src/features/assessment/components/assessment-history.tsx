import { Trans } from "@lingui/react/macro";
import {
	ArrowLeftIcon,
	ArrowRightIcon,
	ExamIcon,
	SparkleIcon,
} from "@phosphor-icons/react";
import type { AssessmentSession } from "../types";

type AssessmentHistoryViewProps = {
	assessments: AssessmentSession[];
	onSelectAssessment: (session: AssessmentSession) => void;
	onStartNew: () => void;
};

export function AssessmentHistoryView({
	assessments,
	onSelectAssessment,
	onStartNew,
}: AssessmentHistoryViewProps) {
	const completedAssessments = assessments.filter((a) => a.report);

	return (
		<div className="min-h-[85vh] bg-[#FBF9F5] dark:bg-[#121214] text-[#1E1E22] dark:text-[#FAF7F2] py-8 sm:py-12 px-4 sm:px-6 lg:px-10 transition-colors duration-200">
			<div className="w-full max-w-5xl mx-auto">
				{/* Top Header */}
				<div className="mb-10 flex items-start gap-4">
					<button
						type="button"
						onClick={onStartNew}
						className="p-3 rounded-full bg-white dark:bg-[#1A1A1E] border border-[#EAE4DC] dark:border-[#2D2D35] shadow-xs hover:bg-[#FAF7F2] dark:hover:bg-[#24242A] transition text-[#18181B] dark:text-[#FAF7F2] cursor-pointer"
						title="Return to Setup"
					>
						<ArrowLeftIcon className="size-3.5" />
					</button>

					<div>
						<div className="inline-flex items-center gap-1.5 bg-[#F4EFEA] dark:bg-[#202026] border border-[#E5DFD5] dark:border-[#2D2D35] text-[#18181B] dark:text-[#FAF7F2] text-xs font-semibold px-3 py-0.5 rounded-full mb-1">
							<SparkleIcon className="size-3 text-purple-500" weight="fill" />
							<span>
								<Trans>Assessment Records</Trans>
							</span>
						</div>
						<h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#18181B] dark:text-[#FAF7F2]">
							<Trans>Mock Test & Assessment History</Trans>
						</h1>
						<p className="text-xs sm:text-sm text-[#6B6862] dark:text-[#A1A1AA] mt-1">
							<Trans>Review past exam performances, competency breakdowns, and question-by-question explanations.</Trans>
						</p>
					</div>
				</div>

				{/* Empty State */}
				{completedAssessments.length === 0 ? (
					<div className="bg-white dark:bg-[#1A1A1E] border border-[#EAE4DC] dark:border-[#2D2D35] p-12 sm:p-16 rounded-3xl text-center shadow-xs max-w-md mx-auto">
						<div className="w-12 h-12 rounded-2xl bg-[#F4EFEA] dark:bg-[#202026] border border-[#EAE4DC] dark:border-[#2D2D35] flex items-center justify-center text-[#18181B] dark:text-[#FAF7F2] mx-auto mb-4">
							<ExamIcon className="size-6 text-purple-500" />
						</div>
						<h3 className="text-base font-bold text-[#18181B] dark:text-[#FAF7F2] mb-1">
							<Trans>No Assessments Taken Yet</Trans>
						</h3>
						<p className="text-xs text-[#6B6862] dark:text-[#A1A1AA] mb-6 leading-relaxed">
							<Trans>
								Launch your first role-specific skill exam to test your competencies and generate a scorecard.
							</Trans>
						</p>
						<button
							type="button"
							onClick={onStartNew}
							className="bg-[#18181B] dark:bg-[#FAF7F2] hover:bg-[#27272A] dark:hover:bg-white text-[#FAF7F2] dark:text-[#18181B] text-xs font-semibold px-6 py-2.5 rounded-full transition duration-200 cursor-pointer"
						>
							<Trans>Start First Assessment</Trans>
						</button>
					</div>
				) : (
					/* Assessment List */
					<div className="space-y-4">
						{completedAssessments.map((item) => {
							const report = item.report;
							const difficultyBadge =
								item.difficulty === "Easy"
									? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900/60"
									: item.difficulty === "Medium"
									? "bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-900/60"
									: item.difficulty === "Hard"
									? "bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-900/60"
									: "bg-purple-50 dark:bg-purple-950/50 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-900/60";

							return (
								<div
									key={item.id}
									onClick={() => onSelectAssessment(item)}
									className="bg-white dark:bg-[#1A1A1E] p-5 sm:p-6 rounded-3xl border border-[#EAE4DC] dark:border-[#2D2D35] shadow-[0_4px_20px_-4px_rgba(24,24,27,0.03)] hover:shadow-[0_10px_30px_-4px_rgba(24,24,27,0.06)] hover:border-[#D8D2C7] dark:hover:border-[#3F3F46] transition-all duration-200 cursor-pointer group flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
								>
									<div>
										<div className="flex items-center gap-2.5 mb-1">
											<h3 className="text-base font-bold text-[#18181B] dark:text-[#FAF7F2] tracking-tight group-hover:text-black dark:group-hover:text-white">
												{item.role}
											</h3>
											<span
												className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border ${difficultyBadge}`}
											>
												{item.difficulty} <Trans>Tier</Trans>
											</span>
										</div>

										<p className="text-xs text-[#6B6862] dark:text-[#A1A1AA]">
											{item.questions.length} <Trans>Questions</Trans> •{" "}
											<span className="font-medium text-[#18181B] dark:text-[#FAF7F2]">
												{item.skills?.slice(0, 4).join(", ")}
												{item.skills && item.skills.length > 4 ? ` +${item.skills.length - 4}` : ""}
											</span>
										</p>

										<p className="text-[11px] text-[#8C887F] dark:text-[#71717A] mt-2 font-mono">
											{item.createdAt}
										</p>
									</div>

									<div className="flex items-center justify-between sm:justify-end gap-6 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#F0EAE1] dark:border-[#2D2D35]">
										<div className="text-left sm:text-right">
											<p className="text-xl sm:text-2xl font-bold font-mono text-[#18181B] dark:text-[#FAF7F2]">
												{report?.scorePercentage ?? 0}%
												<span className="text-xs font-normal text-[#8C887F] dark:text-[#71717A] ml-1.5">
													({report?.grade ?? "N/A"})
												</span>
											</p>
											<p className="text-[10px] uppercase tracking-wider font-semibold text-[#8C887F] dark:text-[#71717A]">
												<Trans>Accuracy Score</Trans>
											</p>
										</div>

										<div className="w-8 h-8 rounded-full bg-[#F4EFEA] dark:bg-[#24242A] border border-[#EAE4DC] dark:border-[#383842] flex items-center justify-center text-[#18181B] dark:text-[#FAF7F2] group-hover:translate-x-1 transition-transform">
											<ArrowRightIcon className="size-3.5" />
										</div>
									</div>
								</div>
							);
						})}
					</div>
				)}
			</div>
		</div>
	);
}
