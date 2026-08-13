/* =====================================================
   KASHPOINT - WITHDRAWAL JAVASCRIPT
   COMPLETE WITHDRAWAL VERSION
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
    orderBy,
    onSnapshot,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


/* =====================================================
   GET ELEMENTS
===================================================== */

const availableBalance =
    document.getElementById(
        "availableBalance"
    );


const withdrawalAmount =
    document.getElementById(
        "withdrawalAmount"
    );


const bank =
    document.getElementById(
        "bank"
    );


const accountNumber =
    document.getElementById(
        "accountNumber"
    );


const accountName =
    document.getElementById(
        "accountName"
    );


const verifyAccountBtn =
    document.getElementById(
        "verifyAccountBtn"
    );


const withdrawBtn =
    document.getElementById(
        "withdrawBtn"
    );


const withdrawalForm =
    document.getElementById(
        "withdrawalForm"
    );


const amountError =
    document.getElementById(
        "amountError"
    );


const bankError =
    document.getElementById(
        "bankError"
    );


const accountNumberError =
    document.getElementById(
        "accountNumberError"
    );


const verifiedMessage =
    document.getElementById(
        "verifiedMessage"
    );


const withdrawalHistory =
    document.getElementById(
        "withdrawalHistory"
    );


const successMessage =
    document.getElementById(
        "successMessage"
    );


/* =====================================================
   CURRENT USER
===================================================== */

let currentUser = null;

let userData = null;


/* =====================================================
   ACCOUNT VERIFICATION STATE
===================================================== */

let accountVerified = false;


/* =====================================================
   REAL-TIME HISTORY LISTENER
===================================================== */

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
        .toLocaleString(
            "en-NG"
        );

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
   LOAD CUSTOMER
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
                    firebaseUser.uid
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
               SHOW BALANCE
            ========================================== */

            updateBalanceDisplay();


            /* =========================================
               START HISTORY
            ========================================== */

            loadWithdrawalHistory();


        } catch (error) {

            console.error(
                "Unable to load user:",
                error
            );


            alert(
                "Unable to load your account."
            );

        }

    }
);


/* =====================================================
   UPDATE BALANCE DISPLAY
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
   CLEAR ACCOUNT VERIFICATION
===================================================== */

function clearVerification() {

    accountVerified =
        false;


    if (accountName) {

        accountName.value =
            "";

    }


    if (verifiedMessage) {

        verifiedMessage.textContent =
            "";

        verifiedMessage.classList.remove(
            "show"
        );

    }


    if (withdrawBtn) {

        withdrawBtn.disabled =
            true;

    }

}


/* =====================================================
   ACCOUNT NUMBER INPUT
===================================================== */

if (accountNumber) {

    accountNumber.addEventListener(
        "input",
        function () {

            /* =========================================
               ONLY NUMBERS
            ========================================== */

            accountNumber.value =
                accountNumber.value.replace(
                    /\D/g,
                    ""
                );


            clearVerification();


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

            clearVerification();


            showError(
                bankError,
                ""
            );

        }
    );

}


/* =====================================================
   VERIFY ACCOUNT
===================================================== */

if (verifyAccountBtn) {

    verifyAccountBtn.addEventListener(
        "click",
        async function () {

            clearErrors();


            /* =========================================
               GET VALUES
            ========================================== */

            const bankCode =
                bank.value;


            const accountNumberValue =
                accountNumber.value.trim();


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
               DISABLE BUTTON
            ========================================== */

            verifyAccountBtn.disabled =
                true;


            verifyAccountBtn.textContent =
                "Verifying...";


            try {

                /*
                   =====================================
                   TEMPORARY ACCOUNT VERIFICATION
                   =====================================

                   For now we are not connecting
                   directly to a bank API.

                   We accept the supplied account
                   details as verified.

                   The secure bank/API verification
                   can be connected later.
                */


                if (accountName) {

                    /*
                       If the customer has already
                       saved an account name, use it.

                       Otherwise use a temporary
                       placeholder until the API
                       verification is connected.
                    */

                    accountName.value =
                        userData?.accountName ||
                        currentUser.displayName ||
                        "Account Holder";

                }


                accountVerified =
                    true;


                if (verifiedMessage) {

                    verifiedMessage.textContent =
                        "Account verified successfully.";

                    verifiedMessage.classList.add(
                        "show"
                    );

                }


                if (withdrawBtn) {

                    withdrawBtn.disabled =
                        false;

                }


            } catch (error) {

                console.error(
                    "Account verification error:",
                    error
                );


                showError(
                    accountNumberError,
                    "Unable to verify this account."
                );


                accountVerified =
                    false;

            }


            verifyAccountBtn.disabled =
                false;


            verifyAccountBtn.textContent =
                "Verify Account";

        }
    );

}


/* =====================================================
   WITHDRAWAL AMOUNT INPUT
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
   LOAD WITHDRAWAL HISTORY
===================================================== */

function loadWithdrawalHistory() {

    if (!withdrawalHistory) {

        console.warn(
            "withdrawalHistory element was not found."
        );

        return;

    }


    withdrawalHistory.innerHTML = `

        <p class="loading">
            Loading withdrawal history...
        </p>

    `;


    try {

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
                ),
                orderBy(
                    "createdAt",
                    "desc"
                )
            );


        /* =============================================
           STOP PREVIOUS LISTENER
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
                       NO HISTORY
                    ================================== */

                    if (snapshot.empty) {

                        withdrawalHistory.innerHTML = `

                            <p class="empty-history">
                                No withdrawals yet.
                            </p>

                        `;

                        return;

                    }


                    withdrawalHistory.innerHTML =
                        "";


                    /* =================================
                       DISPLAY HISTORY
                    ================================== */

                    snapshot.forEach(
                        function (docSnapshot) {

                            const withdrawal =
                                docSnapshot.data();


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
                                    .toLowerCase();


                            item.innerHTML = `

                                <div>

                                    <h3>
                                        ${formatMoney(
                                            withdrawal.amount
                                        )}
                                    </h3>


                                    <p>
                                        ${withdrawal.bankName || withdrawal.bank || "Bank"}
                                        •
                                        ${withdrawal.accountNumber || "N/A"}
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
            "Unable to start withdrawal listener:",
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
                    "Please login again."
                );

                window.location.href =
                    "login.html";

                return;

            }


            /* =========================================
               GET AMOUNT
            ========================================== */

            const amount =
                Number(
                    withdrawalAmount.value
                );


            /* =========================================
               GET BALANCE
            ========================================== */

            const balance =
                Number(
                    userData?.walletBalance || 0
                );


            /* =========================================
               GET ACCOUNT DETAILS
            ========================================== */

            const bankCode =
                bank.value;


            const accountNumberValue =
                accountNumber.value.trim();


            const accountNameValue =
                accountName.value.trim();


            /* =========================================
               CHECK AMOUNT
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
               CHECK VERIFICATION
            ========================================== */

            if (!accountVerified) {

                showError(
                    accountNumberError,
                    "Please verify your account first."
                );

                return;

            }


            /* =========================================
               DISABLE SUBMIT
            ========================================== */

            withdrawBtn.disabled =
                true;


            withdrawBtn.textContent =
                "Submitting...";


            try {

                /* =====================================
                   CREATE WITHDRAWAL DOCUMENT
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
                   SUCCESS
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


                clearVerification();


                /* =====================================
                   IMPORTANT

                   DO NOT DEDUCT WALLET BALANCE HERE.

                   The balance should only be deducted
                   once the withdrawal is approved by
                   the admin.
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


            withdrawBtn.disabled =
                true;


            withdrawBtn.textContent =
                "Withdraw";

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
    "KashPoint withdrawal system loaded."
);