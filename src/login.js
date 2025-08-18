// Tab switcher for login/signup (UI only)
document.addEventListener('DOMContentLoaded', function() {
  const loginTab = document.getElementById('loginTab');
  const signupTab = document.getElementById('signupTab');
  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');

  loginTab.addEventListener('click', function() {
    loginTab.classList.add('active');
    signupTab.classList.remove('active');
    loginForm.style.display = '';
    signupForm.style.display = 'none';
  });
  signupTab.addEventListener('click', function() {
    signupTab.classList.add('active');
    loginTab.classList.remove('active');
    signupForm.style.display = '';
    loginForm.style.display = 'none';
  });

  // LOGIN FORM SUBMIT
  loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const email = loginForm.querySelector('input[type="text"], input[type="email"]').value;
    const password = loginForm.querySelector('input[type="password"]').value;
    fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    .then(res => res.json())
    .then(data => {
      if (data.userId) {
        alert('Login successful!');
        window.location.href = 'dashboard.html';
      } else {
        alert(data.error || 'Login failed');
      }
    })
    .catch(() => alert('Login error'));
  });

  // SIGNUP FORM SUBMIT
  signupForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const name = signupForm.querySelector('input[placeholder="Full Name"]').value;
    const email = signupForm.querySelector('input[type="email"]').value;
    const password = signupForm.querySelector('input[placeholder="Password"]').value;
    const confirm = signupForm.querySelector('input[placeholder="Confirm Password"]').value;
    if (password !== confirm) {
      alert('Passwords do not match');
      return;
    }
    fetch('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    })
    .then(res => res.json())
    .then(data => {
      if (data.userId) {
        alert('Signup successful!');
        window.location.href = 'dashboard.html';
      } else {
        alert(data.error || 'Signup failed');
      }
    })
    .catch(() => alert('Signup error'));
  });
});
