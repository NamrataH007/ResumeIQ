import { Trans } from "@lingui/react/macro";
import {
	ArrowLeftIcon,
	DownloadSimpleIcon,
	SparkleIcon,
} from "@phosphor-icons/react";
import { m } from "motion/react";
import type { InterviewReport } from "../types";

type Step3ReportProps = {
	report: InterviewReport;
	onReturnToHistory?: () => void;
	onStartNew?: () => void;
};

export function Step3Report({ report, onReturnToHistory, onStartNew }: Step3ReportProps) {
	if (!report) {
		return (
			<div className="min-h-[85vh] bg-[#FBF9F5] dark:bg-[#121214] flex items-center justify-center">
				<p className="text-[#6B6862] dark:text-[#A1A1AA] text-sm">
					<Trans>Loading Analytics Report...</Trans>
				</p>
			</div>
		);
	}

	const {
		finalScore = 0,
		confidence = 0,
		communication = 0,
		correctness = 0,
		questionWiseScore = [],
	} = report;

	const skills = [
		{ label: <Trans>Confidence & Delivery</Trans>, value: Math.min(10, Number((confidence / 10).toFixed(1))) },
		{ label: <Trans>Communication & Clarity</Trans>, value: Math.min(10, Number((communication / 10).toFixed(1))) },
		{ label: <Trans>Technical Accuracy</Trans>, value: Math.min(10, Number((correctness / 10).toFixed(1))) },
	];

	let performanceText = <Trans>Foundational Practice Recommended</Trans>;
	let shortTagline = <Trans>Focus on structured reasoning, example articulation, and pacing.</Trans>;
	let accentStrokeColor = "#10B981"; // emerald

	if (finalScore >= 8) {
		performanceText = <Trans>Exceeds Expectations</Trans>;
		shortTagline = <Trans>Strong structural clarity, high domain mastery, and polished responses.</Trans>;
		accentStrokeColor = "#10B981"; // emerald
	} else if (finalScore >= 5) {
		performanceText = <Trans>Proficient with Minor Growth Areas</Trans>;
		shortTagline = <Trans>Good conceptual baseline; continue refining depth and conciseness.</Trans>;
		accentStrokeColor = "#F59E0B"; // amber
	} else {
		performanceText = <Trans>Foundational Practice Recommended</Trans>;
		shortTagline = <Trans>Focus on structured reasoning, example articulation, and pacing.</Trans>;
		accentStrokeColor = "#EF4444"; // red/rose
	}

	const score = Number(finalScore.toFixed(1));
	const percentage = Math.min(100, Math.max(0, (score / 10) * 100));
	const radius = 42;
	const circumference = 2 * Math.PI * radius;
	const strokeDashoffset = circumference - (percentage / 100) * circumference;

	const downloadPDF = () => {
		window.print();
	};

	// Generate Smooth Spline Wave Area Chart points
	const chartWidth = 600;
	const chartHeight = 180;
	const paddingX = 40;
	const paddingY = 24;

	const points = questionWiseScore.map((q, idx) => {
		const total = Math.max(1, questionWiseScore.length - 1);
		const x = questionWiseScore.length === 1 ? chartWidth / 2 : paddingX + (idx / total) * (chartWidth - paddingX * 2);
		const clampedScore = Math.max(0, Math.min(10, q.score || 0));
		const y = chartHeight - paddingY - (clampedScore / 10) * (chartHeight - paddingY * 2);
		return { x, y, score: clampedScore, label: `Q${idx + 1}` };
	});

	// Compute Smooth Cubic Bézier Curve Path
	let splinePath = "";
	let areaPath = "";

	if (points.length > 0) {
		splinePath = `M ${points[0].x} ${points[0].y}`;
		for (let i = 0; i < points.length - 1; i++) {
			const p0 = points[i];
			const p1 = points[i + 1];
			const cp1x = p0.x + (p1.x - p0.x) / 2;
			const cp1y = p0.y;
			const cp2x = p0.x + (p1.x - p0.x) / 2;
			const cp2y = p1.y;
			splinePath += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p1.x} ${p1.y}`;
		}

		const bottomY = chartHeight - paddingY;
		areaPath = `${splinePath} L ${points[points.length - 1].x} ${bottomY} L ${points[0].x} ${bottomY} Z`;
	}

	return (
		<div className="min-h-[85vh] bg-[#FBF9F5] dark:bg-[#121214] text-[#1E1E22] dark:text-[#FAF7F2] px-4 sm:px-6 lg:px-10 py-8 sm:py-10 transition-colors duration-200">
			<div className="max-w-6xl mx-auto">
				{/* Top Navigation & Action Header */}
				<div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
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
								<SparkleIcon className="size-3 text-[#8C887F] dark:text-[#A1A1AA]" weight="fill" />
								<span>
									<Trans>AI Performance Evaluation</Trans>
								</span>
							</div>
							<h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#18181B] dark:text-[#FAF7F2]">
								<Trans>Interview Analytics Report</Trans>
							</h1>
						</div>
					</div>

					<div className="flex items-center gap-3">
						{onStartNew && (
							<button
								type="button"
								onClick={onStartNew}
								className="bg-[#FAF7F2] dark:bg-[#202026] hover:bg-[#F4EFEA] dark:hover:bg-[#282830] border border-[#EAE4DC] dark:border-[#2D2D35] text-[#18181B] dark:text-[#FAF7F2] px-6 py-3 rounded-full shadow-2xs text-xs sm:text-sm font-semibold transition duration-200 cursor-pointer"
							>
								<Trans>Start New Interview</Trans>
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
					{/* Left Column: Overall Score & Competency Breakdown */}
					<div className="space-y-6">
						{/* Score Ring Card */}
						<m.div
							initial={{ opacity: 0, y: 15 }}
							animate={{ opacity: 1, y: 0 }}
							className="bg-white dark:bg-[#1A1A1E] rounded-3xl border border-[#EAE4DC] dark:border-[#2D2D35] p-6 sm:p-8 text-center shadow-[0_4px_24px_-4px_rgba(24,24,27,0.03)]"
						>
							<h3 className="text-xs font-bold uppercase tracking-wider text-[#8C887F] dark:text-[#A1A1AA] mb-6">
								<Trans>Overall Competency Score</Trans>
							</h3>

							{/* Perfectly Centered Gauge Ring with Unclipped Typography */}
							<div className="relative size-36 sm:size-40 mx-auto flex items-center justify-center">
								<svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
									{/* Track background */}
									<circle
										cx="50"
										cy="50"
										r={radius}
										stroke="currentColor"
										strokeWidth="6.5"
										className="text-[#EAE4DC] dark:text-[#2D2D35]"
										fill="transparent"
									/>
									{/* Animated score stroke */}
									<circle
										cx="50"
										cy="50"
										r={radius}
										stroke={accentStrokeColor}
										strokeWidth="6.5"
										strokeDasharray={circumference}
										strokeDashoffset={strokeDashoffset}
										strokeLinecap="round"
										className="transition-all duration-1000 ease-out"
										fill="transparent"
									/>
								</svg>

								{/* Center Text Container (Clear of Ring Edges) */}
								<div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none">
									<span className="text-3xl sm:text-4xl font-extrabold font-mono tracking-tight text-[#18181B] dark:text-[#FAF7F2]">
										{score}
									</span>
									<span className="text-[10px] font-bold uppercase tracking-widest text-[#8C887F] dark:text-[#71717A] mt-0.5">
										<Trans>out of 10</Trans>
									</span>
								</div>
							</div>

							<div className="mt-6 pt-4 border-t border-[#F0EAE1] dark:border-[#2D2D35]">
								<p className="font-bold text-sm sm:text-base text-[#18181B] dark:text-[#FAF7F2]">{performanceText}</p>
								<p className="text-xs text-[#6B6862] dark:text-[#A1A1AA] mt-1 leading-relaxed">{shortTagline}</p>
							</div>
						</m.div>

						{/* Skill Breakdown Card */}
						<m.div
							initial={{ opacity: 0, y: 15 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: 0.1 }}
							className="bg-white dark:bg-[#1A1A1E] rounded-3xl border border-[#EAE4DC] dark:border-[#2D2D35] p-6 sm:p-8 shadow-[0_4px_24px_-4px_rgba(24,24,27,0.03)]"
						>
							<h3 className="text-xs font-bold uppercase tracking-wider text-[#8C887F] dark:text-[#A1A1AA] mb-6">
								<Trans>Core Metrics Breakdown</Trans>
							</h3>

							<div className="space-y-5">
								{skills.map((s, i) => (
									<div key={i}>
										<div className="flex justify-between mb-1.5 text-xs sm:text-sm font-medium">
											<span className="text-[#18181B] dark:text-[#FAF7F2]">{s.label}</span>
											<span className="font-bold text-[#18181B] dark:text-[#FAF7F2]">{s.value} / 10</span>
										</div>

										<div className="bg-[#F4EFEA] dark:bg-[#24242A] h-2 rounded-full overflow-hidden">
											<div
												className="bg-[#18181B] dark:bg-[#FAF7F2] h-full rounded-full transition-all duration-500"
												style={{ width: `${s.value * 10}%` }}
											></div>
										</div>
									</div>
								))}
							</div>
						</m.div>
					</div>

					{/* Right Column: Performance Trend & Question Cards */}
					<div className="lg:col-span-2 space-y-6">
						{/* Smooth Spline Wave Area Progression Chart */}
						<m.div
							initial={{ opacity: 0, y: 15 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: 0.15 }}
							className="bg-white dark:bg-[#1A1A1E] rounded-3xl border border-[#EAE4DC] dark:border-[#2D2D35] p-6 sm:p-8 shadow-[0_4px_24px_-4px_rgba(24,24,27,0.03)]"
						>
							<div className="flex items-center justify-between mb-4">
								<h3 className="text-xs font-bold uppercase tracking-wider text-[#8C887F] dark:text-[#A1A1AA]">
									<Trans>Question Performance Progression</Trans>
								</h3>
								<span className="text-xs font-mono text-[#8C887F] dark:text-[#A1A1AA]">
									<Trans>Score out of 10</Trans>
								</span>
							</div>

							{/* Smooth SVG Wave Chart */}
							<div className="w-full relative py-2">
								<svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-44 sm:h-52 overflow-visible">
									<defs>
										<linearGradient id="splineGradient" x1="0" y1="0" x2="0" y2="1">
											<stop offset="0%" stopColor="currentColor" stopOpacity="0.25" />
											<stop offset="100%" stopColor="currentColor" stopOpacity="0.0" />
										</linearGradient>
									</defs>

									{/* Horizontal Grid lines */}
									{[0, 2.5, 5, 7.5, 10].map((val) => {
										const y = chartHeight - paddingY - (val / 10) * (chartHeight - paddingY * 2);
										return (
											<g key={val}>
												<line
													x1={paddingX - 10}
													y1={y}
													x2={chartWidth - paddingX + 10}
													y2={y}
													stroke="currentColor"
													strokeWidth="1"
													strokeDasharray="4 4"
													className="text-[#EAE4DC] dark:text-[#2D2D35]"
												/>
												<text
													x={paddingX - 16}
													y={y + 3}
													textAnchor="end"
													className="text-[9px] font-mono fill-[#8C887F] dark:fill-[#71717A]"
												>
													{val}
												</text>
											</g>
										);
									})}

									{/* Translucent Area Under Spline Curve */}
									{areaPath && (
										<path
											d={areaPath}
											fill="url(#splineGradient)"
											className="text-[#18181B] dark:text-[#FAF7F2] transition-all duration-500"
										/>
									)}

									{/* Smooth Stroke Curve */}
									{splinePath && (
										<path
											d={splinePath}
											fill="none"
											stroke="currentColor"
											strokeWidth="3"
											strokeLinecap="round"
											className="text-[#18181B] dark:text-[#FAF7F2] transition-all duration-500 drop-shadow-xs"
										/>
									)}

									{/* Interactive Node Dots & Badges */}
									{points.map((p, idx) => (
										<g key={idx} className="group cursor-pointer">
											{/* Outer Glow Halo */}
											<circle
												cx={p.x}
												cy={p.y}
												r="7"
												className="fill-white dark:fill-[#1A1A1E] stroke-[#18181B] dark:stroke-[#FAF7F2] stroke-2 group-hover:r-8 transition-all"
											/>
											<circle cx={p.x} cy={p.y} r="3" className="fill-[#18181B] dark:fill-[#FAF7F2]" />

											{/* Score Badge Above Node */}
											<text
												x={p.x}
												y={p.y - 12}
												textAnchor="middle"
												className="text-[11px] font-mono font-bold fill-[#18181B] dark:fill-[#FAF7F2]"
											>
												{p.score}
											</text>

											{/* X Axis Label Below Node */}
											<text
												x={p.x}
												y={chartHeight - 4}
												textAnchor="middle"
												className="text-[10px] font-mono font-bold fill-[#8C887F] dark:fill-[#A1A1AA]"
											>
												{p.label}
											</text>
										</g>
									))}
								</svg>
							</div>
						</m.div>

						{/* Question Breakdown List */}
						<m.div
							initial={{ opacity: 0, y: 15 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: 0.2 }}
							className="bg-white dark:bg-[#1A1A1E] rounded-3xl border border-[#EAE4DC] dark:border-[#2D2D35] p-6 sm:p-8 shadow-[0_4px_24px_-4px_rgba(24,24,27,0.03)]"
						>
							<h3 className="text-xs font-bold uppercase tracking-wider text-[#8C887F] dark:text-[#A1A1AA] mb-6">
								<Trans>Detailed Question-by-Question Feedback</Trans>
							</h3>

							<div className="space-y-4">
								{questionWiseScore.map((q, i) => (
									<div
										key={i}
										className="bg-[#FAF7F2] dark:bg-[#202026] p-5 rounded-2xl border border-[#EAE4DC] dark:border-[#2D2D35] space-y-3"
									>
										<div className="flex items-start justify-between gap-4">
											<div>
												<span className="text-[10px] font-bold font-mono tracking-widest text-[#8C887F] dark:text-[#A1A1AA] uppercase">
													<Trans>Question</Trans> {i + 1}
												</span>
												<p className="font-semibold text-sm sm:text-base text-[#18181B] dark:text-[#FAF7F2] mt-0.5 leading-relaxed">
													{q.question || "Question not available"}
												</p>
											</div>

											<span className="bg-[#18181B] dark:bg-[#FAF7F2] text-[#FAF7F2] dark:text-[#18181B] text-xs font-bold px-3 py-1 rounded-full shrink-0 font-mono">
												{q.score ?? 0}/10
											</span>
										</div>

										<div className="bg-white dark:bg-[#1A1A1E] border border-[#EAE4DC] dark:border-[#2D2D35] p-4 rounded-xl">
											<p className="text-[10px] font-bold uppercase tracking-wider text-[#8C887F] dark:text-[#A1A1AA] mb-1">
												<Trans>Candidate Response</Trans>
											</p>
											<p className="text-xs sm:text-sm text-[#1E1E22] dark:text-[#FAF7F2] leading-relaxed italic mb-3">
												"{q.userAnswer}"
											</p>

											<p className="text-[10px] font-bold uppercase tracking-wider text-[#8C887F] dark:text-[#A1A1AA] mb-1">
												<Trans>Evaluator Feedback</Trans>
											</p>
											<p className="text-xs sm:text-sm text-[#1E1E22] dark:text-[#FAF7F2] leading-relaxed">
												{q.feedback && q.feedback.trim() !== ""
													? q.feedback
													: "No detailed feedback recorded for this response."}
											</p>
										</div>
									</div>
								))}
							</div>
						</m.div>
					</div>
				</div>
			</div>
		</div>
	);
}
