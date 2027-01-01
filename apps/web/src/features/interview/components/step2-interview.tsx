import { Trans } from "@lingui/react/macro";
import {
	ArrowLeftIcon,
	ArrowRightIcon,
	MicrophoneIcon,
	MicrophoneSlashIcon,
	SparkleIcon,
} from "@phosphor-icons/react";
import { AnimatePresence, m } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { buildInterviewReport, evaluateCandidateAnswer } from "../ai-service";
import type { InterviewMode, InterviewQuestion, InterviewReport } from "../types";
import { Timer } from "./timer";

type Step2InterviewProps = {
	interviewData: {
		id: string;
		questions: InterviewQuestion[];
		role: string;
		experience?: string;
		mode?: InterviewMode;
		userName?: string;
	};
	onFinish: (report: InterviewReport) => void;
	onExit: () => void;
};

type QuestionEvaluation = {
	question: string;
	userAnswer: string;
	score: number;
	confidence: number;
	communication: number;
	correctness: number;
	feedback: string;
};

export function Step2Interview({ interviewData, onFinish, onExit }: Step2InterviewProps) {
	const { id: interviewId, questions, role, mode = "Technical", userName } = interviewData;
	const [isIntroPhase, setIsIntroPhase] = useState(true);
	const [showExitConfirm, setShowExitConfirm] = useState(false);

	const [isMicOn, setIsMicOn] = useState(true);
	const isMicOnRef = useRef(true);
	const isAIPlayingRef = useRef(false);
	const recognitionRef = useRef<any>(null);
	const [isAIPlaying, setIsAIPlaying] = useState(false);

	const [currentIndex, setCurrentIndex] = useState(0);
	const [answer, setAnswer] = useState("");
	const [feedback, setFeedback] = useState("");
	const [timeLeft, setTimeLeft] = useState(questions[0]?.timeLimit || 60);
	const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [subtitle, setSubtitle] = useState("");

	const [evaluations, setEvaluations] = useState<QuestionEvaluation[]>([]);

	const videoRef = useRef<HTMLVideoElement | null>(null);
	const currentQuestion = questions[currentIndex] || questions[0];

	isMicOnRef.current = isMicOn;
	isAIPlayingRef.current = isAIPlaying;

	// Load available browser voices with strong female priority
	useEffect(() => {
		const loadVoices = () => {
			if (!window.speechSynthesis) return;
			const voices = window.speechSynthesis.getVoices();
			if (!voices.length) return;

			const femaleKeywords = [
				"zira",
				"aria",
				"jenny",
				"samantha",
				"victoria",
				"karen",
				"moira",
				"fiona",
				"tessa",
				"ava",
				"allison",
				"serena",
				"susan",
				"heera",
				"neerja",
				"female",
				"google uk english female",
				"google us english",
			];

			const maleKeywords = [
				"david",
				"mark",
				"george",
				"richard",
				"ravi",
				"guy",
				"paul",
				"male",
			];

			// 1. Check exact match for popular female voices
			const matchedFemaleVoice = voices.find((v) => {
				const nameLower = v.name.toLowerCase();
				return femaleKeywords.some((k) => nameLower.includes(k));
			});

			if (matchedFemaleVoice) {
				setSelectedVoice(matchedFemaleVoice);
				return;
			}

			// 2. Check any English voice that is not explicitly male
			const nonMaleVoice = voices.find((v) => {
				const nameLower = v.name.toLowerCase();
				const isEnglish = v.lang.toLowerCase().startsWith("en");
				const isMale = maleKeywords.some((k) => nameLower.includes(k));
				return isEnglish && !isMale;
			});

			if (nonMaleVoice) {
				setSelectedVoice(nonMaleVoice);
				return;
			}

			// 3. Fallback to default
			setSelectedVoice(voices[0]);
		};

		loadVoices();
		if (window.speechSynthesis) {
			window.speechSynthesis.onvoiceschanged = loadVoices;
		}
	}, []);

	const videoSource = "/assets/videos/female-ai.mp4";

	// Robust TTS with safety timeout to prevent hanging
	const speakText = (text: string) => {
		return new Promise<void>((resolve) => {
			if (!window.speechSynthesis) {
				resolve();
				return;
			}

			window.speechSynthesis.cancel();

			const humanText = text.replace(/,/g, ", ... ").replace(/\./g, ". ... ");
			const utterance = new SpeechSynthesisUtterance(humanText);
			if (selectedVoice) {
				utterance.voice = selectedVoice;
			}
			utterance.rate = 0.95;
			utterance.pitch = 1.18; // Tuned for clear, natural female pitch
			utterance.volume = 1;

			let isDone = false;
			const finishSpeech = () => {
				if (isDone) return;
				isDone = true;
				videoRef.current?.pause();
				if (videoRef.current) {
					videoRef.current.currentTime = 0;
				}
				setIsAIPlaying(false);
				isAIPlayingRef.current = false;

				if (isMicOnRef.current) {
					startMic();
				}
				setTimeout(() => {
					setSubtitle("");
					resolve();
				}, 300);
			};

			// Failsafe timeout (12s max)
			const safetyTimeout = setTimeout(finishSpeech, 12000);

			utterance.onstart = () => {
				setIsAIPlaying(true);
				isAIPlayingRef.current = true;
				stopMic();
				videoRef.current?.play().catch(() => {});
			};

			utterance.onend = () => {
				clearTimeout(safetyTimeout);
				finishSpeech();
			};

			utterance.onerror = () => {
				clearTimeout(safetyTimeout);
				finishSpeech();
			};

			setSubtitle(text);
			window.speechSynthesis.speak(utterance);
		});
	};

	// Orientation & questions reading
	useEffect(() => {
		const runIntro = async () => {
			if (isIntroPhase) {
				await speakText(
					`Hi ${userName || "there"}, it's great to meet you today. I hope you're feeling confident and ready for your ${role} interview.`,
				);

				await speakText("I'll ask you a series of questions. Answer naturally and take your time. Let's begin.");

				setIsIntroPhase(false);
			} else if (currentQuestion) {
				await new Promise((r) => setTimeout(r, 600));

				if (currentIndex === questions.length - 1) {
					await speakText("Alright, this final question will be a bit more challenging.");
				}

				await speakText(currentQuestion.question);

				if (isMicOnRef.current) {
					startMic();
				}
			}
		};

		void runIntro();
	}, [isIntroPhase, currentIndex, currentQuestion, role, userName]);

	// Countdown timer per question
	useEffect(() => {
		if (isIntroPhase) return;
		if (!currentQuestion) return;

		const timer = setInterval(() => {
			setTimeLeft((prev) => {
				if (prev <= 1) {
					clearInterval(timer);
					return 0;
				}
				return prev - 1;
			});
		}, 1000);

		return () => clearInterval(timer);
	}, [isIntroPhase, currentIndex, currentQuestion]);

	useEffect(() => {
		if (!isIntroPhase && currentQuestion) {
			setTimeLeft(currentQuestion.timeLimit || 60);
		}
	}, [isIntroPhase, currentIndex, currentQuestion]);

	// Initialize Speech Recognition (STT) with auto-restart
	useEffect(() => {
		const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
		if (!SpeechRecognition) return;

		const recognition = new SpeechRecognition();
		recognition.lang = "en-US";
		recognition.continuous = true;
		recognition.interimResults = true;

		recognition.onresult = (event: any) => {
			let sessionTranscript = "";
			for (let i = event.resultIndex; i < event.results.length; ++i) {
				if (event.results[i].isFinal) {
					sessionTranscript += event.results[i][0].transcript + " ";
				}
			}
			if (sessionTranscript.trim()) {
				setAnswer((prev) => (prev ? `${prev.trim()} ${sessionTranscript.trim()}` : sessionTranscript.trim()));
			}
		};

		recognition.onerror = (e: any) => {
			console.warn("Speech recognition error:", e?.error);
		};

		recognition.onend = () => {
			// Auto restart if mic is supposed to be active and AI is not speaking
			if (isMicOnRef.current && !isAIPlayingRef.current) {
				try {
					recognition.start();
				} catch {}
			}
		};

		recognitionRef.current = recognition;

		return () => {
			try {
				recognition.stop();
			} catch {}
		};
	}, []);

	const startMic = () => {
		if (recognitionRef.current && !isAIPlayingRef.current) {
			try {
				recognitionRef.current.start();
			} catch {}
		}
	};

	const stopMic = () => {
		if (recognitionRef.current) {
			try {
				recognitionRef.current.stop();
			} catch {}
		}
	};

	const toggleMic = () => {
		if (isMicOn) {
			stopMic();
			setIsMicOn(false);
			isMicOnRef.current = false;
		} else {
			setIsMicOn(true);
			isMicOnRef.current = true;
			startMic();
		}
	};

	// Submit candidate response
	const submitAnswer = async () => {
		if (isSubmitting) return;
		stopMic();
		setIsSubmitting(true);

		try {
			const timeTaken = Math.max(1, (currentQuestion?.timeLimit || 60) - timeLeft);

			// Evaluate answer with AI rubric
			const evalResult = await evaluateCandidateAnswer(
				currentQuestion?.question || "",
				answer,
				currentQuestion?.timeLimit || 60,
				timeTaken,
			);

			const newEval: QuestionEvaluation = {
				question: currentQuestion?.question || "",
				userAnswer: answer || "(No answer submitted)",
				score: evalResult.finalScore,
				confidence: evalResult.confidence,
				communication: evalResult.communication,
				correctness: evalResult.correctness,
				feedback: evalResult.feedback,
			};

			setEvaluations((prev) => [...prev, newEval]);
			setFeedback(evalResult.feedback);
			setIsSubmitting(false);

			// Speak feedback without blocking UI
			void speakText(evalResult.feedback);
		} catch (err) {
			console.error("Evaluation error:", err);
			setIsSubmitting(false);
			const fallbackFeedback = "Your response has been recorded.";
			setFeedback(fallbackFeedback);
		}
	};

	const handleNext = async () => {
		setAnswer("");
		setFeedback("");

		if (currentIndex + 1 >= questions.length) {
			finishInterview();
			return;
		}

		await speakText("Alright, let's move to the next question.");
		setCurrentIndex((prev) => prev + 1);
		setTimeout(() => {
			if (isMicOnRef.current) startMic();
		}, 500);
	};

	const finishInterview = () => {
		stopMic();
		setIsMicOn(false);
		isMicOnRef.current = false;
		if (window.speechSynthesis) {
			window.speechSynthesis.cancel();
		}

		let finalEvals = [...evaluations];
		// If last evaluation is pending, fill with current answer
		if (finalEvals.length < questions.length) {
			finalEvals.push({
				question: currentQuestion?.question || "",
				userAnswer: answer || "(No answer recorded)",
				score: answer.trim() ? 7 : 0,
				confidence: answer.trim() ? 7 : 0,
				communication: answer.trim() ? 7 : 0,
				correctness: answer.trim() ? 7 : 0,
				feedback: answer.trim() ? "Solid response addressing key fundamentals." : "No answer submitted.",
			});
		}

		const report = buildInterviewReport(role, mode, questions, finalEvals);
		onFinish(report);
	};

	// Auto-submit when time expires
	useEffect(() => {
		if (isIntroPhase) return;
		if (!currentQuestion) return;

		if (timeLeft === 0 && !isSubmitting && !feedback) {
			void submitAnswer();
		}
	}, [timeLeft, isIntroPhase, currentQuestion, isSubmitting, feedback]);

	useEffect(() => {
		return () => {
			if (recognitionRef.current) {
				try {
					recognitionRef.current.stop();
					recognitionRef.current.abort();
				} catch {}
			}
			if (window.speechSynthesis) {
				window.speechSynthesis.cancel();
			}
		};
	}, []);

	return (
		<div className="min-h-[85vh] bg-[#FBF9F5] dark:bg-[#121214] text-[#1E1E22] dark:text-[#FAF7F2] flex items-center justify-center p-3 sm:p-6 lg:p-8 transition-colors duration-200">
			<div className="w-full max-w-6xl min-h-[82vh] bg-white dark:bg-[#1A1A1E] rounded-3xl sm:rounded-[32px] shadow-[0_12px_48px_-8px_rgba(24,24,27,0.06)] dark:shadow-[0_12px_48px_-8px_rgba(0,0,0,0.4)] border border-[#EAE4DC] dark:border-[#2D2D35] flex flex-col lg:flex-row overflow-hidden relative">
				{/* Left Video & AI State Column */}
				<div className="w-full lg:w-[38%] bg-[#FAF7F2] dark:bg-[#202026] p-6 sm:p-8 flex flex-col items-center justify-between border-b lg:border-b-0 lg:border-r border-[#EAE4DC] dark:border-[#2D2D35] space-y-6">
					<div className="w-full space-y-4">
						{/* Top Exit button */}
						<div className="flex justify-between items-center w-full max-w-sm mx-auto">
							<button
								type="button"
								onClick={() => setShowExitConfirm(true)}
								className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B6862] dark:text-[#A1A1AA] hover:text-red-600 dark:hover:text-red-400 transition cursor-pointer"
							>
								<ArrowLeftIcon className="size-3.5" />
								<span>
									<Trans>Exit Interview</Trans>
								</span>
							</button>

							<span className="text-[11px] font-mono text-[#8C887F] dark:text-[#71717A]">
								<Trans>Session ID</Trans>: {interviewId.slice(-6)}
							</span>
						</div>

						{/* Video Box */}
						<div className="w-full max-w-sm mx-auto aspect-4/3 rounded-2xl overflow-hidden shadow-md border border-[#EAE4DC] dark:border-[#2D2D35] bg-[#18181B] relative">
							<video
								src={videoSource}
								key={videoSource}
								ref={videoRef}
								muted
								playsInline
								preload="auto"
								className="w-full h-full object-cover"
							/>
							{isAIPlaying && (
								<div className="absolute bottom-3 left-3 bg-[#18181B]/85 backdrop-blur-sm text-[#FAF7F2] text-xs px-3 py-1 rounded-full flex items-center gap-1.5 font-medium">
									<span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
									<span>
										<Trans>AI Speaking</Trans>
									</span>
								</div>
							)}
						</div>

						{/* Spoken Subtitle */}
						{subtitle && (
							<m.div
								initial={{ opacity: 0, y: 5 }}
								animate={{ opacity: 1, y: 0 }}
								className="w-full max-w-sm mx-auto bg-white dark:bg-[#1A1A1E] border border-[#EAE4DC] dark:border-[#2D2D35] rounded-xl p-3.5 shadow-xs"
							>
								<p className="text-xs sm:text-sm text-[#18181B] dark:text-[#FAF7F2] font-medium text-center leading-relaxed italic">
									"{subtitle}"
								</p>
							</m.div>
						)}
					</div>

					{/* Session Timer & Progress Indicator */}
					<div className="w-full max-w-sm bg-white dark:bg-[#1A1A1E] border border-[#EAE4DC] dark:border-[#2D2D35] rounded-2xl p-5 shadow-xs space-y-4">
						<div className="flex justify-between items-center text-xs font-semibold text-[#8C887F] dark:text-[#A1A1AA] uppercase tracking-wider">
							<span>
								<Trans>Session Timer</Trans>
							</span>
							<span className="font-mono text-[#18181B] dark:text-[#FAF7F2]">
								{isIntroPhase ? <Trans>Orientation</Trans> : `${<Trans>Question</Trans>} ${currentIndex + 1}`}
							</span>
						</div>

						<div className="flex justify-center py-1">
							<Timer timeLeft={timeLeft} totalTime={currentQuestion?.timeLimit || 60} />
						</div>

						<div className="grid grid-cols-2 gap-4 pt-3 border-t border-[#F0EAE1] dark:border-[#2D2D35] text-center">
							<div className="bg-[#FAF7F2] dark:bg-[#202026] p-2.5 rounded-xl border border-[#EAE4DC] dark:border-[#2D2D35]">
								<span className="block text-lg font-bold text-[#18181B] dark:text-[#FAF7F2]">{currentIndex + 1}</span>
								<span className="text-[10px] text-[#8C887F] dark:text-[#A1A1AA] uppercase font-semibold tracking-wider">
									<Trans>Current</Trans>
								</span>
							</div>

							<div className="bg-[#FAF7F2] dark:bg-[#202026] p-2.5 rounded-xl border border-[#EAE4DC] dark:border-[#2D2D35]">
								<span className="block text-lg font-bold text-[#18181B] dark:text-[#FAF7F2]">{questions.length}</span>
								<span className="text-[10px] text-[#8C887F] dark:text-[#A1A1AA] uppercase font-semibold tracking-wider">
									<Trans>Total Qs</Trans>
								</span>
							</div>
						</div>
					</div>
				</div>

				{/* Right Active Question & Answer Column */}
				<div className="flex-1 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-6">
					<div className="space-y-6 flex-1 flex flex-col">
						{/* Header Tag */}
						<div className="flex items-center justify-between">
							<div className="inline-flex items-center gap-1.5 bg-[#F4EFEA] dark:bg-[#202026] border border-[#E5DFD5] dark:border-[#2D2D35] text-[#18181B] dark:text-[#FAF7F2] text-xs font-semibold px-3 py-1 rounded-full">
								<SparkleIcon className="size-3.5 text-[#8C887F] dark:text-[#A1A1AA]" weight="fill" />
								<span>
									<Trans>Live Interview Studio</Trans>
								</span>
							</div>
							<span className="text-xs text-[#8C887F] dark:text-[#A1A1AA] font-mono">
								{isIntroPhase ? <Trans>Orientation</Trans> : `Q #${currentIndex + 1} / ${questions.length}`}
							</span>
						</div>

						{/* Question Card */}
						{!isIntroPhase && (
							<m.div
								initial={{ opacity: 0, y: 10 }}
								animate={{ opacity: 1, y: 0 }}
								className="bg-[#FAF7F2] dark:bg-[#202026] p-5 sm:p-6 rounded-2xl border border-[#EAE4DC] dark:border-[#2D2D35] shadow-xs"
							>
								<p className="text-xs font-semibold text-[#8C887F] dark:text-[#A1A1AA] uppercase tracking-wider mb-1.5">
									<Trans>Question</Trans> {currentIndex + 1} <Trans>of</Trans> {questions.length}
								</p>
								<h3 className="text-base sm:text-lg font-bold text-[#18181B] dark:text-[#FAF7F2] leading-relaxed">
									{currentQuestion?.question}
								</h3>
							</m.div>
						)}

						{/* Answer Textarea with Live Speech Indicator */}
						<div className="flex-1 flex flex-col space-y-2">
							<div className="flex items-center justify-between text-xs">
								<span className="font-semibold text-[#8C887F] dark:text-[#A1A1AA]">
									{isMicOn ? <Trans>🔴 Microphone Active (Listening…)</Trans> : <Trans>⚪ Microphone Muted</Trans>}
								</span>
								<span className="text-[11px] text-[#8C887F]">
									{answer.split(/\s+/).filter(Boolean).length} <Trans>words</Trans>
								</span>
							</div>
							<textarea
								placeholder={
									isIntroPhase
										? "Listening to introduction..."
										: "Speak into your microphone or type your response here..."
								}
								onChange={(e) => setAnswer(e.target.value)}
								value={answer}
								disabled={isIntroPhase}
								className="w-full flex-1 min-h-[160px] bg-[#FAF7F2] dark:bg-[#202026] border border-[#EAE4DC] dark:border-[#2D2D35] focus:bg-white dark:focus:bg-[#1A1A1E] focus:border-[#18181B] dark:focus:border-[#FAF7F2] p-5 rounded-2xl resize-none outline-none text-xs sm:text-sm text-[#18181B] dark:text-[#FAF7F2] transition placeholder:text-[#9E9B93] leading-relaxed"
							/>
						</div>
					</div>

					{/* Action Buttons & Feedback Banner */}
					<div>
						{!feedback ? (
							<div className="flex items-center gap-3 sm:gap-4">
								<button
									type="button"
									onClick={toggleMic}
									disabled={isIntroPhase}
									className={`w-13 h-13 sm:w-14 sm:h-14 flex items-center justify-center rounded-2xl transition duration-200 shadow-sm cursor-pointer disabled:opacity-50 ${
										isMicOn
											? "bg-[#18181B] dark:bg-[#FAF7F2] text-[#FAF7F2] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white"
											: "bg-[#F4EFEA] dark:bg-[#24242A] text-[#8C887F] dark:text-[#A1A1AA] border border-[#EAE4DC] dark:border-[#383842]"
									}`}
									title={isMicOn ? "Mute Microphone" : "Unmute Microphone"}
								>
									{isMicOn ? <MicrophoneIcon className="size-5" /> : <MicrophoneSlashIcon className="size-5" />}
								</button>

								<button
									type="button"
									onClick={submitAnswer}
									disabled={isSubmitting || isIntroPhase}
									className="flex-1 bg-[#18181B] dark:bg-[#FAF7F2] hover:bg-[#27272A] dark:hover:bg-white disabled:bg-[#D8D2C7] dark:disabled:bg-[#2D2D35] disabled:text-[#8C887F] dark:disabled:text-[#71717A] text-[#FAF7F2] dark:text-[#18181B] py-4 rounded-2xl font-semibold text-xs sm:text-sm transition duration-200 shadow-sm cursor-pointer disabled:cursor-not-allowed"
								>
									{isSubmitting ? (
										<Trans>Evaluating Answer with AI...</Trans>
									) : currentIndex + 1 >= questions.length ? (
										<Trans>Submit Final Answer & Score</Trans>
									) : (
										<Trans>Submit Response</Trans>
									)}
								</button>
							</div>
						) : (
							<m.div
								initial={{ opacity: 0, y: 10 }}
								animate={{ opacity: 1, y: 0 }}
								className="bg-[#FAF7F2] dark:bg-[#202026] border border-[#EAE4DC] dark:border-[#2D2D35] p-5 rounded-2xl shadow-xs space-y-4"
							>
								<div>
									<span className="text-[10px] font-bold uppercase tracking-wider text-[#8C887F] dark:text-[#A1A1AA]">
										<Trans>AI Evaluator Feedback</Trans>
									</span>
									<p className="text-xs sm:text-sm text-[#18181B] dark:text-[#FAF7F2] font-medium mt-1 leading-relaxed">
										{feedback}
									</p>
								</div>

								<button
									type="button"
									onClick={handleNext}
									className="w-full bg-[#18181B] dark:bg-[#FAF7F2] hover:bg-[#27272A] dark:hover:bg-white text-[#FAF7F2] dark:text-[#18181B] py-3.5 rounded-xl font-semibold text-xs sm:text-sm transition duration-200 shadow-sm flex items-center justify-center gap-2 cursor-pointer"
								>
									<span>
										{currentIndex + 1 >= questions.length ? (
											<Trans>Finish & View Analytics Report</Trans>
										) : (
											<Trans>Continue to Next Question</Trans>
										)}
									</span>
									<ArrowRightIcon className="size-4" />
								</button>
							</m.div>
						)}
					</div>
				</div>
			</div>

			{/* Exit Confirmation Modal */}
			<AnimatePresence>
				{showExitConfirm && (
					<div className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181B]/40 dark:bg-black/60 backdrop-blur-sm px-4">
						<m.div
							initial={{ opacity: 0, scale: 0.95 }}
							animate={{ opacity: 1, scale: 1 }}
							exit={{ opacity: 0, scale: 0.95 }}
							className="bg-white dark:bg-[#1A1A1E] border border-[#EAE4DC] dark:border-[#2D2D35] rounded-3xl p-6 sm:p-8 max-w-sm w-full shadow-2xl text-center space-y-4"
						>
							<h3 className="text-lg font-bold text-[#18181B] dark:text-[#FAF7F2]">
								<Trans>Exit Active Session?</Trans>
							</h3>
							<p className="text-xs text-[#6B6862] dark:text-[#A1A1AA] leading-relaxed">
								<Trans>
									Are you sure you want to leave? Your progress in this ongoing interview round will not be recorded in your
									history.
								</Trans>
							</p>
							<div className="flex items-center gap-3 pt-2">
								<button
									type="button"
									onClick={() => setShowExitConfirm(false)}
									className="flex-1 py-2.5 bg-[#F4EFEA] dark:bg-[#24242A] text-[#18181B] dark:text-[#FAF7F2] rounded-xl text-xs font-semibold transition hover:bg-[#EFE9DF] cursor-pointer"
								>
									<Trans>Stay in Session</Trans>
								</button>
								<button
									type="button"
									onClick={() => {
										stopMic();
										onExit();
									}}
									className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold transition cursor-pointer"
								>
									<Trans>Yes, Exit</Trans>
								</button>
							</div>
						</m.div>
					</div>
				)}
			</AnimatePresence>
		</div>
	);
}
