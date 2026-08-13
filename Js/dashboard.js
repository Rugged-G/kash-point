/* =====================================================
   KASHPOINT - DASHBOARD JAVASCRIPT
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
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";


import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


/* =====================================================
   GET DASHBOARD ELEMENTS
===================================================== */

const userName =
    document.getElementById("userName");


const userAvatar =
    document.getElementById("userAvatar");


const walletBalance =
    document.getElementById("walletBalance");


const earnings =
    document.getElementById("earnings");


const referrals =
    document.getElementById("referrals");


const tasksCompleted =
    document.getElementById("tasksCompleted");


const rewardPoints =
    document.getElementById("rewardPoints");


const referralCode =
    document.getElementById("referralCode");


const copyReferral =
    document.getElementById("copyReferral");


const shareBtn =
    document.getElementById("shareBtn");


const logoutBtn =
    document.getElementById("logoutBtn");


/* =====================================================
   FORMAT MONEY
===================================================== */

function formatMoney(amount) {

    return "₦" +
        Number(amount || 0).toLocaleString(
            "en-NG",
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }
        );

}


/* =====================================================
   DISPLAY USER DATA
===================================================== */

function displayUserData(user) {

    /* =========================================
       NAME
    ========================================== */

    if (userName) {

        userName.textContent =
            user.fullname || "User";

    }


    /* =========================================
       AVATAR
    ========================================== */

    if (userAvatar) {

        const firstLetter =
            (user.fullname || "U")
                .charAt(0)
                .toUpperCase();


        userAvatar.textContent =
            firstLetter;

    }


    /* =========================================
       WALLET BALANCE
    ========================================== */

    if (walletBalance) {

        walletBalance.textContent =
            formatMoney(
                user.walletBalance || 1000
            );

    }


    /* =========================================
       TOTAL EARNINGS
    ========================================== */

    if (earnings) {

        earnings.textContent =
            formatMoney(
                user.totalEarnings
            );

    }


    /* =========================================
       TOTAL REFERRALS
    ========================================== */

    if (referrals) {

        referrals.textContent =
            user.totalReferrals || 0;

    }


    /* =========================================
       TASKS COMPLETED
    ========================================== */

    if (tasksCompleted) {

        tasksCompleted.textContent =
            user.tasksCompleted || 0;

    }


    /* =========================================
       REWARD POINTS
    ========================================== */

    if (rewardPoints) {

        rewardPoints.textContent =
            user.rewardPoints || 0;

    }


    /* =========================================
       REFERRAL CODE
    ========================================== */

    if (referralCode) {

        referralCode.textContent =
            user.referralCode || "N/A";

    }

}


/* =====================================================
   CHECK FIREBASE LOGIN
===================================================== */

onAuthStateChanged(
    auth,
    async function (firebaseUser) {

        /* =============================================
           USER IS NOT LOGGED IN
        ============================================== */

        if (!firebaseUser) {

            window.location.href =
                "login.html";

            return;

        }


        console.log(
            "Firebase user logged in:",
            firebaseUser.uid
        );


        try {

            /* =========================================
               GET USER DOCUMENT
            ========================================== */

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


            /* =========================================
               USER DOCUMENT DOES NOT EXIST
            ========================================== */

            if (
                !userSnapshot.exists()
            ) {

                console.error(
                    "User document was not found in Firestore."
                );


                await signOut(auth);


                window.location.href =
                    "login.html";


                return;

            }


            /* =========================================
               GET USER DATA
            ========================================== */

            const user =
                userSnapshot.data();


            console.log(
                "User data:",
                user
            );


            /* =========================================
               DISPLAY USER
            ========================================== */

            displayUserData(
                user
            );


        } catch (error) {

            console.error(
                "Unable to load dashboard:",
                error
            );


            alert(
                "Unable to load your account information. Please try again."
            );

        }

    }
);


/* =====================================================
   COPY REFERRAL CODE
===================================================== */

if (copyReferral) {

    copyReferral.addEventListener(
        "click",
        async function () {

            const code =
                referralCode
                    ? referralCode.textContent
                    : "";


            if (!code || code === "N/A") {

                return;

            }


            try {

                await navigator.clipboard.writeText(
                    code
                );


                copyReferral.textContent =
                    "Copied!";


                setTimeout(
                    function () {

                        copyReferral.textContent =
                            "Copy Code";

                    },
                    1500
                );


            } catch (error) {

                alert(
                    "Your referral code is: " +
                    code
                );

            }

        }
    );

}


/* =====================================================
   SHARE REFERRAL CODE
===================================================== */

if (shareBtn) {

    shareBtn.addEventListener(
        "click",
        async function () {


            const code =
                referralCode
                    ? referralCode.textContent
                    : "";


            if (!code || code === "N/A") {

                alert(
                    "Your referral code is not available yet."
                );

                return;

            }


            /* =========================================
               CREATE REGISTRATION LINK
            ========================================== */

            const registrationURL =
                window.location.origin +
                window.location.pathname
                    .replace(
                        "dashboard.html",
                        "register.html"
                    ) +
                "?ref=" +
                encodeURIComponent(code);


            const shareText =
                "Join me on KashPoint and get ₦1,000 welcome bonus! Use my referral link:\n\n" +
                registrationURL;


            /* =========================================
               NATIVE SHARE
            ========================================== */

            if (navigator.share) {

                try {

                    await navigator.share({

                        title:
                            "Join KashPoint",

                        text:
                            shareText

                    });


                } catch (error) {

                    console.log(
                        "Share cancelled."
                    );

                }

            }


            /* =========================================
               FALLBACK
            ========================================== */

            else {

                try {

                    await navigator.clipboard.writeText(
                        shareText
                    );


                    shareBtn.textContent =
                        "Copied!";


                    setTimeout(
                        function () {

                            shareBtn.textContent =
                                "Share Code";

                        },
                        1500
                    );


                } catch (error) {

                    alert(
                        shareText
                    );

                }

            }

        }
    );

}


/* =====================================================
   LOGOUT
===================================================== */

if (logoutBtn) {

    logoutBtn.addEventListener(
        "click",
        async function () {


            const confirmLogout =
                confirm(
                    "Are you sure you want to logout?"
                );


            if (!confirmLogout) {

                return;

            }


            try {

                await signOut(
                    auth
                );


                window.location.href =
                    "login.html";


            } catch (error) {

                console.error(
                    "Logout error:",
                    error
                );


                alert(
                    "Unable to logout. Please try again."
                );

            }

        }
    );

}


/* =====================================================
   CONSOLE
===================================================== */

console.log(
    "KashPoint Firebase dashboard loaded successfully."
);