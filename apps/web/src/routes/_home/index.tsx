import { createFileRoute } from "@tanstack/react-router";
import { createRootStructuredDataScript, getCanonicalRootUrl } from "@/libs/seo";
import { BuilderFeaturesSection } from "./-sections/builder-features";
import { CtaSection } from "./-sections/cta";
import { Features } from "./-sections/features";
import { Footer } from "./-sections/footer";
import { Hero } from "./-sections/hero";
import { ProcessSection } from "./-sections/process";
import { TracksSection } from "./-sections/tracks";

export const Route = createFileRoute("/_home/")({
	component: RouteComponent,
	head: () => {
		const appUrl = typeof window !== "undefined" ? window.location.origin : "https://rxresu.me";
		const canonicalUrl = getCanonicalRootUrl(appUrl);

		return {
			links: [{ rel: "canonical", href: canonicalUrl }],
			scripts: [createRootStructuredDataScript(canonicalUrl)],
		};
	},
});

function RouteComponent() {
	return (
		<div className="min-h-screen bg-[#FBF9F5] dark:bg-[#121214] text-[#1E1E22] dark:text-[#FAF7F2] flex flex-col selection:bg-[#18181B] selection:text-[#FAF7F2] transition-colors duration-200">
			<main id="main-content" className="flex-1 px-4 sm:px-6 py-6 sm:py-8">
				<div className="max-w-6xl mx-auto">
					<Hero />
					<BuilderFeaturesSection />
					<ProcessSection />
					<Features />
					<TracksSection />
					<CtaSection />
				</div>
			</main>

			<Footer />
		</div>
	);
}
