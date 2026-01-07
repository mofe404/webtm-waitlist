/**
 * Early Access Page - JavaScript
 * Handles countdown timer, FAQ accordion, email form, and video modal
 */

// =====================================================
// FIREBASE IMPORTS
// =====================================================
import { db, collection, addDoc, query, where, getDocs } from './firebase-config.js';

// =====================================================
// CONFIGURATION
// =====================================================
const CONFIG = {
    // Release date: April 4, 2026 at 00:00:00
    releaseDate: new Date('2026-04-04T00:00:00'),

    // Firestore collection name for subscribers
    subscribersCollection: 'waitlist_subscribers',

    // Video URL (YouTube embed example)
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1'
};

// =====================================================
// COUNTDOWN TIMER
// =====================================================
class CountdownTimer {
    constructor(targetDate, elements) {
        this.targetDate = targetDate;
        this.elements = elements;
        this.interval = null;
    }

    start() {
        this.update();
        this.interval = setInterval(() => this.update(), 1000);
    }

    stop() {
        if (this.interval) {
            clearInterval(this.interval);
        }
    }

    update() {
        const now = new Date().getTime();
        const target = this.targetDate.getTime();
        const difference = target - now;

        if (difference <= 0) {
            this.stop();
            this.setValues(0, 0, 0, 0);
            return;
        }

        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        this.setValues(days, hours, minutes, seconds);
    }

    setValues(days, hours, minutes, seconds) {
        this.elements.days.textContent = String(days).padStart(2, '0');
        this.elements.hours.textContent = String(hours).padStart(2, '0');
        this.elements.minutes.textContent = String(minutes).padStart(2, '0');
        this.elements.seconds.textContent = String(seconds).padStart(2, '0');
    }
}

// =====================================================
// FAQ ACCORDION
// =====================================================
class FAQAccordion {
    constructor(container) {
        this.container = container;
        this.items = container.querySelectorAll('.faq-item');
        this.init();
    }

    init() {
        this.items.forEach(item => {
            const button = item.querySelector('.faq-question');
            button.addEventListener('click', () => this.toggle(item));
        });
    }

    toggle(item) {
        const isActive = item.classList.contains('active');
        const button = item.querySelector('.faq-question');

        // Close all other items
        this.items.forEach(i => {
            i.classList.remove('active');
            i.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
        });

        // Toggle current item
        if (!isActive) {
            item.classList.add('active');
            button.setAttribute('aria-expanded', 'true');
        }
    }
}

// =====================================================
// EMAIL FORM
// =====================================================
class EmailForm {
    constructor(form, messageEl) {
        this.form = form;
        this.messageEl = messageEl;
        this.input = form.querySelector('input[type="email"]');
        this.button = form.querySelector('button[type="submit"]');
        this.init();
    }

    init() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    }

    async handleSubmit(e) {
        e.preventDefault();

        const email = this.input.value.trim().toLowerCase();

        // Validate email
        if (!email) {
            this.showMessage('Email is required', 'error');
            return;
        }

        if (!this.isValidEmail(email)) {
            this.showMessage('Please enter a valid email', 'error');
            return;
        }

        // Disable form while submitting
        this.setLoading(true);

        try {
            // Check if email already exists
            const subscribersRef = collection(db, CONFIG.subscribersCollection);
            const q = query(subscribersRef, where('email', '==', email));
            const querySnapshot = await getDocs(q);

            if (!querySnapshot.empty) {
                this.showMessage('This email is already subscribed', 'error');
                this.setLoading(false);
                return;
            }

            // Add email to Firestore
            await addDoc(subscribersRef, {
                email: email,
                createdAt: new Date().toISOString(),
                source: 'waitlist_page'
            });

            // Success!!
            this.showMessage('Welcome to the future. Your spot is secured.', 'success');
            this.input.value = '';

            // 1. Button Transformation
            this.button.textContent = 'Joined! ✓';
            this.button.style.backgroundColor = '#22c55e'; // Green color
            this.button.disabled = true;

            // 2. Confetti Explosion
            if (typeof confetti === 'function') {
                confetti({
                    particleCount: 100,
                    spread: 70,
                    origin: { y: 0.6 },
                    colors: ['#F5332C', '#ffffff', '#22c55e'] // Brand Red, White, Green
                });
            }

            // Reset button after 5 seconds (optional, but good for UX if they want to refer)
            setTimeout(() => {
                this.button.textContent = 'Join waitlist';
                this.button.style.backgroundColor = '';
                this.button.disabled = false;
            }, 5000);

        } catch (error) {
            console.error('Firebase error:', error);
            this.showMessage('Something went wrong. Please try again.', 'error');
            this.setLoading(false);
        }
    }

    isValidEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }

    showMessage(text, type) {
        this.messageEl.textContent = text;
        this.messageEl.className = `form-message ${type}`;

        // Clear message after 5 seconds
        setTimeout(() => {
            this.messageEl.textContent = '';
            this.messageEl.className = 'form-message';
        }, 5000);
    }

    setLoading(loading) {
        this.button.disabled = loading;
        this.input.disabled = loading;
        this.button.textContent = loading ? 'Joining...' : 'Join waitlist';
    }
}

// =====================================================
// VIDEO MODAL
// =====================================================
class VideoModal {
    constructor(modal, playButton, closeButton, iframe) {
        this.modal = modal;
        this.playButton = playButton;
        this.closeButton = closeButton;
        this.iframe = iframe;
        this.overlay = modal.querySelector('.modal-overlay');
        this.init();
    }

    init() {
        this.playButton.addEventListener('click', () => this.open());
        this.closeButton.addEventListener('click', () => this.close());
        this.overlay.addEventListener('click', () => this.close());

        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.modal.classList.contains('active')) {
                this.close();
            }
        });
    }

    open() {
        this.iframe.src = CONFIG.videoUrl;
        this.modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    close() {
        this.modal.classList.remove('active');
        this.iframe.src = '';
        document.body.style.overflow = '';
    }
}

// =====================================================
// INITIALIZATION
// =====================================================
document.addEventListener('DOMContentLoaded', () => {
    // Initialize Countdown Timer
    const countdownElements = {
        days: document.getElementById('days'),
        hours: document.getElementById('hours'),
        minutes: document.getElementById('minutes'),
        seconds: document.getElementById('seconds')
    };

    if (countdownElements.days) {
        const countdown = new CountdownTimer(CONFIG.releaseDate, countdownElements);
        countdown.start();
    }

    // Initialize FAQ Accordion
    const faqList = document.querySelector('.faq-list');
    if (faqList) {
        new FAQAccordion(faqList);
    }

    // Initialize Email Form
    const emailForm = document.getElementById('emailForm');
    const formMessage = document.getElementById('formMessage');
    if (emailForm && formMessage) {
        new EmailForm(emailForm, formMessage);
    }

    // Initialize Video Modal
    const videoModal = document.getElementById('videoModal');
    const playButton = document.getElementById('playButton');
    const modalClose = document.getElementById('modalClose');
    const videoIframe = document.getElementById('videoIframe');
    if (videoModal && playButton && modalClose && videoIframe) {
        new VideoModal(videoModal, playButton, modalClose, videoIframe);
    }

    // Initialize Custom Cursor
    const cursorDot = document.querySelector('.cursor-dot');
    const cursorOutline = document.querySelector('.cursor-outline');

    if (cursorDot && cursorOutline) {
        let mouseX = 0, mouseY = 0;
        let outlineX = 0, outlineY = 0;

        // Update cursor position on mouse move
        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;

            // Dot follows immediately
            cursorDot.style.left = mouseX + 'px';
            cursorDot.style.top = mouseY + 'px';
        });

        // Smooth follow for outline
        function animateOutline() {
            outlineX += (mouseX - outlineX) * 0.15;
            outlineY += (mouseY - outlineY) * 0.15;

            cursorOutline.style.left = outlineX + 'px';
            cursorOutline.style.top = outlineY + 'px';

            requestAnimationFrame(animateOutline);
        }
        animateOutline();

        // Add hover effect for interactive elements
        const hoverElements = document.querySelectorAll('a, button, input, .faq-question, .play-button');
        hoverElements.forEach(el => {
            el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
            el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
        });

        // Hide default cursor
        document.body.style.cursor = 'none';
        document.querySelectorAll('a, button').forEach(el => el.style.cursor = 'none');
    }
});
