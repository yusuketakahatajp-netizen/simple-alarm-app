const clockEl = document.getElementById('clock');
const alarmInput = document.getElementById('alarm-input');
const setBtn = document.getElementById('set-btn');
const alarmList = document.getElementById('alarm-list');
const modal = document.getElementById('modal');
const modalTime = document.getElementById('modal-time');
const stopBtn = document.getElementById('stop-btn');
const alarmAudio = document.getElementById('alarm-audio');

let alarms = [];
let ringingId = null;

// Web Audio API fallback beep
let audioCtx = null;

function beep() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(880, audioCtx.currentTime);
  gain.gain.setValueAtTime(0.4, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.5);
}

let beepInterval = null;

function startRinging(id, timeStr) {
  ringingId = id;
  modalTime.textContent = timeStr;
  modal.classList.remove('hidden');
  beepInterval = setInterval(beep, 700);
}

function stopRinging() {
  modal.classList.add('hidden');
  clearInterval(beepInterval);
  beepInterval = null;
  if (ringingId !== null) {
    const alarm = alarms.find(a => a.id === ringingId);
    if (alarm) alarm.active = false;
    ringingId = null;
    render();
  }
}

stopBtn.addEventListener('click', stopRinging);

function tick() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');
  clockEl.textContent = `${h}:${m}:${s}`;

  const hm = `${h}:${m}`;
  if (ringingId === null) {
    for (const alarm of alarms) {
      if (alarm.active && alarm.time === hm && now.getSeconds() === 0) {
        startRinging(alarm.id, alarm.time);
        break;
      }
    }
  }
}

setInterval(tick, 1000);
tick();

setBtn.addEventListener('click', () => {
  const time = alarmInput.value;
  if (!time) return;
  alarms.push({ id: Date.now(), time, active: true });
  alarmInput.value = '';
  render();
});

function render() {
  alarmList.innerHTML = '';
  if (alarms.length === 0) return;

  alarms.forEach(alarm => {
    const item = document.createElement('div');
    item.className = `alarm-item${alarm.active ? '' : ' inactive'}`;

    const timeEl = document.createElement('span');
    timeEl.className = 'alarm-time';
    timeEl.textContent = alarm.time;

    const actions = document.createElement('div');
    actions.className = 'alarm-actions';

    const toggle = document.createElement('div');
    toggle.className = `toggle${alarm.active ? ' on' : ''}`;
    toggle.addEventListener('click', () => {
      alarm.active = !alarm.active;
      render();
    });

    const del = document.createElement('button');
    del.className = 'delete-btn';
    del.textContent = '✕';
    del.addEventListener('click', () => {
      alarms = alarms.filter(a => a.id !== alarm.id);
      render();
    });

    actions.appendChild(toggle);
    actions.appendChild(del);
    item.appendChild(timeEl);
    item.appendChild(actions);
    alarmList.appendChild(item);
  });
}
