import Swal from "sweetalert2";

const baseCustomClass = {
  popup: "app-swal-popup",
  icon: "app-swal-icon",
  title: "app-swal-title",
  htmlContainer: "app-swal-text",
  actions: "app-swal-actions",
  confirmButton: "btn btn-primary app-swal-button",
  cancelButton: "btn btn-secondary app-swal-button",
};

export const confirmAction = async ({
  title = "Are you sure?",
  text = "This action cannot be undone.",
  icon = "warning",
  confirmButtonText = "Yes, continue",
  cancelButtonText = "Cancel",
} = {}) => {
  const result = await Swal.fire({
    title,
    text,
    icon,
    showCancelButton: true,
    reverseButtons: true,
    focusCancel: true,
    confirmButtonText,
    cancelButtonText,
    buttonsStyling: false,
    customClass: baseCustomClass,
  });

  return result.isConfirmed;
};

export const showSuccess = ({
  title = "Success",
  text = "The action was completed successfully.",
  timer = 1200,
} = {}) =>
  Swal.fire({
    title,
    text,
    icon: "success",
    timer,
    showConfirmButton: false,
    buttonsStyling: false,
    customClass: baseCustomClass,
  });

export const showError = ({
  title = "Something went wrong",
  text = "Please try again.",
} = {}) =>
  Swal.fire({
    title,
    text,
    icon: "error",
    confirmButtonText: "OK",
    buttonsStyling: false,
    customClass: baseCustomClass,
  });
