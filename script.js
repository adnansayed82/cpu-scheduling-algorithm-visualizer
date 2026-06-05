function parseProcesses() {
  return document.getElementById("processInput").value
    .trim()
    .split("\n")
    .map(line => {
      const [id, arrival, burst] = line.split(",");
      return {
        id: id.trim(),
        arrival: Number(arrival),
        burst: Number(burst),
        remaining: Number(burst),
        completion: 0,
        waiting: 0,
        turnaround: 0
      };
    });
}

function fcfs(processes) {
  processes.sort((a, b) => a.arrival - b.arrival);
  let time = 0;
  const gantt = [];

  for (const p of processes) {
    if (time < p.arrival) time = p.arrival;
    gantt.push({ id: p.id, start: time, end: time + p.burst });
    time += p.burst;
    p.completion = time;
    p.turnaround = p.completion - p.arrival;
    p.waiting = p.turnaround - p.burst;
  }

  return { processes, gantt };
}

function sjf(processes) {
  let time = 0;
  let completed = 0;
  const gantt = [];
  const n = processes.length;

  while (completed < n) {
    const available = processes
      .filter(p => p.completion === 0 && p.arrival <= time)
      .sort((a, b) => a.burst - b.burst);

    if (available.length === 0) {
      time++;
      continue;
    }

    const p = available[0];
    gantt.push({ id: p.id, start: time, end: time + p.burst });
    time += p.burst;
    p.completion = time;
    p.turnaround = p.completion - p.arrival;
    p.waiting = p.turnaround - p.burst;
    completed++;
  }

  return { processes, gantt };
}

function roundRobin(processes, quantum) {
  let time = 0;
  const queue = [];
  const gantt = [];
  const sorted = [...processes].sort((a, b) => a.arrival - b.arrival);
  let index = 0;
  let completed = 0;

  while (completed < processes.length) {
    while (index < sorted.length && sorted[index].arrival <= time) {
      queue.push(sorted[index]);
      index++;
    }

    if (queue.length === 0) {
      time++;
      continue;
    }

    const p = queue.shift();
    const runTime = Math.min(quantum, p.remaining);

    gantt.push({ id: p.id, start: time, end: time + runTime });
    time += runTime;
    p.remaining -= runTime;

    while (index < sorted.length && sorted[index].arrival <= time) {
      queue.push(sorted[index]);
      index++;
    }

    if (p.remaining > 0) {
      queue.push(p);
    } else {
      p.completion = time;
      p.turnaround = p.completion - p.arrival;
      p.waiting = p.turnaround - p.burst;
      completed++;
    }
  }

  return { processes, gantt };
}

function render(result) {
  document.getElementById("gantt").innerHTML = result.gantt.map(item => `
    <div class="block">${item.id}<br>${item.start}-${item.end}</div>
  `).join("");

  document.getElementById("resultTable").innerHTML = `
    <tr>
      <th>Process</th>
      <th>Arrival</th>
      <th>Burst</th>
      <th>Completion</th>
      <th>Waiting</th>
      <th>Turnaround</th>
    </tr>
    ${result.processes.map(p => `
      <tr>
        <td>${p.id}</td>
        <td>${p.arrival}</td>
        <td>${p.burst}</td>
        <td>${p.completion}</td>
        <td>${p.waiting}</td>
        <td>${p.turnaround}</td>
      </tr>
    `).join("")}
  `;
}

function runScheduler() {
  const processes = parseProcesses();
  const algorithm = document.getElementById("algorithm").value;
  const quantum = Number(document.getElementById("quantum").value);

  let result;
  if (algorithm === "fcfs") result = fcfs(processes);
  if (algorithm === "sjf") result = sjf(processes);
  if (algorithm === "rr") result = roundRobin(processes, quantum);

  render(result);
}

runScheduler();
