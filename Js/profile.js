/* =====================================================
   KASHVICTOR - PROFILE JAVASCRIPT
   FIREBASE VERSION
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
   GET ELEMENTS
===================================================== */

const profileAvatar =
    document.getElementById("profileAvatar");


const profileName =
    document.getElementById("profileName");


const profileEmail =
    document.getElementById("profileEmail");


const fullName =
    document.getElementById("fullName");


const email =
    document.getElementById("email");


const phone =
    document.getElementById("phone");


const referralCode =
    document.getElementById("referralCode");


const accountId =
    document.getElementById("accountId");


const walletBalance =
    document.getElementById("walletBalance");


const totalEarnings =
    document.getElementById("totalEarnings");


const totalReferrals =
    document.getElementById("totalReferrals");


const tasksCompleted =
    document.getElementById("tasksCompleted");


const rewardPoints =
    document.getElementById("rewardPoints");


const totalWithdrawals =
    document.getElementById("totalWithdrawals");


const logoutBtn =
    document.getElementById("logoutBtn");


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
   DISPLAY PROFILE DATA
===================================================== */

function displayProfileData(
    user,
    firebaseUser
) {

    console.log(
        "Displaying profile data:",
        user
    );


    /* =========================================
       FULL NAME
    ========================================== */

    const name =
        user.fullname ||
        firebaseUser.displayName ||
        "User";


    if (profileName) {

        profileName.textContent =
            name;

    }


    if (fullName) {

        fullName.textContent =
            name;

    }


    /* =========================================
       AVATAR
    ========================================== */

    if (profileAvatar) {

        profileAvatar.textContent =
            name
                .charAt(0)
                .toUpperCase();

    }


    /* =========================================
       EMAIL
    ========================================== */

    const userEmail =
        user.email ||
        firebaseUser.email ||
        "N/A";


    if (profileEmail) {

        profileEmail.textContent =
            userEmail;

    }


    if (email) {

        email.textContent =
            userEmail;

    }


    /* =========================================
       PHONE
    ========================================== */

    if (phone) {

        phone.textContent =
            user.phone ||
            "Not provided";

    }


    /* =========================================
       REFERRAL CODE
    ========================================== */

    if (referralCode) {

        referralCode.textContent =
            user.referralCode ||
            "N/A";

    }


    /* =========================================
       ACCOUNT ID
    ========================================== */

    if (accountId) {

        accountId.textContent =
            user.uid ||
            firebaseUser.uid;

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

    if (totalEarnings) {

        totalEarnings.textContent =
            formatMoney(
                user.totalEarnings ?? 0
            );

    }


    /* =========================================
       TOTAL REFERRALS
    ========================================== */

    if (totalReferrals) {

        totalReferrals.textContent =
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
       TOTAL WITHDRAWALS
    ========================================== */

    if (totalWithdrawals) {

        totalWithdrawals.textContent =
            formatMoney(
                user.totalWithdrawals ?? 0
            );

    }


    console.log(
        "Profile data displayed successfully."
    );

}


/* =====================================================
   FIREBASE AUTH STATE
===================================================== */

onAuthStateChanged(
    auth,
    async function (firebaseUser) {

        console.log(
            "Profile Firebase Auth state:",
            firebaseUser
        );


        /* =========================================
           NOT LOGGED IN
        ========================================== */

        if (!firebaseUser) {

            window.location.href =
                "login.html";

            return;

        }


        console.log(
            "Logged-in Firebase UID:",
            firebaseUser.uid
        );


        try {

            /* =====================================
               GET USER DOCUMENT
            ====================================== */

            const userRef =
                doc(
                    db,
                    "users",
                    firebaseUser.uid
                );


            console.log(
                "Reading Firestore:",
                "users/" + firebaseUser.uid
            );


            const userSnapshot =
                await getDoc(
                    userRef
                );


            /* =====================================
               USER DOCUMENT DOES NOT EXIST
            ====================================== */

            if (
                !userSnapshot.exists()
            ) {

                console.error(
                    "User document does not exist."
                );


                if (profileName) {

                    profileName.textContent =
                        "Account not found";

                }


                return;

            }


            /* =====================================
               GET USER DATA
            ====================================== */

            const userData =
                userSnapshot.data();


            console.log(
                "Firestore profile data:",
                userData
            );


            /* =====================================
               DISPLAY
            ====================================== */

            displayProfileData(
                userData,
                firebaseUser
            );


        } catch (error) {

            console.error(
                "PROFILE FIRESTORE ERROR:",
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


            if (profileName) {

                profileName.textContent =
                    "Unable to load profile";

            }

        }

    }
);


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
   FINISHED
===================================================== */

console.log(
    "KashVictor Firebase profile page loaded successfully."
);