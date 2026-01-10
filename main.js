const reminderText = document.getElementById("reminderText");
const reminderTime = document.getElementById("reminderTime");
const addBtn = document.getElementById("addBtn");
const reminderList = document.getElementById("reminderList");
const alarmSound = document.getElementById("alarmSound");

// Load reminders from storage
let reminders = JSON.parse(localStorage.getItem("reminders")) || [];

// Ask Notification permission
if ("Notification" in window && Notification.permission !== "granted") {
  Notification.requestPermission();
}

function saveReminders() {
  localStorage.setItem("reminders", JSON.stringify(reminders));
}

function formatTime(date) {
  return new Date(date).toLocaleString();
}

function timeLeft(targetTime) {
  const diff = new Date(targetTime) - new Date();
  if (diff <= 0) return "Now!";

  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(mins / 60);

  if (hrs > 0) return `in ${hrs} hr ${mins % 60} min`;
  return `in ${mins} min`;
}

function renderReminders() {
  reminderList.innerHTML = "";

  reminders.forEach((reminder, index) => {
    const li = document.createElement("li");

    li.innerHTML = `
      <div>
        <b>${reminder.text}</b>
        <small>${formatTime(reminder.time)} • ${timeLeft(reminder.time)}</small>
      </div>
      <button class="deleteBtn" onclick="deleteReminder(${index})">Delete</button>
    `;

    reminderList.appendChild(li);
  });
}

function deleteReminder(index) {
  reminders.splice(index, 1);
  saveReminders();
  renderReminders();
}

addBtn.addEventListener("click", () => {
  const text = reminderText.value.trim();
  const time = reminderTime.value;

  if (!text || !time) {
    alert("Please enter reminder and time!");
    return;
  }

  reminders.push({ text, time, notified: false });
  saveReminders();
  renderReminders();

  reminderText.value = "";
  reminderTime.value = "";
});

// Check reminders every second
setInterval(() => {
  const now = new Date();

  reminders.forEach((reminder) => {
    const reminderDate = new Date(reminder.time);

    if (now >= reminderDate && !reminder.notified) {
      reminder.notified = true;
      saveReminders();
      renderReminders();

      // Notification
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("⏰ Reminder!", {
          body: reminder.text,
        });
      }

      // Sound
      alarmSound.play().catch(() => {});
      alert("Reminder: " + reminder.text);
    }
  });
}, 1000);

renderReminders();
