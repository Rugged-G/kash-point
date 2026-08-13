/* =====================================================
   KASHPOINT - LOGIN JAVASCRIPT
   FIREBASE VERSION
===================================================== */


/* =====================================================
   FIREBASE IMPORTS
===================================================== */

import {
    auth,
    db
} from "./firebase.js";


import {
    signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";


import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


/* =====================================================
   ADMIN UID
===================================================== */

const ADMIN_UID =
    "JCgCx1vg8EM1BitWbrUH65CJvS02";


/* =====================================================
   GET FORM ELEMENTS
===================================================== */

const loginForm =
    document.getElementById("loginForm");


const email =
    document.getElementById("email");


const password =
    document.getElementById("password");


const loginBtn =
    document.getElementById("loginBtn");


const successMessage =
    document.getElementById("successMessage");


const passwordToggle =
    document.getElementById("passwordToggle");


/* =====================================================
   PASSWORD TOGGLE
===================================================== */

if (passwordToggle) {

    passwordToggle.addEventListener(
        "click",
        function () {

            if (
                password.type === "password"
            ) {

                password.type = "text";

                passwordToggle.textContent =
                    "Hide";

                passwordToggle.setAttribute(
                    "aria-label",
                    "Hide password"
                );

            } else {

                password.type = "password";

                passwordToggle.textContent =
                    "Show";

                passwordToggle.setAttribute(
                    "aria-label",
                    "Show password"
                );

            }

        }
    );

}


/* =====================================================
   EMAIL VALIDATION
===================================================== */

function isValidEmail(emailValue) {

    const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    return emailPattern.test(
        emailValue
    );

}


/* =====================================================
   SHOW ERROR
===================================================== */

function showError(
    elementId,
    message
) {

    const errorElement =
        document.getElementById(
            elementId
        );

    if (errorElement) {

        errorElement.textContent =
            message;

    }

}


/* =====================================================
   CLEAR ERRORS
===================================================== */

function clearErrors() {

    const errors =
        document.querySelectorAll(
            ".error-message"
        );

    errors.forEach(
        function (error) {

            error.textContent = "";

        }
    );

}


/* =====================================================
   LOGIN
===================================================== */

if (loginForm) {

    loginForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();

            clearErrors();


            /* =========================================
               GET VALUES
            ========================================== */

            const emailValue =
                email.value
                    .trim()
                    .toLowerCase();


            const passwordValue =
                password.value;


            /* =========================================
               VALIDATION
            ========================================== */

            let valid = true;


            if (
                !isValidEmail(
                    emailValue
                )
            ) {

                showError(
                    "emailError",
                    "Please enter a valid email address."
                );

                valid = false;

            }


            if (
                passwordValue.length === 0
            ) {

                showError(
                    "passwordError",
                    "Please enter your password."
                );

                valid = false;

            }


            if (!valid) {

                return;

            }


            /* =========================================
               DISABLE BUTTON
            ========================================== */

            loginBtn.disabled =
                true;

            loginBtn.textContent =
                "Logging in...";


            try {

                /* =====================================
                   FIREBASE LOGIN
                ====================================== */

                const userCredential =
                    await signInWithEmailAndPassword(
                        auth,
                        emailValue,
                        passwordValue
                    );


                const firebaseUser =
                    userCredential.user;


                console.log(
                    "Firebase login successful:",
                    firebaseUser.uid
                );


                /* =====================================
                   CHECK USER DOCUMENT
                ====================================== */

                const userRef =
                    doc(
                        db,
                        "users",
                        firebaseUser.uid
                    );


                const userSnapshot =
                    await getDoc(
                        userRef
                    );


                if (
                    !userSnapshot.exists()
                ) {

                    showError(
                        "emailError",
                        "Your account information could not be found."
                    );


                    loginBtn.disabled =
                        false;

                    loginBtn.textContent =
                        "Login";

                    return;

                }


                /* =====================================
                   SAVE SESSION
                ====================================== */

                localStorage.setItem(
                    "kashpointLoggedIn",
                    "true"
                );


                localStorage.setItem(
                    "kashpointUserId",
                    firebaseUser.uid
                );


                /* =====================================
                   ADMIN LOGIN
                ====================================== */

                if (
                    firebaseUser.uid === ADMIN_UID
                ) {

                    successMessage.textContent =
                        "Admin login successful! Redirecting...";

                    successMessage.classList.add(
                        "show"
                    );


                    setTimeout(
                        function () {

                            window.location.href =
                                "admin.html";

                        },
                        800
                    );


                    return;

                }


                /* =====================================
                   CUSTOMER LOGIN
                ====================================== */

                successMessage.textContent =
                    "Login successful! Redirecting...";


                successMessage.classList.add(
                    "show"
                );


                setTimeout(
                    function () {

                        window.location.href =
                            "dashboard.html";

                    },
                    800
                );


            } catch (error) {

                console.error(
                    "Firebase login error:",
                    error
                );


                /* =====================================
                   ERROR MESSAGES
                ====================================== */

                if (
                    error.code ===
                    "auth/invalid-credential"
                ) {

                    showError(
                        "emailError",
                        "Incorrect email or password."
                    );

                }

                else if (
                    error.code ===
                    "auth/user-not-found"
                ) {

                    showError(
                        "emailError",
                        "No account was found with this email."
                    );

                }

                else if (
                    error.code ===
                    "auth/wrong-password"
                ) {

                    showError(
                        "passwordError",
                        "Incorrect password."
                    );

                }

                else if (
                    error.code ===
                    "auth/too-many-requests"
                ) {

                    showError(
                        "emailError",
                        "Too many login attempts. Please try again later."
                    );

                }

                else {

                    showError(
                        "emailError",
                        "Unable to login. Please check your Firebase connection."
                    );

                }


                loginBtn.disabled =
                    false;

                loginBtn.textContent =
                    "Login";

            }

        }
    );

}


/* =====================================================
   CLEAR ERRORS WHEN TYPING
===================================================== */

const formInputs =
    document.querySelectorAll(
        ".login-form input"
    );


formInputs.forEach(
    function (input) {

        input.addEventListener(
            "input",
            function () {

                const errorId =
                    input.id +
                    "Error";


                const errorElement =
                    document.getElementById(
                        errorId
                    );


                if (errorElement) {

                    errorElement.textContent =
                        "";

                }

            }
        );

    }
);


/* =====================================================
   FORGOT PASSWORD
===================================================== */

const forgotPassword =
    document.getElementById(
        "forgotPassword"
    );


if (forgotPassword) {

    forgotPassword.addEventListener(
        "click",
        function (event) {

            event.preventDefault();

            alert(
                "Password recovery will be added soon."
            );

        }
    );

}


/* =====================================================
   CONSOLE
===================================================== */

console.log(
    "KashPoint Firebase login loaded successfully."
);