import { Trans } from "@lingui/react/macro";
import {
	CheckCircleIcon,
	ExamIcon,
	FileDocIcon,
	LayoutIcon,
	MagicWandIcon,
	MicrophoneStageIcon,
	ShieldCheckIcon,
	SparkleIcon,
} from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";
import { m } from "motion/react";

export function BuilderFeaturesSection() {
	const aiFeatures = [
		{
			badge: <Trans>AI In-Place Copilot</Trans>,
			icon: <MagicWandIcon className="size-5" />,
			title: <Trans>Interactive Resume Copilot & Live Patching</Trans>,
			desc: (
				<Trans>
					Chat with an intelligent AI assistant that proposes structured diff patches for your bullet points, summary,
					and achievements—applying them with a single click and full undo/redo support.
				</Trans>
			),
			tags: ["Live Diffs", "Action Verbs", "One-Click Apply", "Rollback Support"],
			href: "/dashboard",
		},
		{
			badge: <Trans>ATS Optimization</Trans>,
			icon: <ShieldCheckIcon className="size-5" />,
			title: <Trans>Real-Time ATS Score & Keyword Audit</Trans>,
			desc: (
				<Trans>
					Scan your resume against modern Applicant Tracking Systems to pinpoint missing skills, optimize keyword
					density, fix readability bottlenecks, and maximize interview callback rates.
				</Trans>
			),
			tags: ["ATS Score %", "Keyword Matching", "Formatting Checks", "JD Tailoring"],
			href: "/dashboard",
		},
		{
			badge: <Trans>Voice Interview Studio</Trans>,
			icon: <MicrophoneStageIcon className="size-5 text-emerald-500" />,
			title: <Trans>Spoken AI Mock Interviews & Real-Time Scoring</Trans>,
			desc: (
				<Trans>
					Practice realistic interviews with our conversational female AI avatar. Delivers live voice recognition,
					dynamic questions based on your resume, and immediate confidence and clarity evaluations.
				</Trans>
			),
			tags: ["Voice Recognition", "Realistic Avatar", "Competency Ring", "PDF Scorecard"],
			href: "/dashboard/interview",
		},
		{
			badge: <Trans>Mock Test Framework</Trans>,
			icon: <ExamIcon className="size-5 text-purple-500" />,
			title: <Trans>Role-Specific Skill Assessments & 4 Tiers</Trans>,
			desc: (
				<Trans>
					Instantly extract skills from your resume to generate timed multi-choice and scenario exams across 4
					difficulty tiers (Easy, Medium, Hard, Extreme) with comprehensive question explanations.
				</Trans>
			),
			tags: ["Easy to Extreme", "Auto Skill Extractor", "Timed Exam Room", "In-Depth Explanations"],
			href: "/dashboard/assessment",
		},
		{
			badge: <Trans>Smart Import</Trans>,
			icon: <FileDocIcon className="size-5" />,
			title: <Trans>Instant PDF & DOCX Resume Extraction</Trans>,
			desc: (
				<Trans>
					Drop your old resume in PDF or Word format and let our AI parser automatically extract your entire career
					history, education, skills, and projects into a structured, editable layout.
				</Trans>
			),
			tags: ["PDF Auto-Parser", "DOCX Extraction", "Zero Manual Typing", "Clean Schema"],
			href: "/dashboard",
		},
		{
			badge: <Trans>Design Engine</Trans>,
			icon: <LayoutIcon className="size-5" />,
			title: <Trans>12+ Modern Templates & Dynamic Typography</Trans>,
			desc: (
				<Trans>
					Switch between single and multi-page professional layouts with custom color palettes, Google Fonts, margin
					controls, and custom CSS styling for complete creative freedom.
				</Trans>
			),
			tags: ["12+ Templates", "Custom CSS", "Google Fonts", "Vector PDF Export"],
			href: "/dashboard",
		},
	];

	return (
		<section className="mb-24 sm:mb-32">
			{/* Section Header */}
			<div className="text-center mb-12">
				<div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F4EFEA] dark:bg-[#1C1C20] border border-[#EAE4DC] dark:border-[#2D2D35] text-xs font-semibold text-[#18181B] dark:text-[#FAF7F2] mb-3">
					<SparkleIcon className="size-3.5 text-[#6B6862] dark:text-[#A1A1AA]" weight="fill" />
					<span>
						<Trans>Unified Career Acceleration</Trans>
					</span>
				</div>
				<h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#18181B] dark:text-[#FAF7F2] max-w-2xl mx-auto">
					<Trans>Everything You Need to Build, Practice, Test, and Land Your Dream Job</Trans>
				</h2>
				<p className="text-sm sm:text-base text-[#6B6862] dark:text-[#A1A1AA] mt-3 max-w-xl mx-auto leading-relaxed">
					<Trans>
						A unified ecosystem combining open-source resume craftsmanship with voice mock interviews and timed skill assessments.
					</Trans>
				</p>
			</div>

			{/* Features Grid */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
				{aiFeatures.map((feat, index) => (
					<m.div
						key={index}
						initial={{ opacity: 0, y: 20 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.4, delay: index * 0.08 }}
						className="bg-white dark:bg-[#1A1A1E] rounded-3xl border border-[#EAE4DC] dark:border-[#2D2D35] p-7 shadow-[0_4px_24px_-4px_rgba(24,24,27,0.03)] dark:shadow-[0_4px_24px_-4px_rgba(0,0,0,0.3)] hover:border-[#D8D2C7] dark:hover:border-[#3F3F46] transition-all duration-300 flex flex-col justify-between"
					>
						<div>
							{/* Top icon and badge */}
							<div className="flex items-center justify-between mb-5">
								<div className="w-11 h-11 rounded-2xl bg-[#F4EFEA] dark:bg-[#24242A] border border-[#EAE4DC] dark:border-[#383842] flex items-center justify-center text-[#18181B] dark:text-[#FAF7F2]">
									{feat.icon}
								</div>
								<span className="text-[11px] font-semibold text-[#8C887F] dark:text-[#A1A1AA] bg-[#FBF9F5] dark:bg-[#121214] border border-[#EAE4DC] dark:border-[#2D2D35] px-2.5 py-1 rounded-full">
									{feat.badge}
								</span>
							</div>

							<h3 className="font-bold text-lg text-[#18181B] dark:text-[#FAF7F2] mb-2.5 tracking-tight leading-snug">
								{feat.title}
							</h3>
							<p className="text-xs sm:text-sm text-[#6B6862] dark:text-[#A1A1AA] leading-relaxed mb-6">
								{feat.desc}
							</p>
						</div>

						{/* Feature Tags & Link */}
						<div className="pt-4 border-t border-[#F0EAE1] dark:border-[#2D2D35] flex items-center justify-between gap-2">
							<div className="flex flex-wrap gap-1">
								{feat.tags.map((tag) => (
									<span
										key={tag}
										className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-[#FAF7F2] dark:bg-[#222228] text-[#6B6862] dark:text-[#A1A1AA] border border-[#EAE4DC]/50 dark:border-[#2D2D35]"
									>
										{tag}
									</span>
								))}
							</div>

							<Link
								to={feat.href}
								className="shrink-0 text-xs font-bold text-[#18181B] dark:text-[#FAF7F2] hover:underline"
							>
								Explore →
							</Link>
						</div>
					</m.div>
				))}
			</div>

			{/* Interactive Banner inside section */}
			<div className="mt-8 p-6 sm:p-8 rounded-3xl bg-[#F4EFEA] dark:bg-[#1C1C20] border border-[#EAE4DC] dark:border-[#2D2D35] flex flex-col sm:flex-row items-center justify-between gap-6">
				<div className="space-y-1.5 text-center sm:text-left">
					<div className="flex items-center justify-center sm:justify-start gap-2 text-sm font-bold text-[#18181B] dark:text-[#FAF7F2]">
						<CheckCircleIcon className="size-5 text-emerald-600 dark:text-emerald-400" weight="fill" />
						<Trans>100% Free & Open-Source — No Paywalls, No Limits</Trans>
					</div>
					<p className="text-xs sm:text-sm text-[#6B6862] dark:text-[#A1A1AA]">
						<Trans>
							Create unlimited resumes, run conversational mock interviews, and test technical skills freely.
						</Trans>
					</p>
				</div>

				<div className="flex items-center gap-3">
					<Link
						to="/dashboard/assessment"
						className="shrink-0 bg-[#FAF7F2] dark:bg-[#202026] hover:bg-[#F0EAE1] text-[#18181B] dark:text-[#FAF7F2] border border-[#EAE4DC] dark:border-[#2D2D35] px-5 py-3 rounded-full text-xs sm:text-sm font-semibold transition shadow-2xs cursor-pointer"
					>
						<Trans>Take Skill Assessment</Trans>
					</Link>
					<Link
						to="/dashboard"
						className="shrink-0 bg-[#18181B] dark:bg-[#FAF7F2] hover:bg-[#27272A] dark:hover:bg-white text-[#FAF7F2] dark:text-[#18181B] px-6 py-3 rounded-full text-xs sm:text-sm font-semibold transition shadow-sm cursor-pointer"
					>
						<Trans>Start Building Resume</Trans>
					</Link>
				</div>
			</div>
		</section>
	);
}
