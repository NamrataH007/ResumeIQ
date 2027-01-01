import { Trans } from "@lingui/react/macro";
import { m } from "motion/react";

export function TracksSection() {
	const tracks = [
		{
			img: "/assets/HR.png",
			title: <Trans>HR & Behavioral Track</Trans>,
			desc: (
				<Trans>
					Evaluates situational judgment, culture fit, communication poise, and soft skills with real-time feedback.
				</Trans>
			),
		},
		{
			img: "/assets/tech.png",
			title: <Trans>Deep Technical Track</Trans>,
			desc: (
				<Trans>
					Rigorous technical questioning tailored to frontend, backend, AI, algorithms, and systems engineering.
				</Trans>
			),
		},
		{
			img: "/assets/confi.png",
			title: <Trans>Confidence & Tone Scoring</Trans>,
			desc: (
				<Trans>
					Evaluates conversational rhythm, pacing, delivery clarity, and professional presentation.
				</Trans>
			),
		},
		{
			img: "/assets/credit.png",
			title: <Trans>Flexible AI Assistant & Credits</Trans>,
			desc: (
				<Trans>
					Seamlessly generate multiple resume versions, tailor cover letters, and unlock unlimited practice rounds.
				</Trans>
			),
		},
	];

	return (
		<section className="mb-20 sm:mb-28">
			<div className="text-center mb-12">
				<p className="text-xs font-semibold uppercase tracking-widest text-[#8C887F] dark:text-[#71717A] mb-2">
					<Trans>Versatility</Trans>
				</p>
				<h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#18181B] dark:text-[#FAF7F2]">
					<Trans>Tailored Tracks & Resume Versatility</Trans>
				</h2>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
				{tracks.map((mode, index) => (
					<m.div
						key={index}
						initial={{ opacity: 0, y: 20 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.4, delay: index * 0.1 }}
						className="bg-white dark:bg-[#1A1A1E] border border-[#EAE4DC] dark:border-[#2D2D35] rounded-3xl p-6 sm:p-8 shadow-[0_4px_24px_-4px_rgba(24,24,27,0.03)] dark:shadow-[0_4px_24px_-4px_rgba(0,0,0,0.3)] hover:border-[#D8D2C7] dark:hover:border-[#3F3F46] transition-all duration-300"
					>
						<div className="flex items-center justify-between gap-6">
							<div className="w-2/3">
								<h3 className="font-bold text-lg text-[#18181B] dark:text-[#FAF7F2] mb-2 tracking-tight">
									{mode.title}
								</h3>
								<p className="text-xs sm:text-sm text-[#6B6862] dark:text-[#A1A1AA] leading-relaxed">{mode.desc}</p>
							</div>

							<div className="w-1/3 flex justify-end">
								<div className="p-2 bg-[#FAF7F2] dark:bg-[#222228] rounded-2xl border border-[#F0EAE1] dark:border-[#2E2E36]">
									<img src={mode.img} alt="" className="w-20 h-20 object-contain" loading="lazy" />
								</div>
							</div>
						</div>
					</m.div>
				))}
			</div>
		</section>
	);
}
