import { Trans } from "@lingui/react/macro";
import { ChartBarIcon, FileTextIcon, SparkleIcon, TrendUpIcon } from "@phosphor-icons/react";
import { m } from "motion/react";

export function Features() {
	const features = [
		{
			image: "/assets/ai-ans.png",
			icon: <ChartBarIcon className="size-5" />,
			title: <Trans>AI Answer & Mock Evaluation</Trans>,
			desc: (
				<Trans>
					Scores communication poise, technical depth, and structural reasoning instantly during simulation rounds.
				</Trans>
			),
		},
		{
			image: "/assets/resume.png",
			icon: <FileTextIcon className="size-5" />,
			title: <Trans>Resume-Driven Interview Context</Trans>,
			desc: (
				<Trans>
					Parses CV skills, past projects, and target role requirements to generate authentic, personalized questions.
				</Trans>
			),
		},
		{
			image: "/assets/pdf.png",
			icon: <SparkleIcon className="size-5" />,
			title: <Trans>Exportable ATS PDF Formats</Trans>,
			desc: (
				<Trans>
					Download single or multi-page resumes and complete interview competency scorecards ready for submission.
				</Trans>
			),
		},
		{
			image: "/assets/history.png",
			icon: <TrendUpIcon className="size-5" />,
			title: <Trans>Trend History & Competency Analytics</Trans>,
			desc: (
				<Trans>
					Track your interview scores, ATS improvements, and career readiness progression across technical domains.
				</Trans>
			),
		},
	];

	return (
		<section className="mb-24 sm:mb-32">
			<div className="text-center mb-12">
				<p className="text-xs font-semibold uppercase tracking-widest text-[#8C887F] dark:text-[#71717A] mb-2">
					<Trans>Core Engine</Trans>
				</p>
				<h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#18181B] dark:text-[#FAF7F2]">
					<Trans>Intelligent Career & Assessment Features</Trans>
				</h2>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
				{features.map((item, index) => (
					<m.div
						key={index}
						initial={{ opacity: 0, y: 20 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.4, delay: index * 0.1 }}
						className="bg-white dark:bg-[#1A1A1E] border border-[#EAE4DC] dark:border-[#2D2D35] rounded-3xl p-6 sm:p-8 shadow-[0_4px_24px_-4px_rgba(24,24,27,0.03)] dark:shadow-[0_4px_24px_-4px_rgba(0,0,0,0.3)] hover:border-[#D8D2C7] dark:hover:border-[#3F3F46] transition-all duration-300 flex flex-col justify-between"
					>
						<div className="flex flex-col sm:flex-row items-center gap-6">
							<div className="w-full sm:w-1/2 flex justify-center p-3 bg-[#FAF7F2] dark:bg-[#222228] rounded-2xl border border-[#F0EAE1] dark:border-[#2E2E36]">
								<img
									src={item.image}
									alt=""
									className="w-full h-auto object-contain max-h-48 rounded-xl"
									loading="lazy"
								/>
							</div>

							<div className="w-full sm:w-1/2">
								<div className="w-10 h-10 rounded-xl bg-[#F4EFEA] dark:bg-[#24242A] border border-[#EAE4DC] dark:border-[#383842] flex items-center justify-center text-[#18181B] dark:text-[#FAF7F2] mb-4">
									{item.icon}
								</div>
								<h3 className="font-bold text-lg text-[#18181B] dark:text-[#FAF7F2] mb-2 tracking-tight">
									{item.title}
								</h3>
								<p className="text-xs sm:text-sm text-[#6B6862] dark:text-[#A1A1AA] leading-relaxed">{item.desc}</p>
							</div>
						</div>
					</m.div>
				))}
			</div>
		</section>
	);
}
