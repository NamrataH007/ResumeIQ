import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AssessmentSession } from "./types";

type AssessmentState = {
	assessments: AssessmentSession[];
	saveAssessment: (session: AssessmentSession) => void;
	deleteAssessment: (id: string) => void;
	clearAssessments: () => void;
};

export const useAssessmentStore = create<AssessmentState>()(
	persist(
		(set) => ({
			assessments: [],

			saveAssessment: (session) =>
				set((state) => {
					const existingIndex = state.assessments.findIndex((a) => a.id === session.id);
					if (existingIndex !== -1) {
						const updated = [...state.assessments];
						updated[existingIndex] = session;
						return { assessments: updated };
					}
					return { assessments: [session, ...state.assessments] };
				}),

			deleteAssessment: (id) =>
				set((state) => ({
					assessments: state.assessments.filter((a) => a.id !== id),
				})),

			clearAssessments: () => set({ assessments: [] }),
		}),
		{
			name: "resumeiq-assessments-history",
		},
	),
);
