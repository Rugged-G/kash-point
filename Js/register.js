/* =====================================================
   KASHPOINT - REGISTER JAVASCRIPT
===================================================== */


/* =====================================================
   GET FORM ELEMENTS
===================================================== */

const registerForm = document.getElementById("registerForm");

const fullname = document.getElementById("fullname");
const email = document.getElementById("email");
const phone = document.getElementById("phone");

const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");

const terms = document.getElementById("terms");

const registerBtn = document.getElementById("registerBtn");

const successMessage = document.getElementById("successMessage");


/* =====================================================
   PASSWORD TOGGLE
===================================================== */

const passwordToggle =
    document.getElementById("passwordToggle");

const confirmPasswordToggle =
    document.getElementById("confirmPasswordToggle");


function togglePassword(input, button) {

    if (!input || !button) {
        return;
    }

    if (input.type === "password") {

        input.type = "text";

        button.textContent = "Hide";

    } else {

        input.type = "password";

        button.textContent = "Show";
    }
}


if (passwordToggle) {

    passwordToggle.addEventListener("click", function () {

        togglePassword(
            password,
            passwordToggle
        );

    });

}


if (confirmPasswordToggle) {

    confirmPasswordToggle.addEventListener(
        "click",
        function () {

            togglePassword(
                confirmPassword,
                confirmPasswordToggle
            );

        }
    );

}


/* =====================================================
   ERROR HELPERS
===================================================== */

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


/* =====================================================
   EMAIL VALIDATION
===================================================== */

function isValidEmail(emailValue) {

    const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    return emailPattern.test(emailValue);
}


/* =====================================================
   PHONE VALIDATION
===================================================== */

function isValidPhone(phoneValue) {

    const phonePattern =
        /^[0-9+\-\s]{10,15}$/;

    return phonePattern.test(phoneValue);
}


/* =====================================================
   FORM SUBMISSION
===================================================== */

if (registerForm) {

    registerForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            clearErrors();


            /* -----------------------------
               GET FORM VALUES
            ----------------------------- */

            const fullnameValue =
                fullname.value.trim();

            const emailValue =
                email.value.trim().toLowerCase();

            const phoneValue =
                phone.value.trim();

            const passwordValue =
                password.value;

            const confirmPasswordValue =
                confirmPassword.value;


            let valid = true;


            /* -----------------------------
               FULL NAME
            ----------------------------- */

            if (fullnameValue.length < 3) {

                showError(
                    "fullnameError",
                    "Please enter your full name."
                );

                valid = false;
            }


            /* -----------------------------
               EMAIL
            ----------------------------- */

            if (!isValidEmail(emailValue)) {

                showError(
                    "emailError",
                    "Please enter a valid email address."
                );

                valid = false;
            }


            /* -----------------------------
               PHONE
            ----------------------------- */

            if (!isValidPhone(phoneValue)) {

                showError(
                    "phoneError",
                    "Please enter a valid phone number."
                );

                valid = false;
            }


            /* -----------------------------
               PASSWORD
            ----------------------------- */

            if (passwordValue.length < 8) {

                showError(
                    "passwordError",
                    "Password must contain at least 8 characters."
                );

                valid = false;
            }


            /* -----------------------------
               CONFIRM PASSWORD
            ----------------------------- */

            if (
                confirmPasswordValue !== passwordValue
            ) {

                showError(
                    "confirmPasswordError",
                    "Passwords do not match."
                );

                valid = false;
            }


            /* -----------------------------
               TERMS
            ----------------------------- */

            if (!terms.checked) {

                showError(
                    "termsError",
                    "Please accept the Terms & Conditions."
                );

                valid = false;
            }


            /* -----------------------------
               STOP IF INVALID
            ----------------------------- */

            if (!valid) {

                return;
            }


            /* =================================================
               CHECK IF EMAIL ALREADY EXISTS
            ================================================= */

            const existingUser =
                localStorage.getItem("kashpointUser");


            if (existingUser) {

                const user =
                    JSON.parse(existingUser);


                if (user.email === emailValue) {

                    showError(
                        "emailError",
                        "An account with this email already exists."
                    );

                    return;
                }
            }


            const referralCode = 
                "KP" +
                Math.random()
                    .toString(36)
                    .substring(2, 8)
                    .toUpperCase();


            const userData = {

                fullname: fullnameValue,

                email: emailValue,

                phone: phoneValue,

                password: passwordValue,

                referral: document.getElementById("referral")
                    ? document.getElementById("referral").value.trim()
                    : "",

                referralCode: referralCode,

                walletBalance: 1000,

                totalEarnings: 1000,

                totalReferrals: 0,

                tasksCompleted: 0,

                rewardPoints: 0,

                createdAt: new Date().toISOString()

            };


            /* =================================================
               SAVE USER TO LOCAL STORAGE
            ================================================= */

            localStorage.setItem(
                "kashpointUser",
                JSON.stringify(userData)
            );


            /* =================================================
               SUCCESS
            ================================================= */

            registerBtn.disabled = true;

            registerBtn.textContent =
                "Account Created";


            successMessage.textContent =
                "Account created successfully! You can now login.";

            successMessage.classList.add("show");


            registerForm.reset();


            setTimeout(function () {

                window.location.href = "login.html";

            }, 1800);

        }
    );

}

const formInputs =
    document.querySelectorAll(
        ".register-form input"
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


console.log(
    "KashPoint registration page loaded successfully."
);