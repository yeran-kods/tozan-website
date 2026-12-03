// Remember ticked checklist items on this device.
document.querySelectorAll('.checklist').forEach((list) => {
  const key = 'tozanChecklist:' + list.id;
  const boxes = [...list.querySelectorAll('input')];
  const saved = JSON.parse(localStorage.getItem(key) || '[]');
  boxes.forEach((box) => {
    box.checked = saved.includes(box.value);
    box.addEventListener('change', () => {
      localStorage.setItem(key, JSON.stringify(boxes.filter((b) => b.checked).map((b) => b.value)));
    });
  });
});
