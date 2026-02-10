/* ===== Splunk Alternatives Page — Interactive Logic ===== */

document.addEventListener('DOMContentLoaded', function () {

    /* --- Filter Tabs --- */
    var filterBtns = document.querySelectorAll('.sp-filter-btn');
    var cards = document.querySelectorAll('.sp-card');

    filterBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
            filterBtns.forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');

            var filter = btn.getAttribute('data-filter');

            cards.forEach(function (card) {
                if (filter === 'all') {
                    card.style.display = '';
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(20px)';
                    setTimeout(function () {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                        card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
                    }, 50);
                } else {
                    var tags = card.getAttribute('data-tags') || '';
                    if (tags.indexOf(filter) !== -1) {
                        card.style.display = '';
                        card.style.opacity = '0';
                        card.style.transform = 'translateY(20px)';
                        setTimeout(function () {
                            card.style.opacity = '1';
                            card.style.transform = 'translateY(0)';
                            card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
                        }, 50);
                    } else {
                        card.style.display = 'none';
                    }
                }
            });
        });
    });

    /* --- Accordion: Install Blocks --- */
    var installHeaders = document.querySelectorAll('.sp-install-header');
    installHeaders.forEach(function (header) {
        header.addEventListener('click', function () {
            var body = header.nextElementSibling;
            var toggle = header.querySelector('.sp-install-toggle');
            if (body.classList.contains('open')) {
                body.classList.remove('open');
                if (toggle) toggle.textContent = '+';
            } else {
                body.classList.add('open');
                if (toggle) toggle.textContent = '−';
            }
        });
    });

    /* --- FAQ Accordion --- */
    var faqQuestions = document.querySelectorAll('.sp-faq-q');
    faqQuestions.forEach(function (q) {
        q.addEventListener('click', function () {
            var answer = q.nextElementSibling;
            var arrow = q.querySelector('.sp-faq-arrow');
            if (answer.classList.contains('open')) {
                answer.classList.remove('open');
                if (arrow) arrow.style.transform = 'rotate(0deg)';
            } else {
                answer.classList.add('open');
                if (arrow) arrow.style.transform = 'rotate(180deg)';
            }
        });
    });

    /* --- Copy Code Buttons --- */
    var copyBtns = document.querySelectorAll('.sp-copy-btn');
    copyBtns.forEach(function (btn) {
        btn.addEventListener('click', function (e) {
            e.stopPropagation();
            var codeBlock = btn.closest('.sp-code-block');
            if (!codeBlock) return;

            var code = codeBlock.textContent.replace('Копіювати', '').replace('Скопійовано!', '').trim();

            if (navigator.clipboard) {
                navigator.clipboard.writeText(code).then(function () {
                    btn.textContent = 'Скопійовано!';
                    setTimeout(function () { btn.textContent = 'Копіювати'; }, 2000);
                });
            } else {
                var textarea = document.createElement('textarea');
                textarea.value = code;
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
                btn.textContent = 'Скопійовано!';
                setTimeout(function () { btn.textContent = 'Копіювати'; }, 2000);
            }
        });
    });

    /* --- Scroll Fade-In Animation --- */
    var fadeEls = document.querySelectorAll('.sp-fade-in');
    function checkFade() {
        fadeEls.forEach(function (el) {
            var rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight - 60) {
                el.classList.add('visible');
            }
        });
    }
    window.addEventListener('scroll', checkFade);
    checkFade();

    /* --- Animated Counter for Hero Stats --- */
    var statNums = document.querySelectorAll('.sp-stat-num');
    var counted = false;

    function animateCounters() {
        if (counted) return;
        statNums.forEach(function (el) {
            var target = parseInt(el.getAttribute('data-target'), 10);
            if (isNaN(target)) return;
            var current = 0;
            var step = Math.max(1, Math.floor(target / 60));
            var timer = setInterval(function () {
                current += step;
                if (current >= target) {
                    current = target;
                    clearInterval(timer);
                }
                el.textContent = current + (el.getAttribute('data-suffix') || '');
            }, 25);
        });
        counted = true;
    }

    var heroSection = document.querySelector('.sp-hero');
    if (heroSection) {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    animateCounters();
                }
            });
        }, { threshold: 0.3 });
        observer.observe(heroSection);
    }

    /* --- Table Row Highlight --- */
    var tableRows = document.querySelectorAll('.sp-table tbody tr');
    tableRows.forEach(function (row) {
        row.addEventListener('mouseenter', function () {
            row.style.background = 'rgba(56, 189, 248, 0.08)';
        });
        row.addEventListener('mouseleave', function () {
            row.style.background = '';
        });
    });

    /* --- Smooth Scroll for Anchor Links --- */
    var anchors = document.querySelectorAll('a[href^="#"]');
    anchors.forEach(function (a) {
        a.addEventListener('click', function (e) {
            var target = document.querySelector(a.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
});
