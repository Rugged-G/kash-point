/* =====================================================
   KASHPOINT - DASHBOARD JAVASCRIPT
===================================================== */


/* =====================================================
   CHECK LOGIN
===================================================== */

const loggedIn =
    localStorage.getItem("kashpointLoggedIn");


if (loggedIn !== "true") {

    window.location.href = "login.html";

}


/* =====================================================
   GET SAVED USER
===================================================== */

const savedUser =
    localStorage.getItem("kashpointUser");


if (!savedUser) {

    localStorage.removeItem("kashpointLoggedIn");

    window.location.href = "login.html";

}


/* =====================================================
   CONVERT USER DATA
===================================================== */

let user;

try {

    user = JSON.parse(savedUser);

} catch (error) {

    console.error(
        "Unable to read user information."
    );

    localStorage.removeItem("kashpointUser");

    localStorage.removeItem("kashpointLoggedIn");

    window.location.href = "login.html";

}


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
   MAKE SURE NUMERIC VALUES EXIST
===================================================== */

if (typeof user.walletBalance !== "number") {

    user.walletBalance = 1000;

}


if (typeof user.totalEarnings !== "number") {

    user.totalEarnings = 1000;

}


if (typeof user.totalReferrals !== "number") {

    user.totalReferrals = 0;

}


if (typeof user.tasksCompleted !== "number") {

    user.tasksCompleted = 0;

}


if (typeof user.rewardPoints !== "number") {

    user.rewardPoints = 0;

}


/* =====================================================
   GENERATE REFERRAL CODE IF MISSING
===================================================== */

if (!user.referralCode) {

    user.referralCode =
        "KP" +
        Math.random()
            .toString(36)
            .substring(2, 8)
            .toUpperCase();

}


/* =====================================================
   SAVE UPDATED USER
===================================================== */

function saveUser() {

    localStorage.setItem(
        "kashpointUser",
        JSON.stringify(user)
    );

}


/* =====================================================
   FORMAT MONEY
===================================================== */

function formatMoney(amount) {

    return "₦" +
        Number(amount).toLocaleString(
            "en-NG",
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }
        );

}


/* =====================================================
   DISPLAY USER INFORMATION
===================================================== */

if (userName) {

    userName.textContent =
        user.fullname || "User";

}


if (userAvatar) {

    const firstLetter =
        (user.fullname || "U")
            .charAt(0)
            .toUpperCase();

    userAvatar.textContent =
        firstLetter;

}


/* =====================================================
   DISPLAY WALLET
===================================================== */

if (walletBalance) {

    walletBalance.textContent =
        formatMoney(user.walletBalance);

}


/* =====================================================
   DISPLAY EARNINGS
===================================================== */

if (earnings) {

    earnings.textContent =
        formatMoney(user.totalEarnings);

}


/* =====================================================
   DISPLAY REFERRALS
===================================================== */

if (referrals) {

    referrals.textContent =
        user.totalReferrals;

}


/* =====================================================
   DISPLAY TASKS
===================================================== */

if (tasksCompleted) {

    tasksCompleted.textContent =
        user.tasksCompleted;

}


/* =====================================================
   DISPLAY REWARD POINTS
===================================================== */

if (rewardPoints) {

    rewardPoints.textContent =
        user.rewardPoints;

}


/* =====================================================
   DISPLAY REFERRAL CODE
===================================================== */

if (referralCode) {

    referralCode.textContent =
        user.referralCode;

}


/* =====================================================
   SAVE ANY UPDATES
===================================================== */

saveUser();


/* =====================================================
   COPY REFERRAL CODE
===================================================== */

if (copyReferral) {

    copyReferral.addEventListener(
        "click",
        async function () {

            try {

                await navigator.clipboard.writeText(
                    user.referralCode
                );

                copyReferral.textContent =
                    "Copied!";

                setTimeout(function () {

                    copyReferral.textContent =
                        "Copy Code";

                }, 1500);

            } catch (error) {

                alert(
                    "Your referral code is: " +
                    user.referralCode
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

            const shareText =
                "Join me on KashPoint and get ₦1,000 welcome bonus! Use my referral code: " +
                user.referralCode;


            if (navigator.share) {

                try {

                    await navigator.share({

                        title: "Join KashPoint",

                        text: shareText

                    });

                } catch (error) {

                    console.log(
                        "Share cancelled."
                    );

                }

            } else {

                try {

                    await navigator.clipboard.writeText(
                        shareText
                    );

                    shareBtn.textContent =
                        "Copied!";

                    setTimeout(function () {

                        shareBtn.textContent =
                            "Share Code";

                    }, 1500);

                } catch (error) {

                    alert(shareText);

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
        function () {

            const confirmLogout =
                confirm(
                    "Are you sure you want to logout?"
                );


            if (!confirmLogout) {

                return;

            }


            localStorage.removeItem(
                "kashpointLoggedIn"
            );


            window.location.href =
                "login.html";

        }
    );

}


/* =====================================================
   PREVENT BACK BUTTON AFTER LOGOUT
===================================================== */

window.addEventListener(
    "pageshow",
    function () {

        const currentLogin =
            localStorage.getItem(
                "kashpointLoggedIn"
            );


        if (currentLogin !== "true") {

            window.location.href =
                "login.html";

        }

    }
);


/* =====================================================
   CONSOLE
===================================================== */

console.log(
    "KashPoint dashboard loaded successfully."
);