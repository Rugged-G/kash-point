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
    signInWithEmailAndPassword,
    sendPasswordResetEmail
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

            error.textContent =
                "";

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

            if (loginBtn) {

                loginBtn.disabled =
                    true;

                loginBtn.textContent =
                    "Logging in...";

            }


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


                    if (loginBtn) {

                        loginBtn.disabled =
                            false;

                        loginBtn.textContent =
                            "Login";

                    }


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

                    if (successMessage) {

                        successMessage.textContent =
                            "Admin login successful! Redirecting...";

                        successMessage.classList.add(
                            "show"
                        );

                    }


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

                if (successMessage) {

                    successMessage.textContent =
                        "Login successful! Redirecting...";

                    successMessage.classList.add(
                        "show"
                    );

                }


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

                else if (
                    error.code ===
                    "auth/network-request-failed"
                ) {

                    showError(
                        "emailError",
                        "Network error. Please check your internet connection."
                    );

                }

                else {

                    showError(
                        "emailError",
                        "Unable to login. Please check your email and password."
                    );

                }


                if (loginBtn) {

                    loginBtn.disabled =
                        false;

                    loginBtn.textContent =
                        "Login";

                }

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
        async function (event) {

            event.preventDefault();


            /* =========================================
               GET EMAIL
            ========================================== */

            const emailValue =
                email
                    ? email.value
                        .trim()
                        .toLowerCase()
                    : "";


            /* =========================================
               CHECK EMAIL
            ========================================== */

            if (!emailValue) {

                alert(
                    "Please enter your email address first."
                );

                if (email) {

                    email.focus();

                }

                return;

            }


            if (
                !isValidEmail(
                    emailValue
                )
            ) {

                showError(
                    "emailError",
                    "Please enter a valid email address."
                );

                if (email) {

                    email.focus();

                }

                return;

            }


            /* =========================================
               DISABLE FORGOT PASSWORD LINK
            ========================================== */

            forgotPassword.style.pointerEvents =
                "none";

            forgotPassword.style.opacity =
                "0.6";


            try {

                /* =====================================
                   SEND PASSWORD RESET EMAIL
                ====================================== */

                await sendPasswordResetEmail(
                    auth,
                    emailValue
                );


                alert(
                    "Password reset email sent successfully. Please check your email inbox and follow the instructions to create a new password."
                );


            } catch (error) {

                console.error(
                    "Password reset error:",
                    error
                );


                /* =====================================
                   FIREBASE ERROR HANDLING
                ====================================== */

                if (
                    error.code ===
                    "auth/user-not-found"
                ) {

                    showError(
                        "emailError",
                        "No account was found with this email address."
                    );

                }

                else if (
                    error.code ===
                    "auth/invalid-email"
                ) {

                    showError(
                        "emailError",
                        "Please enter a valid email address."
                    );

                }

                else if (
                    error.code ===
                    "auth/too-many-requests"
                ) {

                    alert(
                        "Too many password reset requests. Please wait a while and try again."
                    );

                }

                else if (
                    error.code ===
                    "auth/network-request-failed"
                ) {

                    alert(
                        "Network error. Please check your internet connection and try again."
                    );

                }

                else {

                    console.error(
                        "Password reset failed:",
                        error.message
                    );


                    alert(
                        "Unable to send password reset email. Please try again."
                    );

                }

            } finally {

                /* =====================================
                   ENABLE LINK AGAIN
                ====================================== */

                forgotPassword.style.pointerEvents =
                    "";

                forgotPassword.style.opacity =
                    "";

            }

        }
    );

}


/* =====================================================
   CONSOLE
===================================================== */

console.log(
    "KashPoint Firebase login loaded successfully."
);