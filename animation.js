const Animation = (() => {
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  let processes = [], timeline = [], algorithm = null, onTime = () => {};
  let time = 0, total = 0, stopAt = 0, playing = false, lastFrame = 0;
  let tiles = {}, slices = [], placement = '';

  function ranFor(process) {
    return timeline
      .filter((s) => s.name === process.name && s.start < time)
      .reduce((sum, s) => sum + Math.min(s.end, time) - s.start, 0);
  }

  function currentState() {
    const slice = timeline.find((s) => s.start <= time && time < s.end);
    const running = slice && processes.find((p) => p.name === slice.name);
    const finished = processes.filter((p) => finishTime(p) <= time).sort((a, b) => finishTime(a) - finishTime(b));
    const queue = processes
      .filter((p) => p.arrival <= time && p !== running && !finished.includes(p))
      .sort((a, b) => algorithm.queueOrder(a, b) || joined(a) - joined(b) || returned(a) - returned(b) || a.arrival - b.arrival);
    return { slice, running, finished, queue };
  }

  const finishTime = (p) => Math.max(...timeline.filter((s) => s.name === p.name).map((s) => s.end));
  const pastSlices = (p) => timeline.filter((s) => s.name === p.name && s.end <= time);
  const joined = (p) => Math.max(p.arrival, ...pastSlices(p).map((s) => s.end));
  const returned = (p) => (pastSlices(p).length ? 1 : 0);

  function build() {
    document.querySelectorAll('.tile').forEach((el) => el.remove());
    tiles = {};
    for (const p of processes) {
      const el = document.createElement('div');
      el.className = 'tile';
      el.style.setProperty('--color', p.color);
      el.innerHTML = `<b>${p.name}</b><span></span><i></i>`;
      $('offstage').append(el);
      tiles[p.name] = el;
    }

    $('gantt').innerHTML = '';
    slices = [];
    let end = 0;
    for (const s of timeline) {
      if (s.start > end) addSlice({ start: end, end: s.start }, 'Idle');
      addSlice(s, s.name, processes.find((p) => p.name === s.name).color);
      end = s.end;
    }
    buildRuler();
    placement = '';
  }

  function addSlice(s, label, color) {
    const el = document.createElement('div');
    el.className = color ? 'slice' : 'slice idle';
    if (color) el.style.setProperty('--color', color);
    el.textContent = label;
    el.style.left = (s.start / total) * 100 + '%';
    $('gantt').append(el);
    slices.push({ ...s, el });
  }

  function buildRuler() {
    const ruler = $('ruler'), width = ruler.clientWidth;
    ruler.innerHTML = '';
    if (!total) return;
    const x = (t) => (t / total) * width;
    let last = -Infinity;
    for (const t of new Set([0, ...slices.map((s) => s.end)])) {
      if (t !== total && (x(t) - last < 24 || (t > 0 && width - x(t) < 30))) continue;
      const el = document.createElement('span');
      el.textContent = t;
      el.style.left = (t / total) * 100 + '%';
      ruler.append(el);
      last = x(t);
    }
  }

  function moveTiles({ running, queue, finished }) {
    const key = [running?.name, queue.map((p) => p.name), finished.map((p) => p.name)].join('|');
    if (key === placement) return;
    const first = placement === '';
    placement = key;

    const all = Object.values(tiles);
    const before = all.map((el) => el.getBoundingClientRect());
    all.forEach((el) => el.getAnimations().forEach((a) => a.cancel()));

    $('offstage').append(...all);
    $('queue').append(...queue.map((p) => tiles[p.name]));
    if (running) $('cpu').append(tiles[running.name]);
    $('finished').append(...finished.map((p) => tiles[p.name]));

    if (first || calm.matches) return;
    all.forEach((el, i) => {
      const from = before[i], to = el.getBoundingClientRect();
      if (!to.width) return;
      const start = from.width
        ? { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }
        : { transform: 'scale(.4)', opacity: 0 };
      el.animate([start, { transform: 'none', opacity: 1 }], { duration: 350, easing: 'cubic-bezier(.2,.8,.3,1)' });
    });
  }

  function message({ slice, running, finished }) {
    if (!processes.length) return '';
    if (time >= total && total > 0) return `All processes finished at time ${total}.`;
    if (time === 0 && !playing) return 'Press Play to start.';
    if (running) {
      const ready = processes.filter((p) => p.arrival <= slice.start && finishTime(p) > slice.start);
      const reason = ready.length === 1 ? 'it was the only process ready' : algorithm.reason(running);
      return `${running.name} runs from ${slice.start} to ${slice.end}. At time ${slice.start}, ${reason}.`;
    }
    return 'The CPU is idle: no process is ready.';
  }

  function draw() {
    const state = currentState();
    moveTiles(state);
    for (const p of processes) {
      const left = p.burst - ranFor(p);
      tiles[p.name].querySelector('span').textContent = left > 0 ? `${Math.ceil(left)} left` : 'done';
      tiles[p.name].querySelector('i').style.transform = `scaleX(${left / p.burst})`;
    }
    for (const s of slices) {
      const shown = Math.max(0, Math.min(time, s.end) - s.start);
      s.el.style.width = (shown / total) * 100 + '%';
      s.el.style.visibility = shown ? 'visible' : 'hidden';
    }
    $('clock').textContent = 'Time ' + Math.floor(time);
    const text = message(state);
    if ($('message').textContent !== text) $('message').textContent = text;
    const over = time >= total;
    $('play').textContent = playing ? 'Pause' : over && total ? 'Replay' : 'Play';
    $('play').disabled = !total;
    $('step').disabled = playing || over;
    $('restart').disabled = time === 0;
    onTime(Object.fromEntries(state.finished.map((p) => [p.name, finishTime(p)])));
  }

  function frame(now) {
    if (!playing) return;
    const seconds = Math.min(now - lastFrame, 100) / 1000;
    lastFrame = now;
    time = Math.min(stopAt, time + seconds * Number($('speed').value));
    if (time >= stopAt) playing = false;
    draw();
    requestAnimationFrame(frame);
  }

  function playUntil(t) {
    stopAt = t;
    playing = true;
    lastFrame = performance.now();
    draw();
    requestAnimationFrame(frame);
  }

  function restart() {
    playing = false;
    time = 0;
    placement = '';
    draw();
  }

  $('play').addEventListener('click', () => {
    if (playing) { playing = false; draw(); return; }
    if (time >= total) restart();
    playUntil(total);
  });
  $('step').addEventListener('click', () => {
    const events = [...slices.map((s) => s.end), ...processes.map((p) => p.arrival)];
    playUntil(Math.min(...events.filter((t) => t > time)));
  });
  $('restart').addEventListener('click', restart);
  addEventListener('resize', buildRuler);

  return {
    load(newProcesses, newTimeline, newAlgorithm, callback) {
      processes = newProcesses;
      timeline = newTimeline;
      algorithm = newAlgorithm;
      onTime = callback;
      total = timeline.length ? timeline[timeline.length - 1].end : 0;
      build();
      restart();
    }
  };
})();
