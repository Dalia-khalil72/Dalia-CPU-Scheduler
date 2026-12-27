# CPU Scheduling Simulator

A web page that shows, step by step, how four CPU scheduling algorithms work.

- **Student:** Dalia Husam Mahmoud Khalil (202210524)
- **Course:** Operating Systems (501471), Jadara University, First Semester 2026–2027
- **Supervisor:** Dr. Moath Najeeb

## How to run

1. If the project is in a ZIP file, extract it first.
2. Open `index.html` in Chrome, Edge or Firefox.

Nothing needs to be installed or built.

## Algorithms

| File | Algorithm | Type |
|---|---|---|
| `algorithms/fcfs.js` | First Come First Served | Non-preemptive |
| `algorithms/sjf.js` | Shortest Job First | Non-preemptive |
| `algorithms/round-robin.js` | Round Robin | Preemptive, with a quantum |
| `algorithms/priority.js` | Priority Scheduling | Non-preemptive, smaller number = higher priority |

Each file has one function. It takes the list of processes and returns the timeline:

```js
fcfs([{ name: 'P1', arrival: 0, burst: 24 }, { name: 'P2', arrival: 0, burst: 3 }])
// [{ name: 'P1', start: 0, end: 24 }, { name: 'P2', start: 24, end: 27 }]
```

When two processes are equal, the one that arrived first runs first.

## Project structure

```
OS-Scheduling/
├── index.html          the page
├── algorithms/         the four algorithms (logic only)
└── ui/
    ├── animation.js    the animation and the Gantt chart
    ├── page.js         the tabs, the process table and the results
    └── style.css       the design
```

## Sample input

Enter these lecture examples in the process table to check the results. All arrival times are 0.

| Algorithm | Burst times | Average waiting | Average turnaround |
|---|---|---|---|
| FCFS | 24, 3, 3 | 17 | 27 |
| SJF | 6, 8, 7, 3 | 7 | 13 |
| Priority | 10, 1, 2, 1, 5 with priorities 3, 1, 4, 5, 2 | 8.2 | 12 |
| Round Robin, quantum 4 | 24, 3, 3 | 5.67 | 15.67 |
