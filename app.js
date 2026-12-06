(function () {
  'use strict';

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var PROTECTED_ROUTES = ['home', 'profile', 'payment', 'plan'];
  var STORAGE_KEY = 'publishAWebsite.user';

  function getUser() {
    try {
      var raw = sessionStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function setUser(user) {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  }

  function clearUser() {
    sessionStorage.removeItem(STORAGE_KEY);
  }

  function currentRoute() {
    var hash = window.location.hash.replace(/^#\/?/, '');
    return hash || 'landing';
  }

  function navigate(route) {
    window.location.hash = '/' + route;
  }

  function showErrors(listEl, messages) {
    listEl.innerHTML = '';
    if (!messages.length) {
      listEl.hidden = true;
      return;
    }
    messages.forEach(function (msg) {
      var li = document.createElement('li');
      li.textContent = msg; // textContent avoids any HTML/script injection
      listEl.appendChild(li);
    });
    listEl.hidden = false;
  }

  function render() {
    var route = currentRoute();
    var user = getUser();

    // Dummy auth guard: protected routes redirect to login if no session user.
    if (PROTECTED_ROUTES.indexOf(route) !== -1 && !user) {
      navigate('login');
      return;
    }

    // If already "logged in", skip landing/signup/login and go straight home.
    if (user && (route === 'landing' || route === 'signup' || route === 'login')) {
      navigate('home');
      return;
    }

    document.querySelectorAll('.view').forEach(function (el) {
      el.classList.remove('active');
    });

    if (route === 'home') {
      document.getElementById('home-name').textContent = user.name || user.email;
      document.getElementById('view-home').classList.add('active');
    } else if (route === 'profile') {
      document.getElementById('profile-name').value = user.name || '';
      document.getElementById('profile-email').value = user.email || '';
      document.getElementById('profile-phone').value = user.phone || '';
      document.getElementById('profile-success').hidden = true;
      showErrors(document.getElementById('profile-errors'), []);
      document.getElementById('view-profile').classList.add('active');
    } else if (route === 'payment' || route === 'plan') {
      document.getElementById('dummy-title').textContent = route === 'payment' ? 'Payment' : 'Plan';
      document.getElementById('view-dummy').classList.add('active');
    } else if (route === 'signup') {
      document.getElementById('view-signup').classList.add('active');
    } else if (route === 'login') {
      document.getElementById('view-login').classList.add('active');
    } else {
      document.getElementById('view-landing').classList.add('active');
    }
  }

  // --- Signup (dummy: any well-formed input logs you in, nothing is persisted server-side) ---
  document.getElementById('signup-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = document.getElementById('signup-name').value.trim();
    var email = document.getElementById('signup-email').value.trim();
    var address = document.getElementById('signup-address').value.trim();
    var password = document.getElementById('signup-password').value;
    var errors = [];

    if (!name) errors.push('Name is required');
    if (!EMAIL_RE.test(email)) errors.push('A valid email is required');
    if (!address) errors.push('Address is required');
    if (!password) errors.push('Password is required');

    if (errors.length) {
      showErrors(document.getElementById('signup-errors'), errors);
      return;
    }

    setUser({ name: name, email: email, address: address, phone: '' });
    navigate('home');
  });

  // --- Login (dummy: any well-formed email/password combination is accepted) ---
  document.getElementById('login-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var email = document.getElementById('login-email').value.trim();
    var password = document.getElementById('login-password').value;
    var errors = [];

    if (!EMAIL_RE.test(email)) errors.push('A valid email is required');
    if (!password) errors.push('Password is required');

    if (errors.length) {
      showErrors(document.getElementById('login-errors'), errors);
      return;
    }

    var displayName = email.split('@')[0];
    setUser({ name: displayName, email: email, address: '', phone: '' });
    navigate('home');
  });

  // --- Logout ---
  document.getElementById('logout-btn').addEventListener('click', function () {
    clearUser();
    navigate('landing');
  });

  // --- Profile update ---
  document.getElementById('profile-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var user = getUser();
    var email = document.getElementById('profile-email').value.trim();
    var phone = document.getElementById('profile-phone').value.trim();
    var errors = [];

    if (!EMAIL_RE.test(email)) errors.push('A valid email is required');
    if (phone.length > 20) errors.push('Phone number is too long');

    if (errors.length) {
      showErrors(document.getElementById('profile-errors'), errors);
      document.getElementById('profile-success').hidden = true;
      return;
    }

    user.email = email;
    user.phone = phone;
    setUser(user);
    showErrors(document.getElementById('profile-errors'), []);
    var success = document.getElementById('profile-success');
    success.textContent = 'Profile updated.';
    success.hidden = false;
  });

  window.addEventListener('hashchange', render);
  window.addEventListener('DOMContentLoaded', render);
})();
