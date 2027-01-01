import { Trans } from "@lingui/react/macro";
import { ArrowRightIcon, ExamIcon, MicrophoneStageIcon, SparkleIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";
import { m } from "motion/react";

export function Hero() {
	return (
		<section
			id="hero"
			className="relative flex w-full flex-col items-center justify-center pt-24 pb-16 sm:pt-32 sm:pb-24 overflow-hidden"
		>
			<div className="max-w-6xl mx-auto px-4 sm:px-6 w-full text-center">
				{/* Top Pill Badge */}
				<div className="flex justify-center mb-6">
					<m.div
						initial={{ opacity: 0, y: -10 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.4 }}
						className="bg-[#F4EFEA] dark:bg-[#1C1C20] border border-[#EAE4DC] dark:border-[#2D2D35] text-[#18181B] dark:text-[#FAF7F2] text-xs sm:text-sm font-medium px-4 py-1.5 rounded-full flex items-center gap-2 shadow-xs"
					>
						<SparkleIcon className="size-4 text-[#6B6862] dark:text-[#A1A1AA]" weight="fill" />
						<span>
							<Trans>AI Resume Builder • Mock Interviews • Skill Assessments</Trans>
						</span>
					</m.div>
				</div>

				{/* Hero Headline */}
				<div className="text-center mb-10 max-w-4xl mx-auto">
					<m.h1
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.5 }}
						className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.15] text-[#18181B] dark:text-[#FAF7F2]"
					>
						<Trans>Master Your Next Interview & Career with</Trans>{" "}
						<span className="relative inline-block mt-1 sm:mt-0">
							<span className="bg-[#F4EFEA] dark:bg-[#202026] text-[#18181B] dark:text-[#FAF7F2] border border-[#E5DFD5] dark:border-[#383842] px-4 py-0.5 rounded-2xl">
								<Trans>Intelligent AI</Trans>
							</span>
						</span>
					</m.h1>

					<m.p
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						transition={{ duration: 0.6, delay: 0.2 }}
						className="text-[#6B6862] dark:text-[#A1A1AA] mt-6 max-w-2xl mx-auto text-base sm:text-lg font-normal leading-relaxed"
					>
						<Trans>
							Craft ATS-optimized resumes in real time, practice role-tailored voice mock interviews, and evaluate your
							domain readiness with multi-tier timed skill assessments.
						</Trans>
					</m.p>

					{/* Action Buttons */}
					<m.div
						initial={{ opacity: 0, y: 15 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.5, delay: 0.3 }}
						className="flex flex-wrap justify-center items-center gap-3 sm:gap-4 mt-8"
					>
						<Link
							to="/dashboard"
							className="bg-[#18181B] dark:bg-[#FAF7F2] hover:bg-[#27272A] dark:hover:bg-white text-[#FAF7F2] dark:text-[#18181B] px-7 sm:px-9 py-3.5 rounded-full text-sm font-semibold transition-all duration-200 shadow-[0_4px_16px_-2px_rgba(24,24,27,0.15)] dark:shadow-[0_4px_16px_-2px_rgba(255,255,255,0.1)] flex items-center gap-2 group cursor-pointer"
						>
							<span>
								<Trans>Build Your Resume</Trans>
							</span>
							<ArrowRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
						</Link>

						<Link
							to="/dashboard/interview"
							className="bg-[#FAF7F2] dark:bg-[#1A1A1E] hover:bg-[#F4EFEA] dark:hover:bg-[#24242A] border border-[#EAE4DC] dark:border-[#2D2D35] text-[#18181B] dark:text-[#FAF7F2] px-6 sm:px-8 py-3.5 rounded-full text-sm font-semibold transition duration-200 cursor-pointer flex items-center gap-2"
						>
							<MicrophoneStageIcon className="size-4 text-emerald-600" />
							<Trans>Practice Voice Interview</Trans>
						</Link>

						<Link
							to="/dashboard/assessment"
							className="bg-[#FAF7F2] dark:bg-[#1A1A1E] hover:bg-[#F4EFEA] dark:hover:bg-[#24242A] border border-[#EAE4DC] dark:border-[#2D2D35] text-[#18181B] dark:text-[#FAF7F2] px-6 sm:px-8 py-3.5 rounded-full text-sm font-semibold transition duration-200 cursor-pointer flex items-center gap-2"
						>
							<ExamIcon className="size-4 text-purple-600" />
							<Trans>Take AI Skill Assessment</Trans>
						</Link>
					</m.div>

					{/* Benefit Highlight Pills */}
					<m.div
						initial={{ opacity: 0, y: 10 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.5, delay: 0.45 }}
						className="flex flex-wrap justify-center items-center gap-2 sm:gap-3 mt-10"
					>
						{[
							"⚡ AI Resume Copilot & Patching",
							"🎯 Real-Time ATS Score & Audit",
							"🎙️ Spoken Mock Interview Studio",
							"🧪 Multi-Tier Skill Assessments (Easy → Extreme)",
							"📄 1-Click PDF/DOCX Parsing",
						].map((tag) => (
							<span
								key={tag}
								className="text-xs font-medium px-3 py-1 rounded-full bg-[#FAF7F2] dark:bg-[#1A1A1E] text-[#6B6862] dark:text-[#A1A1AA] border border-[#EAE4DC] dark:border-[#2D2D35] shadow-2xs"
							>
								{tag}
							</span>
						))}
					</m.div>
				</div>
			</div>
		</section>
	);
}
