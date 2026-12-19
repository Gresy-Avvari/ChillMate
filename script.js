
const STORAGE_KEY = "chillmate_data";

const defaultData = {
  points: 0,
  rides: 0,
  streak: 0,
  lastRideDate: null,
  weeklyRides: 0,
  weekKey: getWeekKey(),
  claimedChallenges: [],
  badges: [],
  rideIds: []
};

function getWeekKey() {
  const date = new Date();
  const start = new Date(date);
  start.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return start.toISOString().slice(0, 10);
}

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved ? { ...defaultData, ...saved } : { ...defaultData };
  } catch {
    return { ...defaultData };
  }
}

let data = loadData();

if (data.weekKey !== getWeekKey()) {
  data.weekKey = getWeekKey();
  data.weeklyRides = 0;
  data.claimedChallenges = [];
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function showPage(page) {
  document.querySelectorAll(".page").forEach(section => {
    section.classList.add("hidden");
  });

  const selectedPage = document.getElementById(page);

  if (selectedPage) {
    selectedPage.classList.remove("hidden");
  }


  const titles = {
    dashboard: "Dashboard",
    challenges: "Weekly Challenges",
    rewards: "Achievement Badges",
    leaderboard: "Leaderboard",
    profile: "My Profile"
  };

  document.getElementById("pageTitle").textContent =
    titles[page] || "ChillMate";

  renderAll();
}

function completeRide() {
  const today = new Date().toDateString();

  data.rides++;
  data.weeklyRides++;
  data.points += 20;

  if (data.lastRideDate !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    if (data.lastRideDate === yesterday.toDateString()) {
      data.streak++;
    } else {
      data.streak = 1;
    }

    data.lastRideDate = today;
  }

  saveData();
  renderAll();

  alert("Amazing! You earned 20 ChillPoints! ⭐");
}

const challenges = [
  { id: "start", name: "Getting Started", goal: 2, reward: 30 },
  { id: "consistent", name: "Consistency Champion", goal: 3, reward: 50 },
  { id: "champion", name: "Ride Champion", goal: 5, reward: 100 }
];

const badgeDefinitions = [
  { id: "first", name: "First Ride", goal: 1, icon: "🚩" },
  { id: "streak", name: "Consistency Star", goal: 3, icon: "🔥" },
  { id: "ten", name: "Ride Champion", goal: 10, icon: "🏆" },
  { id: "twentyfive", name: "Eco Legend", goal: 25, icon: "👑" }
];

function checkBadges() {
  badgeDefinitions.forEach(badge => {
    let unlocked = false;

    if (badge.id === "first") unlocked = data.rides >= 1;
    if (badge.id === "streak") unlocked = data.streak >= 3;
    if (badge.id === "ten") unlocked = data.rides >= 10;
    if (badge.id === "twentyfive") unlocked = data.rides >= 25;

    if (unlocked && !data.badges.includes(badge.id)) {
      data.badges.push(badge.id);
    }
  });
}

function renderDashboard() {
  document.getElementById("points").textContent = data.points;
  document.getElementById("streak").textContent =
    data.streak + " days";
  document.getElementById("rides").textContent = data.rides;

  const recommendations = document.getElementById("recommendations");

  let suggestion = "Complete your first shared ride to start earning points!";

  if (data.rides >= 1 && data.rides < 3) {
    suggestion = "Complete 2 rides this week to finish Getting Started!";
  } else if (data.rides >= 3 && data.streak < 3) {
    suggestion = "Keep commuting regularly to unlock Consistency Star!";
  } else if (data.rides >= 3) {
    suggestion = "Great progress! Explore your next weekly challenge.";
  }

  recommendations.innerHTML = `
    <div class="item">
      <h3>✨ Recommended for you</h3>
      <p>${suggestion}</p>
    </div>
  `;
}

function renderChallenges() {
  const list = document.getElementById("challengeList");

  list.innerHTML = challenges.map(challenge => {
    const progress = Math.min(data.weeklyRides, challenge.goal);
    const completed = progress >= challenge.goal;
    const claimed = data.claimedChallenges.includes(challenge.id);

    return `
      <div class="item">
        <h3>🎯 ${challenge.name}</h3>
        <p>${progress}/${challenge.goal} rides completed</p>
        <progress value="${progress}" max="${challenge.goal}"></progress>
        <p>Reward: ${challenge.reward} points</p>
        ${
          claimed
            ? "<p>✅ Reward claimed</p>"
            : completed
              ? `<button onclick="claimReward('${challenge.id}')">Claim Reward</button>`
              : "<p>Keep going!</p>"
        }
      </div>
    `;
  }).join("");
}

function claimReward(id) {
  const challenge = challenges.find(item => item.id === id);

  if (!challenge) return;
  if (data.claimedChallenges.includes(id)) return;
  if (data.weeklyRides < challenge.goal) return;

  data.points += challenge.reward;
  data.claimedChallenges.push(id);

  saveData();
  renderAll();

  alert("Congratulations! You claimed " + challenge.reward + " points!");
}


function renderBadges() {
  checkBadges();

  const list = document.getElementById("badgeList");

  list.innerHTML = badgeDefinitions.map(badge => {
    const unlocked = data.badges.includes(badge.id);

    const descriptions = {
      first: "Complete your first shared ride.",
      streak: "Maintain a 3-day commuting streak.",
      ten: "Complete 10 shared rides.",
      twentyfive: "Complete 25 shared rides."
    };

    return `
      <div class="item badge-card ${unlocked ? "unlocked" : "locked"}">
        <div class="badge-icon">${badge.icon}</div>

        <h3>${badge.name}</h3>

        <p>${descriptions[badge.id]}</p>

        <span class="badge-status">
          ${unlocked ? "✓ UNLOCKED" : "🔒 LOCKED"}
        </span>
      </div>
    `;
  }).join("");
}



function renderLeaderboard() {
  const users = [
    { name: "Rahul", points: 850, avatar: "👨" },
    { name: "Priya", points: 720, avatar: "👩" },
    { name: "Arjun", points: 500, avatar: "🧑" },
    { name: "Sneha", points: 420, avatar: "👩" },
    { name: "You", points: data.points, avatar: "⭐", you: true }
  ];

  users.sort((a, b) => b.points - a.points);

  document.getElementById("leaderboardList").innerHTML =
    users.map((user, index) => `
      <div class="item leaderboard-card ${user.you ? "current-user" : ""}">
        <div class="rank">#${index + 1}</div>

        <div class="user-avatar">${user.avatar}</div>

        <div class="user-info">
          <h3>${user.name} ${user.you ? "(You)" : ""}</h3>
          <p>${user.points} ChillPoints</p>
        </div>

        <div class="rank-icon">
          ${index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : "⭐"}
        </div>
      </div>
    `).join("");
}


function renderAll() {
  renderDashboard();
  renderChallenges();
  renderBadges();
  renderLeaderboard();

document.getElementById("profilePoints").
textContent = data.points;
document.getElementById("profileRides").
textContent = data.rides;
document.getElementById("profileStreak").
textContent = data.streak;
}

renderAll();


function openRideModal() {
  document.getElementById("rideModal")
    .classList.remove("hidden");
}

function closeRideModal() {
  document.getElementById("rideModal")
    .classList.add("hidden");
}

function confirmRide() {
  const today = new Date().toDateString();

  data.rides++;
  data.weeklyRides++;
  data.points += 20;

  if (data.lastRideDate !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    if (data.lastRideDate === yesterday.toDateString()) {
      data.streak++;
    } else {
      data.streak = 1;
    }

    data.lastRideDate = today;
  }

  saveData();
  renderAll();
  closeRideModal();

  alert("Congratulations! You earned 20 ChillPoints!");
}
