if (localStorage.getItem("loggedIn") !== "true") {
    console.log("Tsy tafiditra. Redirection...");
    window.location.href = "login.html";

} else {
    console.log("Tafiditra");
}

function logout() {
    localStorage.removeItem("loggedIn");
    window.location.href = "login.html";

}