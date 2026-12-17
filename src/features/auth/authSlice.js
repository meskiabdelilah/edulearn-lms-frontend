import { createSlice } from "@reduxjs/toolkit";

const initialState = { token: null, user: null, version: 0 };

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    sessionRestored(state, action) {
      state.user = action.payload;
    },
    signedIn(state, action) {
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.version += 1;
    },
    signedOut(state) {
      return { ...initialState, version: state.version + 1 };
    },
  },
});

export const { sessionRestored, signedIn, signedOut } = authSlice.actions;
export default authSlice.reducer;
