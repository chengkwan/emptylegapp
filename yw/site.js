const chat = document.querySelector('#gofer');
const welcome = document.querySelector('#welcome');
const conversation = document.querySelector('#conversation');
const replies = document.querySelector('#replies');
const chatBody = document.querySelector('.chat-body');
const goferBack = document.querySelector('#gofer-back');
const goferNavigation = document.querySelector('#gofer-navigation');
const goferMenu = document.querySelector('#gofer-menu');
const staffingIntroduction = document.querySelector('#staffing-introduction');
const staffingTitle = document.querySelector('#staffing-title');
const staffingMethod = document.querySelector('#staffing-method');
const staffingEmail = document.querySelector('#staffing-email');
const staffingPhone = document.querySelector('#staffing-phone');
const staffingContactHelp = document.querySelector('#staffing-contact-help');
const welcomeBack = document.querySelector('#welcome-back');
const launcher = document.querySelector('#launcher');

const audienceReasons = {
  '021': 'Aircraft', '022': 'Flight department', '023': 'Market', '026': 'Intermediary'
};

function businessDestination(id) {
  return Object.hasOwn(businessScreens, id) ? id : legacyBusinessRoutes[id] || id;
}

function renderBusiness() {
  const [message, choices] = businessScreens[current];
  showMessage(message, false);
  const buttons = [];
  for (const [label, id] of choices) {
    if (id === 'J') continue;
    if (id === 'RAS-WEB') {
      const link = document.createElement('a');
      link.className = 'reply';
      link.textContent = label;
      link.href = 'https://responseco.com/';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      buttons.push(link);
    } else {
      buttons.push(makeReply(label, () => goTo(id)));
    }
  }
  if (current !== '113' && !choices.some(([, id]) => id === 'A')) {
    buttons.push(makeReply('Schedule a call', () => goTo('A'), true));
  }
  for (const [label, id] of choices) {
    if (id === 'J') {
      const jokeButton = makeReply(label, () => goTo(id), true);
      jokeButton.classList.add('reply-joke-entry');
      buttons.push(jokeButton);
    }
  }
  return buttons;
}

function back() {
  const prior = history.pop();
  if (!prior) return;
  if (current === 'STAFF-INTRO') clearStaffingIntroduction();
  ({current, audience} = prior);
  render(true, prior.scrollTop);
}

const jokeOrder = goferJokes.map((_, index) => index);
for (let index = jokeOrder.length - 1; index > 0; index--) {
  const swap = Math.floor(Math.random() * (index + 1));
  [jokeOrder[index], jokeOrder[swap]] = [jokeOrder[swap], jokeOrder[index]];
}

let jokeIndex = 0;
let current = '001';
let audience = '';
let history = [];
let opener;
let returnToChat = false;
let pageDestination;

function showMessage(message, isJoke) {
  const bubble = document.createElement('p');
  bubble.className = 'bubble';
  bubble.textContent = message;
  conversation.replaceChildren(bubble);
  chat.classList.toggle('joke-view', isJoke);
}

function makeReply(label, action, navigation = false) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = navigation ? 'reply reply-navigation' : 'reply';
  button.textContent = label;
  button.addEventListener('click', action);
  return button;
}

function render(focus = true, scrollTop = 0) {
  const isStaffing = current === 'STAFF-INTRO';
  const isJoke = current === 'jokes';
  const showNavigation = !isJoke && current !== '001';
  goferBack.hidden = !showNavigation || history.length === 0;
  goferNavigation.hidden = !showNavigation;
  staffingIntroduction.hidden = !isStaffing;
  conversation.hidden = replies.hidden = isStaffing;
  chat.classList.toggle('staffing-view', isStaffing);

  let buttons;
  if (isStaffing) {
    chat.classList.remove('joke-view');
    conversation.replaceChildren();
    buttons = [];
  } else if (isJoke) {
    showMessage(goferJokes[jokeOrder[jokeIndex]], true);
    buttons = [];
    buttons.push(makeReply('Another one', () => {
      jokeIndex = (jokeIndex + 1) % jokeOrder.length;
      render();
    }));
    buttons.push(makeReply('Back to topics', mainMenu, true));
  } else {
    buttons = renderBusiness();
  }
  replies.replaceChildren(...buttons);
  chatBody.scrollTop = scrollTop;
  if (focus) (isStaffing ? staffingTitle : conversation).focus({ preventScroll: true });
}

function mainMenu() {
  if (current === 'STAFF-INTRO') clearStaffingIntroduction();
  current = '001';
  history = [];
  audience = '';
  render();
}

function goTo(route) {
  const id = businessDestination(route);
  if (Object.hasOwn(contactPanels, id)) {
    showWelcome(true, id);
    return;
  }
  if (id === 'B' || id === 'C') {
    pageDestination = id === 'B' ? document.querySelector('#contracting summary') : document.querySelector('#neil');
    if (id === 'B') document.querySelector('#contracting').open = true;
    chat.close();
    return;
  }
  if (id === 'J') {
    current = 'jokes';
    render();
    return;
  }
  if (id === '001') {
    mainMenu();
    return;
  }
  if (id !== 'STAFF-INTRO' && !Object.hasOwn(businessScreens, id)) return;
  history.push({current, audience, scrollTop: chatBody.scrollTop});
  current = id;
  if (Object.hasOwn(audienceReasons, id)) audience = route === '025' ? 'Investor' : audienceReasons[id];
  render();
}

function showWelcome(fromChat, destination = 'A') {
  returnToChat = fromChat;
  welcomeBack.hidden = !fromChat;
  if (fromChat) chat.close();
  const panel = contactPanels[destination];
  document.querySelector('#welcome-title').textContent = panel.title;
  document.querySelector('#welcome-message').textContent = panel.message;
  showContactOptions(contactOptions, panel, fromChat ? audience : '');
  welcome.showModal();
}

function openChat(key, trigger) {
  opener = trigger;
  if (current === 'STAFF-INTRO') clearStaffingIntroduction();
  const target = businessDestination(key);
  history = [];
  audience = target === '026' && key === '025' ? 'Investor' : audienceReasons[target] || '';
  if (Object.hasOwn(contactPanels, target)) {
    showWelcome(false, target);
    return;
  }
  current = target === 'J' ? 'jokes' : '001';
  if (target === 'STAFF-INTRO' || Object.hasOwn(businessScreens, target)) current = target;
  render(false);
  chat.showModal();
  (current === 'STAFF-INTRO' ? staffingTitle : conversation).focus({ preventScroll: true });
}

function updateStaffingContactRequirements() {
  staffingEmail.required = staffingMethod.value === 'Email';
  staffingPhone.required = staffingMethod.value === 'Phone';
  const either = staffingMethod.value === 'Either';
  staffingContactHelp.textContent = either
    ? 'Enter at least one contact method for Either.'
    : `Enter a contact number or address for the method you selected: ${staffingMethod.value}.`;
  staffingEmail.setCustomValidity(either && !staffingEmail.value.trim() && !staffingPhone.value.trim()
    ? 'Enter an email address or phone number.'
    : '');
}

function clearStaffingIntroduction() {
  const assistance = document.querySelector('#staffing-assistance');
  assistance.selectedIndex = 0;
  staffingMethod.value = 'Either';
  for (const field of staffingIntroduction.querySelectorAll('input:not([type="checkbox"]), textarea')) {
    field.value = '';
  }
  document.querySelector('#staffing-consent').checked = false;
  updateStaffingContactRequirements();
}

for (const trigger of document.querySelectorAll('[data-chat]')) {
  trigger.addEventListener('click', () => openChat(trigger.dataset.chat, trigger));
}
for (const trigger of document.querySelectorAll('[data-book]')) {
  trigger.addEventListener('click', () => {
    opener = trigger;
    showWelcome(false, trigger.dataset.book || 'A');
  });
}
launcher.addEventListener('click', () => openChat('001', launcher));
goferBack.addEventListener('click', back);
goferMenu.addEventListener('click', mainMenu);
staffingMethod.addEventListener('change', updateStaffingContactRequirements);
staffingEmail.addEventListener('input', updateStaffingContactRequirements);
staffingPhone.addEventListener('input', updateStaffingContactRequirements);
clearStaffingIntroduction();
welcomeBack.addEventListener('click', () => {
  returnToChat = false;
  welcome.close();
  openChat('001', opener);
});
welcome.addEventListener('close', () => {
  if (!chat.open) opener?.focus({ preventScroll: true });
  returnToChat = false;
});
chat.addEventListener('close', () => {
  if (!chat.open && current === 'STAFF-INTRO') clearStaffingIntroduction();
  if (pageDestination) {
    pageDestination.focus({ preventScroll: true });
    pageDestination.scrollIntoView({ block: 'center' });
    pageDestination = null;
  } else if (!returnToChat && !welcome.open) {
    opener?.focus({ preventScroll: true });
  }
});

const plan = document.querySelector('#block-plan');
const blockSummary = document.querySelector('#block-summary');
plan.addEventListener('change', () => {
  blockSummary.textContent = plan.value === 'renew'
    ? 'The initial block is 10 prepaid hours for $9,999, valid for 90 days. Every automatic renewal provides 12 hours for $9,999, including two bonus hours.'
    : 'One-time block: 10 prepaid hours for $9,999, valid for 90 days.';
});

const bookingUrl = '';
const contactBar = document.querySelector('.contact-bar');
const emailLink = contactBar.querySelector('a[href^="mailto:"]');
const callLink = contactBar.querySelector('a[href^="tel:"]');
const textLink = contactBar.querySelector('a[href^="sms:"]');

const contactOptions = document.querySelector('#contact-options');
function showContactOptions(container, panel, reason) {
  const message = encodeURIComponent(panel.draft || contactPresets[reason] || contactPresets.General);
  const subject = encodeURIComponent(panel.subject);
  const contactLinks = [
    ['Pick a time with Neil', bookingUrl],
    ['Text YonderWest', textLink.href + '?body=' + message],
    ['Call YonderWest', callLink.href],
    ['Email YonderWest', emailLink.href + '?subject=' + subject + '&body=' + message],
    ['Speak directly with Neil', callLink.href]
  ];
  container.replaceChildren();
  for (const [label, href] of contactLinks) {
    if (!href) continue;
    const link = document.createElement('a');
    link.className = 'button outline';
    link.textContent = label;
    link.href = href;
    container.append(link);
  }
}

const shareStatus = document.querySelector('#share-status');
let shareStatusTimer;

document.querySelector('#share-site').addEventListener('click', async () => {
  clearTimeout(shareStatusTimer);
  shareStatus.hidden = true;
  const url = new URL(location.pathname, location.origin).href;
  if (navigator.share) {
    try {
      await navigator.share({ title: 'YonderWest', url });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }

  try {
    await navigator.clipboard.writeText(url);
    shareStatus.textContent = 'Link copied';
  } catch {
    shareStatus.textContent = 'Copy this link: ' + url;
  }
  shareStatus.hidden = false;
  shareStatusTimer = setTimeout(() => { shareStatus.hidden = true; }, 7000);
});

if (new URLSearchParams(location.search).get('welcome') === '1') {
  const cleanURL = new URL(location.href);
  cleanURL.searchParams.delete('welcome');
  window.history.replaceState(window.history.state, '', cleanURL);
  document.querySelector('#welcome-trigger').click();
}
