/* =====================================================
   KASHPOINT - WITHDRAWAL JAVASCRIPT
   COMPLETE WORKING VERSION
===================================================== */


/* =====================================================
   FIREBASE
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
    doc,
    getDoc,
    addDoc,
    query,
    where,
    onSnapshot,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


/* =====================================================
   GET ELEMENTS
===================================================== */

const availableBalance =
    document.getElementById("availableBalance");

const withdrawalAmount =
    document.getElementById("withdrawalAmount");

const bank =
    document.getElementById("bank");

const accountNumber =
    document.getElementById("accountNumber");

const accountName =
    document.getElementById("accountName");

const withdrawBtn =
    document.getElementById("withdrawBtn");

const withdrawalForm =
    document.getElementById("withdrawalForm");

const amountError =
    document.getElementById("amountError");

const bankError =
    document.getElementById("bankError");

const accountNumberError =
    document.getElementById("accountNumberError");

const withdrawalHistory =
    document.getElementById("withdrawalHistory");

const successMessage =
    document.getElementById("successMessage");


/* =====================================================
   CURRENT USER
===================================================== */

let currentUser = null;

let userData = null;

let unsubscribeWithdrawals = null;


/* =====================================================
   FORMAT MONEY
===================================================== */

function formatMoney(amount) {

    return "₦" +
        Number(amount || 0).toLocaleString(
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
        .toLocaleString("en-NG");

}


/* =====================================================
   SHOW ERROR
===================================================== */

function showError(
    element,
    message
) {

    if (element) {

        element.textContent =
            message;

    }

}


/* =====================================================
   CLEAR ERRORS
===================================================== */

function clearErrors() {

    showError(
        amountError,
        ""
    );

    showError(
        bankError,
        ""
    );

    showError(
        accountNumberError,
        ""
    );

}


/* =====================================================
   LOAD USER
===================================================== */

onAuthStateChanged(
    auth,
    async function (firebaseUser) {

        /* =============================================
           CHECK LOGIN
        ============================================== */

        if (!firebaseUser) {

            window.location.href =
                "login.html";

            return;

        }


        currentUser =
            firebaseUser;


        console.log(
            "Withdrawal user:",
            currentUser.uid
        );


        try {

            /* =========================================
               GET USER DOCUMENT
            ========================================== */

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

                alert(
                    "Your account information could not be found."
                );

                window.location.href =
                    "login.html";

                return;

            }


            userData =
                userSnapshot.data();


            /* =========================================
               DISPLAY BALANCE
            ========================================== */

            updateBalanceDisplay();


            /* =========================================
               LOAD HISTORY
            ========================================== */

            loadWithdrawalHistory();


        } catch (error) {

            console.error(
                "Unable to load withdrawal account:",
                error
            );


            alert(
                "Unable to load your account."
            );

        }

    }
);


/* =====================================================
   UPDATE BALANCE
===================================================== */

function updateBalanceDisplay() {

    if (!availableBalance) {

        return;

    }


    availableBalance.textContent =
        formatMoney(
            userData?.walletBalance || 0
        );

}


/* =====================================================
   ACCOUNT NUMBER - ONLY NUMBERS
===================================================== */

if (accountNumber) {

    accountNumber.addEventListener(
        "input",
        function () {

            accountNumber.value =
                accountNumber.value.replace(
                    /\D/g,
                    ""
                );


            showError(
                accountNumberError,
                ""
            );

        }
    );

}


/* =====================================================
   BANK CHANGE
===================================================== */

if (bank) {

    bank.addEventListener(
        "change",
        function () {

            showError(
                bankError,
                ""
            );

        }
    );

}


/* =====================================================
   AMOUNT INPUT
===================================================== */

if (withdrawalAmount) {

    withdrawalAmount.addEventListener(
        "input",
        function () {

            showError(
                amountError,
                ""
            );

        }
    );

}


/* =====================================================
   ACCOUNT NAME INPUT
===================================================== */

if (accountName) {

    accountName.addEventListener(
        "input",
        function () {

            showError(
                accountNumberError,
                ""
            );

        }
    );

}


/* =====================================================
   LOAD WITHDRAWAL HISTORY
===================================================== */

function loadWithdrawalHistory() {

    if (!withdrawalHistory) {

        return;

    }


    withdrawalHistory.innerHTML = `

        <p class="loading">
            Loading withdrawal history...
        </p>

    `;


    try {

        /* =============================================
           QUERY ONLY BY USER

           We deliberately do not use orderBy()
           here so Firestore does not require a
           composite index.
        ============================================== */

        const withdrawalsQuery =
            query(
                collection(
                    db,
                    "withdrawals"
                ),
                where(
                    "userId",
                    "==",
                    currentUser.uid
                )
            );


        /* =============================================
           REMOVE OLD LISTENER
        ============================================== */

        if (unsubscribeWithdrawals) {

            unsubscribeWithdrawals();

        }


        /* =============================================
           REAL-TIME LISTENER
        ============================================== */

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

                    if (snapshot.empty) {

                        withdrawalHistory.innerHTML = `

                            <p class="empty-history">
                                No withdrawals yet.
                            </p>

                        `;

                        return;

                    }


                    /* =================================
                       GET DOCUMENTS
                    ================================== */

                    const withdrawals =
                        snapshot.docs.map(
                            function (docSnapshot) {

                                return {

                                    id:
                                        docSnapshot.id,

                                    ...docSnapshot.data()

                                };

                            }
                        );


                    /* =================================
                       SORT NEWEST FIRST
                    ================================== */

                    withdrawals.sort(
                        function (a, b) {

                            const dateA =
                                a.createdAt?.toMillis
                                    ? a.createdAt.toMillis()
                                    : 0;


                            const dateB =
                                b.createdAt?.toMillis
                                    ? b.createdAt.toMillis()
                                    : 0;


                            return dateB - dateA;

                        }
                    );


                    withdrawalHistory.innerHTML =
                        "";


                    /* =================================
                       DISPLAY HISTORY
                    ================================== */

                    withdrawals.forEach(
                        function (withdrawal) {

                            const item =
                                document.createElement(
                                    "div"
                                );


                            item.className =
                                "withdrawal-item";


                            const status =
                                String(
                                    withdrawal.status ||
                                    "Pending"
                                );


                            const statusClass =
                                status
                                    .toLowerCase()
                                    .replace(
                                        /\s+/g,
                                        "-"
                                    );


                            item.innerHTML = `

                                <div>

                                    <h3>
                                        ${formatMoney(
                                            withdrawal.amount
                                        )}
                                    </h3>


                                    <p>
                                        ${
                                            withdrawal.bankName ||
                                            withdrawal.bank ||
                                            "Bank"
                                        }
                                        •
                                        ${
                                            withdrawal.accountNumber ||
                                            "N/A"
                                        }
                                    </p>


                                    <p>
                                        ${
                                            withdrawal.accountName ||
                                            "Account Holder"
                                        }
                                    </p>


                                    <p>
                                        ${
                                            formatDate(
                                                withdrawal.createdAt
                                            )
                                        }
                                    </p>

                                </div>


                                <span
                                    class="withdrawal-status ${statusClass}"
                                >
                                    ${status}
                                </span>

                            `;


                            withdrawalHistory.appendChild(
                                item
                            );

                        }
                    );

                },

                function (error) {

                    console.error(
                        "Withdrawal history error:",
                        error
                    );


                    withdrawalHistory.innerHTML = `

                        <p class="empty-history">
                            Unable to load withdrawal history.
                        </p>

                    `;

                }

            );


    } catch (error) {

        console.error(
            "Unable to start withdrawal history:",
            error
        );


        withdrawalHistory.innerHTML = `

            <p class="empty-history">
                Unable to load withdrawal history.
            </p>

        `;

    }

}


/* =====================================================
   CREATE WITHDRAWAL
===================================================== */

if (withdrawalForm) {

    withdrawalForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            clearErrors();


            /* =========================================
               CHECK LOGIN
            ========================================== */

            if (!currentUser) {

                alert(
                    "Your session has expired. Please login again."
                );

                window.location.href =
                    "login.html";

                return;

            }


            /* =========================================
               GET VALUES
            ========================================== */

            const amount =
                Number(
                    withdrawalAmount.value
                );


            const bankCode =
                bank.value;


            const accountNumberValue =
                accountNumber.value.trim();


            const accountNameValue =
                accountName.value.trim();


            const balance =
                Number(
                    userData?.walletBalance || 0
                );


            /* =========================================
               VALIDATE AMOUNT
            ========================================== */

            if (
                !amount ||
                amount < 100
            ) {

                showError(
                    amountError,
                    "Minimum withdrawal is ₦100."
                );

                return;

            }


            /* =========================================
               CHECK BALANCE
            ========================================== */

            if (
                amount > balance
            ) {

                showError(
                    amountError,
                    "Insufficient wallet balance."
                );

                return;

            }


            /* =========================================
               CHECK BANK
            ========================================== */

            if (!bankCode) {

                showError(
                    bankError,
                    "Please select your bank."
                );

                return;

            }


            /* =========================================
               CHECK ACCOUNT NUMBER
            ========================================== */

            if (
                accountNumberValue.length !== 10
            ) {

                showError(
                    accountNumberError,
                    "Account number must contain 10 digits."
                );

                return;

            }


            /* =========================================
               CHECK ACCOUNT NAME
            ========================================== */

            if (
                accountNameValue.length < 2
            ) {

                showError(
                    accountNumberError,
                    "Please enter the account name."
                );

                return;

            }


            /* =========================================
               DISABLE BUTTON
            ========================================== */

            withdrawBtn.disabled =
                true;


            withdrawBtn.textContent =
                "Submitting...";


            try {

                /* =====================================
                   CREATE WITHDRAWAL
                ====================================== */

                const withdrawalData = {

                    userId:
                        currentUser.uid,

                    userEmail:
                        currentUser.email || "",

                    amount:
                        amount,

                    bank:
                        bankCode,

                    accountNumber:
                        accountNumberValue,

                    accountName:
                        accountNameValue,

                    status:
                        "Pending",

                    createdAt:
                        serverTimestamp()

                };


                const withdrawalRef =
                    await addDoc(
                        collection(
                            db,
                            "withdrawals"
                        ),
                        withdrawalData
                    );


                console.log(
                    "Withdrawal created:",
                    withdrawalRef.id
                );


                /* =====================================
                   SUCCESS MESSAGE
                ====================================== */

                if (successMessage) {

                    successMessage.textContent =
                        "Withdrawal request submitted successfully. It is now pending review.";

                    successMessage.classList.add(
                        "show"
                    );

                }


                /* =====================================
                   RESET FORM
                ====================================== */

                withdrawalAmount.value =
                    "";

                bank.value =
                    "";

                accountNumber.value =
                    "";

                accountName.value =
                    "";


                /* =====================================
                   IMPORTANT

                   DO NOT DEDUCT BALANCE HERE.

                   Admin approval will handle the
                   wallet deduction later.
                ====================================== */


            } catch (error) {

                console.error(
                    "Withdrawal creation error:",
                    error
                );


                if (
                    error.code ===
                    "permission-denied"
                ) {

                    showError(
                        amountError,
                        "You do not have permission to create a withdrawal."
                    );

                } else {

                    showError(
                        amountError,
                        "Unable to submit withdrawal. Please try again."
                    );

                }

            }


            /* =========================================
               RESTORE BUTTON

               IMPORTANT:
               Do NOT leave it permanently disabled.
            ========================================== */

            withdrawBtn.disabled =
                false;


            withdrawBtn.textContent =
                "Submit Withdrawal";

        }
    );

}


/* =====================================================
   CLEANUP
===================================================== */

window.addEventListener(
    "beforeunload",
    function () {

        if (unsubscribeWithdrawals) {

            unsubscribeWithdrawals();

        }

    }
);


/* =====================================================
   CONSOLE
===================================================== */

console.log(
    "KashPoint withdrawal system loaded successfully."
);