function roundRobin(processes, quantum) {
  const timeline = [];
  const queue = [];
  let time = 0;

  const notArrived = processes
    .map((process) => ({ ...process, remaining: process.burst }))
    .sort((a, b) => a.arrival - b.arrival);

  function addArrived() {
    while (notArrived.length > 0 && notArrived[0].arrival <= time) {
      queue.push(notArrived.shift());
    }
  }

  addArrived();

  while (queue.length > 0 || notArrived.length > 0) {
    if (queue.length === 0) {
      time = notArrived[0].arrival;
      addArrived();
    }

    const process = queue.shift();

    const runTime = Math.min(quantum, process.remaining);
    const start = time;
    const end = start + runTime;
    timeline.push({ name: process.name, start, end });
    time = end;
    process.remaining -= runTime;

    addArrived();

    if (process.remaining > 0) {
      queue.push(process);
    }
  }

  return timeline;
}
