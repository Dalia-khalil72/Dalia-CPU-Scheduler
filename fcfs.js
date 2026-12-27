function fcfs(processes) {
  const timeline = [];
  let time = 0;

  const queue = [...processes].sort((a, b) => a.arrival - b.arrival);

  for (const process of queue) {
    if (time < process.arrival) {
      time = process.arrival;
    }

    const start = time;
    const end = start + process.burst;
    timeline.push({ name: process.name, start, end });
    time = end;
  }

  return timeline;
}
