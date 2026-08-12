const loginForm = document.getElementById("loginForm");

const email = document.getElementById("email");

const password = document.getElementById("password");

const loginBtn = document.getElementById("loginBtn");

const successMessage =
    document.getElementById("successMessage");


const passwordToggle =
    document.getElementById("passwordToggle");


if (passwordToggle) {

    passwordToggle.addEventListener(
        "click",
        function () {

            if (password.type === "password") {

                password.type = "text";

                passwordToggle.textContent = "Hide";

                passwordToggle.setAttribute(
                    "aria-label",
                    "Hide password"
                );

            } else {

                password.type = "password";

                passwordToggle.textContent = "Show";

                passwordToggle.setAttribute(
                    "aria-label",
                    "Show password"
                );

            }

        }
    );

}


function isValidEmail(emailValue) {

    const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    return emailPattern.test(emailValue);

}


function showError(elementId, message) {

    const errorElement =
        document.getElementById(elementId);

    if (errorElement) {

        errorElement.textContent = message;

    }

}


function clearErrors() {

    const errors =
        document.querySelectorAll(".error-message");

    errors.forEach(function (error) {

        error.textContent = "";

    });

}


if (loginForm) {

    loginForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            clearErrors();


            const emailValue =
                email.value.trim();

            const passwordValue =
                password.value;


            let valid = true;


            if (!isValidEmail(emailValue)) {

                showError(
                    "emailError",
                    "Please enter a valid email address."
                );

                valid = false;

            }


            if (passwordValue.length === 0) {

                showError(
                    "passwordError",
                    "Please enter your password."
                );

                valid = false;

            } else if (passwordValue.length < 8) {

                showError(
                    "passwordError",
                    "Password must contain at least 8 characters."
                );

                valid = false;

            }


            if (!valid) {

                return;

            }


            loginBtn.disabled = true;

            loginBtn.textContent =
                "Logging in...";


setTimeout(function () {

    const savedUser =
        localStorage.getItem("kashpointUser");

    if (!savedUser) {

        showError(
            "emailError",
            "No registered account was found."
        );

        loginBtn.disabled = false;
        loginBtn.textContent = "Login";

        return;
    }


    const user =
        JSON.parse(savedUser);


    /* =============================
       CHECK LOGIN DETAILS
    ============================== */

    if (
        emailValue !== user.email ||
        passwordValue !== user.password
    ) {

        showError(
            "emailError",
            "Incorrect email or password."
        );

        loginBtn.disabled = false;
        loginBtn.textContent = "Login";

        return;
    }


    /* =============================
       SAVE LOGIN SESSION
    ============================== */

    localStorage.setItem(
        "kashpointLoggedIn",
        "true"
    );


    /* =============================
       REDIRECT TO DASHBOARD
    ============================== */

    successMessage.textContent =
        "Login successful! Redirecting...";

    successMessage.classList.add("show");


    setTimeout(function () {

        window.location.href =
            "dashboard.html";

    }, 800);


}, 1200);

        }
    );

}


const formInputs =
    document.querySelectorAll(
        ".login-form input"
    );


formInputs.forEach(function (input) {

    input.addEventListener("input", function () {

        const errorId =
            input.id + "Error";

        const errorElement =
            document.getElementById(errorId);


        if (errorElement) {

            errorElement.textContent = "";

        }

    });

});


const forgotPassword =
    document.getElementById("forgotPassword");


if (forgotPassword) {

    forgotPassword.addEventListener(
        "click",
        function (event) {

            event.preventDefault();

            alert(
                "Password recovery will be available when the backend is connected."
            );

        }
    );

}


console.log(
    "KashPoint login page loaded successfully."
);