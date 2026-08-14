/* =====================================================
   KASHVICTOR - LEADERBOARD JAVASCRIPT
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
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


/* =====================================================
   GET ELEMENTS
===================================================== */

const loading =
    document.getElementById("loading");


const leaderboardList =
    document.getElementById("leaderboardList");


const myRank =
    document.getElementById("myRank");


const myEarnings =
    document.getElementById("myEarnings");


const myReferrals =
    document.getElementById("myReferrals");


const myAvatar =
    document.getElementById("myAvatar");


const rankingDescription =
    document.getElementById(
        "rankingDescription"
    );


const tabs =
    document.querySelectorAll(
        ".tab"
    );


/* =====================================================
   CURRENT USER
===================================================== */

let currentUser = null;


/* =====================================================
   USER DATA
===================================================== */

let allUsers = [];


/* =====================================================
   CURRENT CATEGORY
===================================================== */

let currentCategory =
    "earnings";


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
   GET USER NAME
===================================================== */

function getUserName(user) {

    return (
        user.fullname ||
        user.name ||
        "KashVictor User"
    );

}


/* =====================================================
   GET INITIAL
===================================================== */

function getInitial(user) {

    return getUserName(user)
        .charAt(0)
        .toUpperCase();

}


/* =====================================================
   GET CATEGORY VALUE
===================================================== */

function getCategoryValue(user, category) {

    if (
        category === "earnings"
    ) {

        return Number(
            user.totalEarnings ?? 0
        );

    }


    if (
        category === "referrals"
    ) {

        return Number(
            user.totalReferrals ?? 0
        );

    }


    if (
        category === "tasks"
    ) {

        return Number(
            user.tasksCompleted ?? 0
        );

    }


    return 0;

}


/* =====================================================
   GET CATEGORY LABEL
===================================================== */

function getCategoryLabel(category) {

    if (
        category === "earnings"
    ) {

        return "Total Earnings";

    }


    if (
        category === "referrals"
    ) {

        return "Successful Referrals";

    }


    if (
        category === "tasks"
    ) {

        return "Tasks Completed";

    }


    return "";

}


/* =====================================================
   FORMAT CATEGORY VALUE
===================================================== */

function formatCategoryValue(
    value,
    category
) {

    if (
        category === "earnings"
    ) {

        return formatMoney(
            value
        );

    }


    return Number(
        value
    ).toLocaleString(
        "en-NG"
    );

}


/* =====================================================
   SORT USERS
===================================================== */

function sortUsers(
    users,
    category
) {

    return [
        ...users
    ].sort(
        function (a, b) {

            const valueA =
                getCategoryValue(
                    a,
                    category
                );


            const valueB =
                getCategoryValue(
                    b,
                    category
                );


            return valueB - valueA;

        }
    );

}


/* =====================================================
   MEDAL
===================================================== */

function getMedal(rank) {

    if (rank === 1) {

        return "🥇";

    }


    if (rank === 2) {

        return "🥈";

    }


    if (rank === 3) {

        return "🥉";

    }


    return "";

}


/* =====================================================
   DISPLAY LEADERBOARD
===================================================== */

function displayLeaderboard() {

    if (!leaderboardList) {

        return;

    }


    const sortedUsers =
        sortUsers(
            allUsers,
            currentCategory
        );


    leaderboardList.innerHTML =
        "";


    /* ================================================
       NO USERS
    ================================================= */

    if (
        sortedUsers.length === 0
    ) {

        leaderboardList.innerHTML = `

            <div class="empty-leaderboard">

                <p>
                    No leaderboard data available yet.
                </p>

            </div>

        `;

        return;

    }


    /* ================================================
       SHOW TOP USERS
    ================================================= */

    sortedUsers
        .slice(0, 50)
        .forEach(
            function (user, index) {

                const rank =
                    index + 1;


                const value =
                    getCategoryValue(
                        user,
                        currentCategory
                    );


                const name =
                    getUserName(
                        user
                    );


                const isCurrentUser =
                    currentUser &&
                    user.uid ===
                    currentUser.uid;


                const item =
                    document.createElement(
                        "div"
                    );


                item.className =
                    "leaderboard-item";


                if (
                    rank <= 3
                ) {

                    item.classList.add(
                        "top-three"
                    );

                }


                if (
                    isCurrentUser
                ) {

                    item.classList.add(
                        "current-user"
                    );

                }


                const medal =
                    getMedal(
                        rank
                    );


                const rankDisplay =
                    medal
                        ? `<span class="rank-medal">${medal}</span>`
                        : `<span class="rank-number">${rank}</span>`;


                item.innerHTML = `

                    ${rankDisplay}


                    <div class="user-avatar-small">

                        ${getInitial(user)}

                    </div>


                    <div class="leader-user">

                        <h3>

                            ${escapeHTML(name)}

                            ${
                                isCurrentUser
                                    ? " (You)"
                                    : ""
                            }

                        </h3>


                        <p>
                            ${getCategoryLabel(currentCategory)}
                        </p>

                    </div>


                    <div class="leader-value">

                        <strong>
                            ${formatCategoryValue(
                                value,
                                currentCategory
                            )}
                        </strong>

                        <span>
                            ${
                                currentCategory === "earnings"
                                    ? "earned"
                                    : currentCategory === "referrals"
                                        ? "referrals"
                                        : "tasks"
                            }
                        </span>

                    </div>

                `;


                leaderboardList.appendChild(
                    item
                );

            }
        );


    updateMyRank(
        sortedUsers
    );

}


/* =====================================================
   UPDATE MY RANK
===================================================== */

function updateMyRank(
    sortedUsers
) {

    if (
        !currentUser
    ) {

        return;

    }


    const currentIndex =
        sortedUsers.findIndex(
            function (user) {

                return (
                    user.uid ===
                    currentUser.uid
                );

            }
        );


    if (
        currentIndex === -1
    ) {

        if (myRank) {

            myRank.textContent =
                "--";

        }

        return;

    }


    const rank =
        currentIndex + 1;


    if (myRank) {

        myRank.textContent =
            "#" + rank;

    }


    const currentUserData =
        sortedUsers[
            currentIndex
        ];


    if (myEarnings) {

        myEarnings.textContent =
            formatMoney(
                currentUserData.totalEarnings ?? 0
            );

    }


    if (myReferrals) {

        myReferrals.textContent =
            Number(
                currentUserData.totalReferrals ?? 0
            ).toLocaleString(
                "en-NG"
            );

    }


    if (myAvatar) {

        myAvatar.textContent =
            getInitial(
                currentUserData
            );

    }

}


/* =====================================================
   UPDATE DESCRIPTION
===================================================== */

function updateDescription() {

    if (
        !rankingDescription
    ) {

        return;

    }


    if (
        currentCategory === "earnings"
    ) {

        rankingDescription.textContent =
            "Users are ranked by their total earnings.";

    }


    else if (
        currentCategory === "referrals"
    ) {

        rankingDescription.textContent =
            "Users are ranked by the number of successful referrals they have made.";

    }


    else if (
        currentCategory === "tasks"
    ) {

        rankingDescription.textContent =
            "Users are ranked by the number of tasks they have completed.";

    }

}


/* =====================================================
   LOAD USERS
===================================================== */

async function loadUsers() {

    try {

        if (loading) {

            loading.style.display =
                "block";

        }


        if (leaderboardList) {

            leaderboardList.innerHTML =
                "";

        }


        console.log(
            "Loading KashVictor leaderboard..."
        );


        const usersSnapshot =
            await getDocs(
                collection(
                    db,
                    "users"
                )
            );


        allUsers =
            usersSnapshot.docs.map(
                function (userDoc) {

                    return {

                        id:
                            userDoc.id,

                        ...userDoc.data()

                    };

                }
            );


        console.log(
            "Leaderboard users found:",
            allUsers.length
        );


        if (loading) {

            loading.style.display =
                "none";

        }


        displayLeaderboard();


    } catch (error) {

        console.error(
            "Leaderboard loading error:",
            error
        );


        if (loading) {

            loading.style.display =
                "none";

        }


        if (leaderboardList) {

            leaderboardList.innerHTML = `

                <div class="error-leaderboard">

                    <p>
                        Unable to load the leaderboard.
                    </p>

                    <small>
                        Please refresh the page and try again.
                    </small>

                </div>

            `;

        }

    }

}


/* =====================================================
   ESCAPE HTML
===================================================== */

function escapeHTML(
    value
) {

    return String(
        value
    )
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );

}


/* =====================================================
   TAB SWITCHING
===================================================== */

tabs.forEach(
    function (tab) {

        tab.addEventListener(
            "click",
            function () {

                tabs.forEach(
                    function (item) {

                        item.classList.remove(
                            "active"
                        );

                    }
                );


                tab.classList.add(
                    "active"
                );


                currentCategory =
                    tab.dataset.category ||
                    "earnings";


                updateDescription();


                displayLeaderboard();

            }
        );

    }
);


/* =====================================================
   AUTHENTICATION
===================================================== */

onAuthStateChanged(
    auth,
    async function (firebaseUser) {

        console.log(
            "Leaderboard Firebase Auth:",
            firebaseUser
        );


        if (
            !firebaseUser
        ) {

            window.location.href =
                "login.html";

            return;

        }


        currentUser =
            firebaseUser;


        await loadUsers();

    }
);


/* =====================================================
   CONSOLE
===================================================== */

console.log(
    "KashVictor Firebase leaderboard loaded successfully."
);