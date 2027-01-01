import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { InterviewMode, InterviewQuestion, InterviewReport } from "./types";

export type StoredInterview = {
	id: string;
	role: string;
	experience: string;
	mode: InterviewMode;
	questions: InterviewQuestion[];
	answers: Record<string, string>;
	report?: InterviewReport;
	finalScore: number;
	status: "completed" | "in-progress";
	createdAt: string;
};

type InterviewStore = {
	interviews: StoredInterview[];
	currentSession: StoredInterview | null;
	saveInterview: (interview: StoredInterview) => void;
	getInterviewById: (id: string) => StoredInterview | undefined;
	clearHistory: () => void;
};

export const useInterviewStore = create<InterviewStore>()(
	persist(
		(set, get) => ({
			interviews: [],
			currentSession: null,

			saveInterview: (interview) => {
				set((state) => {
					const existingIndex = state.interviews.findIndex((i) => i.id === interview.id);
					let updatedList = [...state.interviews];
					if (existingIndex >= 0) {
						updatedList[existingIndex] = interview;
					} else {
						updatedList = [interview, ...updatedList];
					}
					return {
						interviews: updatedList,
						currentSession: interview,
					};
				});
			},

			getInterviewById: (id) => {
				return get().interviews.find((i) => i.id === id);
			},

			clearHistory: () => {
				set({ interviews: [], currentSession: null });
			},
		}),
		{
			name: "resumeiq-interviews-history",
		},
	),
);
