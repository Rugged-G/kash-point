/* =====================================================
   KASHPOINT - ADMIN WITHDRAWAL MANAGEMENT
   REAL-TIME APPROVAL / REJECTION
===================================================== */


/* =====================================================
   FIREBASE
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
    query,
    orderBy,
    onSnapshot,
    doc,
    getDoc,
    updateDoc,
    increment
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


/* =====================================================
   ADMIN UID
===================================================== */

const ADMIN_UID =
    "JCgCx1vg8EM1BitWbrUH65CJvS02";


/* =====================================================
   ELEMENTS
===================================================== */

const withdrawalList =
    document.getElementById(
        "withdrawalList"
    );


const refreshBtn =
    document.getElementById(
        "refreshBtn"
    );


const logoutBtn =
    document.getElementById(
        "logoutBtn"
    );


/* =====================================================
   CURRENT ADMIN
===================================================== */

let currentUser = null;


/* =====================================================
   REAL-TIME LISTENER
===================================================== */

let unsubscribeWithdrawals = null;


/* =====================================================
   FORMAT MONEY
===================================================== */

function formatMoney(amount) {

    return "₦" +
        Number(
            amount || 0
        ).toLocaleString(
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
        !timestamp ||
        !timestamp.toDate
    ) {

        return "Date unavailable";

    }


    return timestamp
        .toDate()
        .toLocaleString(
            "en-NG"
        );

}


/* =====================================================
   AUTHENTICATION
===================================================== */

onAuthStateChanged(
    auth,
    async function (firebaseUser) {

        /* =============================================
           NOT LOGGED IN
        ============================================== */

        if (!firebaseUser) {

            window.location.href =
                "login.html";

            return;

        }


        /* =============================================
           CHECK ADMIN
        ============================================== */

        if (
            firebaseUser.uid !==
            ADMIN_UID
        ) {

            alert(
                "Access denied. Admin access only."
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
            "Withdrawal admin verified:",
            currentUser.uid
        );


        loadWithdrawals();

    }
);


/* =====================================================
   LOAD WITHDRAWALS
===================================================== */

function loadWithdrawals() {

    if (!withdrawalList) {

        console.error(
            "withdrawalList element not found."
        );

        return;

    }


    withdrawalList.innerHTML = `

        <p class="loading">
            Loading withdrawals...
        </p>

    `;


    /* ================================================
       STOP PREVIOUS LISTENER
    ================================================= */

    if (unsubscribeWithdrawals) {

        unsubscribeWithdrawals();

        unsubscribeWithdrawals =
            null;

    }


    try {

        const withdrawalsQuery =
            query(
                collection(
                    db,
                    "withdrawals"
                ),
                orderBy(
                    "createdAt",
                    "desc"
                )
            );


        /* ============================================
           REAL-TIME LISTENER
        ============================================= */

        unsubscribeWithdrawals =
            onSnapshot(

                withdrawalsQuery,

                function (snapshot) {

                    console.log(
                        "Withdrawals found:",
                        snapshot.size
                    );


                    /* =================================
                       NO WITHDRAWALS
                    ================================== */

                    if (
                        snapshot.empty
                    ) {

                        withdrawalList.innerHTML = `

                            <p class="empty-withdrawals">
                                No withdrawal requests yet.
                            </p>

                        `;

                        return;

                    }


                    /* =================================
                       CLEAR LIST
                    ================================== */

                    withdrawalList.innerHTML =
                        "";


                    /* =================================
                       DISPLAY
                    ================================== */

                    snapshot.forEach(
                        function (docSnapshot) {

                            const withdrawal =
                                docSnapshot.data();


                            const withdrawalId =
                                docSnapshot.id;


                            const status =
                                withdrawal.status ||
                                "Pending";


                            const item =
                                document.createElement(
                                    "div"
                                );


                            item.className =
                                "withdrawal-item";


                            /* =================================
                               ACTIONS
                            ================================= */

                            let actionsHTML =
                                "";


                            if (
                                status ===
                                "Pending"
                            ) {

                                actionsHTML = `

                                    <div
                                        class="withdrawal-actions"
                                    >

                                        <button
                                            type="button"
                                            class="approve-withdrawal-btn"
                                            data-id="${withdrawalId}"
                                        >
                                            Approve
                                        </button>


                                        <button
                                            type="button"
                                            class="reject-withdrawal-btn"
                                            data-id="${withdrawalId}"
                                        >
                                            Reject
                                        </button>

                                    </div>

                                `;

                            } else {

                                actionsHTML = `

                                    <span
                                        class="processed-label"
                                    >
                                        ${status}
                                    </span>

                                `;

                            }


                            /* =================================
                               DISPLAY ITEM
                            ================================== */

                            item.innerHTML = `

                                <div class="withdrawal-info">

                                    <h3>
                                        ${formatMoney(
                                            withdrawal.amount
                                        )}
                                    </h3>


                                    <p>
                                        <strong>
                                            User ID:
                                        </strong>

                                        ${withdrawal.userId || "N/A"}
                                    </p>


                                    <p>
                                        <strong>
                                            Email:
                                        </strong>

                                        ${withdrawal.userEmail || "N/A"}
                                    </p>


                                    <p>
                                        <strong>
                                            Bank:
                                        </strong>

                                        ${withdrawal.bankName ||
                                          withdrawal.bank ||
                                          "N/A"}
                                    </p>


                                    <p>
                                        <strong>
                                            Account Number:
                                        </strong>

                                        ${withdrawal.accountNumber || "N/A"}
                                    </p>


                                    <p>
                                        <strong>
                                            Account Name:
                                        </strong>

                                        ${withdrawal.accountName || "N/A"}
                                    </p>


                                    <p>
                                        <strong>
                                            Date:
                                        </strong>

                                        ${formatDate(
                                            withdrawal.createdAt
                                        )}
                                    </p>


                                    <span
                                        class="
                                            withdrawal-status
                                            ${status.toLowerCase()}
                                        "
                                    >
                                        ${status}
                                    </span>

                                </div>


                                ${actionsHTML}

                            `;


                            withdrawalList.appendChild(
                                item
                            );

                        }
                    );

                },

                function (error) {

                    console.error(
                        "Withdrawal listener error:",
                        error
                    );


                    withdrawalList.innerHTML = `

                        <p class="error-message">
                            Unable to load withdrawals.
                        </p>

                    `;

                }

            );

    } catch (error) {

        console.error(
            "Unable to start withdrawal listener:",
            error
        );


        withdrawalList.innerHTML = `

            <p class="error-message">
                Unable to load withdrawals.
            </p>

        `;

    }

}


/* =====================================================
   APPROVE WITHDRAWAL
===================================================== */

async function approveWithdrawal(
    withdrawalId
) {

    const confirmed =
        confirm(
            "Are you sure you want to approve this withdrawal?"
        );


    if (!confirmed) {

        return;

    }


    try {

        /* =============================================
           GET WITHDRAWAL
        ============================================== */

        const withdrawalRef =
            doc(
                db,
                "withdrawals",
                withdrawalId
            );


        const withdrawalSnapshot =
            await getDoc(
                withdrawalRef
            );


        if (
            !withdrawalSnapshot.exists()
        ) {

            alert(
                "Withdrawal request was not found."
            );

            return;

        }


        const withdrawal =
            withdrawalSnapshot.data();


        /* =============================================
           PREVENT DOUBLE PROCESSING
        ============================================== */

        if (
            withdrawal.status ===
            "Approved"
        ) {

            alert(
                "This withdrawal has already been approved."
            );

            return;

        }


        if (
            withdrawal.status ===
            "Rejected"
        ) {

            alert(
                "This withdrawal has already been rejected."
            );

            return;

        }


        /* =============================================
           VALIDATE AMOUNT
        ============================================== */

        const amount =
            Number(
                withdrawal.amount
            );


        if (
            !amount ||
            amount <= 0
        ) {

            alert(
                "Invalid withdrawal amount."
            );

            return;

        }


        /* =============================================
           GET CUSTOMER
        ============================================== */

        const userRef =
            doc(
                db,
                "users",
                withdrawal.userId
            );


        const userSnapshot =
            await getDoc(
                userRef
            );


        if (
            !userSnapshot.exists()
        ) {

            alert(
                "The customer's account could not be found."
            );

            return;

        }


        const userData =
            userSnapshot.data();


        /* =============================================
           CHECK CURRENT BALANCE
        ============================================== */

        const currentBalance =
            Number(
                userData.walletBalance || 0
            );


        if (
            currentBalance < amount
        ) {

            alert(
                `Insufficient wallet balance.\n\n` +
                `Current balance: ${formatMoney(currentBalance)}\n` +
                `Withdrawal amount: ${formatMoney(amount)}`
            );

            return;

        }


        /* =============================================
           CONFIRM FINAL APPROVAL
        ============================================== */

        const finalConfirmation =
            confirm(
                `Approve ${formatMoney(amount)} withdrawal?\n\n` +
                `The customer's wallet will be deducted immediately.`
            );


        if (!finalConfirmation) {

            return;

        }


        /* =============================================
           DEDUCT WALLET
        ============================================== */

        await updateDoc(
            userRef,
            {

                walletBalance:
                    increment(
                        -amount
                    )

            }
        );


        /* =============================================
           UPDATE WITHDRAWAL
        ============================================== */

        await updateDoc(
            withdrawalRef,
            {

                status:
                    "Approved",

                approvedAt:
                    new Date(),

                approvedBy:
                    currentUser.uid

            }
        );


        alert(
            "Withdrawal approved successfully.\n\n" +
            `${formatMoney(amount)} has been deducted from the customer's wallet.`
        );


        /* =============================================
           REAL-TIME LISTENER WILL UPDATE UI
        ============================================== */

    } catch (error) {

        console.error(
            "Approve withdrawal error:",
            error
        );


        alert(
            "Unable to approve this withdrawal."
        );

    }

}


/* =====================================================
   REJECT WITHDRAWAL
===================================================== */

async function rejectWithdrawal(
    withdrawalId
) {

    const confirmed =
        confirm(
            "Are you sure you want to reject this withdrawal?"
        );


    if (!confirmed) {

        return;

    }


    try {

        /* =============================================
           GET WITHDRAWAL
        ============================================== */

        const withdrawalRef =
            doc(
                db,
                "withdrawals",
                withdrawalId
            );


        const withdrawalSnapshot =
            await getDoc(
                withdrawalRef
            );


        if (
            !withdrawalSnapshot.exists()
        ) {

            alert(
                "Withdrawal request was not found."
            );

            return;

        }


        const withdrawal =
            withdrawalSnapshot.data();


        /* =============================================
           PREVENT DOUBLE PROCESSING
        ============================================== */

        if (
            withdrawal.status ===
            "Approved"
        ) {

            alert(
                "This withdrawal has already been approved."
            );

            return;

        }


        if (
            withdrawal.status ===
            "Rejected"
        ) {

            alert(
                "This withdrawal has already been rejected."
            );

            return;

        }


        /* =============================================
           UPDATE STATUS
        ============================================== */

        await updateDoc(
            withdrawalRef,
            {

                status:
                    "Rejected",

                rejectedAt:
                    new Date(),

                rejectedBy:
                    currentUser.uid

            }
        );


        alert(
            "Withdrawal rejected successfully."
        );


        /* =============================================
           NO MANUAL RELOAD NEEDED
           
           onSnapshot updates the dashboard.
        ============================================== */

    } catch (error) {

        console.error(
            "Reject withdrawal error:",
            error
        );


        alert(
            "Unable to reject this withdrawal."
        );

    }

}


/* =====================================================
   BUTTON EVENTS
===================================================== */

if (withdrawalList) {

    withdrawalList.addEventListener(
        "click",
        function (event) {

            /* =========================================
               APPROVE
            ========================================== */

            if (
                event.target.classList.contains(
                    "approve-withdrawal-btn"
                )
            ) {

                const withdrawalId =
                    event.target.dataset.id;


                approveWithdrawal(
                    withdrawalId
                );

            }


            /* =========================================
               REJECT
            ========================================== */

            if (
                event.target.classList.contains(
                    "reject-withdrawal-btn"
                )
            ) {

                const withdrawalId =
                    event.target.dataset.id;


                rejectWithdrawal(
                    withdrawalId
                );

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

            loadWithdrawals();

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

            const confirmed =
                confirm(
                    "Are you sure you want to logout?"
                );


            if (!confirmed) {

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
            unsubscribeWithdrawals
        ) {

            unsubscribeWithdrawals();

        }

    }
);


/* =====================================================
   CONSOLE
===================================================== */

console.log(
    "KashPoint admin withdrawal system loaded."
);