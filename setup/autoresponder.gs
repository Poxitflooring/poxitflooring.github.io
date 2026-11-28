// Poxit Flooring quote confirmation email (free, runs in your Google account)
// Paste this whole file into a new Google Apps Script project. Steps are in README.md.
function doPost(e) {
  var p = (e && e.parameter) || {};
  var email = String(p.email || "").trim();
  var name = String(p.name || "").trim().split(" ")[0];
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return out("skip");
  // Stop the same address getting more than one email in 6 hours
  var cache = CacheService.getScriptCache();
  if (cache.get(email)) return out("dup");
  cache.put(email, "1", 21600);
  // Daily safety cap
  var props = PropertiesService.getScriptProperties();
  var today = Utilities.formatDate(new Date(), "Australia/Brisbane", "yyyyMMdd");
  var count = Number(props.getProperty("c" + today) || 0);
  if (count >= 50) return out("cap");
  props.setProperty("c" + today, String(count + 1));
  var hi = name ? "Hi " + name + ",\n\n" : "Hi,\n\n";
  MailApp.sendEmail({
    to: email,
    subject: "Thanks for reaching out to Poxit Flooring",
    body: hi + "Thanks for reaching out to Poxit Flooring. We've got your enquiry and we'll call you within 24 hours.\n\nDom, Poxit Flooring, 0478 495 995",
    name: "Poxit Flooring",
    replyTo: "dominic@poxitflooring.com.au"
  });
  return out("sent");
}
function out(s) { return ContentService.createTextOutput(s); }
