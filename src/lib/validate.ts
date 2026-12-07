/* Each check returns what is wrong in plain words, or an empty string */

export function emailError(raw: string) {
  const v = raw.trim();
  if (!v) return "Enter your email.";
  if (!v.includes("@")) return "An email needs an @, like name@mail.com.";
  const [name, host] = v.split("@");
  if (!name) return "Add the part before the @.";
  if (!host) return "Add the part after the @, like mail.com.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(v)) return "Check the part after the @, it should look like mail.com.";
  return "";
}

export const required = (v: string, what: string) => (v.trim() ? "" : `Enter ${what}.`);

export const passwordError = (v: string) => (!v ? "Enter a password." : v.length < 8 ? `At least 8 characters, ${8 - v.length} more to go.` : "");

export const phoneError = (v: string) => (!v.trim() ? "Enter a phone number, the courier needs it." : /^[+\d][\d\s()-]{6,}$/.test(v.trim()) ? "" : "Use digits, like +1 555 010 2030.");
