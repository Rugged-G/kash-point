/* =====================================================
   KASHPOINT - ADMIN JAVASCRIPT
   REAL-TIME DEPOSIT SYSTEM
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
   GET HTML ELEMENTS
===================================================== */

const depositList =
    document.getElementById("depositList");

const refreshBtn =
    document.getElementById("refreshBtn");

const logoutBtn =
    document.getElementById("logoutBtn");


/* =====================================================
   CURRENT ADMIN
===================================================== */

let currentUser = null;


/* =====================================================
   REAL-TIME LISTENER
===================================================== */

let unsubscribeDeposits = null;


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

            console.log(
                "No Firebase user logged in."
            );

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

            console.log(
                "Access denied:",
                firebaseUser.uid
            );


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
           START REAL-TIME DEPOSIT LISTENER
        ============================================== */

        loadDeposits();

    }
);


/* =====================================================
   LOAD DEPOSITS IN REAL TIME
===================================================== */

function loadDeposits() {

    console.log(
        "Starting real-time deposit listener..."
    );


    if (!depositList) {

        console.error(
            "depositList element was not found in admin.html"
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

        unsubscribeDeposits = null;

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


        /* =============================================
           REAL-TIME FIRESTORE LISTENER
        ============================================== */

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


                    /* =================================
                       CLEAR OLD CONTENT
                    ================================== */

                    depositList.innerHTML = "";


                    /* =================================
                       DISPLAY EVERY DEPOSIT
                    ================================== */

                    snapshot.forEach(
                        function (depositDoc) {

                            const deposit =
                                depositDoc.data();


                            console.log(
                                "Deposit:",
                                depositDoc.id,
                                deposit
                            );


                            const depositItem =
                                document.createElement(
                                    "div"
                                );


                            depositItem.className =
                                "deposit-item";


                            /* =============================
                               DATE
                            ============================== */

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


                            /* =============================
                               STATUS
                            ============================== */

                            const status =
                                deposit.status ||
                                "Pending";


                            /* =============================
                               AMOUNT
                            ============================== */

                            const amount =
                                Number(
                                    deposit.amount || 0
                                );


                            /* =============================
                               CREATE DEPOSIT CARD
                            ============================== */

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
                        "REAL-TIME FIRESTORE ERROR:",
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
           GET DEPOSIT
        ============================================== */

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
           PREVENT DOUBLE PROCESSING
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
           GET CUSTOMER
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
           ADD MONEY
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
           UPDATE DEPOSIT STATUS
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


        /*
           DO NOT CALL loadDeposits() HERE.

           Firestore's onSnapshot listener
           automatically updates the screen.
        */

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

        /* =============================================
           GET DEPOSIT
        ============================================== */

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
           PREVENT DOUBLE PROCESSING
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
           UPDATE STATUS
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


        /*
           onSnapshot automatically updates
           the admin dashboard.
        */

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
   APPROVE / REJECT BUTTONS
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
   REFRESH BUTTON
===================================================== */

if (refreshBtn) {

    refreshBtn.addEventListener(
        "click",
        function () {

            /*
               We don't actually need to manually
               reload because Firestore is already
               listening in real time.

               Calling loadDeposits() here simply
               restarts the listener.
            */

            loadDeposits();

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
                   STOP FIRESTORE LISTENER
                ============================== */

                if (
                    unsubscribeDeposits
                ) {

                    unsubscribeDeposits();

                    unsubscribeDeposits =
                        null;

                }


                /* =============================
                   FIREBASE LOGOUT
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
   CONSOLE
===================================================== */

console.log(
    "KashPoint real-time admin dashboard loaded successfully."
);