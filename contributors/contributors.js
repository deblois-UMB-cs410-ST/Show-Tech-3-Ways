function drawGraph() {
  const plot = document.getElementById('plot');
  const frames = plot.querySelectorAll('iframe');
  const W = plot.clientWidth;
  const mid = plot.clientHeight / 2;
  const k = 0.8;
  const growth = 1.2;
  const pad = 7;
  const gap = 6;

  function half(x) {
    return mid * (Math.exp(k * x / W) - 1) / (Math.exp(k) - 1);
  }

  function edge(i) {
    return W * (0.17 + 0.82 * (Math.pow(growth, i) - 1) / (Math.pow(growth, frames.length) - 1));
  }

  frames.forEach(function (frame, i) {
    const left = edge(i);
    const right = edge(i + 1) - gap;
    const leftHalf = half(left) - pad;
    const rightHalf = half(right) - pad;
    const inset = rightHalf - leftHalf;

    frame.style.left = left + 'px';
    frame.style.width = right - left + 'px';
    frame.style.height = 2 * rightHalf + 'px';
    frame.style.top = mid - rightHalf + 'px';
    frame.style.clipPath = 'polygon(0 ' + inset + 'px, 100% 0, 100% 100%, 0 calc(100% - ' + inset + 'px))';
  });

  const top = [];
  const bottom = [];
  for (let i = 0; i <= 60; i++) {
    const x = W * i / 60;
    top.push(x + ',' + (mid - half(x)));
    bottom.push(x + ',' + (mid + half(x)));
  }

  document.getElementById('top').setAttribute('points', top.join(' '));
  document.getElementById('bottom').setAttribute('points', bottom.join(' '));
  document.getElementById('fill').setAttribute('points', top.concat(bottom.reverse()).join(' '));
}

window.addEventListener('resize', drawGraph);
drawGraph();
