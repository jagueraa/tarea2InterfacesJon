// auth-ui.js
// Hacemos la función global colgándola de window
window.togglePassword = function (inputId, buttonElement) {
  const input = document.getElementById(inputId);
  if (!input) return;

  if (input.type === 'password') {
    input.type = 'text';
    buttonElement.innerHTML = '<i class="fa-regular fa-eye-slash"></i>';
  } else {
    input.type = 'password';
    buttonElement.innerHTML = '<i class="fa-regular fa-eye"></i>';
  }
};
