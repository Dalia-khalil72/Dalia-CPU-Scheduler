function priorityScheduling(processes) {
  const timeline = [];
  let time = 0;

  const waiting = [...processes].sort((a, b) => a.arrival - b.arrival);

  while (waiting.length > 0) {
    const ready = waiting.filter((process) => process.arrival <= time);

    if (ready.length === 0) {
      time = waiting[0].arrival;
      continue;
    }

    let highest = ready[0];
    for (const process of ready) {
      if (process.priority < highest.priority) {
        highest = process;
      }
    }

    const start = time;
    const end = start + highest.burst;
    timeline.push({ name: highest.name, start, end });
    time = end;

    waiting.splice(waiting.indexOf(highest), 1);
  }

  return timeline;
}
