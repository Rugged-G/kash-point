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
   GET HTML ELEMENTS
===================================================== */

const depositList =
    document.getElementById(
        "depositList"
    );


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
   LISTENER VARIABLES
===================================================== */

let unsubscribeDeposits =
    null;


let unsubscribeWithdrawals =
    null;



/* =====================================================
   CHECK ADMIN LOGIN
===================================================== */

onAuthStateChanged(
    auth,
    function (firebaseUser) {

        console.log(
            "Auth state:",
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
            "Admin verified:",
            currentUser.uid
        );


        /* =============================================
           START BOTH LISTENERS
        ============================================== */

        loadDeposits();

        loadWithdrawals();

    }
);



/* =====================================================
   LOAD DEPOSITS IN REAL TIME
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
       STOP OLD LISTENER
    ============================================== */

    if (unsubscribeDeposits) {

        unsubscribeDeposits();

        unsubscribeDeposits =
            null;

    }


    try {

        const depositsQuery =
            query(
                collection(
                    db,
                    "deposits"
                ),
                orderBy(
                    "createdAt",
                    "desc"
                )
            );


        unsubscribeDeposits =
            onSnapshot(

                depositsQuery,

                function (snapshot) {

                    console.log(
                        "Deposits found:",
                        snapshot.size
                    );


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


                    depositList.innerHTML =
                        "";


                    snapshot.forEach(
                        function (depositDoc) {

                            const deposit =
                                depositDoc.data();


                            const depositItem =
                                document.createElement(
                                    "div"
                                );


                            depositItem.className =
                                "deposit-item";


                            let dateText =
                                "Date unavailable";


                            if (
                                deposit.createdAt &&
                                typeof deposit.createdAt.toDate ===
                                    "function"
                            ) {

                                dateText =
                                    deposit.createdAt
                                        .toDate()
                                        .toLocaleString(
                                            "en-NG"
                                        );

                            }


                            const status =
                                deposit.status ||
                                "Pending";


                            const amount =
                                Number(
                                    deposit.amount || 0
                                );


                            depositItem.innerHTML = `

                                <div class="deposit-info">

                                    <h3>
                                        ₦${amount.toLocaleString(
                                            "en-NG",
                                            {
                                                minimumFractionDigits: 2,
                                                maximumFractionDigits: 2
                                            }
                                        )}
                                    </h3>


                                    <p>
                                        <strong>User ID:</strong>
                                        ${deposit.userId || "N/A"}
                                    </p>


                                    <p>
                                        <strong>Email:</strong>
                                        ${deposit.userEmail || "N/A"}
                                    </p>


                                    <p>
                                        <strong>Method:</strong>
                                        ${deposit.method || "N/A"}
                                    </p>


                                    <p>
                                        <strong>Reference:</strong>
                                        ${deposit.reference || "N/A"}
                                    </p>


                                    <p>
                                        <strong>Date:</strong>
                                        ${dateText}
                                    </p>


                                    <span class="deposit-status">
                                        ${status}
                                    </span>

                                </div>


                                <div class="deposit-actions">

                                    ${
                                        status === "Pending"

                                        ?

                                        `

                                            <button
                                                class="approve-btn"
                                                data-id="${depositDoc.id}"
                                            >
                                                Approve
                                            </button>


                                            <button
                                                class="reject-btn"
                                                data-id="${depositDoc.id}"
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

    }

}



/* =====================================================
   APPROVE DEPOSIT
   EXISTING SYSTEM PRESERVED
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

        const depositRef =
            doc(
                db,
                "deposits",
                depositId
            );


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


        if (
            deposit.status === "Approved"
        ) {

            alert(
                "This deposit has already been approved."
            );

            return;

        }


        if (
            deposit.status === "Rejected"
        ) {

            alert(
                "This deposit has already been rejected."
            );

            return;

        }


        const userRef =
            doc(
                db,
                "users",
                deposit.userId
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


        await updateDoc(
            userRef,
            {

                walletBalance:
                    increment(
                        Number(
                            deposit.amount
                        )
                    ),

                totalEarnings:
                    increment(
                        Number(
                            deposit.amount
                        )
                    )

            }
        );


        await updateDoc(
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


        alert(
            "Deposit approved successfully."
        );


    } catch (error) {

        console.error(
            "Approve deposit error:",
            error
        );


        alert(
            "Unable to approve this deposit."
        );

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


        if (
            deposit.status === "Approved"
        ) {

            alert(
                "This deposit has already been approved."
            );

            return;

        }


        if (
            deposit.status === "Rejected"
        ) {

            alert(
                "This deposit has already been rejected."
            );

            return;

        }


        await updateDoc(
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


        alert(
            "Deposit rejected."
        );


    } catch (error) {

        console.error(
            "Reject deposit error:",
            error
        );


        alert(
            "Unable to reject this deposit."
        );

    }

}



/* =====================================================
   LOAD WITHDRAWALS IN REAL TIME
===================================================== */

function loadWithdrawals() {

    if (!withdrawalList) {

        console.error(
            "withdrawalList was not found in admin.html"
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


                    /* =================================
                       NO WITHDRAWALS
                    ================================== */

                    if (
                        snapshot.empty
                    ) {

                        withdrawalList.innerHTML = `

                            <p class="empty-deposits">
                                No withdrawal requests yet.
                            </p>

                        `;

                        return;

                    }


                    withdrawalList.innerHTML =
                        "";


                    /* =================================
                       DISPLAY WITHDRAWALS
                    ================================== */

                    snapshot.forEach(
                        function (withdrawalDoc) {

                            const withdrawal =
                                withdrawalDoc.data();


                            const withdrawalItem =
                                document.createElement(
                                    "div"
                                );


                            withdrawalItem.className =
                                "withdrawal-item";


                            const amount =
                                Number(
                                    withdrawal.amount || 0
                                );


                            const status =
                                withdrawal.status ||
                                "Pending";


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


                            withdrawalItem.innerHTML = `

                                <div class="withdrawal-info">

                                    <h3>
                                        ₦${amount.toLocaleString(
                                            "en-NG",
                                            {
                                                minimumFractionDigits: 2,
                                                maximumFractionDigits: 2
                                            }
                                        )}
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
                                        ${withdrawal.bankName || withdrawal.bank || "N/A"}
                                    </p>


                                    <p>
                                        <strong>Account Number:</strong>
                                        ${withdrawal.accountNumber || "N/A"}
                                    </p>


                                    <p>
                                        <strong>Account Name:</strong>
                                        ${withdrawal.accountName || "N/A"}
                                    </p>


                                    <p>
                                        <strong>Date:</strong>
                                        ${dateText}
                                    </p>


                                    <span
                                        class="withdrawal-status ${status.toLowerCase()}"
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
                                                class="withdrawal-approve-btn"
                                                data-id="${withdrawalDoc.id}"
                                            >
                                                Approve
                                            </button>


                                            <button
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
                                withdrawalItem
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
            "Failed to start withdrawal listener:",
            error
        );

    }

}



/* =====================================================
   APPROVE WITHDRAWAL
   SAFE WALLET DEDUCTION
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
           REFERENCES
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
           CHECK STATUS
        ============================================== */

        if (
            withdrawal.status === "Approved"
        ) {

            alert(
                "This withdrawal has already been approved."
            );

            return;

        }


        if (
            withdrawal.status === "Rejected"
        ) {

            alert(
                "This withdrawal has already been rejected."
            );

            return;

        }


        const amount =
            Number(
                withdrawal.amount || 0
            );


        if (
            amount <= 0
        ) {

            alert(
                "Invalid withdrawal amount."
            );

            return;

        }


        const userRef =
            doc(
                db,
                "users",
                withdrawal.userId
            );


        /* =============================================
           SAFE FIRESTORE TRANSACTION
        ============================================== */

        await runTransaction(
            db,
            async function (transaction) {

                const latestWithdrawal =
                    await transaction.get(
                        withdrawalRef
                    );


                if (
                    !latestWithdrawal.exists()
                ) {

                    throw new Error(
                        "Withdrawal request no longer exists."
                    );

                }


                const latestData =
                    latestWithdrawal.data();


                /* =====================================
                   PREVENT DOUBLE APPROVAL
                ====================================== */

                if (
                    latestData.status !== "Pending"
                ) {

                    throw new Error(
                        `Withdrawal is already ${latestData.status || "processed"}.`
                    );

                }


                const userSnapshot =
                    await transaction.get(
                        userRef
                    );


                if (
                    !userSnapshot.exists()
                ) {

                    throw new Error(
                        "Customer account could not be found."
                    );

                }


                const user =
                    userSnapshot.data();


                const currentBalance =
                    Number(
                        user.walletBalance || 0
                    );


                /* =====================================
                   CHECK BALANCE
                ====================================== */

                if (
                    currentBalance < amount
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
            "Withdrawal approved and wallet balance deducted successfully."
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


        alert(
            error.message ||
            "Unable to approve withdrawal."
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
                        "Withdrawal request was not found."
                    );

                }


                const withdrawal =
                    withdrawalSnapshot.data();


                /* =====================================
                   PREVENT DOUBLE PROCESSING
                ====================================== */

                if (
                    withdrawal.status !== "Pending"
                ) {

                    throw new Error(
                        `Withdrawal is already ${withdrawal.status || "processed"}.`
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


        alert(
            error.message ||
            "Unable to reject withdrawal."
        );

    }

}



/* =====================================================
   DEPOSIT BUTTON EVENTS
===================================================== */

if (depositList) {

    depositList.addEventListener(
        "click",
        function (event) {

            if (
                event.target.classList.contains(
                    "approve-btn"
                )
            ) {

                const depositId =
                    event.target.dataset.id;


                approveDeposit(
                    depositId
                );

            }


            if (
                event.target.classList.contains(
                    "reject-btn"
                )
            ) {

                const depositId =
                    event.target.dataset.id;


                rejectDeposit(
                    depositId
                );

            }

        }
    );

}



/* =====================================================
   WITHDRAWAL BUTTON EVENTS
===================================================== */

if (withdrawalList) {

    withdrawalList.addEventListener(
        "click",
        function (event) {

            /* =========================================
               APPROVE WITHDRAWAL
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

            }


            /* =========================================
               REJECT WITHDRAWAL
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

            loadDeposits();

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

                /* =============================
                   STOP LISTENERS
                ============================== */

                if (
                    unsubscribeDeposits
                ) {

                    unsubscribeDeposits();

                    unsubscribeDeposits =
                        null;

                }


                if (
                    unsubscribeWithdrawals
                ) {

                    unsubscribeWithdrawals();

                    unsubscribeWithdrawals =
                        null;

                }


                /* =============================
                   LOGOUT
                ============================== */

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
            unsubscribeDeposits
        ) {

            unsubscribeDeposits();

        }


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
    "KashPoint admin dashboard loaded."
);