document.addEventListener("DOMContentLoaded", function () {
    const loginForm = document.getElementById("loginForm");
    const usernameInput = document.getElementById("loginUsername");
    const passwordInput = document.getElementById("loginPassword");
    const loginError = document.getElementById("loginError");
    const togglePassword = document.getElementById("togglePassword");
    const roleCards = document.querySelectorAll(".role-card");
    const roleInputs = document.querySelectorAll('input[name="role"]');

    roleInputs.forEach(input => input.addEventListener("change", function () {
        roleCards.forEach(card => card.classList.remove("active"));
        input.closest(".role-card").classList.add("active");
        loginError.textContent = "";
    }));

    togglePassword?.addEventListener("click", function () {
        const show = passwordInput.type === "password";
        passwordInput.type = show ? "text" : "password";
        togglePassword.innerHTML = show
            ? '<i class="fa-solid fa-eye-slash"></i>'
            : '<i class="fa-solid fa-eye"></i>';
    });

    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        loginError.textContent = "";
        const role = document.querySelector('input[name="role"]:checked').value;
        const username = usernameInput.value.trim();
        const password = passwordInput.value;
        if (!username || !password) {
            loginError.textContent = "Please enter username and password.";
            return;
        }

        try {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ role, username, password })
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.detail || "Invalid username or password.");

            localStorage.setItem("studycoreRole", role);
            localStorage.setItem("studycoreUsername", username);
            if (role === "staff") {
                localStorage.setItem("studycoreStaffId", result.staff.id);
                localStorage.setItem("studycoreDepartment", result.staff.department);
                window.location.href = "staff-dashboard.html";
            } else {
                localStorage.removeItem("studycoreStaffId");
                localStorage.removeItem("studycoreDepartment");
                window.location.href = "admin-dashboard.html";
            }
        } catch (error) {
            loginError.textContent = error.message.includes("Failed to fetch")
                ? "Cannot connect to the server. Start FastAPI and open this page at http://127.0.0.1:8000/."
                : error.message;
        }
    });
});
