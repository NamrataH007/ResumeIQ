import { Trans } from "@lingui/react/macro";
import { Button } from "@reactive-resume/ui/components/button";
import { SectionBase } from "../shared/section-base";

export function InformationSectionBuilder() {
	return (
		<SectionBase type="information" className="space-y-4">
			<div className="space-y-2 rounded-2xl border border-[#EAE4DC] dark:border-[#2D2D35] bg-[#FAF7F2] dark:bg-[#202026] p-5 text-[#18181B] dark:text-[#FAF7F2]">
				<h4 className="font-bold text-sm tracking-tight">
					<Trans>AI Resume Builder & Interview Studio</Trans>
				</h4>

				<div className="space-y-2 text-xs leading-normal text-[#6B6862] dark:text-[#A1A1AA]">
					<Trans>
						<p>
							Build ATS-optimized resumes with real-time AI copilot suggestions, layout customizer, and simulated mock interviews.
						</p>
					</Trans>
				</div>
			</div>

			<div className="flex flex-wrap gap-1">
				<Button
					size="sm"
					variant="link"
					className="text-xs text-[#6B6862] dark:text-[#A1A1AA]"
					nativeButton={false}
					render={
						<a href="/dashboard/interview">
							<Trans>Practice AI Mock Interview</Trans>
						</a>
					}
				/>

				<Button
					size="sm"
					variant="link"
					className="text-xs text-[#6B6862] dark:text-[#A1A1AA]"
					nativeButton={false}
					render={
						<a href="/dashboard">
							<Trans>Dashboard</Trans>
						</a>
					}
				/>
			</div>
		</SectionBase>
	);
}
