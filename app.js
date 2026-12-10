const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
$("#year").textContent = new Date().getFullYear();
$("#menuToggle").addEventListener("click", () => $("#nav").classList.toggle("open"));
$$(".filter").forEach(button => button.addEventListener("click", () => {
  $$(".filter").forEach(b => b.classList.remove("active"));
  button.classList.add("active");
  const kind = button.dataset.filter;
  $$(".task-card").forEach(card => card.hidden = kind !== "all" && card.dataset.kind !== kind);
}));
const modal = $("#applyModal");
$$(".apply").forEach(button => button.addEventListener("click", () => {
  $("#taskTitle").value = button.dataset.task;
  $("#applicationMessage").textContent = "";
  modal.classList.add("open");
  modal.setAttribute("aria-hidden","false");
}));
function closeModal(){modal.classList.remove("open");modal.setAttribute("aria-hidden","true")}
$("#closeModal").addEventListener("click", closeModal);
modal.addEventListener("click", e => { if(e.target === modal) closeModal(); });
$("#applicationForm").addEventListener("submit", async e => {
  e.preventDefault();
  const form = e.currentTarget;
  const data = Object.fromEntries(new FormData(form));
  const msg = $("#applicationMessage");
  msg.textContent = "Sending…";
  try {
    const response = await fetch("/api/task-interest",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
    const result = await response.json();
    if(!response.ok) throw new Error(result.error || "Could not submit.");
    msg.textContent = result.message;
    form.reset();
  } catch(error) {
    const subject = encodeURIComponent("Task application: " + data.taskTitle);
    const body = encodeURIComponent(`Name: ${data.applicantName}\nEmail: ${data.email}\nMessage: ${data.message || ""}`);
    msg.textContent = error.message + " You can contact us directly.";
    window.location.href = `mailto:${"innerdeep628@gmail.com"}?subject=${subject}&body=${body}`;
  }
});
$("#subscribeForm").addEventListener("submit", async e => {
  e.preventDefault();
  const form = e.currentTarget;
  const data = Object.fromEntries(new FormData(form));
  const msg = $("#subscribeMessage");
  msg.textContent = "Connecting to secure checkout…";
  try {
    const response = await fetch("/api/subscribe",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
    const result = await response.json();
    if(!response.ok) throw new Error(result.error || "Checkout unavailable.");
    window.location.href = result.authorization_url;
  } catch(error) {
    msg.textContent = error.message + " Please contact support while setup is completed.";
  }
});
