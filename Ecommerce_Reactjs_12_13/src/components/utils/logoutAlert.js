import { confirmAction, showSuccess } from "./swalAlert";

export const confirmLogout = async () => {
  return confirmAction({
    title: "Sign out?",
    text: "You can sign back in anytime.",
    confirmButtonText: "Yes, sign out",
    cancelButtonText: "Stay signed in",
  });
};

export const showLogoutSuccess = () =>
  showSuccess({
    title: "Signed out",
    text: "Your session has ended successfully.",
    timer: 1100,
  });
