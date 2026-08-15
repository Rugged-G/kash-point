/* =====================================================
   KASHVICTOR - ADMIN DASHBOARD
   FIREBASE VERSION
   REAL-TIME DEPOSITS + RECENT ACTIVITY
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
    collection,
    onSnapshot,
    query,
    orderBy,
    where,
    doc,
    getDoc,
    updateDoc,
    increment,
    runTransaction
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


/* =====================================================
   ADMIN UID
===================================================== */

const ADMIN_UID =
    "JCgCx1vg8EM1BitWbrUH65CJvS02";


/* =====================================================
   HTML ELEMENTS
===================================================== */

const depositList =
    document.getElementById(
        "depositList"
    );


const withdrawalCount =
    document.getElementById(
        "withdrawalCount"
    );


const refreshBtn =
    document.getElementById(
        "refreshBtn"
    );


const logoutBtn =
    document.getElementById(
        "logoutBtn"
    );


/*
   Recent Activity can have either of these IDs.
   The code supports both.
*/

const recentActivity =
    document.getElementById(
        "recentActivity"
    ) ||
    document.getElementById(
        "recentActivityList"
    );


/* =====================================================
   CURRENT ADMIN
===================================================== */

let currentUser =
    null;


/* =====================================================
   REAL-TIME LISTENERS
===================================================== */

let unsubscribeDeposits =
    null;


let unsubscribeWithdrawalCount =
    null;


let unsubscribeRecentActivity =
    null;


/* =====================================================
   CHECK ADMIN LOGIN
===================================================== */

onAuthStateChanged(
    auth,
    function (firebaseUser) {

        console.log(
            "KashVictor admin auth state:",
            firebaseUser
        );


        /* =============================================
           NOT LOGGED IN
        ============================================== */

        if (!firebaseUser) {

            window.location.href =
                "login.html";

            return;

        }


        /* =============================================
           CHECK ADMIN UID
        ============================================== */

        if (
            firebaseUser.uid !== ADMIN_UID
        ) {

            alert(
                "Access denied. This page is for administrators only."
            );


            window.location.href =
                "dashboard.html";

            return;

        }


        /* =============================================
           ADMIN VERIFIED
        ============================================== */

        currentUser =
            firebaseUser;


        console.log(
            "KashVictor admin verified:",
            currentUser.uid
        );


        /* =============================================
           LOAD ADMIN DATA
        ============================================== */

        loadDeposits();

        loadWithdrawalCount();

        loadRecentActivity();

    }
);


/* =====================================================
   ESCAPE HTML
   Protects displayed Firestore/user values.
===================================================== */

function escapeHTML(value) {

    return String(value ?? "")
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
   FORMAT MONEY
===================================================== */

function formatMoney(amount) {

    const numericAmount =
        Number(amount) || 0;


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
   FORMAT DATE
===================================================== */

function formatDate(timestamp) {

    if (
        !timestamp
    ) {

        return "Date unavailable";

    }


    try {

        /*
           Firestore Timestamp
        */

        if (
            typeof timestamp.toDate ===
            "function"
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


        /*
           JavaScript Date
        */

        if (
            timestamp instanceof Date
        ) {

            return timestamp
                .toLocaleString(
                    "en-NG",
                    {
                        dateStyle: "medium",
                        timeStyle: "short"
                    }
                );

        }


        return "Date unavailable";

    } catch (error) {

        console.error(
            "Date formatting error:",
            error
        );

        return "Date unavailable";

    }

}


/* =====================================================
   LOAD DEPOSITS
   REAL-TIME
===================================================== */

function loadDeposits() {

    if (!depositList) {

        console.error(
            "depositList was not found."
        );

        return;

    }


    depositList.innerHTML = `

        <p class="loading">
            Loading deposits...
        </p>

    `;


    /* =============================================
       STOP PREVIOUS LISTENER
    ============================================== */

    if (
        unsubscribeDeposits
    ) {

        unsubscribeDeposits();

        unsubscribeDeposits =
            null;

    }


    try {

        /*
           We intentionally do NOT use orderBy()
           here.

           This avoids Firestore index problems
           if your database does not have the required
           composite index.
        */

        const depositsQuery =
            query(
                collection(
                    db,
                    "deposits"
                )
            );


        unsubscribeDeposits =
            onSnapshot(

                depositsQuery,

                function (snapshot) {

                    console.log(
                        "KashVictor deposits found:",
                        snapshot.size
                    );


                    /* =================================
                       NO DEPOSITS
                    ================================== */

                    if (
                        snapshot.empty
                    ) {

                        depositList.innerHTML = `

                            <p class="empty-deposits">
                                No deposit requests yet.
                            </p>

                        `;

                        return;

                    }


                    /* =================================
                       CONVERT TO ARRAY
                    ================================== */

                    const deposits = [];


                    snapshot.forEach(
                        function (depositDoc) {

                            deposits.push({

                                id:
                                    depositDoc.id,

                                data:
                                    depositDoc.data()

                            });

                        }
                    );


                    /* =================================
                       SORT NEWEST FIRST
                    ================================== */

                    deposits.sort(
                        function (a, b) {

                            const dateA =
                                a.data.createdAt &&
                                typeof a.data.createdAt.toMillis ===
                                    "function"

                                    ? a.data.createdAt.toMillis()

                                    : 0;


                            const dateB =
                                b.data.createdAt &&
                                typeof b.data.createdAt.toMillis ===
                                    "function"

                                    ? b.data.createdAt.toMillis()

                                    : 0;


                            return dateB - dateA;

                        }
                    );


                    /* =================================
                       CLEAR LIST
                    ================================== */

                    depositList.innerHTML =
                        "";


                    /* =================================
                       DISPLAY DEPOSITS
                    ================================== */

                    deposits.forEach(
                        function (depositItemData) {

                            const deposit =
                                depositItemData.data;


                            const depositId =
                                depositItemData.id;


                            const depositItem =
                                document.createElement(
                                    "div"
                                );


                            depositItem.className =
                                "deposit-item";


                            /* =========================
                               DATE
                            ========================== */

                            const dateText =
                                formatDate(
                                    deposit.createdAt
                                );


                            /* =========================
                               STATUS
                            ========================== */

                            const status =
                                deposit.status ||
                                "Pending";


                            const normalizedStatus =
                                String(
                                    status
                                ).toLowerCase();


                            /* =========================
                               STATUS CLASS
                            ========================== */

                            let statusClass =
                                "pending";


                            if (
                                normalizedStatus ===
                                "approved"
                            ) {

                                statusClass =
                                    "approved";

                            }


                            else if (
                                normalizedStatus ===
                                "rejected"
                            ) {

                                statusClass =
                                    "rejected";

                            }


                            /* =========================
                               AMOUNT
                            ========================== */

                            const amount =
                                Number(
                                    deposit.amount || 0
                                );


                            /* =========================
                               METHOD
                            ========================== */

                            let methodText =
                                deposit.method ||
                                "N/A";


                            if (
                                methodText ===
                                "bank"
                            ) {

                                methodText =
                                    "Bank Transfer";

                            }


                            else if (
                                methodText ===
                                "ussd"
                            ) {

                                methodText =
                                    "USSD";

                            }


                            /* =========================
                               HTML
                            ========================== */

                            depositItem.innerHTML = `

                                <div class="deposit-info">

                                    <h3>
                                        ${formatMoney(
                                            amount
                                        )}
                                    </h3>


                                    <p>
                                        <strong>
                                            User ID:
                                        </strong>

                                        ${escapeHTML(
                                            deposit.userId ||
                                            "N/A"
                                        )}
                                    </p>


                                    <p>
                                        <strong>
                                            Email:
                                        </strong>

                                        ${escapeHTML(
                                            deposit.userEmail ||
                                            "N/A"
                                        )}
                                    </p>


                                    <p>
                                        <strong>
                                            Method:
                                        </strong>

                                        ${escapeHTML(
                                            methodText
                                        )}
                                    </p>


                                    <p>
                                        <strong>
                                            Reference:
                                        </strong>

                                        ${escapeHTML(
                                            deposit.reference ||
                                            "N/A"
                                        )}
                                    </p>


                                    <p>
                                        <strong>
                                            Date:
                                        </strong>

                                        ${escapeHTML(
                                            dateText
                                        )}
                                    </p>


                                    <p>
                                        <strong>
                                            Transaction ID:
                                        </strong>

                                        ${escapeHTML(
                                            depositId
                                        )}
                                    </p>


                                    <span
                                        class="deposit-status ${statusClass}"
                                    >
                                        ${escapeHTML(
                                            status
                                        )}
                                    </span>

                                </div>


                                <div class="deposit-actions">

                                    ${
                                        normalizedStatus ===
                                        "pending"

                                        ?

                                        `

                                            <button
                                                type="button"
                                                class="approve-btn"
                                                data-id="${escapeHTML(
                                                    depositId
                                                )}"
                                            >
                                                Approve
                                            </button>


                                            <button
                                                type="button"
                                                class="reject-btn"
                                                data-id="${escapeHTML(
                                                    depositId
                                                )}"
                                            >
                                                Reject
                                            </button>

                                        `

                                        :

                                        `

                                            <span
                                                class="processed-label"
                                            >
                                                ${escapeHTML(
                                                    status
                                                )}
                                            </span>

                                        `
                                    }

                                </div>

                            `;


                            depositList.appendChild(
                                depositItem
                            );

                        }
                    );

                },

                function (error) {

                    console.error(
                        "Deposit listener error:",
                        error
                    );


                    depositList.innerHTML = `

                        <p class="error-message">
                            Unable to load deposits.
                        </p>

                    `;

                }

            );

    } catch (error) {

        console.error(
            "Failed to start deposit listener:",
            error
        );


        depositList.innerHTML = `

            <p class="error-message">
                Unable to load deposits.
            </p>

        `;

    }

}


/* =====================================================
   LOAD RECENT ACTIVITY
   REAL-TIME
===================================================== */

function loadRecentActivity() {

    if (!recentActivity) {

        console.log(
            "Recent Activity element was not found. Skipping."
        );

        return;

    }


    recentActivity.innerHTML = `

        <p class="loading">
            Loading recent activity...
        </p>

    `;


    /* =============================================
       STOP PREVIOUS LISTENER
    ============================================== */

    if (
        unsubscribeRecentActivity
    ) {

        unsubscribeRecentActivity();

        unsubscribeRecentActivity =
            null;

    }


    try {

        /*
           Get all deposits and sort them locally.
           This avoids requiring a Firestore index.
        */

        const depositsQuery =
            query(
                collection(
                    db,
                    "deposits"
                )
            );


        unsubscribeRecentActivity =
            onSnapshot(

                depositsQuery,

                function (snapshot) {

                    if (
                        snapshot.empty
                    ) {

                        recentActivity.innerHTML = `

                            <p class="empty-history">
                                No recent activity.
                            </p>

                        `;

                        return;

                    }


                    const activities = [];


                    snapshot.forEach(
                        function (depositDoc) {

                            const deposit =
                                depositDoc.data();


                            activities.push({

                                id:
                                    depositDoc.id,

                                data:
                                    deposit

                            });

                        }
                    );


                    /* =================================
                       SORT NEWEST FIRST
                    ================================== */

                    activities.sort(
                        function (a, b) {

                            const dateA =
                                a.data.createdAt &&
                                typeof a.data.createdAt.toMillis ===
                                    "function"

                                    ? a.data.createdAt.toMillis()

                                    : 0;


                            const dateB =
                                b.data.createdAt &&
                                typeof b.data.createdAt.toMillis ===
                                    "function"

                                    ? b.data.createdAt.toMillis()

                                    : 0;


                            return dateB - dateA;

                        }
                    );


                    /*
                       Only show latest 10 activities.
                    */

                    const latestActivities =
                        activities.slice(
                            0,
                            10
                        );


                    recentActivity.innerHTML =
                        "";


                    latestActivities.forEach(
                        function (activity) {

                            const deposit =
                                activity.data;


                            const status =
                                deposit.status ||
                                "Pending";


                            const normalizedStatus =
                                String(
                                    status
                                ).toLowerCase();


                            let statusClass =
                                "pending";


                            if (
                                normalizedStatus ===
                                "approved"
                            ) {

                                statusClass =
                                    "approved";

                            }


                            else if (
                                normalizedStatus ===
                                "rejected"
                            ) {

                                statusClass =
                                    "rejected";

                            }


                            const activityItem =
                                document.createElement(
                                    "div"
                                );


                            activityItem.className =
                                "recent-activity-item";


                            activityItem.innerHTML = `

                                <div
                                    class="activity-info"
                                >

                                    <strong>
                                        Deposit
                                    </strong>


                                    <p>
                                        ${formatMoney(
                                            deposit.amount
                                        )}
                                    </p>


                                    <small>
                                        ${escapeHTML(
                                            deposit.userEmail ||
                                            deposit.userId ||
                                            "Customer"
                                        )}
                                    </small>


                                    <small>
                                        ${escapeHTML(
                                            formatDate(
                                                deposit.createdAt
                                            )
                                        )}
                                    </small>

                                </div>


                                <span
                                    class="deposit-status ${statusClass}"
                                >
                                    ${escapeHTML(
                                        status
                                    )}
                                </span>

                            `;


                            recentActivity.appendChild(
                                activityItem
                            );

                        }
                    );

                },

                function (error) {

                    console.error(
                        "Recent activity listener error:",
                        error
                    );


                    recentActivity.innerHTML = `

                        <p class="error-message">
                            Unable to load recent activity.
                        </p>

                    `;

                }

            );

    } catch (error) {

        console.error(
            "Failed to start recent activity:",
            error
        );

    }

}


/* =====================================================
   LOAD PENDING WITHDRAWAL COUNT
   REAL-TIME
===================================================== */

function loadWithdrawalCount() {

    if (!withdrawalCount) {

        console.error(
            "withdrawalCount was not found."
        );

        return;

    }


    withdrawalCount.textContent =
        "0";


    /* =============================================
       STOP PREVIOUS LISTENER
    ============================================== */

    if (
        unsubscribeWithdrawalCount
    ) {

        unsubscribeWithdrawalCount();

        unsubscribeWithdrawalCount =
            null;

    }


    try {

        const pendingWithdrawalsQuery =
            query(
                collection(
                    db,
                    "withdrawals"
                ),
                where(
                    "status",
                    "==",
                    "Pending"
                )
            );


        unsubscribeWithdrawalCount =
            onSnapshot(

                pendingWithdrawalsQuery,

                function (snapshot) {

                    const count =
                        snapshot.size;


                    console.log(
                        "Pending withdrawals:",
                        count
                    );


                    withdrawalCount.textContent =
                        count;

                },

                function (error) {

                    console.error(
                        "Withdrawal count error:",
                        error
                    );


                    withdrawalCount.textContent =
                        "0";

                }

            );

    } catch (error) {

        console.error(
            "Failed to start withdrawal count:",
            error
        );


        withdrawalCount.textContent =
            "0";

    }

}


/* =====================================================
   APPROVE DEPOSIT
===================================================== */

async function approveDeposit(
    depositId
) {

    const confirmApproval =
        confirm(
            "Are you sure you want to approve this deposit?"
        );


    if (!confirmApproval) {

        return;

    }


    try {

        /* =============================================
           DEPOSIT REFERENCE
        ============================================== */

        const depositRef =
            doc(
                db,
                "deposits",
                depositId
            );


        /*
           Use a Firestore transaction.

           This is safer because the deposit and
           customer's balance are handled together.
        */

        await runTransaction(
            db,
            async function (transaction) {

                /* =====================================
                   GET DEPOSIT
                ====================================== */

                const depositSnapshot =
                    await transaction.get(
                        depositRef
                    );


                if (
                    !depositSnapshot.exists()
                ) {

                    throw new Error(
                        "DEPOSIT_NOT_FOUND"
                    );

                }


                const deposit =
                    depositSnapshot.data();


                /* =====================================
                   CHECK STATUS
                ====================================== */

                const currentStatus =
                    String(
                        deposit.status ||
                        "Pending"
                    ).toLowerCase();


                if (
                    currentStatus ===
                    "approved"
                ) {

                    throw new Error(
                        "ALREADY_APPROVED"
                    );

                }


                if (
                    currentStatus ===
                    "rejected"
                ) {

                    throw new Error(
                        "ALREADY_REJECTED"
                    );

                }


                /* =====================================
                   CHECK USER
                ====================================== */

                if (
                    !deposit.userId
                ) {

                    throw new Error(
                        "USER_ID_MISSING"
                    );

                }


                const userRef =
                    doc(
                        db,
                        "users",
                        deposit.userId
                    );


                const userSnapshot =
                    await transaction.get(
                        userRef
                    );


                if (
                    !userSnapshot.exists()
                ) {

                    throw new Error(
                        "USER_NOT_FOUND"
                    );

                }


                /* =====================================
                   AMOUNT
                ====================================== */

                const amount =
                    Number(
                        deposit.amount
                    );


                if (
                    !Number.isFinite(
                        amount
                    ) ||
                    amount <= 0
                ) {

                    throw new Error(
                        "INVALID_AMOUNT"
                    );

                }


                /* =====================================
                   UPDATE CUSTOMER BALANCE
                ====================================== */

                transaction.update(
                    userRef,
                    {

                        walletBalance:
                            increment(
                                amount
                            ),

                        totalEarnings:
                            increment(
                                amount
                            )

                    }
                );


                /* =====================================
                   MARK DEPOSIT APPROVED
                ====================================== */

                transaction.update(
                    depositRef,
                    {

                        status:
                            "Approved",

                        approvedAt:
                            new Date(),

                        approvedBy:
                            currentUser.uid

                    }
                );

            }
        );


        /* =============================================
           SUCCESS
        ============================================== */

        alert(
            "Deposit approved successfully."
        );


        console.log(
            "KashVictor deposit approved:",
            depositId
        );

    } catch (error) {

        console.error(
            "Approve deposit error:",
            error
        );


        /* =============================================
           FRIENDLY ERRORS
        ============================================== */

        if (
            error.message ===
            "DEPOSIT_NOT_FOUND"
        ) {

            alert(
                "Deposit was not found."
            );

        }


        else if (
            error.message ===
            "ALREADY_APPROVED"
        ) {

            alert(
                "This deposit has already been approved."
            );

        }


        else if (
            error.message ===
            "ALREADY_REJECTED"
        ) {

            alert(
                "This deposit has already been rejected."
            );

        }


        else if (
            error.message ===
            "USER_NOT_FOUND"
        ) {

            alert(
                "The customer's account could not be found."
            );

        }


        else if (
            error.message ===
            "USER_ID_MISSING"
        ) {

            alert(
                "This deposit does not have a customer ID."
            );

        }


        else if (
            error.message ===
            "INVALID_AMOUNT"
        ) {

            alert(
                "This deposit has an invalid amount."
            );

        }


        else if (
            error.code ===
            "permission-denied"
        ) {

            alert(
                "Firebase denied this action. Check your Firestore security rules."
            );

        }


        else {

            alert(
                "Unable to approve this deposit. Check the browser console for details."
            );

        }

    }

}


/* =====================================================
   REJECT DEPOSIT
===================================================== */

async function rejectDeposit(
    depositId
) {

    const confirmRejection =
        confirm(
            "Are you sure you want to reject this deposit?"
        );


    if (!confirmRejection) {

        return;

    }


    try {

        const depositRef =
            doc(
                db,
                "deposits",
                depositId
            );


        /*
           Get the deposit first so we can make sure
           it has not already been processed.
        */

        const depositSnapshot =
            await getDoc(
                depositRef
            );


        if (
            !depositSnapshot.exists()
        ) {

            alert(
                "Deposit was not found."
            );

            return;

        }


        const deposit =
            depositSnapshot.data();


        /* =============================================
           CHECK STATUS
        ============================================== */

        const currentStatus =
            String(
                deposit.status ||
                "Pending"
            ).toLowerCase();


        if (
            currentStatus ===
            "approved"
        ) {

            alert(
                "This deposit has already been approved."
            );

            return;

        }


        if (
            currentStatus ===
            "rejected"
        ) {

            alert(
                "This deposit has already been rejected."
            );

            return;

        }


        /* =============================================
           MARK REJECTED
        ============================================== */

        /*
           We only change the deposit status.

           IMPORTANT:
           We DO NOT subtract money from the
           customer's wallet because a rejected
           deposit was never added.
        */

        await runTransaction(
            db,
            async function (transaction) {

                const latestSnapshot =
                    await transaction.get(
                        depositRef
                    );


                if (
                    !latestSnapshot.exists()
                ) {

                    throw new Error(
                        "DEPOSIT_NOT_FOUND"
                    );

                }


                const latestDeposit =
                    latestSnapshot.data();


                const latestStatus =
                    String(
                        latestDeposit.status ||
                        "Pending"
                    ).toLowerCase();


                if (
                    latestStatus ===
                    "approved"
                ) {

                    throw new Error(
                        "ALREADY_APPROVED"
                    );

                }


                if (
                    latestStatus ===
                    "rejected"
                ) {

                    throw new Error(
                        "ALREADY_REJECTED"
                    );

                }


                transaction.update(
                    depositRef,
                    {

                        status:
                            "Rejected",

                        rejectedAt:
                            new Date(),

                        rejectedBy:
                            currentUser.uid

                    }
                );

            }
        );


        /* =============================================
           SUCCESS
        ============================================== */

        alert(
            "Deposit rejected successfully."
        );


        console.log(
            "KashVictor deposit rejected:",
            depositId
        );

    } catch (error) {

        console.error(
            "Reject deposit error:",
            error
        );


        if (
            error.message ===
            "DEPOSIT_NOT_FOUND"
        ) {

            alert(
                "Deposit was not found."
            );

        }


        else if (
            error.message ===
            "ALREADY_APPROVED"
        ) {

            alert(
                "This deposit has already been approved."
            );

        }


        else if (
            error.message ===
            "ALREADY_REJECTED"
        ) {

            alert(
                "This deposit has already been rejected."
            );

        }


        else if (
            error.code ===
            "permission-denied"
        ) {

            alert(
                "Firebase denied this action. Check your Firestore security rules."
            );

        }


        else {

            alert(
                "Unable to reject this deposit. Check the browser console for details."
            );

        }

    }

}


/* =====================================================
   DEPOSIT BUTTON EVENTS
===================================================== */

if (depositList) {

    depositList.addEventListener(
        "click",
        function (event) {

            const clickedElement =
                event.target;


            /* =========================================
               APPROVE
            ========================================== */

            if (
                clickedElement.classList.contains(
                    "approve-btn"
                )
            ) {

                const depositId =
                    clickedElement.dataset.id;


                if (
                    depositId
                ) {

                    approveDeposit(
                        depositId
                    );

                }

            }


            /* =========================================
               REJECT
            ========================================== */

            if (
                clickedElement.classList.contains(
                    "reject-btn"
                )
            ) {

                const depositId =
                    clickedElement.dataset.id;


                if (
                    depositId
                ) {

                    rejectDeposit(
                        depositId
                    );

                }

            }

        }
    );

}


/* =====================================================
   REFRESH
===================================================== */

if (refreshBtn) {

    refreshBtn.addEventListener(
        "click",
        function () {

            console.log(
                "Refreshing KashVictor admin dashboard..."
            );


            loadDeposits();

            loadWithdrawalCount();

            loadRecentActivity();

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
                   STOP DEPOSIT LISTENER
                ====================================== */

                if (
                    unsubscribeDeposits
                ) {

                    unsubscribeDeposits();

                    unsubscribeDeposits =
                        null;

                }


                /* =====================================
                   STOP WITHDRAWAL LISTENER
                ====================================== */

                if (
                    unsubscribeWithdrawalCount
                ) {

                    unsubscribeWithdrawalCount();

                    unsubscribeWithdrawalCount =
                        null;

                }


                /* =====================================
                   STOP ACTIVITY LISTENER
                ====================================== */

                if (
                    unsubscribeRecentActivity
                ) {

                    unsubscribeRecentActivity();

                    unsubscribeRecentActivity =
                        null;

                }


                /* =====================================
                   SIGN OUT
                ====================================== */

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
                    "Unable to logout."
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

        if (
            unsubscribeDeposits
        ) {

            unsubscribeDeposits();

        }


        if (
            unsubscribeWithdrawalCount
        ) {

            unsubscribeWithdrawalCount();

        }


        if (
            unsubscribeRecentActivity
        ) {

            unsubscribeRecentActivity();

        }

    }
);


/* =====================================================
   CONSOLE
===================================================== */

console.log(
    "KashVictor Firebase admin dashboard loaded successfully."
);