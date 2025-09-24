// Theme Toggle Functionality
const themeToggleBtn = document.getElementById('theme-toggle');
const themeIcon = themeToggleBtn.querySelector('i');

// Check for saved theme preference or respect OS preference
const savedTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

if (savedTheme === 'dark') {
    document.body.classList.add('dark-theme');
    themeIcon.classList.remove('fa-moon');
    themeIcon.classList.add('fa-sun');
}

themeToggleBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark-theme');
    
    if (document.body.classList.contains('dark-theme')) {
        themeIcon.classList.remove('fa-moon');
        themeIcon.classList.add('fa-sun');
    } else {
        themeIcon.classList.remove('fa-sun');
        themeIcon.classList.add('fa-moon');
    }
});

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            window.scrollTo({
                top: targetElement.offsetTop - 80,
                behavior: 'smooth'
            });
        }
    });
});

// Scroll animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, observerOptions);

// Observe all fade-in elements
document.querySelectorAll('.fade-in').forEach(el => {
    observer.observe(el);
});

// Header scroll effect
let lastScroll = 0;
window.addEventListener('scroll', () => {
    const header = document.querySelector('header');
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
        header.style.background = 'rgba(255, 255, 255, 0)';
        header.style.backdropFilter = 'blur(20px)';
    } else {
        header.style.background = 'rgba(255, 255, 255, 0.1)';
        header.style.backdropFilter = 'blur(20px)';
    }
    
    lastScroll = currentScroll;
});

// Contact form handling
document.querySelector('#contact form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Get form data
    const formData = new FormData(this);
    const data = Object.fromEntries(formData);
    
    // Show success message (in a real app, you'd send this to a server)
    alert('Thank you for your message! I\'ll get back to you soon.');
    
    // Reset form
    this.reset();
});

// Add loading animation to buttons
document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function() {
        if (this.type === 'submit') {
            const originalText = this.innerHTML;
            this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
            
            setTimeout(() => {
                this.innerHTML = originalText;
            }, 2000);
        }
    });
});

// Parallax effect for hero section
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero');
    const rate = scrolled * -0.5;
    
    if (hero && scrolled < hero.offsetHeight) {
        hero.style.transform = `translateY(${rate}px)`;
    }
});

// Editable About Section Functionality
const editAboutBtn = document.getElementById('edit-about-btn');
const editableContent = document.getElementById('about-text');
let isEditing = false;

editAboutBtn.addEventListener('click', () => {
    isEditing = !isEditing;
    
    if (isEditing) {
        // Enter edit mode
        editableContent.contentEditable = true;
        editableContent.classList.add('editing');
        editAboutBtn.innerHTML = '<i class="fas fa-save"></i> Save Changes';
        editAboutBtn.classList.add('saving');
        
        // Focus and create a nice editing experience
        editableContent.focus();
        
        // Add a subtle animation
        editableContent.style.animation = 'pulse 0.5s ease-in-out';
        
        // Show editing instructions
        showNotification('You can now edit the content. Click "Save Changes" when done!', 'info');
        
    } else {
        // Save and exit edit mode
        editableContent.contentEditable = false;
        editableContent.classList.remove('editing');
        editAboutBtn.innerHTML = '<i class="fas fa-check"></i> Saved!';
        editAboutBtn.classList.remove('saving');
        editAboutBtn.classList.add('saved');
        
        // Show success message
        showNotification('Changes saved successfully!', 'success');
        
        // Reset button after 2 seconds
        setTimeout(() => {
            editAboutBtn.innerHTML = '<i class="fas fa-edit"></i> Edit About Me';
            editAboutBtn.classList.remove('saved');
        }, 2000);
        
        // Remove animation
        editableContent.style.animation = '';
    }
});

// Notification system for better UX
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        padding: 16px 24px;
        border-radius: 12px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        transform: translateX(400px);
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
        backdrop-filter: blur(20px);
        max-width: 300px;
    `;
    
    // Set background based on type
    if (type === 'success') {
        notification.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
    } else if (type === 'error') {
        notification.style.background = 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)';
    } else {
        notification.style.background = 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)';
    }
    
    // Add to page
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 10);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }, 4000);
}

// Enhanced editing experience with keyboard shortcuts
editableContent.addEventListener('keydown', (e) => {
    if (isEditing) {
        // Save with Ctrl+S or Cmd+S
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            e.preventDefault();
            editAboutBtn.click(); // Trigger save
        }
        
        // Cancel with Escape
        if (e.key === 'Escape') {
            location.reload(); // Fallback to reload
            editAboutBtn.click(); // Exit edit mode
            showNotification('Changes cancelled', 'info');
        }
    }
});

// Prevent losing changes when leaving edit mode
window.addEventListener('beforeunload', (e) => {
    if (isEditing) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
    }
});

// Add some CSS animations for better UX
const style = document.createElement('style');
style.textContent = `
    .notification-content {
        display: flex;
        align-items: center;
        gap: 12px;
    }
    
    .notification-content i {
        font-size: 1.2rem;
    }
    
    @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.02); }
        100% { transform: scale(1); }
    }
    
    .editable-content.editing::before {
        content: "✏️ Editing Mode - Press Ctrl+S to save or Escape to cancel";
        position: absolute;
        top: -40px;
        left: 0;
        background: rgba(102, 126, 234, 0.9);
        color: white;
        padding: 8px 16px;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 500;
        z-index: 10;
        animation: slideInDown 0.3s ease-out;
    }
    
    @keyframes slideInDown {
        from {
            opacity: 0;
            transform: translateY(-10px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
`;
document.head.appendChild(style);

// Animated counter for statistics
function animateCounter(element, target, duration = 2000) {
    let start = 0;
    const increment = target / (duration / 16);
    
    function updateCounter() {
        start += increment;
        if (start < target) {
            element.textContent = Math.floor(start) + '+';
            requestAnimationFrame(updateCounter);
        } else {
            element.textContent = target + '+';
        }
    }
    
    updateCounter();
}

// Initialize counters when they become visible
const statObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const statNumber = entry.target.querySelector('.stat-number');
            const targetValue = parseInt(statNumber.textContent);
            
            // Only animate once
            if (!entry.target.hasAttribute('data-animated')) {
                entry.target.setAttribute('data-animated', 'true');
                
                if (targetValue === 100) {
                    animateCounter(statNumber, 100);
                    statNumber.textContent = '100%';
                } else {
                    animateCounter(statNumber, targetValue);
                }
            }
        }
    });
});

// Observe stat cards
document.querySelectorAll('.stat-card').forEach(card => {
    statObserver.observe(card);
});

// Navbar active link highlighting
function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-links a');
    
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        
        if (window.pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
}

window.addEventListener('scroll', updateActiveNavLink);

// Smooth reveal animations with stagger
function revealElements() {
    const reveals = document.querySelectorAll('.fade-in:not(.visible)');
    
    reveals.forEach((element, index) => {
        const elementTop = element.getBoundingClientRect().top;
        const elementVisible = 150;
        
        if (elementTop < window.innerHeight - elementVisible) {
            setTimeout(() => {
                element.classList.add('visible');
            }, index * 100); // Stagger the animations
        }
    });
}

window.addEventListener('scroll', revealElements);

// Mobile menu toggle (for future mobile menu implementation)
function createMobileMenu() {
    const nav = document.querySelector('nav');
    const navLinks = document.querySelector('.nav-links');
    
    // Create mobile menu button
    const mobileMenuBtn = document.createElement('button');
    mobileMenuBtn.classList.add('mobile-menu-btn');
    mobileMenuBtn.innerHTML = '<i class="fas fa-bars"></i>';
    mobileMenuBtn.style.display = 'none';
    
    // Insert before theme toggle
    nav.insertBefore(mobileMenuBtn, document.querySelector('.theme-toggle'));
    
    // Toggle mobile menu
    mobileMenuBtn.addEventListener('click', () => {
        navLinks.classList.toggle('mobile-active');
        const icon = mobileMenuBtn.querySelector('i');
        
        if (navLinks.classList.contains('mobile-active')) {
            icon.classList.remove('fa-bars');
            icon.classList.add('fa-times');
        } else {
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        }
    });
    
    // Show/hide mobile menu button based on screen size
    function handleResize() {
        if (window.innerWidth <= 768) {
            mobileMenuBtn.style.display = 'flex';
        } else {
            mobileMenuBtn.style.display = 'none';
            navLinks.classList.remove('mobile-active');
        }
    }
    
    window.addEventListener('resize', handleResize);
    handleResize(); // Initial check
}

// Initialize mobile menu
document.addEventListener('DOMContentLoaded', createMobileMenu);

// Preloader (optional)
window.addEventListener('load', () => {
    // Hide preloader if it exists
    const preloader = document.querySelector('.preloader');
    if (preloader) {
        preloader.style.opacity = '0';
        setTimeout(() => {
            preloader.style.display = 'none';
        }, 500);
    }
    
    // Start animations
    document.body.classList.add('loaded');
});

// Add smooth page transitions
function addPageTransitions() {
    // Add CSS for transitions
    const style = document.createElement('style');
    style.textContent = `
        body {
            transition: opacity 0.3s ease-in-out;
        }
        
        body.page-transition {
            opacity: 0;
        }
    `;
    document.head.appendChild(style);
}

// Performance optimization: Debounce scroll events
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Apply debouncing to scroll-heavy functions
const debouncedScroll = debounce(() => {
    updateActiveNavLink();
    revealElements();
}, 16); // ~60fps

window.addEventListener('scroll', debouncedScroll);

// Initialize everything when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    addPageTransitions();
    
    // Add any additional initialization here
    console.log('Portfolio Loaded Successfully! 🚀');
});

// FILE UPLOAD FUNCTIONALITY - FIXED VERSION
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing file upload...');
    
    const imageUploadInput = document.getElementById('imageUpload');
    const fileChosen = document.getElementById('file-chosen');
    const uploadForm = document.getElementById('uploadForm');
    const profileImg = document.querySelector('.profile-img');

    // File selection handler
    if (imageUploadInput && fileChosen) {
        imageUploadInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            console.log('File selected:', file);
            
            if (file) {
                // Validate file type
                if (!file.type.startsWith('image/')) {
                    showNotification('Please select an image file only!', 'error');
                    this.value = '';
                    fileChosen.textContent = 'No file chosen';
                    return;
                }
                
                // Validate file size (5MB max)
                if (file.size > 5 * 1024 * 1024) {
                    showNotification('File size must be less than 5MB!', 'error');
                    this.value = '';
                    fileChosen.textContent = 'No file chosen';
                    return;
                }
                
                fileChosen.textContent = file.name;
                fileChosen.style.color = '#10b981';
                
                // Preview the image
                const reader = new FileReader();
                reader.onload = function(event) {
                    profileImg.src = event.target.result;
                };
                reader.readAsDataURL(file);
                
                showNotification('File selected successfully!', 'success');
            } else {
                fileChosen.textContent = 'No file chosen';
                fileChosen.style.color = '';
            }
        });
    }

    // Upload form handler
    if (uploadForm) {
        uploadForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const fileInput = document.getElementById('imageUpload');
            const file = fileInput.files[0];
            
            if (!file) {
                showNotification('Please select a file first!', 'error');
                return;
            }
            
            // Create FormData
            const formData = new FormData();
            formData.append('image', file);
            
            // Show loading state
            const submitBtn = uploadForm.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Uploading...';
            submitBtn.disabled = true;
            
            try {
                console.log('Uploading file:', file.name);
                
                const response = await fetch('/upload', {
                    method: 'POST',
                    body: formData
                });
                
                const result = await response.json();
                console.log('Upload response:', result);
                
                if (response.ok && result.success) {
                    // Update profile image with uploaded file
                    profileImg.src = result.filePath + '?t=' + Date.now();
                    showNotification('Profile image updated successfully!', 'success');
                    
                    // Reset form
                    uploadForm.reset();
                    fileChosen.textContent = 'No file chosen';
                    fileChosen.style.color = '';
                } else {
                    throw new Error(result.message || 'Upload failed');
                }
                
            } catch (error) {
                console.error('Upload error:', error);
                showNotification('Upload failed: ' + error.message, 'error');
            } finally {
                // Restore button
                submitBtn.innerHTML = originalBtnText;
                submitBtn.disabled = false;
            }
        });
    }
});

// Initialize everything when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    addPageTransitions();
    console.log('Portfolio Loaded Successfully!');
});