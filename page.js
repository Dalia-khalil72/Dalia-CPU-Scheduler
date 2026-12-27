(() => {
  const $ = (id) => document.getElementById(id);
  const COLORS = ['#2f5fd0', '#1c7f53', '#bf4f17', '#7b4bc4', '#c0356f', '#0f7885', '#84600f', '#55627a'];

  const ALGORITHMS = {
    fcfs: {
      run: (list) => fcfs(list),
      rule: 'The process that arrives first runs first, until it finishes.',
      queueOrder: () => 0,
      reason: () => 'it was first in the queue'
    },
    sjf: {
      run: (list) => sjf(list),
      rule: 'When the CPU is free, the ready process with the shortest burst runs next, until it finishes.',
      queueOrder: (a, b) => a.burst - b.burst,
      reason: (p) => `it had the shortest burst (${p.burst})`
    },
    rr: {
      run: (list) => roundRobin(list, Number($('quantum').value)),
      rule: 'Each process runs for one quantum at most, then goes to the back of the queue if it is not finished.',
      queueOrder: () => 0,
      reason: () => 'it was at the front of the queue'
    },
    priority: {
      run: (list) => priorityScheduling(list),
      rule: 'When the CPU is free, the ready process with the highest priority runs next, until it finishes. A smaller number is a higher priority.',
      queueOrder: (a, b) => a.priority - b.priority,
      reason: (p) => `it had the highest priority (${p.priority})`
    }
  };

  let current = 'fcfs';
  let rows = [
    { arrival: 0, burst: 7, priority: 3 },
    { arrival: 2, burst: 4, priority: 1 },
    { arrival: 4, burst: 1, priority: 4 },
    { arrival: 5, burst: 4, priority: 2 }
  ];

  const field = (i, key, label, min, max) =>
    `<input type="number" step="1" required min="${min}" max="${max}" value="${rows[i][key]}" data-row="${i}" data-key="${key}" aria-label="P${i + 1} ${label}">`;

  function drawRows() {
    $('rows').innerHTML = rows.map((_, i) => `
      <tr>
        <th style="--color:${COLORS[i]}">P${i + 1}</th>
        <td>${field(i, 'arrival', 'arrival', 0, 99)}</td>
        <td>${field(i, 'burst', 'burst', 1, 50)}</td>
        <td class="priority-col">${field(i, 'priority', 'priority', 0, 99)}</td>
        <td class="finish"></td><td class="turnaround"></td><td class="waiting"></td>
        <td><button data-remove="${i}" aria-label="Remove P${i + 1}">Remove</button></td>
      </tr>`).join('');
    $('add').disabled = rows.length >= COLORS.length;
    document.querySelectorAll('[data-remove]').forEach((b) => { b.disabled = rows.length === 1; });
  }

  function findError() {
    const inputs = [...document.querySelectorAll('#rows input'), $('quantum')].filter((el) => el.offsetParent);
    inputs.forEach((el) => el.classList.toggle('bad', !el.checkValidity()));
    const bad = inputs.find((el) => !el.checkValidity());
    if (!bad) return '';
    const name = bad.id === 'quantum' ? 'Quantum' : bad.getAttribute('aria-label');
    return `${name} must be a whole number from ${bad.min} to ${bad.max}.`;
  }

  function update() {
    document.querySelectorAll('#tabs button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.algorithm === current));
    document.body.classList.toggle('hide-priority', current !== 'priority');
    $('quantum-field').hidden = current !== 'rr';
    $('rule').textContent = ALGORITHMS[current].rule;

    const error = findError();
    $('error').textContent = error;
    const processes = error ? [] : rows.map((r, i) => ({ name: 'P' + (i + 1), color: COLORS[i], ...r }));
    const timeline = error ? [] : ALGORITHMS[current].run(processes);
    Animation.load(processes, timeline, ALGORITHMS[current], (finish) => drawResults(processes, finish));
  }

  function drawResults(processes, finish) {
    let turnaroundSum = 0, waitingSum = 0, count = 0;
    [...$('rows').children].forEach((tr, i) => {
      const p = processes[i], done = p && p.name in finish;
      const turnaround = done ? finish[p.name] - p.arrival : 0;
      const waiting = done ? turnaround - p.burst : 0;
      tr.querySelector('.finish').textContent = done ? finish[p.name] : '–';
      tr.querySelector('.turnaround').textContent = done ? turnaround : '–';
      tr.querySelector('.waiting').textContent = done ? waiting : '–';
      if (done) { turnaroundSum += turnaround; waitingSum += waiting; count++; }
    });
    const all = count > 0 && count === processes.length;
    const average = (sum) => (all ? String(Math.round((sum / count) * 100) / 100) : '–');
    $('avg-turnaround').textContent = average(turnaroundSum);
    $('avg-waiting').textContent = average(waitingSum);
  }

  $('tabs').addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (button) { current = button.dataset.algorithm; update(); }
  });
  $('rows').addEventListener('input', (e) => {
    rows[e.target.dataset.row][e.target.dataset.key] = Number(e.target.value);
    update();
  });
  $('rows').addEventListener('click', (e) => {
    const button = e.target.closest('[data-remove]');
    if (button) { rows.splice(Number(button.dataset.remove), 1); drawRows(); update(); }
  });
  $('add').addEventListener('click', () => {
    rows.push({ arrival: 0, burst: 3, priority: 1 });
    drawRows();
    update();
  });
  $('quantum').addEventListener('input', update);
  $('quantum').required = true;

  drawRows();
  update();
})();
