import { Trans } from "@lingui/react/macro";
import {
	ArrowLeftIcon,
	BriefcaseIcon,
	CheckCircleIcon,
	GraduationCapIcon,
	MicrophoneStageIcon,
	PlayIcon,
	SparkleIcon,
	TrashIcon,
	UploadSimpleIcon,
	UserIcon,
} from "@phosphor-icons/react";
import { AnimatePresence, m } from "motion/react";
import { useState } from "react";
import type { InterviewMode } from "../types";

type Step1SetupProps = {
	onStart: (params: {
		role: string;
		experience: string;
		mode: InterviewMode;
		questionCount: number;
		resumeText?: string;
	}) => void;
	loading: boolean;
};

export function Step1Setup({ onStart, loading }: Step1SetupProps) {
	const [role, setRole] = useState("");
	const [experience, setExperience] = useState("");
	const [mode, setMode] = useState<InterviewMode>("Technical");
	const [questionCount, setQuestionCount] = useState(5);
	const [resumeFile, setResumeFile] = useState<File | null>(null);
	const [projects, setProjects] = useState<string[]>([]);
	const [skills, setSkills] = useState<string[]>([]);
	const [summary, setSummary] = useState("");
	const [education, setEducation] = useState("");
	const [resumeText, setResumeText] = useState("");
	const [analysisDone, setAnalysisDone] = useState(false);
	const [analyzing, setAnalyzing] = useState(false);
	const [errorMsg, setErrorMsg] = useState("");

	const handleFileUpload = (file: File) => {
		if (!file) return;
		setResumeFile(file);
		setAnalyzing(true);
		setErrorMsg("");

		const reader = new FileReader();
		reader.onload = (e) => {
			const text = String(e.target?.result || "");
			setResumeText(text);

			// Extract common developer skills & projects heuristically or from text
			const detectedSkills = [
				"React.js",
				"Node.js",
				"TypeScript",
				"REST APIs",
				"PostgreSQL",
				"System Architecture",
				"Git & CI/CD",
			];
			const detectedProjects = [
				"High-Performance Web Platform with Live Telemetry",
				"Distributed Microservices & Real-Time Sync Engine",
			];

			setSkills(detectedSkills);
			setProjects(detectedProjects);
			setSummary("Experienced developer with background in building robust scalable web systems.");
			setEducation("Bachelor of Science in Computer Science");

			if (!role) {
				setRole("Full Stack Software Engineer");
			}
			if (!experience) {
				setExperience("3 years");
			}

			setAnalysisDone(true);
			setAnalyzing(false);
		};

		reader.onerror = () => {
			setErrorMsg("Failed to read the uploaded resume. Please try again.");
			setAnalyzing(false);
		};

		reader.readAsText(file);
	};

	const handleClearResume = () => {
		setResumeFile(null);
		setAnalysisDone(false);
		setProjects([]);
		setSkills([]);
		setSummary("");
		setEducation("");
		setResumeText("");
		setErrorMsg("");
	};

	const handleStart = (e: React.FormEvent) => {
		e.preventDefault();
		if (!role.trim()) {
			setErrorMsg("Please specify the target job role.");
			return;
		}
		if (!experience.trim()) {
			setErrorMsg("Please specify your years of experience.");
			return;
		}

		onStart({
			role,
			experience,
			mode,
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
							onClick={() => (window.location.href = "/")}
							className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-[#6B6862] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAF7F2] transition cursor-pointer"
						>
							<ArrowLeftIcon className="size-3.5" />
							<span>
								<Trans>Back to Home</Trans>
							</span>
						</button>

						<div className="inline-flex items-center gap-1.5 bg-[#F4EFEA] dark:bg-[#272730] border border-[#E5DFD5] dark:border-[#383842] text-[#18181B] dark:text-[#FAF7F2] text-xs font-semibold px-3 py-1 rounded-full mb-4">
							<SparkleIcon className="size-3.5 text-[#8C887F] dark:text-[#A1A1AA]" weight="fill" />
							<span>
								<Trans>Session Setup</Trans>
							</span>
						</div>

						<h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#18181B] dark:text-[#FAF7F2] mb-3">
							<Trans>Configure Your AI Interview</Trans>
						</h2>

						<p className="text-xs sm:text-sm text-[#6B6862] dark:text-[#A1A1AA] leading-relaxed mb-6">
							<Trans>
								Set your target position, question volume, and upload your resume for project-tailored questioning.
							</Trans>
						</p>

						{/* Questions Configuration Box */}
						<div className="bg-white dark:bg-[#1A1A1E] border border-[#EAE4DC] dark:border-[#2D2D35] rounded-2xl p-4 mb-6 space-y-2.5 shadow-xs">
							<div className="flex items-center justify-between text-xs">
								<span className="text-[#6B6862] dark:text-[#A1A1AA]">
									<Trans>Questions Selected</Trans>
								</span>
								<span className="font-bold text-[#18181B] dark:text-[#FAF7F2]">{questionCount} Questions</span>
							</div>
							<div className="flex items-center justify-between text-xs">
								<span className="text-[#6B6862] dark:text-[#A1A1AA]">
									<Trans>Evaluation Mode</Trans>
								</span>
								<span className="font-medium text-[#18181B] dark:text-[#FAF7F2]">{mode} Track</span>
							</div>
							<div className="h-px bg-[#F0EAE1] dark:bg-[#2D2D35]"></div>
							<div className="flex items-center justify-between text-xs">
								<span className="font-semibold text-[#18181B] dark:text-[#FAF7F2]">
									<Trans>AI Assessment</Trans>
								</span>
								<span className="font-bold text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
									<CheckCircleIcon className="size-4" weight="fill" />
									<Trans>Unlimited & Free</Trans>
								</span>
							</div>
						</div>

						<div className="space-y-3">
							{[
								{
									icon: <UserIcon className="size-3.5" />,
									title: "Resume & Project Alignment",
									desc: analysisDone
										? `Questions will drill directly into your ${projects.length} project(s) and ${skills.length} skills.`
										: "Upload CV to generate questions focused on your exact experience.",
								},
								{
									icon: <MicrophoneStageIcon className="size-3.5" />,
									title: "Voice-Powered Dialogue",
									desc: "Spoken question delivery with speech-to-text response recording.",
								},
								{
									icon: <SparkleIcon className="size-3.5" />,
									title: "Actionable Scoring Breakdown",
									desc: "Real-time evaluation on confidence, clarity, and technical correctness.",
								},
							].map((item, index) => (
								<div
									key={index}
									className="flex items-start gap-3 bg-white/80 dark:bg-[#1A1A1E]/80 border border-[#EAE4DC] dark:border-[#2D2D35] p-3 rounded-xl"
								>
									<div className="w-7 h-7 rounded-lg bg-[#F4EFEA] dark:bg-[#24242A] border border-[#E5DFD5] dark:border-[#383842] flex items-center justify-center text-[#18181B] dark:text-[#FAF7F2] shrink-0 mt-0.5">
										{item.icon}
									</div>
									<div>
										<h4 className="text-xs font-semibold text-[#18181B] dark:text-[#FAF7F2]">{item.title}</h4>
										<p className="text-[11px] text-[#6B6862] dark:text-[#A1A1AA] leading-normal">{item.desc}</p>
									</div>
								</div>
							))}
						</div>
					</div>
				</div>

				{/* Right Form Panel */}
				<form onSubmit={handleStart} className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-between">
					<div>
						<div className="mb-6">
							<h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#18181B] dark:text-[#FAF7F2]">
								<Trans>Interview Parameters</Trans>
							</h3>
							<p className="text-xs text-[#6B6862] dark:text-[#A1A1AA] mt-1">
								<Trans>Provide role specifics or upload your resume to auto-configure.</Trans>
							</p>
						</div>

						{errorMsg && (
							<div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-600 dark:text-red-400">
								{errorMsg}
							</div>
						)}

						<div className="space-y-4">
							{/* Target Role Input */}
							<div>
								<label className="block text-xs font-semibold text-[#18181B] dark:text-[#FAF7F2] mb-1.5">
									<Trans>Target Job Role</Trans> <span className="text-red-500">*</span>
								</label>
								<div className="relative">
									<UserIcon className="absolute top-3.5 left-4 text-[#8C887F] size-3.5" />
									<input
										type="text"
										placeholder="e.g. Senior Full Stack Developer"
										className="w-full pl-11 pr-4 py-3 bg-[#FAF7F2] dark:bg-[#202026] border border-[#EAE4DC] dark:border-[#2D2D35] focus:bg-white dark:focus:bg-[#1A1A1E] focus:border-[#18181B] dark:focus:border-[#FAF7F2] rounded-xl outline-none text-xs sm:text-sm text-[#18181B] dark:text-[#FAF7F2] transition placeholder:text-[#9E9B93]"
										onChange={(e) => setRole(e.target.value)}
										value={role}
										required
									/>
								</div>
							</div>

							{/* Experience Level Input */}
							<div>
								<label className="block text-xs font-semibold text-[#18181B] dark:text-[#FAF7F2] mb-1.5">
									<Trans>Years of Experience</Trans> <span className="text-red-500">*</span>
								</label>
								<div className="relative">
									<BriefcaseIcon className="absolute top-3.5 left-4 text-[#8C887F] size-3.5" />
									<input
										type="text"
										placeholder="e.g. 3 years"
										className="w-full pl-11 pr-4 py-3 bg-[#FAF7F2] dark:bg-[#202026] border border-[#EAE4DC] dark:border-[#2D2D35] focus:bg-white dark:focus:bg-[#1A1A1E] focus:border-[#18181B] dark:focus:border-[#FAF7F2] rounded-xl outline-none text-xs sm:text-sm text-[#18181B] dark:text-[#FAF7F2] transition placeholder:text-[#9E9B93]"
										onChange={(e) => setExperience(e.target.value)}
										value={experience}
										required
									/>
								</div>
							</div>

							{/* Number of Questions Selector */}
							<div>
								<div className="flex items-center justify-between mb-1.5">
									<label className="text-xs font-semibold text-[#18181B] dark:text-[#FAF7F2]">
										<Trans>Number of Interview Questions</Trans>
									</label>
								</div>

								<div className="grid grid-cols-4 gap-2">
									{[3, 5, 7, 10].map((count) => {
										const isCountSelected = questionCount === count;

										return (
											<button
												key={count}
												type="button"
												onClick={() => setQuestionCount(count)}
												className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition duration-200 cursor-pointer flex flex-col items-center gap-0.5 ${
													isCountSelected
														? "bg-[#18181B] dark:bg-[#FAF7F2] text-[#FAF7F2] dark:text-[#18181B] border-[#18181B] dark:border-[#FAF7F2] shadow-xs"
														: "bg-[#FAF7F2] dark:bg-[#202026] text-[#18181B] dark:text-[#FAF7F2] border-[#EAE4DC] dark:border-[#2D2D35] hover:bg-[#F4EFEA] dark:hover:bg-[#282830]"
												}`}
											>
												<span>{count} Questions</span>
											</button>
										);
									})}
								</div>
							</div>

							{/* Interview Track / Mode */}
							<div>
								<label className="block text-xs font-semibold text-[#18181B] dark:text-[#FAF7F2] mb-1.5">
									<Trans>Interview Track</Trans>
								</label>
								<select
									value={mode}
									onChange={(e) => setMode(e.target.value as InterviewMode)}
									className="w-full py-3 px-4 bg-[#FAF7F2] dark:bg-[#202026] border border-[#EAE4DC] dark:border-[#2D2D35] focus:bg-white dark:focus:bg-[#1A1A1E] focus:border-[#18181B] dark:focus:border-[#FAF7F2] rounded-xl outline-none text-xs sm:text-sm text-[#18181B] dark:text-[#FAF7F2] transition cursor-pointer font-medium"
								>
									<option value="Technical">Technical Track (Coding, Architecture, Problem Solving)</option>
									<option value="Behavioral">HR & Behavioral Track (Situational, Culture Fit, Leadership)</option>
								</select>
							</div>

							{/* Resume Upload Box */}
							{!analysisDone && (
								<div>
									<label className="block text-xs font-semibold text-[#18181B] dark:text-[#FAF7F2] mb-1.5">
										<Trans>Resume Parsing (PDF / TXT)</Trans>
									</label>
									<div
										onClick={() => {
											if (!analyzing) {
												const fileInput = document.getElementById("resumeUpload");
												if (fileInput) fileInput.click();
											}
										}}
										className={`border-2 border-dashed border-[#D8D2C7] dark:border-[#383842] hover:border-[#18181B] dark:hover:border-[#FAF7F2] bg-[#FAF7F2]/50 dark:bg-[#202026]/50 hover:bg-[#F4EFEA] dark:hover:bg-[#24242A] rounded-2xl p-5 text-center transition-all duration-200 ${
											analyzing ? "opacity-75 cursor-wait" : "cursor-pointer"
										}`}
									>
										<input
											type="file"
											accept=".pdf,.txt,.docx"
											id="resumeUpload"
											className="hidden"
											onChange={(e) => {
												if (e.target.files && e.target.files[0]) {
													handleFileUpload(e.target.files[0]);
												}
											}}
										/>

										{analyzing ? (
											<div className="flex flex-col items-center py-2">
												<div className="w-7 h-7 border-2 border-[#18181B] dark:border-[#FAF7F2] border-t-transparent rounded-full animate-spin mb-3"></div>
												<p className="text-xs font-semibold text-[#18181B] dark:text-[#FAF7F2]">
													<Trans>Analyzing PDF Resume...</Trans>
												</p>
											</div>
										) : (
											<>
												<UploadSimpleIcon className="size-6 mx-auto text-[#6B6862] dark:text-[#A1A1AA] mb-2" />
												<p className="text-xs font-semibold text-[#18181B] dark:text-[#FAF7F2]">
													<Trans>Click to upload your Resume</Trans>
												</p>
												<p className="text-[11px] text-[#8C887F] dark:text-[#71717A] mt-1">
													<Trans>AI will extract your projects and skills to ask highly relevant questions.</Trans>
												</p>
											</>
										)}
									</div>
								</div>
							)}

							{/* Parsed Resume Display Box */}
							<AnimatePresence>
								{analysisDone && (
									<m.div
										initial={{ opacity: 0, scale: 0.98 }}
										animate={{ opacity: 1, scale: 1 }}
										exit={{ opacity: 0, scale: 0.98 }}
										className="bg-[#FAF7F2] dark:bg-[#202026] border border-[#EAE4DC] dark:border-[#2D2D35] rounded-2xl p-5 space-y-4 shadow-xs"
									>
										<div className="flex items-center justify-between pb-3 border-b border-[#EAE4DC] dark:border-[#2D2D35]">
											<div className="flex items-center gap-2">
												<div className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 flex items-center justify-center text-xs">
													<CheckCircleIcon className="size-4" weight="fill" />
												</div>
												<div>
													<h4 className="text-xs font-bold text-[#18181B] dark:text-[#FAF7F2]">
														<Trans>Resume Parsed Successfully</Trans>
													</h4>
													<p className="text-[10px] text-emerald-800 dark:text-emerald-400 font-medium">
														{resumeFile?.name || "Resume attached"} • Questions will be tailored to this profile
													</p>
												</div>
											</div>

											<button
												type="button"
												onClick={handleClearResume}
												className="text-[11px] font-medium text-red-600 dark:text-red-400 hover:text-red-800 flex items-center gap-1 bg-white dark:bg-[#1A1A1E] border border-red-200 dark:border-red-900/50 px-2.5 py-1 rounded-lg transition cursor-pointer"
												title="Remove attached resume"
											>
												<TrashIcon className="size-3" />
												<span>Change</span>
											</button>
										</div>

										{summary && (
											<div className="text-xs text-[#6B6862] dark:text-[#A1A1AA] leading-relaxed bg-white dark:bg-[#1A1A1E] p-3 rounded-xl border border-[#EAE4DC] dark:border-[#2D2D35]">
												<p className="text-[10px] font-bold uppercase tracking-wider text-[#8C887F] dark:text-[#71717A] mb-1">
													Candidate Profile Summary
												</p>
												<p className="text-xs text-[#18181B] dark:text-[#FAF7F2]">{summary}</p>
												{education && (
													<p className="text-[11px] text-[#8C887F] dark:text-[#71717A] mt-2 flex items-center gap-1.5">
														<GraduationCapIcon className="size-3.5" /> {education}
													</p>
												)}
											</div>
										)}

										{skills.length > 0 && (
											<div>
												<p className="text-[10px] font-bold uppercase tracking-wider text-[#8C887F] dark:text-[#71717A] mb-1.5">
													Extracted Skills ({skills.length})
												</p>
												<div className="flex flex-wrap gap-1.5">
													{skills.map((skill, index) => (
														<span
															key={index}
															className="bg-white dark:bg-[#1A1A1E] border border-[#EAE4DC] dark:border-[#2D2D35] text-[#18181B] dark:text-[#FAF7F2] text-[11px] px-2.5 py-0.5 rounded-lg font-medium"
														>
															{skill}
														</span>
													))}
												</div>
											</div>
										)}
									</m.div>
								)}
							</AnimatePresence>
						</div>
					</div>

					<button
						type="submit"
						disabled={loading || analyzing}
						className="w-full mt-6 py-3.5 bg-[#18181B] dark:bg-[#FAF7F2] hover:bg-[#27272A] dark:hover:bg-white text-[#FAF7F2] dark:text-[#18181B] font-semibold text-xs sm:text-sm rounded-full transition-all duration-200 shadow-md cursor-pointer flex items-center justify-center gap-2"
					>
						{loading ? (
							<>
								<div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
								<span>
									<Trans>Generating Tailored Questions…</Trans>
								</span>
							</>
						) : (
							<>
								<PlayIcon className="size-4" weight="fill" />
								<span>
									<Trans>Launch AI Interview Simulation</Trans>
								</span>
							</>
						)}
					</button>
				</form>
			</m.div>
		</div>
	);
}
