/* =====================================================
   KASHPOINT - DEPOSIT JAVASCRIPT
   FIREBASE VERSION
   REAL-TIME DEPOSIT HISTORY
===================================================== */


/* =====================================================
   FIREBASE IMPORTS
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
    addDoc,
    doc,
    getDoc,
    onSnapshot,
    query,
    where,
    orderBy,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


/* =====================================================
   GET ELEMENTS
===================================================== */

const depositForm =
    document.getElementById("depositForm");

const depositAmount =
    document.getElementById("depositAmount");

const paymentMethod =
    document.getElementById("paymentMethod");

const transactionReference =
    document.getElementById("transactionReference");

const depositBtn =
    document.getElementById("depositBtn");

const currentBalance =
    document.getElementById("currentBalance");

const successMessage =
    document.getElementById("successMessage");

const paymentInstructions =
    document.getElementById("paymentInstructions");

const depositHistory =
    document.getElementById("depositHistory");


/* =====================================================
   CURRENT USER
===================================================== */

let currentUser = null;


/* =====================================================
   REAL-TIME LISTENER
===================================================== */

let unsubscribeHistory = null;


/* =====================================================
   CHECK FIREBASE LOGIN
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
           SAVE CURRENT USER
        ============================================== */

        currentUser =
            firebaseUser;


        console.log(
            "Customer logged in:",
            currentUser.uid
        );


        /* =============================================
           LOAD BALANCE
        ============================================== */

        await loadBalance();


        /* =============================================
           LOAD REAL-TIME HISTORY
        ============================================== */

        loadDepositHistory();

    }
);


/* =====================================================
   LOAD CUSTOMER BALANCE
===================================================== */

async function loadBalance() {

    try {

        const userRef =
            doc(
                db,
                "users",
                currentUser.uid
            );


        const userSnapshot =
            await getDoc(
                userRef
            );


        if (!userSnapshot.exists()) {

            console.error(
                "Customer account was not found."
            );

            return;

        }


        const user =
            userSnapshot.data();


        const balance =
            Number(
                user.walletBalance || 0
            );


        if (currentBalance) {

            currentBalance.textContent =
                formatMoney(balance);

        }


    } catch (error) {

        console.error(
            "Error loading balance:",
            error
        );

    }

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
   REAL-TIME DEPOSIT HISTORY
===================================================== */

function loadDepositHistory() {

    if (!depositHistory) {

        return;

    }


    /* =============================================
       SHOW LOADING
    ============================================== */

    depositHistory.innerHTML = `

        <p class="empty-history">
            Loading deposit history...
        </p>

    `;


    /* =============================================
       STOP OLD LISTENER
    ============================================== */

    if (unsubscribeHistory) {

        unsubscribeHistory();

    }


    /* =============================================
       QUERY CUSTOMER DEPOSITS
    ============================================== */

    const depositsQuery =
        query(
            collection(
                db,
                "deposits"
            ),

            where(
                "userId",
                "==",
                currentUser.uid
            ),

            orderBy(
                "createdAt",
                "desc"
            )
        );


    /* =============================================
       REAL-TIME FIRESTORE LISTENER
    ============================================== */

    unsubscribeHistory =
        onSnapshot(

            depositsQuery,

            function (snapshot) {

                console.log(
                    "Customer deposits found:",
                    snapshot.size
                );


                /* =================================
                   NO HISTORY
                ================================== */

                if (snapshot.empty) {

                    depositHistory.innerHTML = `

                        <p class="empty-history">
                            No deposits yet.
                        </p>

                    `;

                    return;

                }


                /* =================================
                   CLEAR OLD HISTORY
                ================================== */

                depositHistory.innerHTML = "";


                /* =================================
                   DISPLAY TRANSACTIONS
                ================================== */

                snapshot.forEach(
                    function (depositSnapshot) {

                        const deposit =
                            depositSnapshot.data();


                        const depositItem =
                            document.createElement(
                                "div"
                            );


                        depositItem.className =
                            "deposit-item";


                        /* =============================
                           AMOUNT
                        ============================== */

                        const amount =
                            Number(
                                deposit.amount || 0
                            );


                        /* =============================
                           STATUS
                        ============================== */

                        const status =
                            deposit.status ||
                            "Pending";


                        /* =============================
                           DATE
                        ============================== */

                        let dateText =
                            "Date unavailable";


                        if (
                            deposit.createdAt &&
                            deposit.createdAt.toDate
                        ) {

                            dateText =
                                deposit.createdAt
                                    .toDate()
                                    .toLocaleString(
                                        "en-NG"
                                    );

                        }


                        /* =============================
                           STATUS CLASS
                        ============================== */

                        let statusClass =
                            "pending";


                        if (
                            status === "Approved"
                        ) {

                            statusClass =
                                "approved";

                        }


                        if (
                            status === "Rejected"
                        ) {

                            statusClass =
                                "rejected";

                        }


                        /* =============================
                           TRANSACTION ID
                        ============================== */

                        const transactionId =
                            depositSnapshot.id;


                        /* =============================
                           DISPLAY
                        ============================== */

                        depositItem.innerHTML = `

                            <div class="deposit-info">

                                <h3>
                                    ${formatMoney(amount)}
                                </h3>


                                <p>
                                    <strong>
                                        Method:
                                    </strong>

                                    ${
                                        deposit.method ||
                                        "N/A"
                                    }
                                </p>


                                <p>
                                    <strong>
                                        Reference:
                                    </strong>

                                    ${
                                        deposit.reference ||
                                        "N/A"
                                    }
                                </p>


                                <p>
                                    <strong>
                                        Date:
                                    </strong>

                                    ${dateText}
                                </p>


                                <p>
                                    <strong>
                                        Transaction ID:
                                    </strong>

                                    ${transactionId}
                                </p>

                            </div>


                            <div>

                                <span
                                    class="deposit-status ${statusClass}"
                                >
                                    ${status}
                                </span>

                            </div>

                        `;


                        depositHistory.appendChild(
                            depositItem
                        );

                    }
                );

            },

            function (error) {

                console.error(
                    "Deposit history listener error:",
                    error
                );


                depositHistory.innerHTML = `

                    <p class="empty-history">
                        Unable to load deposit history.
                    </p>

                `;

            }

        );

}


/* =====================================================
   PAYMENT METHOD INSTRUCTIONS
===================================================== */

if (paymentMethod) {

    paymentMethod.addEventListener(
        "change",
        function () {

            const method =
                paymentMethod.value;


            if (
                method === "bank"
            ) {

                paymentInstructions.innerHTML = `

                    <h3>
                        Bank Transfer
                    </h3>

                    <p>
                        Transfer your money to the
                        KashPoint account provided by the
                        administrator.
                    </p>

                    <p>
                        After making the transfer,
                        enter your transaction reference
                        below.
                    </p>

                `;

            }


            else if (
                method === "ussd"
            ) {

                paymentInstructions.innerHTML = `

                    <h3>
                        USSD Payment
                    </h3>

                    <p>
                        Complete your payment using the
                        USSD instructions provided by
                        KashPoint.
                    </p>

                    <p>
                        After completing the payment,
                        enter your transaction reference
                        below.
                    </p>

                `;

            }


            else {

                paymentInstructions.innerHTML = `

                    <h3>
                        Payment Instructions
                    </h3>

                    <p>
                        Select a payment method above
                        to see the payment instructions.
                    </p>

                `;

            }

        }
    );

}


/* =====================================================
   SHOW ERROR
===================================================== */

function showError(
    elementId,
    message
) {

    const errorElement =
        document.getElementById(
            elementId
        );


    if (errorElement) {

        errorElement.textContent =
            message;

    }

}


/* =====================================================
   CLEAR ERRORS
===================================================== */

function clearErrors() {

    const errors =
        document.querySelectorAll(
            ".error-message"
        );


    errors.forEach(
        function (error) {

            error.textContent =
                "";

        }
    );

}


/* =====================================================
   SUBMIT DEPOSIT
===================================================== */

if (depositForm) {

    depositForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            clearErrors();


            /* =========================================
               CHECK USER
            ========================================== */

            if (!currentUser) {

                showError(
                    "amountError",
                    "Please login before making a deposit."
                );

                return;

            }


            /* =========================================
               GET VALUES
            ========================================== */

            const amountValue =
                depositAmount.value.trim();


            const methodValue =
                paymentMethod.value;


            const referenceValue =
                transactionReference.value.trim();


            const amount =
                Number(
                    amountValue
                );


            let valid = true;


            /* =========================================
               AMOUNT
            ========================================== */

            if (
                !amountValue ||
                isNaN(amount) ||
                amount < 100
            ) {

                showError(
                    "amountError",
                    "Minimum deposit amount is ₦100."
                );

                valid = false;

            }


            /* =========================================
               METHOD
            ========================================== */

            if (!methodValue) {

                showError(
                    "methodError",
                    "Please select a payment method."
                );

                valid = false;

            }


            /* =========================================
               REFERENCE
            ========================================== */

            if (
                referenceValue.length < 3
            ) {

                showError(
                    "referenceError",
                    "Please enter your transaction reference."
                );

                valid = false;

            }


            /* =========================================
               STOP IF INVALID
            ========================================== */

            if (!valid) {

                return;

            }


            /* =========================================
               DISABLE BUTTON
            ========================================== */

            depositBtn.disabled =
                true;


            depositBtn.textContent =
                "Submitting...";


            try {

                /* =====================================
                   CREATE DEPOSIT
                ====================================== */

                const depositData = {

                    userId:
                        currentUser.uid,

                    userEmail:
                        currentUser.email,

                    amount:
                        amount,

                    method:
                        methodValue,

                    reference:
                        referenceValue,

                    status:
                        "Pending",

                    createdAt:
                        serverTimestamp()

                };


                /* =====================================
                   SAVE TO FIRESTORE
                ====================================== */

                const depositRef =
                    await addDoc(
                        collection(
                            db,
                            "deposits"
                        ),
                        depositData
                    );


                console.log(
                    "Deposit created:",
                    depositRef.id
                );


                /* =====================================
                   SUCCESS MESSAGE
                ====================================== */

                successMessage.textContent =
                    "Deposit submitted successfully! It is now pending admin approval.";

                successMessage.classList.add(
                    "show"
                );


                /* =====================================
                   RESET FORM
                ====================================== */

                depositForm.reset();


                paymentInstructions.innerHTML = `

                    <h3>
                        Payment Instructions
                    </h3>

                    <p>
                        Select a payment method above
                        to see the payment instructions.
                    </p>

                `;


            } catch (error) {

                console.error(
                    "Deposit creation error:",
                    error
                );


                showError(
                    "referenceError",
                    "Unable to submit deposit. Please try again."
                );

            }


            /* =========================================
               ENABLE BUTTON
            ========================================== */

            depositBtn.disabled =
                false;


            depositBtn.textContent =
                "Submit Deposit";

        }
    );

}


/* =====================================================
   CLEAR ERRORS WHEN TYPING
===================================================== */

const formInputs =
    document.querySelectorAll(
        "#depositForm input, #depositForm select"
    );


formInputs.forEach(
    function (input) {

        input.addEventListener(
            "input",
            function () {

                const errorId =
                    input.id +
                    "Error";


                const errorElement =
                    document.getElementById(
                        errorId
                    );


                if (errorElement) {

                    errorElement.textContent =
                        "";

                }

            }
        );

    }
);


/* =====================================================
   CONSOLE
===================================================== */

console.log(
    "KashPoint Firebase deposit page loaded successfully."
);