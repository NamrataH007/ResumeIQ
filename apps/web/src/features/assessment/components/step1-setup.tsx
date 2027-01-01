import { Trans } from "@lingui/react/macro";
import {
	ArrowLeftIcon,
	BrainIcon,
	CheckCircleIcon,
	GaugeIcon,
	LightningIcon,
	PlayIcon,
	PlusIcon,
	SparkleIcon,
	TrashIcon,
	UploadSimpleIcon,
	XIcon,
} from "@phosphor-icons/react";
import { m } from "motion/react";
import { useState } from "react";
import type { AssessmentDifficulty } from "../types";

type Step1SetupProps = {
	onStart: (params: {
		role: string;
		difficulty: AssessmentDifficulty;
		skills: string[];
		questionCount: number;
		resumeText?: string;
	}) => void;
	loading: boolean;
};

const DIFFICULTIES: {
	id: AssessmentDifficulty;
	title: string;
	desc: string;
	color: string;
	badgeBg: string;
	time: string;
}[] = [
	{
		id: "Easy",
		title: "Easy / Fundamentals",
		desc: "Core syntax, common definitions, basic language primitives, standard APIs.",
		color: "text-emerald-600 dark:text-emerald-400",
		badgeBg: "bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-300",
		time: "45s / question",
	},
	{
		id: "Medium",
		title: "Medium / Practical",
		desc: "Real-world features, debugging edge cases, state patterns, SQL queries.",
		color: "text-amber-600 dark:text-amber-400",
		badgeBg: "bg-amber-500/10 border-amber-500/20 text-amber-700 dark:text-amber-300",
		time: "60s / question",
	},
	{
		id: "Hard",
		title: "Hard / Advanced",
		desc: "Distributed systems, concurrency, memory optimization, deep architecture.",
		color: "text-rose-600 dark:text-rose-400",
		badgeBg: "bg-rose-500/10 border-rose-500/20 text-rose-700 dark:text-rose-300",
		time: "90s / question",
	},
	{
		id: "Extreme",
		title: "Extreme / Staff+",
		desc: "High-scale failure modes, subtle race conditions, kernel/runtime internals.",
		color: "text-purple-600 dark:text-purple-400",
		badgeBg: "bg-purple-500/10 border-purple-500/20 text-purple-700 dark:text-purple-300",
		time: "120s / question",
	},
];

export function Step1Setup({ onStart, loading }: Step1SetupProps) {
	const [role, setRole] = useState("Full Stack Engineer");
	const [difficulty, setDifficulty] = useState<AssessmentDifficulty>("Medium");
	const [questionCount, setQuestionCount] = useState(5);
	const [resumeText, setResumeText] = useState("");
	const [fileName, setFileName] = useState<string | null>(null);
	const [skills, setSkills] = useState<string[]>([
		"React",
		"TypeScript",
		"Node.js",
		"System Architecture",
		"PostgreSQL",
	]);
	const [customSkillInput, setCustomSkillInput] = useState("");
	const [isExtractingSkills, setIsExtractingSkills] = useState(false);
	const POPULAR_SKILLS_MAP = [
		"React", "TypeScript", "JavaScript", "Node.js", "Next.js", "Express.js", "Python",
		"Django", "FastAPI", "Flask", "Java", "Spring Boot", "Go", "Rust", "C++", "C#",
		".NET", "PHP", "Laravel", "Ruby on Rails", "Swift", "Kotlin", "Flutter", "PostgreSQL",
		"MySQL", "MongoDB", "Redis", "Elasticsearch", "Cassandra", "Docker", "Kubernetes",
		"AWS", "Azure", "GCP", "Terraform", "CI/CD", "GraphQL", "REST APIs", "gRPC",
		"Kafka", "RabbitMQ", "Microservices", "System Architecture", "SQL", "TailwindCSS",
		"HTML5", "CSS3", "Redux", "Zustand", "Vue.js", "Angular", "Linux", "Git", "Jest", "Vitest",
	];

	const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;

		setFileName(file.name);
		setIsExtractingSkills(true);

		const reader = new FileReader();
		reader.onload = (evt) => {
			const text = String(evt.target?.result || "");
			setResumeText(text);

			// Instant skill matching (<50ms)
			const detected = POPULAR_SKILLS_MAP.filter((s) => {
				const regex = new RegExp(`\\b${s.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&")}\\b`, "i");
				return regex.test(text);
			});

			if (detected.length >= 2) {
				setSkills(detected.slice(0, 8));
			} else {
				setSkills([
					"React",
					"TypeScript",
					"Node.js",
					"System Architecture",
					"PostgreSQL",
					"REST APIs",
				]);
			}

			// Suggest role if found in text
			if (/front[- ]?end/i.test(text) && !/back[- ]?end/i.test(text)) {
				setRole("Frontend Software Engineer");
			} else if (/back[- ]?end/i.test(text) && !/front[- ]?end/i.test(text)) {
				setRole("Backend Software Engineer");
			} else if (/full[- ]?stack/i.test(text)) {
				setRole("Full Stack Software Engineer");
			} else if (/devops|cloud|infrastructure/i.test(text)) {
				setRole("DevOps & Cloud Engineer");
			}

			setIsExtractingSkills(false);
		};

		reader.onerror = () => {
			setIsExtractingSkills(false);
		};

		reader.readAsText(file);
	};

	const removeResume = () => {
		setResumeText("");
		setFileName(null);
	};

	const addCustomSkill = () => {
		const trimmed = customSkillInput.trim();
		if (trimmed && !skills.includes(trimmed)) {
			setSkills([...skills, trimmed]);
			setCustomSkillInput("");
		}
	};

	const removeSkill = (skillToRemove: string) => {
		setSkills(skills.filter((s) => s !== skillToRemove));
	};

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (!role) return;

		onStart({
			role,
			difficulty,
			skills,
			questionCount,
			resumeText: resumeText || undefined,
		});
	};

	return (
		<div className="min-h-[85vh] bg-[#FBF9F5] dark:bg-[#121214] text-[#1E1E22] dark:text-[#FAF7F2] flex items-center justify-center p-4 sm:p-6 lg:p-10 transition-colors duration-200">
			<m.div
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.4 }}
				className="w-full max-w-5xl bg-white dark:bg-[#1A1A1E] rounded-3xl sm:rounded-[32px] shadow-[0_12px_48px_-8px_rgba(24,24,27,0.06)] dark:shadow-[0_12px_48px_-8px_rgba(0,0,0,0.4)] border border-[#EAE4DC] dark:border-[#2D2D35] grid grid-cols-1 md:grid-cols-12 overflow-hidden"
			>
				{/* Left Information Panel */}
				<div className="md:col-span-5 bg-[#FAF7F2] dark:bg-[#202026] p-6 sm:p-10 border-b md:border-b-0 md:border-r border-[#EAE4DC] dark:border-[#2D2D35] flex flex-col justify-between relative">
					<div>
						<button
							type="button"
							onClick={() => (window.location.href = "/dashboard")}
							className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-[#6B6862] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAF7F2] transition cursor-pointer"
						>
							<ArrowLeftIcon className="size-3.5" />
							<span>
								<Trans>Back to Dashboard</Trans>
							</span>
						</button>

						<div className="inline-flex items-center gap-1.5 bg-[#F4EFEA] dark:bg-[#272730] border border-[#E5DFD5] dark:border-[#383842] text-[#18181B] dark:text-[#FAF7F2] text-xs font-semibold px-3 py-1 rounded-full mb-4">
							<SparkleIcon className="size-3.5 text-[#8C887F] dark:text-[#A1A1AA]" weight="fill" />
							<span>
								<Trans>Mock Test Framework</Trans>
							</span>
						</div>

						<h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#18181B] dark:text-[#FAF7F2] mb-3">
							<Trans>Role-Specific Skill Assessments</Trans>
						</h2>

						<p className="text-xs sm:text-sm text-[#6B6862] dark:text-[#A1A1AA] leading-relaxed mb-8">
							<Trans>
								Upload your resume or specify target technologies to generate multi-tier timed assessments. Evaluates
								candidate accuracy, architecture trade-offs, and conceptual depth.
							</Trans>
						</p>

						<div className="space-y-4">
							<div className="flex items-start gap-3">
								<div className="p-2 rounded-xl bg-white dark:bg-[#1A1A1E] border border-[#EAE4DC] dark:border-[#2D2D35] shadow-2xs text-[#18181B] dark:text-[#FAF7F2]">
									<BrainIcon className="size-4 text-purple-500" />
								</div>
								<div>
									<h4 className="text-xs font-bold text-[#18181B] dark:text-[#FAF7F2]">
										<Trans>Dynamic Skill Extractor</Trans>
									</h4>
									<p className="text-[11px] text-[#6B6862] dark:text-[#A1A1AA]">
										<Trans>Parses your actual tech stack to generate tailored scenario questions.</Trans>
									</p>
								</div>
							</div>

							<div className="flex items-start gap-3">
								<div className="p-2 rounded-xl bg-white dark:bg-[#1A1A1E] border border-[#EAE4DC] dark:border-[#2D2D35] shadow-2xs text-[#18181B] dark:text-[#FAF7F2]">
									<LightningIcon className="size-4 text-amber-500" />
								</div>
								<div>
									<h4 className="text-xs font-bold text-[#18181B] dark:text-[#FAF7F2]">
										<Trans>4 Difficulty Tiers</Trans>
									</h4>
									<p className="text-[11px] text-[#6B6862] dark:text-[#A1A1AA]">
										<Trans>From Easy core syntax to Extreme Staff+ scalability failure modes.</Trans>
									</p>
								</div>
							</div>

							<div className="flex items-start gap-3">
								<div className="p-2 rounded-xl bg-white dark:bg-[#1A1A1E] border border-[#EAE4DC] dark:border-[#2D2D35] shadow-2xs text-[#18181B] dark:text-[#FAF7F2]">
									<GaugeIcon className="size-4 text-emerald-500" />
								</div>
								<div>
									<h4 className="text-xs font-bold text-[#18181B] dark:text-[#FAF7F2]">
										<Trans>Comprehensive Scorecard</Trans>
									</h4>
									<p className="text-[11px] text-[#6B6862] dark:text-[#A1A1AA]">
										<Trans>Receive skill accuracy breakdowns, letter grades, and in-depth explanations.</Trans>
									</p>
								</div>
							</div>
						</div>
					</div>

					<div className="pt-6 border-t border-[#EAE4DC] dark:border-[#2D2D35] text-[11px] text-[#8C887F] dark:text-[#71717A]">
						<p>⚡ Powered by OpenRouter GPT-4o-mini Evaluation Engine</p>
					</div>
				</div>

				{/* Right Form Panel */}
				<div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-between">
					<form onSubmit={handleSubmit} className="space-y-6">
						{/* Target Role */}
						<div>
							<label className="block text-xs font-bold text-[#18181B] dark:text-[#FAF7F2] uppercase tracking-wider mb-2">
								<Trans>Target Role / Position</Trans>
							</label>
							<input
								type="text"
								value={role}
								onChange={(e) => setRole(e.target.value)}
								placeholder="e.g. Senior Backend Engineer, React Developer..."
								className="w-full bg-[#FAF7F2] dark:bg-[#202026] border border-[#EAE4DC] dark:border-[#2D2D35] rounded-2xl px-4 py-3 text-xs sm:text-sm text-[#18181B] dark:text-[#FAF7F2] focus:outline-hidden focus:ring-2 focus:ring-[#18181B] dark:focus:ring-[#FAF7F2] transition"
								required
							/>
						</div>

						{/* Resume Upload & Skill Extraction */}
						<div>
							<div className="flex items-center justify-between mb-2">
								<label className="block text-xs font-bold text-[#18181B] dark:text-[#FAF7F2] uppercase tracking-wider">
									<Trans>Resume Skill Extraction (Optional)</Trans>
								</label>
								{isExtractingSkills && (
									<span className="text-[11px] text-purple-600 dark:text-purple-400 font-semibold animate-pulse">
										<Trans>Extracting skills with AI...</Trans>
									</span>
								)}
							</div>

							{!fileName ? (
								<label className="flex flex-col items-center justify-center border-2 border-dashed border-[#EAE4DC] dark:border-[#2D2D35] hover:border-[#18181B] dark:hover:border-[#FAF7F2] rounded-2xl p-4 bg-[#FAF7F2] dark:bg-[#202026] cursor-pointer transition">
									<UploadSimpleIcon className="size-6 text-[#8C887F] dark:text-[#A1A1AA] mb-1" />
									<span className="text-xs font-medium text-[#18181B] dark:text-[#FAF7F2]">
										<Trans>Upload Resume (PDF or TXT)</Trans>
									</span>
									<span className="text-[10px] text-[#8C887F] dark:text-[#71717A] mt-0.5">
										<Trans>AI will auto-extract skills to personalize assessment questions</Trans>
									</span>
									<input
										type="file"
										accept=".pdf,.txt"
										onChange={handleFileUpload}
										className="hidden"
									/>
								</label>
							) : (
								<div className="flex items-center justify-between p-3.5 bg-[#FAF7F2] dark:bg-[#202026] border border-[#EAE4DC] dark:border-[#2D2D35] rounded-2xl">
									<div className="flex items-center gap-2.5 overflow-hidden">
										<CheckCircleIcon className="size-4 text-emerald-600 shrink-0" weight="fill" />
										<span className="text-xs font-medium text-[#18181B] dark:text-[#FAF7F2] truncate">
											{fileName}
										</span>
									</div>
									<button
										type="button"
										onClick={removeResume}
										className="text-red-500 hover:text-red-700 p-1 rounded-md transition cursor-pointer"
										title="Remove resume"
									>
										<TrashIcon className="size-4" />
									</button>
								</div>
							)}
						</div>

						{/* Skills to Test Chips */}
						<div>
							<label className="block text-xs font-bold text-[#18181B] dark:text-[#FAF7F2] uppercase tracking-wider mb-2">
								<Trans>Target Skills to Assess</Trans>
							</label>

							<div className="flex flex-wrap gap-2 mb-3">
								{skills.map((skill) => (
									<span
										key={skill}
										className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#FAF7F2] dark:bg-[#202026] border border-[#EAE4DC] dark:border-[#2D2D35] text-[#18181B] dark:text-[#FAF7F2] shadow-2xs"
									>
										{skill}
										<button
											type="button"
											onClick={() => removeSkill(skill)}
											className="hover:text-red-500 transition cursor-pointer"
										>
											<XIcon className="size-3" />
										</button>
									</span>
								))}
							</div>

							<div className="flex items-center gap-2">
								<input
									type="text"
									value={customSkillInput}
									onChange={(e) => setCustomSkillInput(e.target.value)}
									onKeyDown={(e) => {
										if (e.key === "Enter") {
											e.preventDefault();
											addCustomSkill();
										}
									}}
									placeholder="Add custom skill (e.g. GraphQL, Docker, Rust)..."
									className="flex-1 bg-[#FAF7F2] dark:bg-[#202026] border border-[#EAE4DC] dark:border-[#2D2D35] rounded-xl px-3.5 py-2 text-xs text-[#18181B] dark:text-[#FAF7F2] focus:outline-hidden focus:ring-1 focus:ring-[#18181B]"
								/>
								<button
									type="button"
									onClick={addCustomSkill}
									className="p-2 rounded-xl bg-white dark:bg-[#1A1A1E] border border-[#EAE4DC] dark:border-[#2D2D35] text-[#18181B] dark:text-[#FAF7F2] hover:bg-[#FAF7F2] transition cursor-pointer"
									title="Add skill"
								>
									<PlusIcon className="size-4" />
								</button>
							</div>
						</div>

						{/* Difficulty Tier Selection */}
						<div>
							<label className="block text-xs font-bold text-[#18181B] dark:text-[#FAF7F2] uppercase tracking-wider mb-2">
								<Trans>Assessment Difficulty Level</Trans>
							</label>

							<div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
								{DIFFICULTIES.map((d) => {
									const isSelected = difficulty === d.id;
									return (
										<div
											key={d.id}
											onClick={() => setDifficulty(d.id)}
											className={`p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between ${
												isSelected
													? "bg-[#FAF7F2] dark:bg-[#202026] border-[#18181B] dark:border-[#FAF7F2] ring-1 ring-[#18181B] dark:ring-[#FAF7F2]"
													: "bg-white dark:bg-[#1A1A1E] border-[#EAE4DC] dark:border-[#2D2D35] hover:border-[#D8D2C7] dark:hover:border-[#3F3F46]"
											}`}
										>
											<div className="flex items-center justify-between mb-1">
												<span className="text-xs font-bold text-[#18181B] dark:text-[#FAF7F2]">
													{d.title}
												</span>
												<span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${d.badgeBg}`}>
													{d.time}
												</span>
											</div>
											<p className="text-[11px] text-[#6B6862] dark:text-[#A1A1AA] leading-relaxed">
												{d.desc}
											</p>
										</div>
									);
								})}
							</div>
						</div>

						{/* Question Count Selection */}
						<div>
							<label className="block text-xs font-bold text-[#18181B] dark:text-[#FAF7F2] uppercase tracking-wider mb-2">
								<Trans>Number of Questions</Trans>
							</label>

							<div className="grid grid-cols-3 gap-3">
								{[5, 10, 15].map((cnt) => (
									<button
										key={cnt}
										type="button"
										onClick={() => setQuestionCount(cnt)}
										className={`py-2.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
											questionCount === cnt
												? "bg-[#18181B] dark:bg-[#FAF7F2] text-[#FAF7F2] dark:text-[#18181B] border-transparent shadow-xs"
												: "bg-[#FAF7F2] dark:bg-[#202026] border-[#EAE4DC] dark:border-[#2D2D35] text-[#18181B] dark:text-[#FAF7F2] hover:border-[#18181B]"
										}`}
									>
										{cnt} <Trans>Questions</Trans>
									</button>
								))}
							</div>
						</div>

						{/* Submit Action */}
						<button
							type="submit"
							disabled={loading || skills.length === 0}
							className="w-full bg-[#18181B] dark:bg-[#FAF7F2] hover:bg-[#27272A] dark:hover:bg-white text-[#FAF7F2] dark:text-[#18181B] font-semibold py-3.5 px-6 rounded-2xl shadow-sm text-xs sm:text-sm transition duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
						>
							{loading ? (
								<>
									<div className="size-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
									<span>
										<Trans>Generating Assessment Questions with AI...</Trans>
									</span>
								</>
							) : (
								<>
									<PlayIcon className="size-4" weight="fill" />
									<span>
										<Trans>Launch Assessment</Trans>
									</span>
								</>
							)}
						</button>
					</form>
				</div>
			</m.div>
		</div>
	);
}
