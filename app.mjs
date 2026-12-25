import { normalizeEmail, isValidEmail } from "./validation.mjs";

const form = document.querySelector("#waitlist-form");
const status = document.querySelector("#form-status");
const button = document.querySelector("#submit-button");
document.querySelector("#year").textContent = String(new Date().getFullYear());

let sdkPromise;
function getOneSignal() {
  if (sdkPromise) return sdkPromise;
  sdkPromise = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("SDK timeout")), 25000);
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    window.OneSignalDeferred.push(async OneSignal => {
      try {
        OneSignal.setConsentRequired(true);
        await OneSignal.init({
          appId: "da6b1d15-f82b-4e89-a4f5-f8d9ea55e300",
          serviceWorkerPath: new URL("./OneSignalSDKWorker.js", location.href).pathname.slice(1),
          serviceWorkerParam: { scope: new URL("./", location.href).pathname },
          notifyButton: { enable: false },
          promptOptions: { slidedown: { prompts: [{ type: "push", autoPrompt: false }] } }
        });
        await OneSignal.setConsentGiven(true);
        clearTimeout(timer);
        resolve(OneSignal);
      } catch (error) { clearTimeout(timer); reject(error); }
    });
    const script = document.createElement("script");
    script.src = "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js";
    script.async = true;
    script.onerror = () => { clearTimeout(timer); reject(new Error("SDK unavailable")); };
    document.head.append(script);
  }).catch(error => { sdkPromise = undefined; throw error; });
  return sdkPromise;
}
function message(text, error = false) {
  status.textContent = text;
  status.classList.toggle("error", error);
}
form.addEventListener("submit", async event => {
  event.preventDefault();
  if (button.disabled) return;
  const data = new FormData(form);
  const email = normalizeEmail(data.get("email"));
  if (!isValidEmail(email)) return message("Please enter a valid email address.", true);
  if (data.get("consent") !== "yes") return message("Please confirm your consent.", true);
  if (data.get("_gotcha")) return;
  button.disabled = true;
  message("Submitting your request…");
  try {
    const OneSignal = await getOneSignal();
    await OneSignal.User.addEmail(email);
    await OneSignal.User.addTags({
      profitmender_waitlist: "yes",
      waitlist_consent_version: "v1",
      waitlist_consent_at: new Date().toISOString()
    });
    form.reset();
    message("Your waitlist request has been submitted. Thank you!");
  } catch {
    message("We could not confirm your signup. Please try again later.", true);
  } finally { button.disabled = false; }
});
