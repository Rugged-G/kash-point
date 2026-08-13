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
    document.getElementById(
        "confirmPasswordToggle"
    );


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

function isValidEmail(
    emailValue
) {

    const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


    return emailPattern.test(
        emailValue
    );

}

function isValidPhone(
    phoneValue
) {

    const phonePattern =
        /^[0-9+\-\s]{10,15}$/;


    return phonePattern.test(
        phoneValue
    );

}

function generateReferralCode() {

    return "KP" +

        Math.random()
            .toString(36)
            .substring(2, 8)
            .toUpperCase();

}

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

const urlReferral =
    getReferralFromURL();


if (
    referralInput &&
    urlReferral
) {

    referralInput.value =
        urlReferral;

}

if (registerForm) {

    registerForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            clearErrors();

            const fullnameValue =
                fullname.value.trim();


            const emailValue =
                email.value
                    .trim()
                    .toLowerCase();


            const phoneValue =
                phone.value.trim();


            const passwordValue =
                password.value;


            const confirmPasswordValue =
                confirmPassword.value;


            const referralValue =
                referralInput
                    ? referralInput.value
                        .trim()
                        .toUpperCase()
                    : "";


            let valid = true;

            if (
                fullnameValue.length < 3
            ) {

                showError(
                    "fullnameError",
                    "Please enter your full name."
                );

                valid = false;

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

                valid = false;

            }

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

            if (
                passwordValue.length < 8
            ) {

                showError(
                    "passwordError",
                    "Password must contain at least 8 characters."
                );

                valid = false;

            }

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

            if (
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

            registerBtn.disabled =
                true;


            registerBtn.textContent =
                "Creating account...";


            try {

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


                    if (
                        !referralSnapshot.empty
                    ) {

                        referrerUser =
                            referralSnapshot
                                .docs[0];

                    } else {

                        showError(
                            "referralError",
                            "Referral code does not exist."
                        );


                        registerBtn.disabled =
                            false;


                        registerBtn.textContent =
                            "Create Account";


                        return;

                    }

                }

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

                const referralCode =
                    generateReferralCode();

                const userData = {

                    uid: userId,

                    fullname:
                        fullnameValue,

                    email:
                        emailValue,

                    phone:
                        phoneValue,

                    referral:
                        referralValue,

                    referralCode:
                        referralCode,

                    walletBalance:
                        1000,

                    totalEarnings:
                        1000,

                    totalReferrals:
                        0,

                    tasksCompleted:
                        0,

                    rewardPoints:
                        0,

                    createdAt:
                        serverTimestamp()

                };

                await setDoc(
                    doc(
                        db,
                        "users",
                        userId
                    ),
                    userData
                );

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

                }

                registerBtn.textContent =
                    "Account Created";


                successMessage.textContent =
                    "Account created successfully! You can now login.";


                successMessage.classList.add(
                    "show"
                );


                registerForm.reset();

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
                        "Password must contain at least 6 characters."
                    );

                }

                else {

                    alert(
                        "Registration failed. Please check your internet connection and try again."
                    );

                }


                registerBtn.disabled =
                    false;


                registerBtn.textContent =
                    "Create Account";

            }

        }
    );

}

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

console.log(
    "KashPoint Firebase registration loaded successfully."
);