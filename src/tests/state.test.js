import { describe, expect, it } from "vitest";
import auth, { signedIn, signedOut, sessionRestored } from "../features/auth/authSlice";
import { selectSessionVersion, selectToken, selectUser } from "../features/auth/authSelectors";
import ui, { dismissNotification, selectNotification, showNotification } from "../features/ui/uiSlice";
import { calculateProgress, markResourceComplete } from "../utils/learningProgress";
import { canManageCourse, getAccountId } from "../utils/coursePermissions";
import { account } from "./server";

describe("client state", () => {
  it("tracks the token, restores the user, and discards both on logout", () => {
    const session = account("trainer");
    let state = { auth: auth(undefined, signedIn(session)) };
    expect(selectToken(state)).toBe(session.token);
    expect(selectUser(state)).toBe(session.user);
    const updated = { ...session.user, fullName: "Updated name" };
    state = { auth: auth(state.auth, sessionRestored(updated)) };
    expect(selectUser(state)).toBe(updated);
    expect(selectSessionVersion(state)).toBe(1);
    state = { auth: auth(state.auth, signedOut()) };
    expect(selectToken(state)).toBeNull();
    expect(selectUser(state)).toBeNull();
    expect(selectSessionVersion(state)).toBe(2);
  });

  it("shows, dismisses and clears a shared notification on logout", () => {
    const active = ui(undefined, showNotification("Saved"));
    expect(selectNotification({ ui: active })).toBe("Saved");
    expect(selectNotification({ ui: ui(active, dismissNotification()) })).toBeNull();
    expect(selectNotification({ ui: ui(active, signedOut()) })).toBeNull();
  });
});

describe("course rules", () => {
  it("allows admins and only the owning trainer to manage a course", () => {
    const trainer = account("trainer", "owner");
    const id = getAccountId(trainer.token);
    expect(id).toBe("owner");
    expect(getAccountId("invalid")).toBeNull();
    expect(canManageCourse(trainer.user, id, { trainer: "owner" })).toBe(true);
    expect(canManageCourse(trainer.user, id, { trainer: "another" })).toBe(false);
    expect(canManageCourse(account("admin").user, null, { trainer: "another" })).toBe(true);
    expect(canManageCourse(account("learner").user, id, { trainer: "owner" })).toBe(false);
  });

  it("counts required quizzes, ignores optional quizzes, and preserves locked modules", () => {
    const modules = [
      { locked: false, resources: [{ _id: "intro", completed: false }],
        quizzes: [{ required: true, passed: false }, { required: false, passed: false }] },
      { locked: true, resources: [{ _id: "next", completed: false }], quizzes: [] },
    ];
    const snapshot = { modules, progress: 0, nextResource: modules[0].resources[0] };
    const updated = markResourceComplete(snapshot, "intro");
    expect(updated.progress).toBe(33.33);
    expect(updated.modules[0].resources[0].completed).toBe(true);
    expect(snapshot.modules[0].resources[0].completed).toBe(false);
    expect(updated.modules[1]).toBe(modules[1]);
    expect(updated.nextResource).toBe(snapshot.nextResource);
    expect(markResourceComplete(snapshot, "next").progress).toBe(0);
    expect(calculateProgress([])).toBe(0);
    expect(calculateProgress([{ resources: [{ completed: true }], quizzes: [] }])).toBe(100);
  });
});
