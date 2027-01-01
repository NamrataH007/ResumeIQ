import { t } from "@lingui/core/macro";
import { Trans } from "@lingui/react/macro";
import { ArrowRightIcon, TranslateIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";
import { m, useMotionValue, useSpring } from "motion/react";
import { useEffect, useRef } from "react";
import { BrandIcon } from "@reactive-resume/ui/components/brand-icon";
import { LocaleCombobox } from "@/features/locale/combobox";
import { ThemeToggleButton } from "@/features/theme/toggle-button";

export function Header() {
	const y = useMotionValue(0);
	const lastScroll = useRef(0);
	const ticking = useRef(false);
	const springY = useSpring(y, { stiffness: 300, damping: 40 });

	useEffect(() => {
		if (typeof window === "undefined") return;

		function onScroll() {
			const current = window.scrollY ?? 0;
			if (!ticking.current) {
				window.requestAnimationFrame(() => {
					if (current > 32 && current > lastScroll.current) {
						y.set(-100);
					} else {
						y.set(0);
					}
					lastScroll.current = current;
					ticking.current = false;
				});
				ticking.current = true;
			}
		}

		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, [y]);

	return (
		<m.header
			style={{ y: springY }}
			className="fixed inset-x-0 top-0 z-50 flex justify-center px-4 sm:px-6 pt-4 pb-2 bg-[#FBF9F5]/80 dark:bg-[#121214]/80 backdrop-blur-md transition-colors duration-200"
			initial={{ y: -100, opacity: 0 }}
			animate={{ y: 0, opacity: 1 }}
			transition={{ duration: 0.35, ease: "easeOut" }}
		>
			<nav
				aria-label={t`Main navigation`}
				className="w-full max-w-6xl bg-white/90 dark:bg-[#1A1A1E]/90 backdrop-blur-md rounded-2xl sm:rounded-full border border-[#EAE4DC] dark:border-[#2D2D35] px-4 sm:px-8 py-3 flex justify-between items-center shadow-[0_4px_24px_-4px_rgba(24,24,27,0.04)] dark:shadow-[0_4px_24px_-4px_rgba(0,0,0,0.3)] transition-colors duration-200"
			>
				{/* Brand Logo */}
				<Link to="/" className="flex items-center gap-3 cursor-pointer group" aria-label={t`ResumeIQ - Home`}>
					<BrandIcon variant="icon" className="size-8 transition-transform duration-300 group-hover:scale-105" />
					<div className="flex flex-col">
						<span className="font-bold tracking-tight text-base sm:text-lg text-[#18181B] dark:text-[#FAF7F2]">
							Resume<span className="font-normal text-[#6B6862] dark:text-[#A1A1AA]">IQ</span>
						</span>
					</div>
				</Link>

				{/* Controls */}
				<div className="flex items-center gap-2 sm:gap-3">
					{/* Language Selector */}
					<LocaleCombobox
						render={
							<button
								type="button"
								className="h-9 px-3 rounded-full flex items-center gap-1.5 bg-[#F4EFEA] dark:bg-[#24242A] hover:bg-[#EFE9DF] dark:hover:bg-[#2C2C34] text-[#18181B] dark:text-[#FAF7F2] border border-[#E5DFD5] dark:border-[#383842] text-xs font-medium transition duration-200 cursor-pointer shadow-2xs"
								title={t`Change language`}
								aria-label={t`Change language`}
							>
								<TranslateIcon className="size-4 text-[#6B6862] dark:text-[#A1A1AA]" />
								<span className="hidden md:inline">
									<Trans>Language</Trans>
								</span>
							</button>
						}
					/>

					{/* Theme Toggle */}
					<ThemeToggleButton />

					{/* Dashboard / Builder CTA */}
					<Link
						to="/dashboard"
						className="bg-[#18181B] dark:bg-[#FAF7F2] hover:bg-[#27272A] dark:hover:bg-white text-[#FAF7F2] dark:text-[#18181B] px-4 sm:px-6 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 shadow-sm flex items-center gap-2 cursor-pointer group"
					>
						<span>
							<Trans>Dashboard</Trans>
						</span>
						<ArrowRightIcon className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
					</Link>
				</div>
			</nav>
		</m.header>
	);
}

