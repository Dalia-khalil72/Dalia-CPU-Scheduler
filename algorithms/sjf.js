function sjf(processes) {
  const timeline = [];
  let time = 0;

  const waiting = [...processes].sort((a, b) => a.arrival - b.arrival);

  while (waiting.length > 0) {
    const ready = waiting.filter((process) => process.arrival <= time);

    if (ready.length === 0) {
      time = waiting[0].arrival;
      continue;
    }

    let shortest = ready[0];
    for (const process of ready) {
      if (process.burst < shortest.burst) {
        shortest = process;
      }
    }

    const start = time;
    const end = start + shortest.burst;
    timeline.push({ name: shortest.name, start, end });
    time = end;

    waiting.splice(waiting.indexOf(shortest), 1);
  }

  return timeline;
}
