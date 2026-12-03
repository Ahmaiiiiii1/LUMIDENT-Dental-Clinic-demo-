const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.desktop-nav');

window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 30);
});

menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!open));
  nav.classList.toggle('open', !open);
  document.body.classList.toggle('menu-open', !open);
});

document.querySelectorAll('.desktop-nav a').forEach(link => {
  link.addEventListener('click', () => {
    menuToggle.setAttribute('aria-expanded', 'false');
    nav.classList.remove('open');
    document.body.classList.remove('menu-open');
  });
});

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(element => revealObserver.observe(element));

document.querySelectorAll('.faq-item button').forEach(button => {
  button.addEventListener('click', () => {
    const item = button.closest('.faq-item');
    const wasOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach(other => {
      other.classList.remove('open');
      other.querySelector('button').setAttribute('aria-expanded', 'false');
      other.querySelector('i').textContent = '+';
    });
    if (!wasOpen) {
      item.classList.add('open');
      button.setAttribute('aria-expanded', 'true');
      button.querySelector('i').textContent = '−';
    }
  });
});

const dateInput = document.querySelector('input[name="date"]');
const today = new Date();
const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().split('T')[0];
dateInput.min = localDate;

const bookingForm = document.querySelector('#bookingForm');
const confirmation = document.querySelector('#formConfirmation');
const whatsappFormLink = document.querySelector('#whatsappFormLink');

const isValidPhone = value => /^[+\d\s().-]{7,20}$/.test(value);

bookingForm.addEventListener('submit', event => {
  event.preventDefault();

  const data = new FormData(bookingForm);
  const name = data.get('name').trim();
  const phone = data.get('phone').trim();
  const email = data.get('email').trim();
  const service = data.get('service');
  const doctor = data.get('doctor');
  const date = data.get('date');
  const time = data.get('time');
  const message = data.get('message').trim();
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  bookingForm.querySelectorAll('.field-error').forEach(error => error.remove());
  bookingForm.querySelectorAll('.invalid').forEach(field => field.classList.remove('invalid'));

  let firstInvalid = null;
  const validate = (fieldName, valid, errorText) => {
    const field = bookingForm.elements[fieldName];
    if (!valid) {
      field.classList.add('invalid');
      const error = document.createElement('small');
      error.className = 'field-error';
      error.textContent = errorText;
      field.parentElement.appendChild(error);
      firstInvalid ||= field;
    }
  };

  validate('name', name.length >= 2, 'Please enter your full name.');
  validate('phone', isValidPhone(phone), 'Please enter a valid phone number.');
  validate('email', emailValid, 'Please enter a valid email address.');
  validate('service', Boolean(service), 'Please select a dental service.');
  validate('date', Boolean(date) && date >= localDate, 'Please select today or a future date.');
  validate('time', Boolean(time), 'Please select a preferred time.');

  if (firstInvalid) {
    confirmation.className = 'form-confirmation error';
    confirmation.textContent = 'Please review the highlighted fields.';
    whatsappFormLink.classList.remove('visible');
    firstInvalid.focus();
    return;
  }

  const formattedDate = new Date(`${date}T12:00:00`).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  confirmation.className = 'form-confirmation success';
  confirmation.innerHTML = `<strong>Appointment request prepared</strong><span>${name} · ${service}<br>${formattedDate} at ${time}${doctor ? ` · ${doctor}` : ''}</span><small>This is a demo request and is not an appointment confirmation.</small>`;
  whatsappFormLink.classList.add('visible');

  const whatsappMessage = [
    'Hello LUMIDENT, I would like to request a dental appointment.',
    `Name: ${name}`,
    `Phone: ${phone}`,
    `Email: ${email}`,
    `Service: ${service}`,
    `Doctor: ${doctor || 'No preference'}`,
    `Preferred date: ${formattedDate}`,
    `Preferred time: ${time}`,
    message ? `Message: ${message}` : ''
  ].filter(Boolean).join('\n');
  whatsappFormLink.href = `https://wa.me/923001234567?text=${encodeURIComponent(whatsappMessage)}`;
  bookingForm.reset();
});
