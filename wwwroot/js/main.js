document.addEventListener('DOMContentLoaded', () => {
    // 1. Countdown Timer
    let launchDate = null;

    async function initCountdown() {
        try {
            const response = await fetch('/api/time');
            if (response.ok) {
                const data = await response.json();
                launchDate = new Date(data.launchDate).getTime();
            } else {
                throw new Error('Failed to fetch server time');
            }
        } catch (error) {
            console.error('Error fetching launch date:', error);
            // Fallback to local 30 days if server fails
            const fallbackDate = new Date();
            fallbackDate.setDate(fallbackDate.getDate() + 30);
            launchDate = fallbackDate.getTime();
        }

        updateCountdown();
        setInterval(updateCountdown, 1000);
    }

    function updateCountdown() {
        if (!launchDate) return;
        const now = new Date().getTime();
        const distance = launchDate - now;

        if (distance < 0) {
            document.getElementById('countdown').innerHTML = '<div class="col-12"><h3 class="text-success">لقد انطلقنا!</h3></div>';
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        document.getElementById('days').innerText = String(days).padStart(2, '0');
        document.getElementById('hours').innerText = String(hours).padStart(2, '0');
        document.getElementById('minutes').innerText = String(minutes).padStart(2, '0');
        document.getElementById('seconds').innerText = String(seconds).padStart(2, '0');
    }

    // Run countdown immediately
    if (document.getElementById('countdown')) {
        initCountdown();
    }

    // 2. Vendor Registration Form Handling
    const vendorForm = document.getElementById('vendorForm');
    const vendorSuccess = document.getElementById('vendorSuccess');

    if (vendorForm) {
        vendorForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Disable button and show loading state
            const submitBtn = vendorForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i> جاري التسجيل...';

            const formData = new FormData(vendorForm);
            const data = {
                storeName: formData.get('storeName'),
                productType: formData.get('productType'),
                phone: formData.get('phone'),
                email: formData.get('email')
            };

            try {
                const response = await fetch('/api/vendor', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(data)
                });

                if (response.ok) {
                    // Hide form and show success message with animation
                    vendorForm.style.display = 'none';
                    vendorSuccess.classList.remove('d-none');
                    vendorSuccess.classList.add('animate-fade-in');
                } else {
                    const errorText = await response.text();
                    alert('حدث خطأ أثناء التسجيل: ' + errorText);
                }
            } catch (error) {
                console.error('Error submitting vendor form:', error);
                alert('حدث خطأ في الاتصال بالخادم. يرجى المحاولة لاحقاً.');
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalText;
            }
        });
    }

    // 3. Newsletter Form Handling
    const newsletterForm = document.getElementById('newsletterForm');
    const newsletterSuccess = document.getElementById('newsletterSuccess');

    if (newsletterForm) {
        newsletterForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const submitBtn = newsletterForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';

            const formData = new FormData(newsletterForm);
            const data = {
                email: formData.get('email')
            };

            try {
                const response = await fetch('/api/newsletter', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(data)
                });

                if (response.ok) {
                    newsletterForm.style.display = 'none';
                    newsletterSuccess.classList.remove('d-none');
                    newsletterSuccess.classList.add('animate-fade-in');
                } else {
                    const errorText = await response.text();
                    alert('حدث خطأ أثناء الاشتراك: ' + errorText);
                }
            } catch (error) {
                console.error('Error submitting newsletter form:', error);
                alert('حدث خطأ في الاتصال بالخادم. يرجى المحاولة لاحقاً.');
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalText;
            }
        });
    }

    // 4. Interactive About Us Tabs
    const tabBtns = document.querySelectorAll('.about-tab-btn');
    const tabContents = document.querySelectorAll('.about-tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all buttons
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const targetTab = btn.getAttribute('data-tab');

            tabContents.forEach(content => {
                if (content.id === `tab-${targetTab}`) {
                    content.classList.remove('d-none');
                    content.classList.add('active');
                } else {
                    content.classList.add('d-none');
                    content.classList.remove('active');
                }
            });
        });
    });

    // 5. Navbar Scroll Effect
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
});