const menuBtn = document.getElementById("menuBtn");
const mobileMenu = document.getElementById("mobileMenu");


// Open / close mobile menu
if (menuBtn && mobileMenu) {

    menuBtn.addEventListener("click", function () {

        mobileMenu.classList.toggle("show");

        // Change menu icon
        if (mobileMenu.classList.contains("show")) {
            menuBtn.textContent = "✕";
        } else {
            menuBtn.textContent = "☰";
        }

    });

}


const mobileLinks = document.querySelectorAll(
    ".mobile-menu a"
);

mobileLinks.forEach(function (link) {

    link.addEventListener("click", function () {

        if (mobileMenu) {
            mobileMenu.classList.remove("show");
        }

        if (menuBtn) {
            menuBtn.textContent = "☰";
        }

    });

});


document.addEventListener("click", function (event) {

    if (!mobileMenu || !menuBtn) {
        return;
    }

    const clickedInsideMenu =
        mobileMenu.contains(event.target);

    const clickedMenuButton =
        menuBtn.contains(event.target);


    if (
        !clickedInsideMenu &&
        !clickedMenuButton &&
        mobileMenu.classList.contains("show")
    ) {

        mobileMenu.classList.remove("show");

        menuBtn.textContent = "☰";
    }

});


const header = document.querySelector(".header");

window.addEventListener("scroll", function () {

    if (!header) {
        return;
    }

    if (window.scrollY > 30) {

        header.classList.add("scrolled");

    } else {

        header.classList.remove("scrolled");

    }

});


const navLinks = document.querySelectorAll(
    ".nav-link"
);

const sections = document.querySelectorAll(
    "section[id]"
);


window.addEventListener("scroll", function () {

    let currentSection = "";

    sections.forEach(function (section) {

        const sectionTop =
            section.offsetTop - 120;

        const sectionHeight =
            section.offsetHeight;


        if (
            window.scrollY >= sectionTop &&
            window.scrollY < sectionTop + sectionHeight
        ) {

            currentSection = section.getAttribute("id");

        }

    });


    navLinks.forEach(function (link) {

        link.classList.remove("active");


        const linkTarget =
            link.getAttribute("href");


        if (
            linkTarget === "#" + currentSection
        ) {

            link.classList.add("active");

        }

    });

});

const revealElements = document.querySelectorAll(
    ".step-card, .reward-item, .about-card, .stat-item"
);

const revealObserver = new IntersectionObserver(
    function (entries, observer) {

        entries.forEach(function (entry) {

            if (entry.isIntersecting) {

                entry.target.classList.add("visible");

                observer.unobserve(entry.target);

            }

        });

    },
    {
        threshold: 0.15
    }
);


revealElements.forEach(function (element) {

    element.classList.add("reveal");

    revealObserver.observe(element);

});

===================================================== */

const emptyLinks = document.querySelectorAll(
    'a[href="#"]'
);


emptyLinks.forEach(function (link) {

    link.addEventListener("click", function (event) {

        event.preventDefault();

    });

});

console.log(
    "KashPoint frontend loaded successfully."
);