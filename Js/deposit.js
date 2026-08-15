/* =====================================================
   KASHVICTOR - DEPOSIT JAVASCRIPT
   FIREBASE VERSION
   REAL-TIME DEPOSIT HISTORY + RECENT ACTIVITY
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
   REAL-TIME HISTORY LISTENER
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
            "KashVictor customer logged in:",
            currentUser.uid
        );


        /* =============================================
           LOAD BALANCE
        ============================================== */

        await loadBalance();


        /* =============================================
           LOAD DEPOSIT HISTORY
        ============================================== */

        loadDepositHistory();

    }
);


/* =====================================================
   LOAD CUSTOMER BALANCE
===================================================== */

async function loadBalance() {

    if (!currentUser) {

        return;

    }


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
                "Customer account was not found in Firestore."
            );


            if (currentBalance) {

                currentBalance.textContent =
                    formatMoney(0);

            }


            return;

        }


        const user =
            userSnapshot.data();


        const balance =
            Number(
                user.walletBalance ?? 0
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


        if (currentBalance) {

            currentBalance.textContent =
                formatMoney(0);

        }

    }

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

function formatDepositDate(timestamp) {

    if (
        !timestamp ||
        typeof timestamp.toDate !== "function"
    ) {

        return "Date unavailable";

    }


    try {

        return timestamp
            .toDate()
            .toLocaleString(
                "en-NG",
                {
                    dateStyle: "medium",
                    timeStyle: "short"
                }
            );

    } catch (error) {

        console.error(
            "Date formatting error:",
            error
        );


        return "Date unavailable";

    }

}


/* =====================================================
   REAL-TIME DEPOSIT HISTORY
===================================================== */

function loadDepositHistory() {

    if (!depositHistory) {

        console.error(
            "Deposit history element was not found."
        );

        return;

    }


    if (!currentUser) {

        depositHistory.innerHTML = `

            <p class="empty-history">
                Please login to view your deposit history.
            </p>

        `;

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

        unsubscribeHistory =
            null;

    }


    /* =============================================
       QUERY ONLY BY USER ID
       
       IMPORTANT:
       We intentionally DO NOT use orderBy()
       here. This prevents Firestore index
       problems.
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
                    "KashVictor deposits found:",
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
                   CONVERT SNAPSHOT TO ARRAY
                ================================== */

                const deposits = [];


                snapshot.forEach(
                    function (depositSnapshot) {

                        deposits.push({

                            id:
                                depositSnapshot.id,

                            data:
                                depositSnapshot.data()

                        });

                    }
                );


                /* =================================
                   SORT NEWEST FIRST

                   This replaces Firestore orderBy()
                ================================== */

                deposits.sort(
                    function (a, b) {

                        const dateA =
                            a.data.createdAt &&
                            typeof a.data.createdAt.toMillis === "function"

                                ?

                            a.data.createdAt.toMillis()

                                :

                            0;


                        const dateB =
                            b.data.createdAt &&
                            typeof b.data.createdAt.toMillis === "function"

                                ?

                            b.data.createdAt.toMillis()

                                :

                            0;


                        return dateB - dateA;

                    }
                );


                /* =================================
                   CLEAR OLD HISTORY
                ================================== */

                depositHistory.innerHTML = "";


                /* =================================
                   DISPLAY TRANSACTIONS
                ================================== */

                deposits.forEach(
                    function (depositItemData) {

                        const deposit =
                            depositItemData.data;


                        const transactionId =
                            depositItemData.id;


                        /* =============================
                           CREATE CONTAINER
                        ============================== */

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
                                deposit.amount ?? 0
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

                        const dateText =
                            formatDepositDate(
                                deposit.createdAt
                            );


                        /* =============================
                           STATUS CLASS
                        ============================== */

                        let statusClass =
                            "pending";


                        if (
                            String(status).toLowerCase()
                            === "approved"
                        ) {

                            statusClass =
                                "approved";

                        }


                        else if (
                            String(status).toLowerCase()
                            === "rejected"
                        ) {

                            statusClass =
                                "rejected";

                        }


                        /* =============================
                           PAYMENT METHOD
                        ============================== */

                        let methodText =
                            deposit.method ||
                            "N/A";


                        if (
                            methodText === "bank"
                        ) {

                            methodText =
                                "Bank Transfer";

                        }


                        else if (
                            methodText === "ussd"
                        ) {

                            methodText =
                                "USSD";

                        }


                        /* =============================
                           CREATE DISPLAY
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
                                        transactionId
                                    )}

                                </p>

                            </div>


                            <div>

                                <span
                                    class="deposit-status ${statusClass}"
                                >
                                    ${escapeHTML(
                                        status
                                    )}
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
   ESCAPE HTML
   Prevents user-entered reference text from
   being interpreted as HTML.
===================================================== */

function escapeHTML(value) {

    return String(value)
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
   PAYMENT METHOD INSTRUCTIONS
===================================================== */

if (paymentMethod) {

    paymentMethod.addEventListener(
        "change",
        function () {

            const method =
                paymentMethod.value;


            /* =========================================
               BANK TRANSFER
            ========================================== */

            if (
                method === "bank"
            ) {

                paymentInstructions.innerHTML = `

                    <h3>
                        Bank Transfer
                    </h3>

                    <p>
                        Transfer your money to the
                        account provided by the
                        administrator.
                    </p>

                    <p>
                        After making the transfer,
                        enter your transaction reference
                        below.
                    </p>

                `;

            }


            /* =========================================
               USSD
            ========================================== */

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
                        KashVictor.
                    </p>

                    <p>
                        <strong>
                            Bank Name:
                        </strong>
                        Opay
                    </p>

                    <p>
                        <strong>
                            Account Number:
                        </strong>
                        9030554315
                    </p>

                    <p>
                        <strong>
                            Account Name:
                        </strong>
                        Daniel Victor Audu
                    </p>

                    <p>
                        After completing the payment,
                        enter your transaction reference
                        below.
                    </p>

                `;

            }


            /* =========================================
               NO METHOD
            ========================================== */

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
                depositAmount
                    ? depositAmount.value.trim()
                    : "";


            const methodValue =
                paymentMethod
                    ? paymentMethod.value
                    : "";


            const referenceValue =
                transactionReference
                    ? transactionReference.value.trim()
                    : "";


            const amount =
                Number(
                    amountValue
                );


            let valid = true;


            /* =========================================
               VALIDATE AMOUNT
            ========================================== */

            if (
                !amountValue ||
                !Number.isFinite(amount) ||
                amount < 100
            ) {

                showError(
                    "amountError",
                    "Minimum deposit amount is ₦100."
                );

                valid = false;

            }


            /* =========================================
               VALIDATE METHOD
            ========================================== */

            if (!methodValue) {

                showError(
                    "methodError",
                    "Please select a payment method."
                );

                valid = false;

            }


            /* =========================================
               VALIDATE REFERENCE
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

            if (depositBtn) {

                depositBtn.disabled =
                    true;

                depositBtn.textContent =
                    "Submitting...";

            }


            try {

                /* =====================================
                   CREATE DEPOSIT DATA
                ====================================== */

                const depositData = {

                    userId:
                        currentUser.uid,

                    userEmail:
                        currentUser.email || "",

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
                   SAVE DEPOSIT TO FIRESTORE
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
                    "KashVictor deposit created:",
                    depositRef.id
                );


                /* =====================================
                   CREATE RECENT ACTIVITY
                   
                   This creates:
                   
                   users
                   └── USER_UID
                       └── activities
                           └── ACTIVITY_ID
                ====================================== */

                try {

                    await addDoc(
                        collection(
                            db,
                            "users",
                            currentUser.uid,
                            "activities"
                        ),
                        {

                            title:
                                "Deposit Submitted",

                            description:
                                `Your ${formatMoney(amount)} deposit has been submitted and is awaiting admin approval.`,

                            type:
                                "deposit",

                            amount:
                                amount,

                            direction:
                                "credit",

                            createdAt:
                                serverTimestamp()

                        }
                    );


                    console.log(
                        "Recent deposit activity created successfully."
                    );


                } catch (activityError) {

                    console.error(
                        "Could not create deposit activity:",
                        activityError
                    );

                }


                /* =====================================
                   SUCCESS MESSAGE
                ====================================== */

                if (successMessage) {

                    successMessage.textContent =
                        "Deposit submitted successfully! It is now pending admin approval.";

                    successMessage.classList.add(
                        "show"
                    );

                }


                /* =====================================
                   RESET FORM
                ====================================== */

                depositForm.reset();


                /* =====================================
                   RESET PAYMENT INSTRUCTIONS
                ====================================== */

                if (paymentInstructions) {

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


                /* =====================================
                   HISTORY NOTE
                   
                   onSnapshot() automatically detects
                   the new deposit.
                ====================================== */

                console.log(
                    "Deposit history will update automatically."
                );


            } catch (error) {

                console.error(
                    "Deposit creation error:",
                    error
                );


                if (
                    error.code ===
                    "permission-denied"
                ) {

                    showError(
                        "referenceError",
                        "Firebase denied this deposit. Please check your Firestore security rules."
                    );

                }

                else {

                    showError(
                        "referenceError",
                        "Unable to submit deposit. Please try again."
                    );

                }

            }


            /* =========================================
               ENABLE BUTTON
            ========================================== */

            if (depositBtn) {

                depositBtn.disabled =
                    false;

                depositBtn.textContent =
                    "Submit Deposit";

            }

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


        input.addEventListener(
            "change",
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
    "KashVictor Firebase deposit page loaded successfully."
);

console.log(
    "Recent Activity support is enabled."
);