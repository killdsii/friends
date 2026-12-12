'use strict';

const assets = {
    paper: '542acf4f506b2c09.png',
    magnify: '0d596781d8a3806d.png',
    hero: '4976bb2f6d816168.png',
    overlay: '36fd758822b0de0a.png',
    character: '94dde0c146f25807.png',
    trail: '0dbce33710356866.svg',
    messages: '9cc14a82a033c327.svg',
    profile: 'e4a1859ba97efd4d.svg',
    filter: '6f93fb6c8cdf18b2.svg',
    line: 'ee2c6031011a28d8.svg'
};

const events = [
    {
        id: 'breakfast',
        name: 'Student Breakfast',
        img: '0bc19e61faa721a3.png',
        desc: 'Come get breakfast with your peers',
        location: 'Campus location: TBA',
        category: 'Food & social',
        about: 'Start your day with breakfast, meet other Carleton students and make new connections in a relaxed setting.'
    },
    {
        id: 'basketball',
        name: 'Campus Basketball',
        img: 'ce8eca8b27a1a274.png',
        desc: 'Get active and meet new friends.',
        location: 'Campus court: TBA',
        category: 'Sports & recreation',
        about: 'Get active, meet other Carleton students and make new friends through basketball.'
    },
    {
        id: 'coffee',
        name: 'Coffee Meetup',
        img: '409f00c2986eef65.png',
        desc: 'Grab a coffee and meet new people!',
        location: 'Rooster’s Coffeehouse',
        category: 'Coffee & social',
        about: 'Grab a coffee and get to know other students in a relaxed setting.'
    }
];

const groups = [
    {
        id: 'study',
        name: 'CU Study Group',
        img: '12e05f5184200c36.png',
        desc: 'Find study partners on campus.',
        members: 24,
        about: 'Connect with classmates, find study partners and organize study sessions on campus.',
        activity: 'A new study session has been posted.'
    },
    {
        id: 'recreation',
        name: 'Campus Recreation',
        img: '476bee9f61692d71.png',
        desc: 'Meet friends through sports.',
        members: 48,
        about: 'Meet other students and enjoy sports and recreational activities on campus.',
        activity: 'Upcoming basketball meetup.'
    },
    {
        id: 'social',
        name: 'Student Social Club',
        img: '5e1993cf061e8c2b.png',
        desc: 'Explore campus life & make friends.',
        members: 36,
        about: 'Explore campus life, connect with other students and make new friends.',
        activity: 'Meet other members and plan your next campus activity.'
    }
];

const friends = [
    { name: 'Alex', letter: 'A', desc: 'First year · Study & sports' },
    { name: 'Maya', letter: 'M', desc: 'First year · Music & coffee' },
    { name: 'Jordan', letter: 'J', desc: 'Campus life · Recreation' }
];

const $ = s => document.querySelector(s);
const app = $('#app');
const dialog = $('#dialog');

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
}[c]));

let state = {
    signed: false,
    saved: [],
    joined: [],
    registered: [],
    requests: [],
    profile: {
        name: 'Your name',
        program: 'Program / Year',
        bio: 'Tell other students a little about yourself.'
    },
    posts: {},
    settings: {}
};

try {
    const old = JSON.parse(localStorage.getItem('friends-demo-v1'));
    if (old) state = { ...state, ...old };
} catch { }

function persist() {
    try {
        localStorage.setItem('friends-demo-v1', JSON.stringify(state));
    } catch { }
}

let category = '';
let search = '';
let groupSearch = '';
let discoverFilter = '';
let settingsTab = 'Account';
let pendingRoute = '';
let lastRoute = '';

function img(file, cls = '', alt = '') {
    return `<img src="assets/${file}" class="${cls}" alt="${esc(alt)}" onerror="this.setAttribute('data-missing','true')">`;
}

function link(route, label, cls = '') {
    return `<a href="#${route}" class="${cls}">${label}</a>`;
}

function button(action, label, cls = '', id = '') {
    return `<button type="button" class="btn ${cls}" data-action="${action}" ${id ? `data-id="${esc(id)}"` : ''}>${label}</button>`;
}

function nav(active = '') {
    const guest = !state.signed;
    const navItems = [
        ['/', 'Home'],
        ['/discover', 'Discover'],
        ['/events', 'Events'],
        ['/groups', 'My Groups']
    ].map(([r, n]) => link(r, n, active === n ? 'active' : '')).join('');

    const accountArea = guest
        ? link('/signin', 'Sign in', 'account-btn') + link('/signup', 'Sign up', 'account-btn signup')
        : link('/messages', img(assets.messages, '', '') + '<span>Messages</span>') +
          link('/profile', img(assets.profile, '', '') + '<span>Profile</span>');

    return `<header class="header ${guest ? 'guest' : ''}">${link('/', '<span>fr</span><span>ie</span><span>nd</span><span>s.</span>', 'logo')}<nav class="nav" aria-label="Main navigation">${navItems}</nav><div class="account">${accountArea}</div></header>`;
}

function footer(dark = false) {
    return `<footer class="footer ${dark ? 'dark' : ''}">${link('/', 'friends.', 'foot-logo')}${link('/contact', 'Contact')}${link('/policy', 'Policy')}${link('/help', 'Help Centre')}</footer>`;
}

function eventCard(e, texture = false) {
    return `<article class="card event-card ${texture ? 'textured' : ''}">${img(e.img, 'cover', e.name)}${button('save', state.saved.includes(e.id) ? 'Saved' : 'Save', 'save small', e.id)}<h3>${e.name}</h3><p class="desc">${e.desc}</p><p class="meta">Date &amp; time: TBA</p><p class="meta">${e.location}</p>${link('/event/' + e.id, 'View event', 'btn full')}</article>`;
}

function groupCard(g, texture = false) {
    return `<article class="card group-card ${texture ? 'textured' : ''}">${img(g.img, 'cover', g.name)}<h3>${g.name}</h3><p class="meta">${g.members} members</p><p class="desc">${g.desc}</p>${link('/group/' + g.id, 'View group', 'btn full')}</article>`;
}

function friendCard(f) {
    return `<article class="card friend-card textured"><div class="avatar pixel">${f.letter}</div><h3>${f.name}</h3><p class="desc">${f.desc}</p>${button('friend', state.requests.includes(f.name) ? 'Request sent' : 'Add friend', 'primary full', f.name)}</article>`;
}

const grid = (items, fn, cls = '') => `<div class="grid ${cls}">${items.map(fn).join('')}</div>`;

function home() {
    const carletonLetters = ['C', 'a', 'r', 'l', 'e', 't', 'o', 'n!'].map(x => `<span>${x}</span>`).join('');
    const speechText = state.signed
        ? 'Hey welcome back!<br>Its time to make new friends! :)'
        : 'Hey! Welcome its time to make new friends!';

    return `<div class="page home ${state.signed ? 'signed' : ''} ${lastRoute !== '/' ? 'animate' : ''}">
        ${nav('Home')}
        <section class="hero">
            ${img(assets.trail, 'trail')}
            <h1 class="hero-title">Make New<br>Friends at</h1>
            <div class="carleton" aria-label="Carleton!">${carletonLetters}</div>
            <div class="hero-art">
                ${img(assets.hero, 'hero-base')}
                ${img(assets.overlay, 'hero-overlay')}
                <div class="hero-caption">
                    <h2>Find your people.</h2>
                    <p>friends. explore. have fun.</p>
                </div>
            </div>
            ${state.signed ? '' : link('/signup', 'Join Now!', 'btn primary hero-join')}
            <div class="mascot">
                ${img(assets.character, 'character', 'Pixel-art character')}
                <div class="speech">${speechText}</div>
            </div>
            ${img(assets.line, 'hero-line')}
        </section>
        <section class="discover-home">
            <h1 class="pixel">Discover!</h1>
            <div class="paper home-paper">
                <div class="home-tools">
                    <button class="filter" data-action="discover-filter" aria-label="Filter">${img(assets.filter)}<span class="mobile-only">Filter</span></button>
                    <input class="search" id="home-search" aria-label="Search" placeholder="Search" value="${esc(search)}">
                </div>
                <h2 class="section-title pixel">Events</h2>
                ${grid(events, e => eventCard(e, true))}
                <h2 class="section-title pixel">Groups</h2>
                ${grid(groups, g => groupCard(g, true))}
                <h2 class="section-title friends-title pixel">Suggested Friends</h2>
                ${state.signed ? grid(friends, friendCard) : link('/signup', 'Hii! Click here to join<br>and make new friends!!', 'join-friends')}
            </div>
        </section>
        ${footer(true)}
    </div>`;
}

function layout(active, body, cls = '') {
    return `<div class="page ${cls}">${nav(active)}<main class="main">${body}</main>${footer()}</div>`;
}

function discover() {
    const q = search.toLowerCase();
    const matches = x => (x.name + ' ' + x.desc).toLowerCase().includes(q);
    return layout('Discover', `
        <h1 class="pixel">Discover!</h1>
        <p class="subtitle">Find events, groups and friends at Carleton.</p>
        <section class="paper discover-panel">
            <div class="toolbar">
                <input class="search" id="discover-search" aria-label="Search events, groups or friends" placeholder="Search events, groups or friends..." value="${esc(search)}">
                ${button('discover-filter', discoverFilter ? `Filter: ${esc(discoverFilter)}` : 'Filter', discoverFilter ? 'primary flat' : 'flat')}
            </div>
            <div class="saved-link">
                ${discoverFilter ? button('clear-discover-filter', 'Show all', 'flat small') : ''}
                ${link('/saved', 'Saved events', 'btn flat small')}
            </div>
            <div id="discover-results">${discoverResults(matches)}</div>
        </section>
    `, 'discover-page');
}

function discoverResults(matches) {
    const showEvents = discoverFilter === '' || discoverFilter === 'Events';
    const showGroups = discoverFilter === '' || discoverFilter === 'Groups';
    const showFriends = discoverFilter === '' || discoverFilter === 'Suggested Friends';

    return `
        ${showEvents ? `<h2 class="section-title pixel">Events</h2>${grid(events.filter(matches), e => eventCard(e, true))}` : ''}
        ${showGroups ? `<h2 class="section-title pixel">Groups</h2>${grid(groups.filter(matches), g => groupCard(g, true))}` : ''}
        ${showFriends ? `<h2 class="section-title pixel">Suggested Friends</h2>${grid(friends.filter(matches), friendCard)}` : ''}
    `;
}

function eventsPage(saved = false) {
    const items = saved
        ? events.filter(e => state.saved.includes(e.id))
        : events.filter(e => !category || e.category === category);

    const toolbar = saved
        ? `<div class="toolbar">${link('/events', 'Back to Events', 'btn')}</div>`
        : `<div class="toolbar">
            ${button('clear-category', 'All events', !category ? 'primary' : '')}
            ${button('date-filter', 'Date')}
            ${button('category-filter', category || 'Category', category ? 'primary' : '')}
            ${link('/saved', 'Saved events', 'btn flat push')}
          </div>`;

    const content = items.length
        ? grid(items, e => eventCard(e), 'event-grid')
        : `<div class="empty"><h3>No saved events yet</h3><p>Save an event to find it here later.</p><br>${link('/events', 'Explore events', 'btn primary')}</div>`;

    const footerPrompt = saved
        ? ''
        : `<div class="more"><h2>More ways to connect</h2><p>Check Discover for suggested groups and friends.</p>${link('/discover', 'Discover', 'btn')}</div>`;

    return layout('Events', `
        <h1>${saved ? 'Saved events' : 'Upcoming Events'}</h1>
        <p class="subtitle">${saved ? 'Keep track of events you want to attend.' : 'Find something to do and meet new people on campus.'}</p>
        ${toolbar}
        ${content}
        ${footerPrompt}
    `);
}

function myGroups() {
    const selected = groups.filter(g => g.name.toLowerCase().includes(groupSearch.toLowerCase()));
    return layout('My Groups', `
        <div class="my-groups-heading">
            <div>
                <h1>My Groups</h1>
                <p class="subtitle">Stay connected with your campus community.</p>
            </div>
            ${link('/discover', 'Discover groups', 'btn')}
        </div>
        <input class="search" id="groups-search" placeholder="Search your groups..." value="${esc(groupSearch)}">
        <div class="tabbar">
            ${link('/groups', 'Your groups', 'active')}
            ${link('/discover', 'Suggested groups')}
        </div>
        <div id="group-results">${grid(selected, g => groupCard(g), 'group-grid')}</div>
        <h2>Recent group activity</h2>
        <div class="activity">
            <div>${link('/group/study', 'Study & Connect')}<span>A new study session has been posted.</span><small>2h ago</small></div>
            <div>${link('/group/recreation', 'Campus Recreation')}<span>Upcoming basketball meetup.</span><small>5h ago</small></div>
        </div>
    `);
}

function details(type, id) {
    const isEvent = type === 'event';
    const item = (isEvent ? events : groups).find(x => x.id === id);
    if (!item) return home();

    const joined = (isEvent ? state.registered : state.joined).includes(id);
    const desc = isEvent ? 'event' : 'group';

    return layout(isEvent ? 'Events' : 'My Groups', `
        <div class="detail">
            ${link(isEvent ? '/events' : '/groups', isEvent ? '‹ Back to Events' : '‹ Back to My Groups', 'back')}
            <h1>${item.name}</h1>
            <p class="subtitle">${item.desc}</p>
            <div class="detail-grid">
                ${img(item.img, 'detail-img', item.name)}
                <div>
                    <div class="panel">
                        <h2>${isEvent ? 'Event' : 'Group'} details</h2>
                        <p>${isEvent ? 'Date &amp; time: TBA' : item.members + ' members'}</p>
                        <p>${isEvent ? item.location : 'Carleton campus community'}</p>
                        ${joined
                            ? `<b>✓ ${isEvent ? 'Registered' : 'Joined'}</b><p>${isEvent ? 'Follow updates and meet other attendees below.' : 'Meet other members and start a conversation below.'}</p>`
                            : isEvent
                                ? '<p style="font-size:15px">Register your interest; final event details are pending.</p>'
                                : ''}
                        ${button(isEvent ? 'register' : 'join', joined ? (isEvent ? 'Cancel interest' : 'Leave group') : (isEvent ? 'Register interest' : 'Join group'), 'primary full', id)}
                    </div>
                    ${isEvent ? button('save', state.saved.includes(id) ? 'Saved event' : 'Save event', 'full flat save-detail', id) : ''}
                </div>
            </div>
            <div class="about">
                <h2>About this ${desc}</h2>
                <p>${item.about}</p>
            </div>
            ${joined
                ? discussion(item, isEvent)
                : `<div class="panel extra"><h3>${isEvent ? 'Who can attend?' : 'Recent group activity'}</h3><p>${isEvent ? 'Open to Carleton students. Come along and meet new people.' : item.activity}</p></div>`}
        </div>
    `);
}

function discussion(item, isEvent) {
    const initial = isEvent
        ? [
            'Event host · Pinned update|' + (item.id === 'breakfast' ? 'Breakfast details will be announced here. Feel free to introduce yourself.' : 'Event details will be announced here. Feel free to introduce yourself.'),
            'Alex · Student|Looking forward to meeting everyone!',
            'Maya · Student|Is anyone else planning to come on their own?'
          ]
        : [
            'Group admin · Pinned update|' + (item.id === 'study' ? 'Share your courses and upcoming exams to find a study partner.' : 'Meet other members and make plans.'),
            'Alex · Student|Anyone studying for an upcoming exam?',
            'Maya · Student|I’m looking for someone to review notes with.'
          ];

    const initialPanels = initial.map(x => {
        const [author, text] = x.split('|');
        return `<div class="panel"><b>${author}</b><p>${text}</p></div>`;
    }).join('');

    const userPanels = (state.posts[item.id] || []).map(x => `<div class="panel"><b>You</b><p>${esc(x)}</p></div>`).join('');

    const memberRows = friends.map(f => `
        <div class="member">
            <b>${f.name[0]}</b>
            <span>${f.name}</span>
            ${button('friend', state.requests.includes(f.name) ? 'Request sent' : 'Add friend', 'primary small', f.name)}
        </div>
    `).join('');

    return `
        <div class="discussion">
            <section class="paper">
                <h2>Discussion</h2>
                <p>Say hello, ask a question or make plans.</p>
                ${initialPanels}
                ${userPanels}
                <form data-form="post" data-id="${item.id}">
                    <label for="post-message">Write a message</label>
                    <textarea id="post-message" name="message" placeholder="Hey everyone! I’m excited to connect." required></textarea>
                    <button class="btn primary" type="submit">Post message</button>
                </form>
            </section>
            <section class="paper">
                <h2>${isEvent ? 'Attendees' : 'Members'}</h2>
                <p>Connect with other students</p>
                ${memberRows}
                <p class="notice">Example members for usability testing.</p>
            </section>
        </div>
    `;
}

function auth(signup = false) {
    const title = signup ? 'Sign up' : 'Sign in';
    return `
        <main class="auth">
            <h1 data-title="${title}">${title}</h1>
            <form class="auth-box" data-form="${signup ? 'signup' : 'signin'}" novalidate>
                <div class="field">
                    <label for="email">Email address</label>
                    <input id="email" name="email" type="email" autocomplete="email" required>
                    <small>${signup ? 'Use your university email address.' : 'Use the email address linked to your account.'}</small>
                </div>
                ${signup ? `
                <div class="field">
                    <label for="phone">Phone Number</label>
                    <input id="phone" name="phone" type="tel" autocomplete="tel">
                    <small>Optional · Include area code.</small>
                </div>` : ''}
                <div class="field">
                    <label for="password">Password</label>
                    <input id="password" name="password" type="password" autocomplete="${signup ? 'new-password' : 'current-password'}" required>
                    ${signup ? '<small>Use at least 8 characters; avoid common passwords.</small>' : ''}
                </div>
                <p class="error" role="alert" id="auth-error"></p>
                <button class="auth-btn" type="submit">${signup ? 'Create account' : 'Sign in'}</button>
                ${signup
                    ? link('/signin', 'Already have an account?')
                    : link('/reset', 'Forgot password?') + link('/signup', 'Create an account', 'auth-btn secondary')}
            </form>
        </main>
    `;
}

function support(title, subtitle, content) {
    return `<div class="page">${nav()}<main class="paper support"><h1 class="pixel">${title}</h1><p class="subtitle">${subtitle}</p>${content}</main>${footer()}</div>`;
}

const supportBox = (h, p) => `<div class="panel"><h3>${h}</h3><p>${p}</p></div>`;

function help() {
    return support(
        'Need a little help?',
        'Find answers and get back to meeting new friends.',
        supportBox('How do I join a group?', 'Open My Groups or Discover, select View group, then Join group. You can leave from the group page.') +
        supportBox('How do I attend an event?', 'View an event to check the details. Register your interest if the date or time is not confirmed.') +
        supportBox('How do I add a friend?', 'Find a suggested friend in Discover and select Add friend. You can withdraw a pending request.') +
        supportBox('How do I manage privacy or report a problem?', 'Open Settings to review privacy options. Use Report a problem if you need to flag inappropriate behaviour.') +
        link('/report', 'Report a problem', 'btn primary') +
        link('/discover', 'Back to Discover', 'btn flat')
    );
}

function profile() {
    const initial = (state.profile.name || 'Y').trim().charAt(0).toUpperCase();
    return layout('', `
        <h1>My Profile</h1>
        <p class="subtitle">Make it easier for other students to get to know you.</p>
        <div class="panel profile-panel">
            <div class="avatar pixel">${esc(initial)}</div>
            <div>
                <h2>${esc(state.profile.name)}</h2>
                <p>Carleton University · ${esc(state.profile.program)}</p>
                <p>${esc(state.profile.bio)}</p>
            </div>
            ${link('/edit-profile', 'Edit profile', 'btn primary')}
        </div>
        <h2>Interests</h2>
        <div class="chips">${['Music', 'Sports', 'Campus life'].map(n => `<span class="btn">${n}</span>`).join('')}</div>
        <h2>Upcoming activities</h2>
        <div class="panel">
            <h3>Your upcoming events and groups</h3><br>
            <p>Explore events and find a group that matches your interests.</p><br>
            ${link('/events', 'View events', 'btn')}&nbsp;${link('/settings', 'Settings', 'btn')}&nbsp;${button('signout', 'Sign out')}
        </div>
    `);
}

function editProfile() {
    return support(
        'Edit profile',
        'Make it easier for other students to get to know you.',
        `<form data-form="profile">
            <label>Display name<input class="form-input" name="name" value="${esc(state.profile.name)}" required></label>
            <label>Program / Year<input class="form-input" name="program" value="${esc(state.profile.program)}"></label>
            <label>About you<textarea name="bio">${esc(state.profile.bio)}</textarea></label><br>
            <button class="btn primary" type="submit">Save changes</button>
            ${link('/profile', 'Cancel', 'btn')}
        </form>`
    );
}

function settings() {
    const tabs = ['Account', 'Privacy', 'Notifications', 'Preferences'].map(t =>
        `<button type="button" class="${settingsTab === t ? 'active' : ''}" data-action="settings-tab" data-id="${t}">${t}</button>`
    ).join('');

    const formFields = settingsTab === 'Account'
        ? `<label>Display name</label><input class="form-input" name="name" value="${esc(state.profile.name === 'Your name' ? '' : state.profile.name)}">
           <label>Email address</label><input class="form-input" type="email" name="email">
           <label>Password</label><input class="form-input" type="password" name="password">`
        : `<label class="check"><input type="checkbox" name="option" ${state.settings[settingsTab] ? 'checked' : ''}>${
            settingsTab === 'Privacy'
                ? 'Show my profile to other students'
                : settingsTab === 'Notifications'
                    ? 'Receive event and group updates'
                    : 'Show suggested friends'
          }</label>`;

    return `
        <div class="page">
            ${nav()}
            <main class="settings">
                <h1>Settings</h1>
                <div class="settings-grid">
                    <nav aria-label="Settings tabs">${tabs}</nav>
                    <form data-form="settings">
                        <h2>${settingsTab} settings</h2>
                        ${formFields}
                        <button type="submit" class="btn">Save changes</button>
                        <p class="notice" role="status" id="settings-notice"></p>
                    </form>
                </div>
            </main>
            ${footer()}
        </div>
    `;
}

function contact() {
    return support(
        'Contact us',
        'Get in touch with the friends. team.',
        `<form data-form="contact">
            <label>Your email address<input class="form-input" type="email" name="email" required></label>
            <label>Message<textarea name="message" required></textarea></label><br>
            <button type="submit" class="btn primary">Send message</button>
        </form>`
    );
}

function report() {
    return support(
        'Report a problem',
        'Tell us what happened so we can help.',
        `<form data-form="report">
            <label>What happened?<textarea name="message" required></textarea></label>
            <label>Email address (optional)<input class="form-input" name="email" type="email"></label><br>
            ${link('/help', 'Cancel', 'btn')} <button class="btn primary" type="submit">Submit report</button>
        </form>`
    );
}

function reset() {
    return support(
        'Forgot your password?',
        'Enter the email address linked to your account.',
        `<form data-form="reset">
            <label>Email address<input class="form-input" type="email" required name="email"></label><br>
            <button class="btn primary" type="submit">Send reset link</button>
            ${link('/signin', 'Back to Sign in', 'btn')}
        </form>`
    );
}

function render() {
    const route = location.hash.slice(1) || '/';
    let html;

    switch (route) {
        case '/':
            html = home();
            break;
        case '/discover':
            html = discover();
            break;
        case '/events':
            html = eventsPage();
            break;
        case '/saved':
            html = eventsPage(true);
            break;
        case '/groups':
            html = myGroups();
            break;
        case '/signin':
            html = auth();
            break;
        case '/signup':
            html = auth(true);
            break;
        case '/profile':
            html = profile();
            break;
        case '/profile-confirmed':
            html = support('Profile updated', 'Your changes have been saved.', link('/profile', 'Back to profile', 'btn primary'));
            break;
        case '/edit-profile':
            html = editProfile();
            break;
        case '/settings':
            html = settings();
            break;
        case '/settings-confirmed':
            html = support('Changes saved', 'Your preferences have been updated.', link('/settings', 'Back to settings', 'btn primary'));
            break;
        case '/messages':
            html = support('Messages', 'Stay in touch with your Carleton friends.', supportBox('No messages yet', 'When you connect with friends, your conversations will appear here.') + link('/discover', 'Discover friends', 'btn primary'));
            break;
        case '/help':
            html = help();
            break;
        case '/report':
            html = report();
            break;
        case '/report-confirmed':
            html = support('Report received', 'Thank you for letting us know.', link('/help', 'Back to Help Centre', 'btn'));
            break;
        case '/contact':
            html = contact();
            break;
        case '/contact-confirmed':
            html = support('Message saved', 'This prototype does not send real messages.', link('/', 'Back to Home', 'btn'));
            break;
        case '/policy':
            html = support('Privacy & community', 'Review how you connect with other students.', supportBox('Privacy', 'Manage your privacy preferences in Settings.') + link('/settings', 'Settings', 'btn'));
            break;
        case '/reset':
            html = reset();
            break;
        case '/reset-confirmed':
            html = support('Check your inbox', 'Password reset is simulated in this prototype. No email has been sent.', link('/signin', 'Back to Sign in', 'btn'));
            break;
        default:
            html = route.startsWith('/event/')
                ? details('event', route.split('/')[2])
                : route.startsWith('/group/')
                    ? details('group', route.split('/')[2])
                    : home();
    }

    const changed = route !== lastRoute;
    const updateDOM = () => {
        app.innerHTML = html;
        if (changed) app.querySelector('.page, .auth')?.classList.add('page-enter');
        lastRoute = route;
        resize();
        if (changed) window.scrollTo(0, 0);
    };

    if (
        changed &&
        lastRoute !== '' &&
        document.startViewTransition &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
        document.startViewTransition(updateDOM);
    } else {
        updateDOM();
    }
}

function resize() {
    app.style.zoom = innerWidth <= 700 ? '1' : Math.min(1, innerWidth / 1440);
}

function go(route) {
    if (location.hash === '#' + route) render();
    else location.hash = route;
}

function requireSignIn(route) {
    if (state.signed) return true;
    pendingRoute = route;
    go('/signin');
    return false;
}

function toggle(arr, id) {
    const i = arr.indexOf(id);
    if (i < 0) arr.push(id);
    else arr.splice(i, 1);
    persist();
    render();
}

function modal(title, body) {
    dialog.innerHTML = `${title ? `<h2>${title}</h2>` : ''}${body}`;
    dialog.showModal();
}

function filterDialog(kind) {
    const isCategory = kind === 'category-filter';
    const isDate = kind === 'date-filter';

    const title = isCategory
        ? 'Filter by category'
        : isDate
            ? 'Filter by date'
            : 'Filter Discover';

    const description = isCategory
        ? 'Choose the type of event you are interested in.'
        : isDate
            ? 'Event dates are still to be announced.'
            : 'Choose what you want to explore.';

    const options = isCategory
        ? events.map(e => [e.category, e.category]).filter((item, i, all) => all.findIndex(other => other[1] === item[1]) === i)
        : isDate
            ? [['View all events', 'all']]
            : [['Events', 'Events'], ['Groups', 'Groups'], ['Suggested friends', 'Suggested Friends']];

    const choices = options.map(([label, value]) =>
        `<button type="button" class="filter-option ${isDate ? 'primary' : ''}" data-action="filter-choice" data-id="${kind}" data-value="${esc(value)}">${esc(label)}</button>`
    ).join('');

    modal('', `
        <section class="filter-dialog ${isDate ? 'date-filter' : ''}">
            <h2 class="pixel">${title}</h2>
            <p>${description}</p>
            <div class="filter-options">${choices}</div>
            <button type="button" class="filter-option cancel" data-action="close-dialog">Cancel</button>
        </section>
    `);
}

app.addEventListener('click', e => {
    const b = e.target.closest('[data-action]');
    if (b) action(b);
});

document.addEventListener('pointerdown', () => {
    document.body.classList.add('pointer-input');
});

document.addEventListener('keydown', e => {
    if (e.key === 'Tab' || e.key.startsWith('Arrow')) {
        document.body.classList.remove('pointer-input');
    }
});

dialog.addEventListener('click', e => {
    const b = e.target.closest('[data-action]');
    if (b) action(b);
});

function action(b) {
    const { action: a, id } = b.dataset;
    switch (a) {
        case 'save':
            if (requireSignIn(lastRoute)) {
                toggle(state.saved, id);
                if (state.saved.includes(id)) go('/saved');
            }
            break;
        case 'register':
            if (requireSignIn(lastRoute)) toggle(state.registered, id);
            break;
        case 'join':
            if (requireSignIn(lastRoute)) toggle(state.joined, id);
            break;
        case 'friend':
            if (requireSignIn(lastRoute)) {
                modal(
                    state.requests.includes(id) ? 'Friend request sent' : 'Send friend request?',
                    `<p>${state.requests.includes(id) ? 'Your request to ' + esc(id) + ' is pending.' : 'Connect with ' + esc(id) + ' and make new friends.'}</p>
                     <div class="actions">
                        ${button('close-dialog', 'Cancel')}
                        ${button('friend-confirm', state.requests.includes(id) ? 'Withdraw request' : 'Send request', 'primary', id)}
                     </div>`
                );
            }
            break;
        case 'friend-confirm':
            dialog.close();
            toggle(state.requests, id);
            break;
        case 'close-dialog':
            dialog.close();
            break;
        case 'clear-category':
            category = '';
            render();
            break;
        case 'clear-discover-filter':
            discoverFilter = '';
            render();
            break;
        case 'category-filter':
        case 'discover-filter':
        case 'date-filter':
            filterDialog(a);
            break;
        case 'settings-tab':
            settingsTab = id;
            render();
            break;
        case 'signout':
            state.signed = false;
            persist();
            go('/');
            break;
    }
}

dialog.addEventListener('click', e => {
    const b = e.target.closest('[data-action="filter-choice"]');
    if (!b) return;
    const { id, value } = b.dataset;
    dialog.close();
    if (id === 'category-filter') {
        category = value;
        render();
    } else if (id === 'discover-filter') {
        discoverFilter = value;
        go('/discover');
    } else {
        category = '';
        go('/events');
    }
});

app.addEventListener('input', e => {
    if (e.target.id === 'discover-search') {
        search = e.target.value;
        const q = search.toLowerCase();
        $('#discover-results').innerHTML = discoverResults(x => (x.name + ' ' + x.desc).toLowerCase().includes(q));
    }
    if (e.target.id === 'groups-search') {
        groupSearch = e.target.value;
        $('#group-results').innerHTML = grid(
            groups.filter(g => g.name.toLowerCase().includes(groupSearch.toLowerCase())),
            g => groupCard(g),
            'group-grid'
        );
    }
});

app.addEventListener('keydown', e => {
    if (e.target.id === 'home-search' && e.key === 'Enter') {
        search = e.target.value;
        go('/discover');
    }
});

document.addEventListener('submit', e => {
    const f = e.target.closest('[data-form]');
    if (!f) return;
    e.preventDefault();
    const data = new FormData(f);
    const kind = f.dataset.form;

    if (kind === 'signup' || kind === 'signin') {
        const emailInput = f.querySelector('[name="email"]');
        const pwInput = f.querySelector('[name="password"]');
        const email = String(data.get('email') || '').trim();
        const pw = String(data.get('password') || '');

        emailInput.classList.remove('input-error');
        pwInput.classList.remove('input-error');

        const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        const pwValid = pw.length >= (kind === 'signup' ? 8 : 1);

        if (!emailValid || !pwValid) {
            if (!emailValid) emailInput.classList.add('input-error');
            if (!pwValid) pwInput.classList.add('input-error');
            $('#auth-error').textContent = 'Please enter a valid email address and password' + (kind === 'signup' ? ' of at least 8 characters.' : '.');
            return;
        }

        state.signed = true;
        persist();
        const route = pendingRoute || '/';
        pendingRoute = '';
        go(route);
    } else if (kind === 'post') {
        const msg = String(data.get('message') || '').trim();
        if (msg) {
            (state.posts[f.dataset.id] ??= []).push(msg);
            persist();
            render();
        }
    } else if (kind === 'profile') {
        state.profile = {
            name: String(data.get('name')),
            program: String(data.get('program')),
            bio: String(data.get('bio'))
        };
        persist();
        go('/profile-confirmed');
    } else if (kind === 'settings') {
        if (settingsTab === 'Account' && data.get('name')) {
            state.profile.name = String(data.get('name'));
        } else {
            state.settings[settingsTab] = data.has('option');
        }
        persist();
        go('/settings-confirmed');
    } else if (kind === 'report') {
        go('/report-confirmed');
    } else if (kind === 'contact') {
        go('/contact-confirmed');
    } else if (kind === 'reset') {
        go('/reset-confirmed');
    }
});

window.addEventListener('hashchange', render);
window.addEventListener('resize', resize);
render();