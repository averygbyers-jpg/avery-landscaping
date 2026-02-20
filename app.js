// Dynamic age calculation (birthday: February 7)
function updateAge() {
  const birthDate = new Date(2008, 1, 7); // February 7, 2008
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  
  // Check if birthday hasn't occurred yet this year
  if (today.getMonth() < birthDate.getMonth() || 
      (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  const ageElement = document.getElementById('dynamic-age');
  if (ageElement) {
    ageElement.textContent = age;
  }
}

// Update age on page load
updateAge();

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});

// Contact form handling
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const message = document.getElementById('message').value.trim();

    if (!name || !phone || !message) {
      alert('Please fill in all fields');
      return;
    }

    // Validate phone format
    const phoneRegex = /^[\d\s\-\+\(\)]{10,}$/;
    if (!phoneRegex.test(phone)) {
      alert('Please enter a valid phone number');
      return;
    }

    const submitButton = contactForm.querySelector('.submit-button');
    submitButton.disabled = true;
    submitButton.textContent = 'Sending...';

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, phone, message })
      });

      const data = await response.json();

      if (response.ok) {
        alert('Message sent! We\'ll text you back shortly.');
        contactForm.reset();
      } else {
        alert(data.error || 'Failed to send message. Please call (240) 782-5632');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error sending message. Please call (240) 782-5632');
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = 'Send Message';
    }
  });
}

// Testimonials functionality
const testimonialToggle = document.getElementById('testimonialToggle');
const testimonialsList = document.getElementById('testimonialsList');
const addTestimonialBtn = document.getElementById('addTestimonialBtn');
const testimonialModal = document.getElementById('testimonialModal');
const closeModal = document.getElementById('closeModal');
const testimonialForm = document.getElementById('testimonialForm');

console.log('Testimonial elements found:', {
  toggle: !!testimonialToggle,
  modal: !!testimonialModal,
  addBtn: !!addTestimonialBtn,
  form: !!testimonialForm
});

if (addTestimonialBtn && testimonialModal) {
  addTestimonialBtn.addEventListener('click', function() {
    console.log('Button clicked, opening modal');
    testimonialModal.classList.add('active');
    document.body.classList.add('modal-open');
  });
} else {
  console.error('Missing button or modal element');
}

if (testimonialToggle) {
  testimonialToggle.addEventListener('click', function() {
    this.classList.toggle('active');
    testimonialsList.classList.toggle('active');
    this.querySelector('.toggle-text').textContent = this.classList.contains('active') 
      ? 'Hide Testimonials' 
      : 'View Testimonials';
  });
}

if (closeModal) {
  closeModal.addEventListener('click', function() {
    testimonialModal.classList.remove('active');
    document.body.classList.remove('modal-open');
  });
}

// Close modal when clicking outside
window.addEventListener('click', function(e) {
  if (e.target === testimonialModal) {
    testimonialModal.classList.remove('active');
    document.body.classList.remove('modal-open');
  }
});

// Star rating functionality
const stars = document.querySelectorAll('.star');
const ratingInput = document.getElementById('testRating');

if (stars.length > 0) {
  stars.forEach(star => {
    star.addEventListener('click', function() {
      const rating = this.dataset.value;
      ratingInput.value = rating;
      
      // Update star display
      stars.forEach(s => {
        s.classList.remove('active');
      });
      
      // Fill stars up to clicked star
      for (let i = 0; i < rating; i++) {
        stars[i].classList.add('active');
      }
    });

    // Hover effect
    star.addEventListener('mouseenter', function() {
      const hoverValue = this.dataset.value;
      stars.forEach((s, index) => {
        if (index < hoverValue) {
          s.style.color = 'var(--light-brown)';
        } else {
          s.style.color = '#ddd';
        }
      });
    });
  });

  // Reset hover on mouse leave
  const ratingContainer = document.querySelector('.star-rating');
  if (ratingContainer) {
    ratingContainer.addEventListener('mouseleave', function() {
      stars.forEach(s => {
        if (s.classList.contains('active')) {
          s.style.color = 'var(--light-brown)';
        } else {
          s.style.color = '#ddd';
        }
      });
    });
  }
}

// Testimonial form submission
if (testimonialForm) {
  testimonialForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('testName').value.trim();
    const email = document.getElementById('testEmail').value.trim();
    const phone = document.getElementById('testPhone').value.trim();
    const rating = document.getElementById('testRating').value;
    const message = document.getElementById('testMessage').value.trim();

    if (!name || !email || !phone || !rating || !message) {
      alert('Please fill in all required fields');
      return;
    }

    const submitButton = testimonialForm.querySelector('.submit-button');
    submitButton.disabled = true;
    submitButton.textContent = 'Submitting...';

    try {
      const response = await fetch('/api/testimonial', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, email, phone, rating, message })
      });

      const data = await response.json();

      if (response.ok) {
        // Show success notification
        showSuccessNotification('✓ Testimonial Submitted!', 'Thank you! Your testimonial has been submitted for review.');
        testimonialForm.reset();
        
        // Reset stars
        const allStars = document.querySelectorAll('.star');
        allStars.forEach(s => s.classList.remove('active'));
        document.getElementById('testRating').value = '0';
        
        // Close modal after a short delay
        setTimeout(() => {
          testimonialModal.classList.remove('active');
          document.body.classList.remove('modal-open');
        }, 1500);
      } else {
        alert(data.error || 'Failed to submit testimonial. Please try again.');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error submitting testimonial. Please try again.');
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = 'Submit Testimonial';
    }
  });
}

// Success notification function
function showSuccessNotification(title, message) {
  // Create notification element
  const notification = document.createElement('div');
  notification.className = 'success-notification';
  notification.innerHTML = `
    <div class="notification-content">
      <div class="notification-icon">✓</div>
      <div class="notification-text">
        <h3>${title}</h3>
        <p>${message}</p>
      </div>
    </div>
  `;
  
  document.body.appendChild(notification);
  
  // Trigger animation
  setTimeout(() => {
    notification.classList.add('show');
  }, 10);
  
  // Remove after 4 seconds
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => {
      notification.remove();
    }, 300);
  }, 4000);
}
