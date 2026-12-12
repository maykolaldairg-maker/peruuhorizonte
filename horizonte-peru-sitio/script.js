(function () {
  'use strict';

  /* Mobile navigation */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  /* Join-us forms: validate, then build an email draft (no data is stored) */
  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function fieldError(input) {
    var field = input.closest('.field');
    return field ? field.querySelector('.field-error') : null;
  }

  function setInvalid(input, invalid, message) {
    var field = input.closest('.field');
    var error = fieldError(input);
    if (field) field.classList.toggle('has-error', invalid);
    input.setAttribute('aria-invalid', invalid ? 'true' : 'false');
    if (error) {
      if (message) error.textContent = message;
      error.hidden = !invalid;
    }
  }

  function validate(input) {
    var name = input.getAttribute('data-field');
    var value = input.value.trim();
    var invalid = false;
    var message = '';

    if (name === 'name') {
      invalid = value.length < 2;
      message = 'Please enter your name.';
    } else if (name === 'phone') {
      invalid = value.replace(/\D/g, '').length < 6;
      message = 'Please enter a phone number we can reach.';
    } else if (name === 'email') {
      invalid = !emailPattern.test(value);
      message = 'Please enter a valid email address.';
    }

    setInvalid(input, invalid, message);
    return !invalid;
  }

  function statusLink(status, href, label) {
    var link = document.createElement('a');
    link.href = href;
    link.textContent = label;
    status.append(link);
  }

  var forms = document.querySelectorAll('[data-join-form]');

  Array.prototype.forEach.call(forms, function (form) {
    var inputs = form.querySelectorAll('[data-field]');
    var status = form.querySelector('[data-status]');
    var address = form.getAttribute('data-mailto');

    Array.prototype.forEach.call(inputs, function (input) {
      input.addEventListener('blur', function () {
        if (input.value.trim() !== '' || input.required) validate(input);
      });
      input.addEventListener('input', function () {
        if (input.closest('.field').classList.contains('has-error')) validate(input);
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var firstInvalid = null;
      var data = {};

      Array.prototype.forEach.call(inputs, function (input) {
        var key = input.getAttribute('data-field');
        data[key] = input.value.trim();
        var valid = validate(input);
        if (!valid && !firstInvalid) firstInvalid = input;
      });

      if (status) status.textContent = '';

      if (firstInvalid) {
        if (status) status.textContent = 'Please check the highlighted fields.';
        firstInvalid.focus();
        return;
      }

      var subject = 'Join us — ' + data.name;
      var lines = [
        'Name: ' + data.name,
        'Phone: ' + data.phone,
        'Email: ' + data.email
      ];
      if (data.message) lines.push('Message: ' + data.message);
      lines.push('', 'Sent from the Horizonte Perú website.');

      var href =
        'mailto:' +
        address +
        '?subject=' +
        encodeURIComponent(subject) +
        '&body=' +
        encodeURIComponent(lines.join('\n'));

      if (status) {
        status.append(document.createTextNode('Opening your email app with your details. '));
        statusLink(status, href, 'Open the email draft');
        status.append(document.createTextNode(' if nothing happens. '));
        statusLink(status, 'mailto:' + address, 'Or write to ' + address + '.');
      }

      try {
        window.location.href = href;
      } catch (error) {
        /* Mail clients are often blocked in previews; the links above remain. */
      }
    });
  });
})();
