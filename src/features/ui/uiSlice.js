import { createSlice } from "@reduxjs/toolkit";
import { signedIn, signedOut } from "../auth/authSlice";

const uiSlice = createSlice({
  name: "ui",
  initialState: { notification: null },
  reducers: {
    showNotification(state, action) {
      state.notification = action.payload;
    },
    dismissNotification(state) {
      state.notification = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(signedIn, (state) => { state.notification = null; });
    builder.addCase(signedOut, (state) => { state.notification = null; });
  },
});

export const { showNotification, dismissNotification } = uiSlice.actions;
export const selectNotification = (state) => state.ui.notification;
export default uiSlice.reducer;
