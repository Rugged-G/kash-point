/* =====================================================
   KASHVICTOR - ADMIN WITHDRAWALS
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
    collection,
    onSnapshot,
    query,
    orderBy,
    doc,
    runTransaction,
    increment
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";



/* =====================================================
   ADMIN UID
===================================================== */

const ADMIN_UID =
    "JCgCx1vg8EM1BitWbrUH65CJvS02";



/* =====================================================
   GET ELEMENTS
===================================================== */

const withdrawalList =
    document.getElementById(
        "withdrawalList"
    );


const pendingCount =
    document.getElementById(
        "pendingCount"
    );


const pendingAmount =
    document.getElementById(
        "pendingAmount"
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
   LISTENER
===================================================== */

let unsubscribeWithdrawals =
    null;



/* =====================================================
   FORMAT MONEY
===================================================== */

function formatMoney(amount) {

    const numericAmount =
        Number(
            amount ?? 0
        );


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
   CHECK ADMIN LOGIN
===================================================== */

onAuthStateChanged(
    auth,
    function (firebaseUser) {

        console.log(
            "Admin withdrawals auth state:",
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
           CHECK ADMIN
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
            "Admin verified for withdrawals:",
            currentUser.uid
        );


        loadWithdrawals();

    }
);



/* =====================================================
   LOAD WITHDRAWALS
   REAL-TIME
===================================================== */

function loadWithdrawals() {

    if (!withdrawalList) {

        console.error(
            "withdrawalList was not found."
        );

        return;

    }


    withdrawalList.innerHTML = `

        <p class="loading">
            Loading withdrawals...
        </p>

    `;


    /* =============================================
       STOP OLD LISTENER
    ============================================== */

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


        unsubscribeWithdrawals =
            onSnapshot(

                withdrawalsQuery,

                function (snapshot) {

                    console.log(
                        "Withdrawals found:",
                        snapshot.size
                    );


                    let numberOfPending =
                        0;


                    let amountOfPending =
                        0;



                    /* =================================
                       EMPTY
                    ================================== */

                    if (
                        snapshot.empty
                    ) {

                        pendingCount.textContent =
                            "0";


                        pendingAmount.textContent =
                            formatMoney(0);


                        withdrawalList.innerHTML = `

                            <p class="empty-withdrawals">
                                No withdrawal requests yet.
                            </p>

                        `;

                        return;

                    }


                    withdrawalList.innerHTML =
                        "";



                    /* =================================
                       DISPLAY EACH WITHDRAWAL
                    ================================== */

                    snapshot.forEach(
                        function (withdrawalDoc) {

                            const withdrawal =
                                withdrawalDoc.data();


                            const amount =
                                Number(
                                    withdrawal.amount || 0
                                );


                            const status =
                                withdrawal.status ||
                                "Pending";


                            /* =========================
                               PENDING COUNTER
                            ========================== */

                            if (
                                status ===
                                "Pending"
                            ) {

                                numberOfPending += 1;

                                amountOfPending +=
                                    amount;

                            }



                            /* =========================
                               CREATE ITEM
                            ========================== */

                            const item =
                                document.createElement(
                                    "div"
                                );


                            item.className =
                                "withdrawal-item";



                            /* =========================
                               DATE
                            ========================== */

                            let dateText =
                                "Date unavailable";


                            if (
                                withdrawal.createdAt &&
                                typeof withdrawal.createdAt.toDate ===
                                    "function"
                            ) {

                                dateText =
                                    withdrawal.createdAt
                                        .toDate()
                                        .toLocaleString(
                                            "en-NG"
                                        );

                            }



                            /* =========================
                               STATUS CLASS
                            ========================== */

                            const statusClass =
                                status
                                    .toLowerCase()
                                    .replace(
                                        /\s+/g,
                                        "-"
                                    );



                            /* =========================
                               HTML
                            ========================== */

                            item.innerHTML = `

                                <div class="withdrawal-info">

                                    <h3>
                                        ${formatMoney(amount)}
                                    </h3>


                                    <p>
                                        <strong>User ID:</strong>
                                        ${withdrawal.userId || "N/A"}
                                    </p>


                                    <p>
                                        <strong>Email:</strong>
                                        ${withdrawal.userEmail || "N/A"}
                                    </p>


                                    <p>
                                        <strong>Bank:</strong>
                                        ${
                                            withdrawal.bankName ||
                                            withdrawal.bank ||
                                            "N/A"
                                        }
                                    </p>


                                    <p>
                                        <strong>Account Number:</strong>
                                        ${
                                            withdrawal.accountNumber ||
                                            "N/A"
                                        }
                                    </p>


                                    <p>
                                        <strong>Account Name:</strong>
                                        ${
                                            withdrawal.accountName ||
                                            "N/A"
                                        }
                                    </p>


                                    <p>
                                        <strong>Date:</strong>
                                        ${dateText}
                                    </p>


                                    <span
                                        class="withdrawal-status ${statusClass}"
                                    >
                                        ${status}
                                    </span>

                                </div>


                                <div class="withdrawal-actions">

                                    ${
                                        status === "Pending"

                                        ?

                                        `

                                            <button
                                                type="button"
                                                class="withdrawal-approve-btn"
                                                data-id="${withdrawalDoc.id}"
                                            >
                                                Approve
                                            </button>


                                            <button
                                                type="button"
                                                class="withdrawal-reject-btn"
                                                data-id="${withdrawalDoc.id}"
                                            >
                                                Reject
                                            </button>

                                        `

                                        :

                                        `

                                            <span class="processed-label">
                                                ${status}
                                            </span>

                                        `
                                    }

                                </div>

                            `;


                            withdrawalList.appendChild(
                                item
                            );

                        }
                    );



                    /* =================================
                       UPDATE SUMMARY
                    ================================== */

                    pendingCount.textContent =
                        String(
                            numberOfPending
                        );


                    pendingAmount.textContent =
                        formatMoney(
                            amountOfPending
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
            "Failed to start withdrawal listener:",
            error
        );

    }

}



/* =====================================================
   APPROVE WITHDRAWAL
===================================================== */

async function approveWithdrawal(
    withdrawalId
) {

    const confirmApproval =
        confirm(
            "Approve this withdrawal and deduct the amount from the customer's wallet?"
        );


    if (!confirmApproval) {

        return;

    }


    try {

        /* =============================================
           WITHDRAWAL REFERENCE
        ============================================== */

        const withdrawalRef =
            doc(
                db,
                "withdrawals",
                withdrawalId
            );


        /*
           IMPORTANT:

           Everything affecting the withdrawal and
           customer's wallet happens inside ONE
           Firestore transaction.
        */

        await runTransaction(
            db,
            async function (transaction) {


                /* =====================================
                   GET WITHDRAWAL
                ====================================== */

                const withdrawalSnapshot =
                    await transaction.get(
                        withdrawalRef
                    );


                if (
                    !withdrawalSnapshot.exists()
                ) {

                    throw new Error(
                        "WITHDRAWAL_NOT_FOUND"
                    );

                }


                const withdrawal =
                    withdrawalSnapshot.data();



                /* =====================================
                   PREVENT DOUBLE PROCESSING
                ====================================== */

                if (
                    withdrawal.status !==
                    "Pending"
                ) {

                    throw new Error(
                        "ALREADY_PROCESSED"
                    );

                }



                /* =====================================
                   AMOUNT
                ====================================== */

                const amount =
                    Number(
                        withdrawal.amount || 0
                    );


                if (
                    amount <= 0
                ) {

                    throw new Error(
                        "INVALID_AMOUNT"
                    );

                }



                /* =====================================
                   USER REFERENCE
                ====================================== */

                const userRef =
                    doc(
                        db,
                        "users",
                        withdrawal.userId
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


                const user =
                    userSnapshot.data();



                /* =====================================
                   CURRENT BALANCE
                ====================================== */

                const currentBalance =
                    Number(
                        user.walletBalance || 0
                    );



                /* =====================================
                   CHECK BALANCE
                ====================================== */

                if (
                    currentBalance <
                    amount
                ) {

                    throw new Error(
                        "INSUFFICIENT_BALANCE"
                    );

                }



                /* =====================================
                   DEDUCT WALLET
                ====================================== */

                transaction.update(
                    userRef,
                    {

                        walletBalance:
                            increment(
                                -amount
                            ),

                        totalWithdrawals:
                            increment(
                                amount
                            )

                    }
                );



                /* =====================================
                   APPROVE WITHDRAWAL
                ====================================== */

                transaction.update(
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

            }
        );


        alert(
            "Withdrawal approved successfully."
        );


    } catch (error) {

        console.error(
            "Approve withdrawal error:",
            error
        );


        if (
            error.message ===
            "INSUFFICIENT_BALANCE"
        ) {

            alert(
                "This customer does not have enough wallet balance for this withdrawal."
            );

            return;

        }


        if (
            error.message ===
            "ALREADY_PROCESSED"
        ) {

            alert(
                "This withdrawal has already been processed."
            );

            return;

        }


        if (
            error.message ===
            "WITHDRAWAL_NOT_FOUND"
        ) {

            alert(
                "Withdrawal request was not found."
            );

            return;

        }


        if (
            error.message ===
            "USER_NOT_FOUND"
        ) {

            alert(
                "The customer's account could not be found."
            );

            return;

        }


        if (
            error.message ===
            "INVALID_AMOUNT"
        ) {

            alert(
                "This withdrawal has an invalid amount."
            );

            return;

        }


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

    const confirmRejection =
        confirm(
            "Are you sure you want to reject this withdrawal?"
        );


    if (!confirmRejection) {

        return;

    }


    try {

        const withdrawalRef =
            doc(
                db,
                "withdrawals",
                withdrawalId
            );


        await runTransaction(
            db,
            async function (transaction) {


                const withdrawalSnapshot =
                    await transaction.get(
                        withdrawalRef
                    );


                if (
                    !withdrawalSnapshot.exists()
                ) {

                    throw new Error(
                        "WITHDRAWAL_NOT_FOUND"
                    );

                }


                const withdrawal =
                    withdrawalSnapshot.data();


                /* =====================================
                   PREVENT DOUBLE PROCESSING
                ====================================== */

                if (
                    withdrawal.status !==
                    "Pending"
                ) {

                    throw new Error(
                        "ALREADY_PROCESSED"
                    );

                }


                /* =====================================
                   REJECT
                ====================================== */

                transaction.update(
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

            }
        );


        alert(
            "Withdrawal rejected successfully."
        );


    } catch (error) {

        console.error(
            "Reject withdrawal error:",
            error
        );


        if (
            error.message ===
            "ALREADY_PROCESSED"
        ) {

            alert(
                "This withdrawal has already been processed."
            );

            return;

        }


        if (
            error.message ===
            "WITHDRAWAL_NOT_FOUND"
        ) {

            alert(
                "Withdrawal request was not found."
            );

            return;

        }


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
                    "withdrawal-approve-btn"
                )
            ) {

                const withdrawalId =
                    event.target.dataset.id;


                approveWithdrawal(
                    withdrawalId
                );

                return;

            }



            /* =========================================
               REJECT
            ========================================== */

            if (
                event.target.classList.contains(
                    "withdrawal-reject-btn"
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


            const confirmLogout =
                confirm(
                    "Are you sure you want to logout?"
                );


            if (!confirmLogout) {

                return;

            }


            try {


                /* ==============================
                   STOP LISTENER
                =============================== */

                if (
                    unsubscribeWithdrawals
                ) {

                    unsubscribeWithdrawals();

                    unsubscribeWithdrawals =
                        null;

                }



                /* ==============================
                   SIGN OUT
                =============================== */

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
    "KashVictor admin withdrawals loaded successfully."
);