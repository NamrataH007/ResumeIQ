export function Timer({ timeLeft, totalTime }: { timeLeft: number; totalTime: number }) {
	const percentage = totalTime > 0 ? (timeLeft / totalTime) * 100 : 0;
	const isUrgent = timeLeft <= 10;
	const radius = 38;
	const circumference = 2 * Math.PI * radius;
	const strokeDashoffset = circumference - (percentage / 100) * circumference;

	return (
		<div className="w-20 h-20 sm:w-24 sm:h-24 relative flex items-center justify-center">
			<svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
				<circle
					cx="50"
					cy="50"
					r={radius}
					stroke="currentColor"
					strokeWidth="6"
					className="text-[#EAE4DC] dark:text-[#2D2D35]"
					fill="transparent"
				/>
				<circle
					cx="50"
					cy="50"
					r={radius}
					stroke={isUrgent ? "#DC2626" : "currentColor"}
					strokeWidth="6"
					strokeDasharray={circumference}
					strokeDashoffset={strokeDashoffset}
					strokeLinecap="round"
					className={`transition-all duration-500 ${isUrgent ? "text-red-600" : "text-[#18181B] dark:text-[#FAF7F2]"}`}
					fill="transparent"
				/>
			</svg>
			<span
				className={`absolute text-sm sm:text-base font-bold font-mono ${
					isUrgent ? "text-red-600 animate-pulse" : "text-[#18181B] dark:text-[#FAF7F2]"
				}`}
			>
				{timeLeft}s
			</span>
		</div>
	);
}
