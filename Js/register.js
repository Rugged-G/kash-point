/* =====================================================
   KASHVICTOR - REGISTER JAVASCRIPT
   FIREBASE + REFERRAL BONUS
===================================================== */

import {
    auth,
    db
} from "./firebase.js";

import {
    createUserWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

import {
    collection,
    query,
    where,
    getDocs,
    doc,
    setDoc,
    updateDoc,
    increment,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


/* =====================================================
   GET ELEMENTS
===================================================== */

const registerForm =
    document.getElementById("registerForm");

const fullname =
    document.getElementById("fullname");

const email =
    document.getElementById("email");

const phone =
    document.getElementById("phone");

const password =
    document.getElementById("password");

const confirmPassword =
    document.getElementById("confirmPassword");

const terms =
    document.getElementById("terms");

const registerBtn =
    document.getElementById("registerBtn");

const successMessage =
    document.getElementById("successMessage");

const referralInput =
    document.getElementById("referral");

const passwordToggle =
    document.getElementById("passwordToggle");

const confirmPasswordToggle =
    document.getElementById("confirmPasswordToggle");


/* =====================================================
   PASSWORD TOGGLE
===================================================== */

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

    passwordToggle.addEventListener(
        "click",
        function () {

            togglePassword(
                password,
                passwordToggle
            );

        }
    );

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
   ERROR FUNCTIONS
===================================================== */

function showError(
    elementId,
    message
) {

    const errorElement =
        document.getElementById(elementId);

    if (errorElement) {

        errorElement.textContent =
            message;

    }

}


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
   VALIDATION
===================================================== */

function isValidEmail(emailValue) {

    const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    return emailPattern.test(
        emailValue
    );

}


function isValidPhone(phoneValue) {

    const phonePattern =
        /^[0-9+\-\s]{10,15}$/;

    return phonePattern.test(
        phoneValue
    );

}


/* =====================================================
   GENERATE REFERRAL CODE
===================================================== */

function generateReferralCode() {

    return "KV" +
        Math.random()
            .toString(36)
            .substring(2, 8)
            .toUpperCase();

}


/* =====================================================
   GET REFERRAL CODE FROM URL
===================================================== */

function getReferralFromURL() {

    const params =
        new URLSearchParams(
            window.location.search
        );

    return (
        params.get("ref") || ""
    )
        .trim()
        .toUpperCase();

}


/* =====================================================
   AUTO-FILL REFERRAL CODE
===================================================== */

const urlReferral =
    getReferralFromURL();


if (
    referralInput &&
    urlReferral
) {

    referralInput.value =
        urlReferral;

}


/* =====================================================
   REGISTRATION
===================================================== */

if (registerForm) {

    registerForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();

            clearErrors();


            /* =========================================
               GET FORM VALUES
            ========================================== */

            const fullnameValue =
                fullname
                    ? fullname.value.trim()
                    : "";

            const emailValue =
                email
                    ? email.value
                        .trim()
                        .toLowerCase()
                    : "";

            const phoneValue =
                phone
                    ? phone.value.trim()
                    : "";

            const passwordValue =
                password
                    ? password.value
                    : "";

            const confirmPasswordValue =
                confirmPassword
                    ? confirmPassword.value
                    : "";

            const referralValue =
                referralInput
                    ? referralInput.value
                        .trim()
                        .toUpperCase()
                    : "";


            let valid = true;


            /* =========================================
               FULL NAME
            ========================================== */

            if (
                fullnameValue.length < 3
            ) {

                showError(
                    "fullnameError",
                    "Please enter your full name."
                );

                valid = false;

            }


            /* =========================================
               EMAIL
            ========================================== */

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


            /* =========================================
               PHONE
            ========================================== */

            if (
                !isValidPhone(
                    phoneValue
                )
            ) {

                showError(
                    "phoneError",
                    "Please enter a valid phone number."
                );

                valid = false;

            }


            /* =========================================
               PASSWORD
            ========================================== */

            if (
                passwordValue.length < 8
            ) {

                showError(
                    "passwordError",
                    "Password must contain at least 8 characters."
                );

                valid = false;

            }


            /* =========================================
               CONFIRM PASSWORD
            ========================================== */

            if (
                confirmPasswordValue !==
                passwordValue
            ) {

                showError(
                    "confirmPasswordError",
                    "Passwords do not match."
                );

                valid = false;

            }


            /* =========================================
               TERMS
            ========================================== */

            if (
                !terms ||
                !terms.checked
            ) {

                showError(
                    "termsError",
                    "Please accept the Terms & Conditions."
                );

                valid = false;

            }


            if (!valid) {

                return;

            }


            /* =========================================
               BUTTON
            ========================================== */

            if (registerBtn) {

                registerBtn.disabled =
                    true;

                registerBtn.textContent =
                    "Creating account...";

            }


            try {

                /* =====================================
                   FIND REFERRER
                ====================================== */

                let referrerUser = null;


                if (referralValue) {

                    const referralQuery =
                        query(
                            collection(
                                db,
                                "users"
                            ),
                            where(
                                "referralCode",
                                "==",
                                referralValue
                            )
                        );


                    const referralSnapshot =
                        await getDocs(
                            referralQuery
                        );


                    /* =================================
                       REFERRAL CODE DOES NOT EXIST
                    ================================= */

                    if (
                        referralSnapshot.empty
                    ) {

                        showError(
                            "referralError",
                            "Referral code does not exist."
                        );

                        if (registerBtn) {

                            registerBtn.disabled =
                                false;

                            registerBtn.textContent =
                                "Create Account";

                        }

                        return;

                    }


                    referrerUser =
                        referralSnapshot.docs[0];

                }


                /* =====================================
                   CREATE FIREBASE AUTH ACCOUNT
                ====================================== */

                const userCredential =
                    await createUserWithEmailAndPassword(
                        auth,
                        emailValue,
                        passwordValue
                    );


                const firebaseUser =
                    userCredential.user;


                const userId =
                    firebaseUser.uid;


                /* =====================================
                   PREVENT SELF REFERRAL
                ====================================== */

                if (
                    referrerUser &&
                    referrerUser.id === userId
                ) {

                    console.warn(
                        "Self referral detected."
                    );

                    referrerUser = null;

                }


                /* =====================================
                   GENERATE NEW USER REFERRAL CODE
                ====================================== */

                const newReferralCode =
                    generateReferralCode();


                /* =====================================
                   STARTING BALANCE
                ====================================== */

                let startingBalance = 0;


                /*
                   A NEW USER WHO REGISTERS WITH
                   A VALID REFERRAL CODE GETS:

                   ₦1,000 WELCOME BONUS
                */

                if (referrerUser) {

                    startingBalance =
                        1000;

                }


                /* =====================================
                   CREATE USER DATA
                ====================================== */

                const userData = {

                    uid:
                        userId,

                    fullname:
                        fullnameValue,

                    email:
                        emailValue,

                    phone:
                        phoneValue,

                    referral:
                        referralValue,

                    referralCode:
                        newReferralCode,

                    walletBalance:
                        startingBalance,

                    totalEarnings:
                        startingBalance,

                    totalReferrals:
                        0,

                    tasksCompleted:
                        0,

                    rewardPoints:
                        0,

                    createdAt:
                        serverTimestamp()

                };


                /* =====================================
                   CREATE USER DOCUMENT
                ====================================== */

                await setDoc(
                    doc(
                        db,
                        "users",
                        userId
                    ),
                    userData
                );


                /* =====================================
                   GIVE REFERRER ₦500
                ====================================== */

                if (referrerUser) {

                    const referrerId =
                        referrerUser.id;


                    await updateDoc(
                        doc(
                            db,
                            "users",
                            referrerId
                        ),
                        {

                            walletBalance:
                                increment(500),

                            totalEarnings:
                                increment(500),

                            totalReferrals:
                                increment(1)

                        }
                    );


                    console.log(
                        "Referral bonuses processed successfully.",
                        {
                            newUser:
                                userId,

                            referrer:
                                referrerId,

                            newUserBonus:
                                1000,

                            referrerBonus:
                                500

                        }
                    );

                }


                /* =====================================
                   SUCCESS MESSAGE
                ====================================== */

                if (registerBtn) {

                    registerBtn.textContent =
                        "Account Created";

                }


                if (successMessage) {

                    if (referrerUser) {

                        successMessage.textContent =
                            "Account created! ₦1,000 welcome bonus added to your wallet.";

                    } else {

                        successMessage.textContent =
                            "Account created successfully!";

                    }


                    successMessage.classList.add(
                        "show"
                    );

                }


                /* =====================================
                   CLEAR FORM
                ====================================== */

                registerForm.reset();


                /* =====================================
                   REDIRECT TO LOGIN
                ====================================== */

                setTimeout(
                    function () {

                        window.location.href =
                            "login.html";

                    },
                    1800
                );


            } catch (error) {

                console.error(
                    "Firebase registration error:",
                    error
                );


                /* =====================================
                   FIREBASE AUTH ERRORS
                ====================================== */

                if (
                    error.code ===
                    "auth/email-already-in-use"
                ) {

                    showError(
                        "emailError",
                        "An account with this email already exists."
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
                    "auth/weak-password"
                ) {

                    showError(
                        "passwordError",
                        "Password must contain at least 8 characters."
                    );

                }

                else if (
                    error.code ===
                    "permission-denied"
                ) {

                    alert(
                        "Registration was blocked by Firebase permissions. Please check your Firestore rules."
                    );

                }

                else {

                    alert(
                        "Registration failed. Please check your internet connection and try again."
                    );

                }


                /* =====================================
                   RESTORE BUTTON
                ====================================== */

                if (registerBtn) {

                    registerBtn.disabled =
                        false;

                    registerBtn.textContent =
                        "Create Account";

                }

            }

        }
    );

}


/* =====================================================
   CLEAR ERRORS WHILE TYPING
===================================================== */

const formInputs =
    document.querySelectorAll(
        ".register-form input"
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
   CONSOLE
===================================================== */

console.log(
    "KashVictor Firebase registration loaded successfully."
);