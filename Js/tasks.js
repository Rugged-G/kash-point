/* =====================================================
   KASHVICTOR - TASKS JAVASCRIPT
   FIREBASE TASK & REWARD SYSTEM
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
    doc,
    getDoc,
    updateDoc,
    increment
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


/* =====================================================
   GET ELEMENTS
===================================================== */

const taskList =
    document.getElementById("taskList");


const walletBalance =
    document.getElementById("walletBalance");


const tasksAvailable =
    document.getElementById("tasksAvailable");


const tasksCompleted =
    document.getElementById("tasksCompleted");


const totalEarned =
    document.getElementById("totalEarned");


const taskMessage =
    document.getElementById("taskMessage");


/* =====================================================
   CURRENT USER
===================================================== */

let currentUser = null;

let userData = null;


/* =====================================================
   TASKS
=====================================================

   These are the first tasks for the website.

   IMPORTANT:

   The reward is only added when the user claims
   the task.

===================================================== */

const tasks = [

    {
        id: "whatsapp",
        icon: "📱",
        title: "Join our WhatsApp Community",
        description:
            "Join the KashVictor WhatsApp community to stay updated with new opportunities.",
        reward: 500,
        link: "#"
    },


    {
        id: "instagram",
        icon: "📸",
        title: "Follow us on Instagram",
        description:
            "Follow the KashVictor Instagram page and stay updated with our latest posts.",
        reward: 300,
        link: "#"
    },


    {
        id: "tiktok",
        icon: "🎵",
        title: "Follow us on TikTok",
        description:
            "Follow our TikTok page and keep up with new KashVictor content.",
        reward: 300,
        link: "#"
    },


    {
        id: "website",
        icon: "🌐",
        title: "Visit KashVictor",
        description:
            "Visit the KashVictor website and explore the available features.",
        reward: 200,
        link: "index.html"
    }

];


/* =====================================================
   FORMAT MONEY
===================================================== */

function formatMoney(amount) {

    const numericAmount =
        Number(amount ?? 0);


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
   SHOW MESSAGE
===================================================== */

function showMessage(
    message,
    type = "success"
) {

    if (!taskMessage) {

        return;

    }


    taskMessage.textContent =
        message;


    taskMessage.className =
        "task-message show " +
        type;


    setTimeout(
        function () {

            taskMessage.className =
                "task-message";

        },
        4000
    );

}


/* =====================================================
   LOAD USER
===================================================== */

async function loadUserData() {

    if (!currentUser) {

        return false;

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


        if (
            !userSnapshot.exists()
        ) {

            showMessage(
                "Your account information could not be found.",
                "error"
            );

            return false;

        }


        userData =
            userSnapshot.data();


        return true;


    } catch (error) {

        console.error(
            "Error loading user:",
            error
        );


        showMessage(
            "Unable to load your account.",
            "error"
        );


        return false;

    }

}


/* =====================================================
   DISPLAY ACCOUNT STATS
===================================================== */

function displayAccountStats() {

    if (!userData) {

        return;

    }


    /* =========================================
       BALANCE
    ========================================== */

    if (walletBalance) {

        walletBalance.textContent =
            formatMoney(
                userData.walletBalance ?? 0
            );

    }


    /* =========================================
       COMPLETED TASKS
    ========================================== */

    if (tasksCompleted) {

        tasksCompleted.textContent =
            String(
                userData.tasksCompleted ?? 0
            );

    }


    /* =========================================
       TOTAL EARNINGS
    ========================================== */

    if (totalEarned) {

        totalEarned.textContent =
            formatMoney(
                userData.totalEarnings ?? 0
            );

    }


    /* =========================================
       AVAILABLE TASKS
    ========================================== */

    if (tasksAvailable) {

        tasksAvailable.textContent =
            String(
                tasks.length
            );

    }

}


/* =====================================================
   GET COMPLETED TASKS
===================================================== */

function getCompletedTasks() {

    if (
        !userData ||
        !Array.isArray(
            userData.completedTasks
        )
    ) {

        return [];

    }


    return userData.completedTasks;

}


/* =====================================================
   RENDER TASKS
===================================================== */

function renderTasks() {

    if (!taskList) {

        return;

    }


    const completedTasks =
        getCompletedTasks();


    taskList.innerHTML = "";


    if (!tasks.length) {

        taskList.innerHTML = `

            <div class="empty-task">

                <h3>
                    No tasks available
                </h3>

                <p>
                    Check back later for new tasks.
                </p>

            </div>

        `;

        return;

    }


    tasks.forEach(
        function (task) {

            const alreadyCompleted =
                completedTasks.includes(
                    task.id
                );


            const taskCard =
                document.createElement(
                    "div"
                );


            taskCard.className =
                "task-card";


            /* =====================================
               BUTTON
            ====================================== */

            let buttonHTML = "";


            if (alreadyCompleted) {

                buttonHTML = `

                    <button
                        class="task-action completed"
                        type="button"
                        disabled
                    >
                        ✓ Reward Claimed
                    </button>

                `;

            } else {

                buttonHTML = `

                    <button
                        class="task-action"
                        type="button"
                        data-task-id="${task.id}"
                    >
                        Start Task
                    </button>

                `;

            }


            taskCard.innerHTML = `

                <div class="task-top">

                    <div class="task-icon">
                        ${task.icon}
                    </div>

                    <span class="task-reward">
                        +${formatMoney(task.reward)}
                    </span>

                </div>


                <h3>
                    ${task.title}
                </h3>


                <p>
                    ${task.description}
                </p>


                ${buttonHTML}

            `;


            taskList.appendChild(
                taskCard
            );

        }
    );


    /* =========================================
       BUTTON EVENTS
    ========================================== */

    const taskButtons =
        taskList.querySelectorAll(
            "[data-task-id]"
        );


    taskButtons.forEach(
        function (button) {

            button.addEventListener(
                "click",
                function () {

                    const taskId =
                        button.dataset.taskId;


                    startTask(
                        taskId,
                        button
                    );

                }
            );

        }
    );

}


/* =====================================================
   START TASK
===================================================== */

function startTask(
    taskId,
    button
) {

    const task =
        tasks.find(
            function (item) {

                return item.id === taskId;

            }
        );


    if (!task) {

        return;

    }


    /* =========================================
       TASK HAS A REAL LINK
    ========================================== */

    if (
        task.link &&
        task.link !== "#"
    ) {

        window.open(
            task.link,
            "_blank"
        );

    }


    /* =========================================
       CHANGE BUTTON
    ========================================== */

    button.textContent =
        "Claim ₦" +
        task.reward.toLocaleString(
            "en-NG"
        );


    button.classList.add(
        "claim"
    );


    /* =========================================
       REMOVE OLD LISTENER
    ========================================== */

    button.onclick =
        null;


    /* =========================================
       CLAIM REWARD
    ========================================== */

    button.addEventListener(
        "click",
        function () {

            claimTask(
                task,
                button
            );

        },
        {
            once: true
        }
    );


    showMessage(
        "Task started. Complete the task and then claim your reward.",
        "success"
    );

}


/* =====================================================
   CLAIM TASK
===================================================== */

async function claimTask(
    task,
    button
) {

    if (!currentUser) {

        showMessage(
            "Please login first.",
            "error"
        );

        return;

    }


    if (!userData) {

        showMessage(
            "Your account is still loading. Please try again.",
            "error"
        );

        return;

    }


    /* =========================================
       CHECK AGAINST DOUBLE CLAIM
    ========================================== */

    const completedTasks =
        getCompletedTasks();


    if (
        completedTasks.includes(
            task.id
        )
    ) {

        showMessage(
            "You have already claimed this task.",
            "error"
        );

        return;

    }


    /* =========================================
       DISABLE BUTTON
    ========================================== */

    button.disabled =
        true;


    button.textContent =
        "Claiming...";


    try {

        const userRef =
            doc(
                db,
                "users",
                currentUser.uid
            );


        /* =====================================
           UPDATE FIRESTORE
        ====================================== */

        await updateDoc(
            userRef,
            {

                walletBalance:
                    increment(
                        task.reward
                    ),

                totalEarnings:
                    increment(
                        task.reward
                    ),

                tasksCompleted:
                    increment(
                        1
                    ),

                completedTasks:
                    [
                        ...completedTasks,
                        task.id
                    ]

            }
        );


        /* =====================================
           UPDATE LOCAL DATA
        ====================================== */

        userData.walletBalance =
            Number(
                userData.walletBalance || 0
            ) +
            task.reward;


        userData.totalEarnings =
            Number(
                userData.totalEarnings || 0
            ) +
            task.reward;


        userData.tasksCompleted =
            Number(
                userData.tasksCompleted || 0
            ) +
            1;


        userData.completedTasks =
            [
                ...completedTasks,
                task.id
            ];


        /* =====================================
           UPDATE SCREEN
        ====================================== */

        displayAccountStats();


        renderTasks();


        showMessage(
            "Congratulations! " +
            formatMoney(task.reward) +
            " has been added to your wallet.",
            "success"
        );


    } catch (error) {

        console.error(
            "Task reward error:",
            error
        );


        console.error(
            "Error code:",
            error.code
        );


        console.error(
            "Error message:",
            error.message
        );


        button.disabled =
            false;


        button.textContent =
            "Try Again";


        showMessage(
            "Unable to claim your reward. Please try again.",
            "error"
        );

    }

}


/* =====================================================
   AUTHENTICATION
===================================================== */

onAuthStateChanged(
    auth,
    async function (firebaseUser) {

        console.log(
            "Tasks Firebase Auth state:",
            firebaseUser
        );


        /* =========================================
           NOT LOGGED IN
        ========================================== */

        if (!firebaseUser) {

            window.location.href =
                "login.html";

            return;

        }


        /* =========================================
           SAVE USER
        ========================================== */

        currentUser =
            firebaseUser;


        console.log(
            "Tasks user:",
            currentUser.uid
        );


        /* =========================================
           LOAD USER
        ========================================== */

        const loaded =
            await loadUserData();


        if (!loaded) {

            return;

        }


        /* =========================================
           DISPLAY
        ========================================== */

        displayAccountStats();


        renderTasks();

    }
);


/* =====================================================
   CONSOLE
===================================================== */

console.log(
    "KashVictor tasks.js loaded successfully."
);