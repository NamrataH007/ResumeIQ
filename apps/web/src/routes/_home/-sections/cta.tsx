import { Trans } from "@lingui/react/macro";
import { ArrowRightIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";

export function CtaSection() {
	return (
		<section className="bg-[#18181B] dark:bg-[#1C1C20] border border-[#2D2D35] text-[#FAF7F2] rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden shadow-[0_12px_40px_-4px_rgba(24,24,27,0.2)] mb-12">
			<div className="relative z-10 max-w-2xl mx-auto">
				<h2 className="text-2xl sm:text-4xl font-bold tracking-tight mb-4">
					<Trans>Ready to elevate your resume & interview readiness?</Trans>
				</h2>
				<p className="text-xs sm:text-sm text-[#A1A1AA] mb-8 leading-relaxed">
					<Trans>
						Join thousands of candidates and developers accelerating their career growth through intelligent AI resume
						crafting and realistic interview simulation.
					</Trans>
				</p>
				<Link
					to="/dashboard"
					className="bg-[#FAF7F2] hover:bg-[#FFFFFF] text-[#18181B] font-semibold px-8 py-3.5 rounded-full text-sm transition duration-200 shadow-md inline-flex items-center gap-2 cursor-pointer group"
				>
					<span>
						<Trans>Get Started Now</Trans>
					</span>
					<ArrowRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
				</Link>
			</div>
		</section>
	);
}
