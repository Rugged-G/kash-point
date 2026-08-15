/* =====================================================
   KASHVICTOR - DASHBOARD JAVASCRIPT
   FIREBASE VERSION
   USER DATA + REAL-TIME ACTIVITIES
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
    onSnapshot,
    collection,
    query,
    orderBy,
    limit
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


/* =====================================================
   DASHBOARD ELEMENTS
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

const activityList =
    document.getElementById("activityList");


/* =====================================================
   LISTENERS
===================================================== */

let unsubscribeUser = null;

let unsubscribeActivities = null;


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
   FORMAT ACTIVITY AMOUNT
===================================================== */

function formatActivityAmount(
    amount,
    direction
) {

    const numericAmount =
        Number(amount || 0);

    if (direction === "debit") {

        return "-" +
            formatMoney(
                numericAmount
            );

    }

    return "+" +
        formatMoney(
            numericAmount
        );

}


/* =====================================================
   ACTIVITY DATE
===================================================== */

function formatActivityDate(
    timestamp
) {

    if (
        timestamp &&
        typeof timestamp.toDate === "function"
    ) {

        return timestamp
            .toDate()
            .toLocaleString(
                "en-NG",
                {
                    dateStyle: "medium",
                    timeStyle: "short"
                }
            );

    }

    return "Date unavailable";

}


/* =====================================================
   ACTIVITY ICON
===================================================== */

function getActivityIcon(type) {

    switch (type) {

        case "welcome":
            return "🎁";

        case "referral":
            return "👥";

        case "deposit":
            return "💰";

        case "withdrawal":
            return "💸";

        case "task":
            return "📋";

        case "reward":
            return "⭐";

        case "bonus":
            return "🎉";

        case "adjustment":
            return "🔄";

        default:
            return "💰";

    }

}


/* =====================================================
   ACTIVITY CLASS
===================================================== */

function getActivityClass(direction) {

    if (direction === "debit") {

        return "debit";

    }

    return "success";

}


/* =====================================================
   DISPLAY USER DATA
===================================================== */

function displayUserData(user) {

    if (userName) {

        userName.textContent =
            user.fullname || "User";

    }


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


    if (walletBalance) {

        walletBalance.textContent =
            formatMoney(
                user.walletBalance ?? 0
            );

    }


    if (earnings) {

        earnings.textContent =
            formatMoney(
                user.totalEarnings ?? 0
            );

    }


    if (referrals) {

        referrals.textContent =
            String(
                user.totalReferrals ?? 0
            );

    }


    if (tasksCompleted) {

        tasksCompleted.textContent =
            String(
                user.tasksCompleted ?? 0
            );

    }


    if (rewardPoints) {

        rewardPoints.textContent =
            String(
                user.rewardPoints ?? 0
            );

    }


    if (referralCode) {

        referralCode.textContent =
            user.referralCode || "N/A";

    }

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

    } catch (error) {

        console.warn(
            "Unable to cache user data:",
            error
        );

    }

}


/* =====================================================
   LOAD CACHE
===================================================== */

function loadUserCache(uid) {

    try {

        const cachedData =
            localStorage.getItem(
                "kashvictor_user_" + uid
            );

        if (!cachedData) {

            return null;

        }

        return JSON.parse(
            cachedData
        );

    } catch (error) {

        console.warn(
            "Unable to load cache:",
            error
        );

        return null;

    }

}


/* =====================================================
   RENDER RECENT ACTIVITIES
===================================================== */

function renderActivities(
    snapshot
) {

    if (!activityList) {

        return;

    }


    if (snapshot.empty) {

        activityList.innerHTML = `

            <div class="activity-empty">

                <div class="activity-empty-icon">
                    📭
                </div>

                <h4>
                    No recent activity
                </h4>

                <p>
                    Your rewards and transactions
                    will appear here.
                </p>

            </div>

        `;

        return;

    }


    activityList.innerHTML = "";


    snapshot.forEach(
        function (activityDoc) {

            const activity =
                activityDoc.data();


            const title =
                activity.title ||
                "Activity";


            const description =
                activity.description ||
                "Account activity";


            const type =
                activity.type ||
                "default";


            const direction =
                activity.direction ||
                "credit";


            const icon =
                activity.icon ||
                getActivityIcon(
                    type
                );


            const item =
                document.createElement(
                    "div"
                );


            item.className =
                "activity-item";


            const amount =
                activity.amount !== undefined &&
                activity.amount !== null

                    ?

                formatActivityAmount(
                    activity.amount,
                    direction
                )

                    :

                "";


            const amountClass =
                direction === "debit"
                    ? "debit-amount"
                    : "credit-amount";


            const date =
                formatActivityDate(
                    activity.createdAt
                );


            item.innerHTML = `

                <div class="activity-icon ${getActivityClass(direction)}">
                    ${icon}
                </div>

                <div class="activity-details">

                    <h4>
                        ${title}
                    </h4>

                    <p>
                        ${description}
                    </p>

                    <small>
                        ${date}
                    </small>

                </div>

                ${
                    amount

                    ?

                    `<strong class="${amountClass}">
                        ${amount}
                    </strong>`

                    :

                    ""
                }

            `;


            activityList.appendChild(
                item
            );

        }
    );

}


/* =====================================================
   LOAD RECENT ACTIVITIES
===================================================== */

function loadActivities(uid) {

    if (!activityList) {

        return;

    }


    if (unsubscribeActivities) {

        unsubscribeActivities();

        unsubscribeActivities =
            null;

    }


    activityList.innerHTML = `

        <div class="activity-loading">
            Loading recent activity...
        </div>

    `;


    const activitiesRef =
        collection(
            db,
            "users",
            uid,
            "activities"
        );


    const activitiesQuery =
        query(
            activitiesRef,
            orderBy(
                "createdAt",
                "desc"
            ),
            limit(5)
        );


    unsubscribeActivities =
        onSnapshot(

            activitiesQuery,

            function (snapshot) {

                console.log(
                    "Activities found:",
                    snapshot.size
                );

                renderActivities(
                    snapshot
                );

            },

            function (error) {

                console.error(
                    "Activity listener error:",
                    error
                );


                activityList.innerHTML = `

                    <div class="activity-empty">

                        <div class="activity-empty-icon">
                            ⚠️
                        </div>

                        <h4>
                            Unable to load activity
                        </h4>

                        <p>
                            Please refresh the page.
                        </p>

                    </div>

                `;

            }

        );

}


/* =====================================================
   AUTH STATE
===================================================== */

onAuthStateChanged(
    auth,
    function (firebaseUser) {

        if (!firebaseUser) {

            if (unsubscribeUser) {

                unsubscribeUser();

                unsubscribeUser =
                    null;

            }


            if (unsubscribeActivities) {

                unsubscribeActivities();

                unsubscribeActivities =
                    null;

            }


            window.location.href =
                "login.html";

            return;

        }


        const uid =
            firebaseUser.uid;


        /* =============================================
           CACHE
        ============================================== */

        const cachedUser =
            loadUserCache(
                uid
            );


        if (cachedUser) {

            displayUserData(
                cachedUser
            );

        }


        /* =============================================
           USER DOCUMENT
        ============================================== */

        if (unsubscribeUser) {

            unsubscribeUser();

            unsubscribeUser =
                null;

        }


        const userRef =
            doc(
                db,
                "users",
                uid
            );


        unsubscribeUser =
            onSnapshot(

                userRef,

                function (snapshot) {

                    if (
                        !snapshot.exists()
                    ) {

                        console.error(
                            "User document does not exist."
                        );

                        return;

                    }


                    const userData =
                        snapshot.data();


                    displayUserData(
                        userData
                    );


                    saveUserCache(
                        uid,
                        userData
                    );

                },

                function (error) {

                    console.error(
                        "User listener error:",
                        error
                    );

                }

            );


        /* =============================================
           ACTIVITIES
        ============================================== */

        loadActivities(
            uid
        );

    }
);


/* =====================================================
   COPY REFERRAL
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

                alert(
                    "Your referral code is: " +
                    code
                );

            }

        }
    );

}


/* =====================================================
   SHARE REFERRAL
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

            } else {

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

                if (unsubscribeUser) {

                    unsubscribeUser();

                    unsubscribeUser =
                        null;

                }


                if (unsubscribeActivities) {

                    unsubscribeActivities();

                    unsubscribeActivities =
                        null;

                }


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
   CLEANUP
===================================================== */

window.addEventListener(
    "beforeunload",
    function () {

        if (unsubscribeUser) {

            unsubscribeUser();

        }


        if (unsubscribeActivities) {

            unsubscribeActivities();

        }

    }
);


console.log(
    "KashVictor dashboard loaded successfully."
);