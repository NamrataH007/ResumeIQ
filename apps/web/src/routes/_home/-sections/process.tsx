import { Trans } from "@lingui/react/macro";
import { ChartBarIcon, ExamIcon, MicrophoneIcon, RobotIcon } from "@phosphor-icons/react";
import { m } from "motion/react";

export function ProcessSection() {
	const steps = [
		{
			step: "01",
			icon: <RobotIcon className="size-6 text-purple-600 dark:text-purple-400" />,
			title: <Trans>AI Resume Creation & ATS Tailoring</Trans>,
			desc: (
				<Trans>
					Build ATS-ready resumes with intelligent diff patching, dynamic multi-column templates, and custom JD tailoring.
				</Trans>
			),
		},
		{
			step: "02",
			icon: <MicrophoneIcon className="size-6 text-emerald-600 dark:text-emerald-400" />,
			title: <Trans>Voice & Role-Tailored Mock Simulation</Trans>,
			desc: (
				<Trans>
					Engage in interactive spoken interview rounds with realistic female AI voice avatar and live confidence scoring.
				</Trans>
			),
		},
		{
			step: "03",
			icon: <ExamIcon className="size-6 text-amber-600 dark:text-amber-400" />,
			title: <Trans>Role-Specific Timed Skill Assessments</Trans>,
			desc: (
				<Trans>
					Auto-extract skills from your resume and test domain competencies across 4 difficulty tiers (Easy → Staff+ Extreme).
				</Trans>
			),
		},
		{
			step: "04",
			icon: <ChartBarIcon className="size-6 text-blue-600 dark:text-blue-400" />,
			title: <Trans>Comprehensive Scorecards & PDF Export</Trans>,
			desc: (
				<Trans>
					Receive detailed accuracy percentages, skill mastery progress, question explanations, and printable PDF reports.
				</Trans>
			),
		},
	];

	return (
		<section className="mb-24 sm:mb-32">
			<div className="text-center mb-12">
				<p className="text-xs font-semibold uppercase tracking-widest text-[#8C887F] dark:text-[#71717A] mb-2">
					<Trans>Structured Process</Trans>
				</p>
				<h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#18181B] dark:text-[#FAF7F2]">
					<Trans>How ResumeIQ Works</Trans>
				</h2>
			</div>

			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
				{steps.map((item, index) => (
					<m.div
						key={item.step}
						initial={{ opacity: 0, y: 25 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.5, delay: index * 0.12 }}
						className="bg-white dark:bg-[#1A1A1E] rounded-3xl border border-[#EAE4DC] dark:border-[#2D2D35] p-6 sm:p-7 shadow-[0_4px_24px_-4px_rgba(24,24,27,0.03)] dark:shadow-[0_4px_24px_-4px_rgba(0,0,0,0.3)] hover:border-[#D8D2C7] dark:hover:border-[#3F3F46] transition-all duration-300 flex flex-col justify-between"
					>
						<div>
							<div className="flex items-center justify-between mb-6">
								<div className="w-12 h-12 rounded-2xl bg-[#F4EFEA] dark:bg-[#24242A] border border-[#EAE4DC] dark:border-[#383842] flex items-center justify-center text-[#18181B] dark:text-[#FAF7F2]">
									{item.icon}
								</div>
								<span className="text-xs font-bold font-mono tracking-widest text-[#8C887F] dark:text-[#A1A1AA] bg-[#FBF9F5] dark:bg-[#121214] border border-[#EAE4DC] dark:border-[#2D2D35] px-2.5 py-1 rounded-full">
									STEP {item.step}
								</span>
							</div>
							<h3 className="font-bold text-base sm:text-lg text-[#18181B] dark:text-[#FAF7F2] mb-2 tracking-tight">
								{item.title}
							</h3>
							<p className="text-xs sm:text-sm text-[#6B6862] dark:text-[#A1A1AA] leading-relaxed">{item.desc}</p>
						</div>
					</m.div>
				))}
			</div>
		</section>
	);
}
