const $ = (id) => document.getElementById(id);
const passwordInput = $("password");
const commonPatterns = ["password", "123456", "qwerty", "admin", "letmein", "welcome", "iloveyou"];
function analyzePassword(p) {
  const checks = {
    length: p.length >= 12,
    upper: /[A-Z]/.test(p),
    lower: /[a-z]/.test(p),
    number: /[0-9]/.test(p),
    symbol: /[^A-Za-z0-9]/.test(p),
    common: p.length > 0 && !commonPatterns.some(x => p.toLowerCase().includes(x))
  };
  let pool = 0;
  if (/[a-z]/.test(p)) pool += 26;
  if (/[A-Z]/.test(p)) pool += 26;
  if (/[0-9]/.test(p)) pool += 10;
  if (/[^A-Za-z0-9]/.test(p)) pool += 32;
  const entropy = p.length && pool ? p.length * Math.log2(pool) : 0;
  let score = 0;
  score += Math.min(p.length * 3, 36);
  score += checks.upper ? 12 : 0;
  score += checks.lower ? 8 : 0;
  score += checks.number ? 14 : 0;
  score += checks.symbol ? 18 : 0;
  score += checks.common ? 12 : 0;
  if (p.length >= 16) score += 8;
  if (/(.)\1{2,}/.test(p) || /0123|1234|2345|abcd|qwer/i.test(p)) score -= 15;
  score = Math.max(0, Math.min(100, score));
  let label = "Weak", color = "#ff6b79";
  if (!p) { label = "Not tested"; color = "#54e0d0"; score = 0; }
  else if (score >= 75) { label = "Strong"; color = "#54e0d0"; }
  else if (score >= 45) { label = "Medium"; color = "#ffca6a"; }
  return {checks, score, label, color, entropy};
}
function updateAnalysis() {
  const p = passwordInput.value;
  const result = analyzePassword(p);
  const map = {length:"lengthCheck", upper:"upperCheck", lower:"lowerCheck", number:"numberCheck", symbol:"symbolCheck", common:"commonCheck"};
  Object.entries(map).forEach(([key,id]) => {
    const el = $(id); el.classList.toggle("pass", result.checks[key]);
    el.querySelector("b").textContent = result.checks[key] ? "✓" : "○";
  });
  $("strengthLabel").textContent = result.label;
  $("strengthLabel").style.color = result.color;
  $("meterFill").style.width = result.score + "%";
  $("meterFill").style.background = result.color;
  $("scoreNumber").textContent = result.score + " / 100";
  $("scoreText").textContent = p ? `Estimated character-set entropy: ${Math.round(result.entropy)} bits` : "Enter a password to begin analysis.";
  $("advice").textContent = !p ? "Your password is checked locally. Do not enter a password you currently use for an important account." :
    result.label === "Strong" ? "Good result. Use a unique password for every account and enable multi-factor authentication." :
    "Try a longer, unique password. Add a mix of character types and avoid common words, repeated characters, and predictable sequences.";
}
passwordInput.addEventListener("input", updateAnalysis);
$("togglePassword").addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  $("togglePassword").textContent = isHidden ? "Hide" : "Show";
  $("togglePassword").setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
});
$("length").addEventListener("input", e => $("lengthValue").textContent = e.target.value);
function generatePassword() {
  const sets = [];
  if ($("includeUpper").checked) sets.push("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
  if ($("includeLower").checked) sets.push("abcdefghijklmnopqrstuvwxyz");
  if ($("includeNumbers").checked) sets.push("0123456789");
  if ($("includeSymbols").checked) sets.push("!@#$%^&*()-_=+[]{}?");
  if (!sets.length) { $("copyStatus").textContent = "Select at least one character type."; return; }
  const all = sets.join("");
  const length = Number($("length").value);
  const randomIndex = max => {
    const range = 256 - (256 % max);
    const arr = new Uint8Array(1);
    let value;
    do { crypto.getRandomValues(arr); value = arr[0]; } while (value >= range);
    return value % max;
  };
  const chars = sets.map(set => set[randomIndex(set.length)]);
  while (chars.length < length) chars.push(all[randomIndex(all.length)]);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1); [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  $("generatedPassword").textContent = chars.join("");
  $("copyStatus").textContent = "Generated locally using the browser Web Crypto API. Not saved.";
}
$("generate").addEventListener("click", generatePassword);
$("copy").addEventListener("click", async () => {
  const value = $("generatedPassword").textContent;
  if (!value || value.startsWith("Click generate")) { $("copyStatus").textContent = "Generate a password first."; return; }
  try { await navigator.clipboard.writeText(value); $("copyStatus").textContent = "Password copied to clipboard."; }
  catch { $("copyStatus").textContent = "Clipboard access unavailable. Select and copy the password manually."; }
});
updateAnalysis();
