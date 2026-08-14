/* =====================================================
   KASHVICTOR - DASHBOARD JAVASCRIPT
   FIREBASE VERSION
   FAST DISPLAY + REAL-TIME FIRESTORE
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
    onSnapshot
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
   FIRESTORE LISTENER
===================================================== */

let unsubscribeUser = null;



/* =====================================================
   CONSOLE
===================================================== */

console.log(
    "KashVictor fast dashboard started."
);



/* =====================================================
   FORMAT MONEY
===================================================== */

function formatMoney(amount) {

    const numericAmount =
        Number(amount ?? 0);


    return "₦" +
        numericAmount.toLocaleString(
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

    console.log(
        "Displaying dashboard data:",
        user
    );


    /* =========================================
       FULL NAME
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
            (
                user.fullname ||
                "U"
            )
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
                user.walletBalance ?? 0
            );

    }



    /* =========================================
       TOTAL EARNINGS
    ========================================== */

    if (earnings) {

        earnings.textContent =
            formatMoney(
                user.totalEarnings ?? 0
            );

    }



    /* =========================================
       TOTAL REFERRALS
    ========================================== */

    if (referrals) {

        referrals.textContent =
            String(
                user.totalReferrals ?? 0
            );

    }



    /* =========================================
       TASKS COMPLETED
    ========================================== */

    if (tasksCompleted) {

        tasksCompleted.textContent =
            String(
                user.tasksCompleted ?? 0
            );

    }



    /* =========================================
       REWARD POINTS
    ========================================== */

    if (rewardPoints) {

        rewardPoints.textContent =
            String(
                user.rewardPoints ?? 0
            );

    }



    /* =========================================
       REFERRAL CODE
    ========================================== */

    if (referralCode) {

        referralCode.textContent =
            user.referralCode || "N/A";

    }



    console.log(
        "Dashboard data displayed."
    );

}



/* =====================================================
   CACHE USER DATA
===================================================== */

function saveUserCache(
    uid,
    user
) {

    try {

        localStorage.setItem(
            "kashvictor_user_" + uid,
            JSON.stringify(user)
        );


        console.log(
            "Dashboard data cached."
        );

    } catch (error) {

        console.warn(
            "Unable to cache dashboard data:",
            error
        );

    }

}



/* =====================================================
   LOAD CACHED USER DATA
===================================================== */

function loadUserCache(uid) {

    try {

        const cachedData =
            localStorage.getItem(
                "kashvictor_user_" + uid
            );


        if (!cachedData) {

            console.log(
                "No cached dashboard data found."
            );

            return null;

        }


        const user =
            JSON.parse(
                cachedData
            );


        console.log(
            "Cached dashboard data found:",
            user
        );


        return user;


    } catch (error) {

        console.warn(
            "Unable to read dashboard cache:",
            error
        );


        return null;

    }

}



/* =====================================================
   FIREBASE AUTH STATE
===================================================== */

onAuthStateChanged(
    auth,
    function (firebaseUser) {

        console.log(
            "Firebase Auth state:",
            firebaseUser
        );



        /* =============================================
           USER NOT LOGGED IN
        ============================================== */

        if (!firebaseUser) {

            console.log(
                "No Firebase user found."
            );


            if (unsubscribeUser) {

                unsubscribeUser();

                unsubscribeUser =
                    null;

            }


            window.location.href =
                "login.html";


            return;

        }



        /* =============================================
           USER IS LOGGED IN
        ============================================== */

        console.log(
            "Logged-in Firebase UID:",
            firebaseUser.uid
        );


        console.log(
            "Logged-in Firebase email:",
            firebaseUser.email
        );



        /* =============================================
           DISPLAY CACHED DATA IMMEDIATELY
        ============================================== */

        const cachedUser =
            loadUserCache(
                firebaseUser.uid
            );


        if (cachedUser) {

            displayUserData(
                cachedUser
            );

        }



        /* =============================================
           STOP PREVIOUS LISTENER
        ============================================== */

        if (unsubscribeUser) {

            unsubscribeUser();

            unsubscribeUser =
                null;

        }



        /* =============================================
           FIRESTORE USER DOCUMENT
        ============================================== */

        const userRef =
            doc(
                db,
                "users",
                firebaseUser.uid
            );


        console.log(
            "Starting real-time listener:",
            "users/" + firebaseUser.uid
        );



        /* =============================================
           REAL-TIME FIRESTORE LISTENER
        ============================================== */

        unsubscribeUser =
            onSnapshot(

                userRef,


                function (userSnapshot) {

                    console.log(
                        "Firestore dashboard update received."
                    );



                    /* =================================
                       USER DOCUMENT DOES NOT EXIST
                    ================================== */

                    if (
                        !userSnapshot.exists()
                    ) {

                        console.error(
                            "Firestore user document does not exist:",
                            "users/" + firebaseUser.uid
                        );


                        if (userName) {

                            userName.textContent =
                                "Account not found";

                        }


                        if (walletBalance) {

                            walletBalance.textContent =
                                "₦0.00";

                        }


                        if (referralCode) {

                            referralCode.textContent =
                                "N/A";

                        }


                        return;

                    }



                    /* =================================
                       GET FRESH DATA
                    ================================== */

                    const userData =
                        userSnapshot.data();


                    console.log(
                        "Fresh Firestore user data:",
                        userData
                    );



                    /* =================================
                       DISPLAY FRESH DATA
                    ================================== */

                    displayUserData(
                        userData
                    );



                    /* =================================
                       UPDATE CACHE
                    ================================== */

                    saveUserCache(
                        firebaseUser.uid,
                        userData
                    );

                },


                function (error) {

                    console.error(
                        "REAL-TIME FIRESTORE ERROR:",
                        error
                    );


                    console.error(
                        "Error code:",
                        error.code
                    );


                    console.error(
                        "Error message:",
                        error.message
                    );


                    /*
                       IMPORTANT:

                       We DON'T erase the cached
                       dashboard if Firebase temporarily
                       fails.

                       The customer can still see their
                       last known information.
                    */

                    if (!cachedUser) {

                        if (userName) {

                            userName.textContent =
                                "Unable to load";

                        }


                        if (walletBalance) {

                            walletBalance.textContent =
                                "₦0.00";

                        }

                    }

                }

            );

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


            if (
                !code ||
                code === "N/A"
            ) {

                alert(
                    "Referral code is not available."
                );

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

                console.error(
                    "Copy referral error:",
                    error
                );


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


            if (
                !code ||
                code === "N/A"
            ) {

                alert(
                    "Your referral code is not available."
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
                encodeURIComponent(
                    code
                );



            const shareText =
                "Join me on KashVictor and get ₦1,000 welcome bonus!\n\n" +
                registrationURL;



            /* =========================================
               NATIVE SHARE
            ========================================== */

            if (
                navigator.share
            ) {

                try {

                    await navigator.share({

                        title:
                            "Join KashVictor",

                        text:
                            shareText

                    });

                } catch (error) {

                    /*
                       User cancelled the
                       share window.
                    */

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

                    console.error(
                        "Share error:",
                        error
                    );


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

                /* =====================================
                   STOP FIRESTORE LISTENER
                ====================================== */

                if (unsubscribeUser) {

                    unsubscribeUser();

                    unsubscribeUser =
                        null;

                }


                /* =====================================
                   SIGN OUT
                ====================================== */

                await signOut(
                    auth
                );


                /* =====================================
                   REDIRECT
                ====================================== */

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
   FINISHED
===================================================== */

console.log(
    "KashVictor fast dashboard loaded completely."
);