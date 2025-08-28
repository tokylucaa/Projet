// Déjà connecté ? Rediriger
if (localStorage.getItem("loggedIn") === "true") {
    window.location.href = "admin.html";
}

function login() {
    const user = document.getElementById('username').value.trim();
    const pass = document.getElementById('password').value.trim();
    const error = document.getElementById('error');

    if (user === "aeeni" && pass === "9c0a26") {
        localStorage.setItem("loggedIn", "true");
        window.location.href = "admin.html";
    } else {
        error.textContent = "Identifiants incorrects. Réessayez.";
    }
}