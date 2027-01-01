import { Trans } from "@lingui/react/macro";
import { Link } from "@tanstack/react-router";
import { BrandIcon } from "@reactive-resume/ui/components/brand-icon";

export function Footer() {
	return (
		<footer className="w-full flex justify-center pb-8 pt-4">
			<div className="w-full max-w-6xl bg-white/80 dark:bg-[#1A1A1E]/80 backdrop-blur-sm rounded-3xl border border-[#EAE4DC] dark:border-[#2D2D35] py-6 sm:py-8 px-6 sm:px-10 text-center flex flex-col md:flex-row items-center justify-between gap-6 shadow-[0_4px_20px_-4px_rgba(24,24,27,0.02)] transition-colors duration-200">
				<div className="flex items-center gap-3">
					<BrandIcon variant="icon" className="size-6" />
					<span className="font-bold text-sm tracking-tight text-[#18181B] dark:text-[#FAF7F2]">
						Resume<span className="font-normal text-[#6B6862] dark:text-[#A1A1AA]">IQ.AI</span>
					</span>
				</div>

				<p className="text-xs text-[#6B6862] dark:text-[#A1A1AA] max-w-md text-center md:text-left leading-relaxed">
					<Trans>
						AI-driven resume builder & interview simulation platform engineered for end-to-end career acceleration.
					</Trans>
				</p>

				<div className="flex items-center gap-5 text-xs text-[#6B6862] dark:text-[#A1A1AA] font-medium">
					<Link to="/" className="hover:text-[#18181B] dark:hover:text-[#FAF7F2] transition">
						<Trans>Home</Trans>
					</Link>
					<Link to="/dashboard" className="hover:text-[#18181B] dark:hover:text-[#FAF7F2] transition">
						<Trans>Builder</Trans>
					</Link>
					<Link to="/dashboard" className="hover:text-[#18181B] dark:hover:text-[#FAF7F2] transition">
						<Trans>Dashboard</Trans>
					</Link>
					<span className="text-[#8C887F] dark:text-[#71717A] font-normal">
						© {new Date().getFullYear()}
					</span>
				</div>
			</div>
		</footer>
	);
}
