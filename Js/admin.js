/* =====================================================
   KASHVICTOR - ADMIN DASHBOARD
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
    where,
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


/* =====================================================
   CURRENT ADMIN
===================================================== */

let currentUser =
    null;


/* =====================================================
   LISTENER
===================================================== */

let unsubscribeDeposits =
    null;


let unsubscribeWithdrawalCount =
    null;


/* =====================================================
   CHECK ADMIN LOGIN
===================================================== */

onAuthStateChanged(
    auth,
    function (firebaseUser) {

        console.log(
            "Admin auth state:",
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
            "Admin verified:",
            currentUser.uid
        );


        /* =============================================
           LOAD ADMIN DATA
        ============================================== */

        loadDeposits();

        loadWithdrawalCount();

    }
);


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


                    depositList.innerHTML =
                        "";


                    /* =================================
                       DISPLAY DEPOSITS
                    ================================== */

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


                            /* =========================
                               DATE
                            ========================== */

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


                            /* =========================
                               STATUS
                            ========================== */

                            const status =
                                deposit.status ||
                                "Pending";


                            /* =========================
                               AMOUNT
                            ========================== */

                            const amount =
                                Number(
                                    deposit.amount || 0
                                );


                            /* =========================
                               HTML
                            ========================== */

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
   LOAD PENDING WITHDRAWAL COUNT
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


        /* =============================================
           CHECK STATUS
        ============================================== */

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


        /* =============================================
           USER REFERENCE
        ============================================== */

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


        /* =============================================
           ADD MONEY TO WALLET
        ============================================== */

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


        /* =============================================
           MARK DEPOSIT APPROVED
        ============================================== */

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


        /* =============================================
           CHECK STATUS
        ============================================== */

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


        /* =============================================
           REJECT
        ============================================== */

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
   DEPOSIT BUTTON EVENTS
===================================================== */

if (depositList) {

    depositList.addEventListener(
        "click",
        function (event) {

            /* =========================================
               APPROVE
            ========================================== */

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


            /* =========================================
               REJECT
            ========================================== */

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
   REFRESH
===================================================== */

if (refreshBtn) {

    refreshBtn.addEventListener(
        "click",
        function () {

            loadDeposits();

            loadWithdrawalCount();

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
                   STOP LISTENERS
                ====================================== */

                if (
                    unsubscribeDeposits
                ) {

                    unsubscribeDeposits();

                    unsubscribeDeposits =
                        null;

                }


                if (
                    unsubscribeWithdrawalCount
                ) {

                    unsubscribeWithdrawalCount();

                    unsubscribeWithdrawalCount =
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

    }
);


/* =====================================================
   CONSOLE
===================================================== */

console.log(
    "KashVictor admin dashboard loaded successfully."
);