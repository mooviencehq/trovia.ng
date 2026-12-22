import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// Types
export interface UserState {
  profile: {
    id: string;
    fullName: string;
    email: string | null;
    phone: string | null;
    avatarUrl: string | null;
    accountType: string;
  } | null;
  skills: { id: string; name: string }[];
  portfolio: { id: string; title: string; imageUrl: string | null }[];
  savedJobs: { id: string; title: string }[];
  recentlyViewed: { id: string; title: string }[];
  savedSearches: any[];
  dashboardStats: {
    applications: number;
    activeJobs: number;
    completedJobs: number;
    balance: number;
    availableBalance: number;
    rating: number;
    reviewCount: number;
  } | null;
  location: { state: string; lga: string } | null;
  loading: boolean;
  error: string | null;
}

const initialState: UserState = {
  profile: null,
  skills: [],
  portfolio: [],
  savedJobs: [],
  recentlyViewed: [],
  savedSearches: [],
  dashboardStats: null,
  location: null,
  loading: false,
  error: null,
};

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setProfile: (state, action: PayloadAction<UserState['profile']>) => {
      state.profile = action.payload;
    },
    setSkills: (state, action: PayloadAction<UserState['skills']>) => {
      state.skills = action.payload;
    },
    setPortfolio: (state, action: PayloadAction<UserState['portfolio']>) => {
      state.portfolio = action.payload;
    },
    setSavedJobs: (state, action: PayloadAction<UserState['savedJobs']>) => {
      state.savedJobs = action.payload;
    },
    setRecentlyViewed: (state, action: PayloadAction<UserState['recentlyViewed']>) => {
      state.recentlyViewed = action.payload;
    },
    setSavedSearches: (state, action: PayloadAction<UserState['savedSearches']>) => {
      state.savedSearches = action.payload;
    },
    setDashboardStats: (state, action: PayloadAction<UserState['dashboardStats']>) => {
      state.dashboardStats = action.payload;
    },
    setLocation: (state, action: PayloadAction<UserState['location']>) => {
      state.location = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

// Export actions
export const { setProfile, setSkills, setPortfolio, setSavedJobs, setRecentlyViewed, setSavedSearches, setDashboardStats, setLocation, clearError } = userSlice.actions;

export const userReducer = userSlice.reducer;
export default userSlice.reducer;
