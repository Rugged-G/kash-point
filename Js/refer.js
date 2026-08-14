/* =====================================================
   KASHVICTOR - REFERRAL JAVASCRIPT
   FIREBASE VERSION
===================================================== */


import {
    auth,
    db
} from "./firebase.js";


import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";


import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


/* =====================================================
   GET ELEMENTS
===================================================== */

const totalReferrals =
    document.getElementById("totalReferrals");


const referralEarnings =
    document.getElementById("referralEarnings");


const referralCode =
    document.getElementById("referralCode");


const copyCode =
    document.getElementById("copyCode");


const shareCode =
    document.getElementById("shareCode");


const referralHistory =
    document.getElementById("referralHistory");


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
   DISPLAY REFERRAL DATA
===================================================== */

function displayReferralData(user) {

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
       REFERRAL EARNINGS
    ========================================== */

    /*
       Each successful referral earns ₦500.

       Example:

       2 referrals
       × ₦500
       = ₦1,000
    */

    const referralCount =
        Number(
            user.totalReferrals ?? 0
        );


    const referralReward =
        referralCount * 500;


    if (referralEarnings) {

        referralEarnings.textContent =
            formatMoney(
                referralReward
            );

    }


    /* =========================================
       REFERRAL CODE
    ========================================== */

    if (referralCode) {

        referralCode.textContent =
            user.referralCode ||
            "N/A";

    }

}


/* =====================================================
   LOAD USER
===================================================== */

onAuthStateChanged(
    auth,
    async function (firebaseUser) {

        /* =========================================
           NOT LOGGED IN
        ========================================== */

        if (!firebaseUser) {

            window.location.href =
                "login.html";

            return;

        }


        console.log(
            "Referral page user:",
            firebaseUser.uid
        );


        try {

            /* =====================================
               FIRESTORE USER DOCUMENT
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

                console.error(
                    "User document does not exist."
                );

                return;

            }


            const userData =
                userSnapshot.data();


            console.log(
                "Referral user data:",
                userData
            );


            /* =====================================
               DISPLAY DATA
            ====================================== */

            displayReferralData(
                userData
            );


        } catch (error) {

            console.error(
                "Unable to load referral data:",
                error
            );

        }

    }
);


/* =====================================================
   COPY REFERRAL CODE
===================================================== */

if (copyCode) {

    copyCode.addEventListener(
        "click",
        async function () {

            const code =
                referralCode
                    ? referralCode.textContent
                    : "";


            if (
                !code ||
                code === "N/A" ||
                code === "Loading..."
            ) {

                alert(
                    "Your referral code is not available yet."
                );

                return;

            }


            try {

                await navigator.clipboard.writeText(
                    code
                );


                copyCode.textContent =
                    "Copied!";


                setTimeout(
                    function () {

                        copyCode.textContent =
                            "Copy Code";

                    },
                    1500
                );


            } catch (error) {

                console.error(
                    "Copy code error:",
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
   SHARE REFERRAL LINK
===================================================== */

if (shareCode) {

    shareCode.addEventListener(
        "click",
        async function () {

            const code =
                referralCode
                    ? referralCode.textContent
                    : "";


            if (
                !code ||
                code === "N/A" ||
                code === "Loading..."
            ) {

                alert(
                    "Your referral code is not available yet."
                );

                return;

            }


            /* =========================================
               CREATE REGISTER LINK
            ========================================== */

            const registrationURL =
                window.location.origin +
                window.location.pathname
                    .replace(
                        "refer.html",
                        "register.html"
                    ) +
                "?ref=" +
                encodeURIComponent(
                    code
                );


            const shareText =
                "Join me on KashVictor and get ₦1,000 welcome bonus!\n\n" +
                "Use my referral link:\n" +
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

                    console.log(
                        "Share cancelled."
                    );

                }

            }


            /* =========================================
               CLIPBOARD FALLBACK
            ========================================== */

            else {

                try {

                    await navigator.clipboard.writeText(
                        shareText
                    );


                    shareCode.textContent =
                        "Copied!";


                    setTimeout(
                        function () {

                            shareCode.textContent =
                                "Share Link";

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
   FINISHED
===================================================== */

console.log(
    "KashVictor referral page loaded successfully."
);